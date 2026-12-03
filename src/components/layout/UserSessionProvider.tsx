"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import type { DailyActivityEntry, UserProblemState } from "@/lib/types";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  isNeonAuthenticated: boolean;
}

interface UserSessionContextValue {
  user: SessionUser | null;
  progressMap: Record<string, UserProblemState>;
  activityList: DailyActivityEntry[];
  currentStreak: number;
  longestStreak: number;
  signInDemoOrNeon: (name: string, email: string) => Promise<void>;
  signOut: () => void;
  saveDraft: (slug: string, code: string) => void;
  recordAttemptResult: (params: {
    slug: string;
    problemId: string;
    code: string;
    passedAll: boolean;
    runtimeMs: number;
    isDailyChallenge?: boolean;
  }) => Promise<void>;
}

const STORAGE_USER_KEY = "databench:user:v1";
const STORAGE_PROGRESS_KEY = "databench:progress:v1";
const STORAGE_ACTIVITY_KEY = "databench:activity:v1";

function utcTodayString(): string {
  return new Date().toISOString().slice(0, 10);
}

function computeStreaks(entries: DailyActivityEntry[]): { current: number; longest: number } {
  const solvedDates = Array.from(
    new Set(entries.filter((e) => e.solvedCount > 0).map((e) => e.date))
  ).sort();
  if (solvedDates.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;

  for (let i = 1; i < solvedDates.length; i++) {
    const prev = new Date(solvedDates[i - 1] + "T00:00:00Z").getTime();
    const curr = new Date(solvedDates[i] + "T00:00:00Z").getTime();
    const diffDays = Math.round((curr - prev) / 86_400_000);
    if (diffDays === 1) {
      run += 1;
      if (run > longest) longest = run;
    } else {
      run = 1;
    }
  }

  const todayMs = new Date(utcTodayString() + "T00:00:00Z").getTime();
  const lastSolvedMs = new Date(solvedDates[solvedDates.length - 1] + "T00:00:00Z").getTime();
  const daysSinceLast = Math.round((todayMs - lastSolvedMs) / 86_400_000);

  if (daysSinceLast > 1) {
    return { current: 0, longest };
  }

  let current = 1;
  for (let i = solvedDates.length - 1; i > 0; i--) {
    const curr = new Date(solvedDates[i] + "T00:00:00Z").getTime();
    const prev = new Date(solvedDates[i - 1] + "T00:00:00Z").getTime();
    if (Math.round((curr - prev) / 86_400_000) === 1) {
      current += 1;
    } else {
      break;
    }
  }

  return { current, longest: Math.max(longest, current) };
}

const UserSessionContext = createContext<UserSessionContextValue>({
  user: null,
  progressMap: {},
  activityList: [],
  currentStreak: 0,
  longestStreak: 0,
  signInDemoOrNeon: async () => {},
  signOut: () => {},
  saveDraft: () => {},
  recordAttemptResult: async () => {},
});

export function UserSessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [progressMap, setProgressMap] = useState<Record<string, UserProblemState>>({});
  const [activityList, setActivityList] = useState<DailyActivityEntry[]>([]);

  useEffect(() => {
    try {
      const rawUser = window.localStorage.getItem(STORAGE_USER_KEY);
      if (rawUser) setUser(JSON.parse(rawUser));

      const rawProgress = window.localStorage.getItem(STORAGE_PROGRESS_KEY);
      if (rawProgress) setProgressMap(JSON.parse(rawProgress));

      const rawActivity = window.localStorage.getItem(STORAGE_ACTIVITY_KEY);
      if (rawActivity) setActivityList(JSON.parse(rawActivity));
    } catch {
      // Ignore malformed local state
    }

    // Hydrate from Neon session endpoint when configured
    fetch("/api/auth/session")
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (data?.user) {
          setUser(data.user);
          window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(data.user));
        }
        if (data?.progressMap) {
          setProgressMap((prev) => {
            const merged = { ...prev, ...data.progressMap };
            window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(merged));
            return merged;
          });
        }
        if (Array.isArray(data?.activityList) && data.activityList.length > 0) {
          setActivityList(data.activityList);
          window.localStorage.setItem(STORAGE_ACTIVITY_KEY, JSON.stringify(data.activityList));
        }
      })
      .catch(() => {});
  }, []);

  const signInDemoOrNeon = useCallback(async (name: string, email: string) => {
    const cleanName = name.trim() || "Data Practitioner";
    const cleanEmail = email.trim().toLowerCase() || "practitioner@databench.dev";
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: cleanName, email: cleanEmail }),
      });
      if (res.ok) {
        const payload = await res.json();
        if (payload?.user) {
          setUser(payload.user);
          window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(payload.user));
          return;
        }
      }
    } catch {
      // Fallback to local session if offline
    }
    const localUser: SessionUser = {
      id: `usr_${cleanEmail.replace(/[^a-z0-9]/g, "_")}`,
      name: cleanName,
      email: cleanEmail,
      isNeonAuthenticated: false,
    };
    setUser(localUser);
    window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(localUser));
  }, []);

  const signOut = useCallback(() => {
    fetch("/api/auth/session", { method: "DELETE" }).catch(() => {});
    setUser(null);
    window.localStorage.removeItem(STORAGE_USER_KEY);
  }, []);

  const saveDraft = useCallback(
    (slug: string, code: string) => {
      setProgressMap((prev) => {
        const existing = prev[slug] ?? { status: "todo", attemptsCount: 0 };
        const updated: Record<string, UserProblemState> = {
          ...prev,
          [slug]: {
            ...existing,
            draftCode: code,
            draftUpdatedAt: new Date().toISOString(),
          },
        };
        try {
          window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(updated));
        } catch {
          // Ignore storage quota warning
        }
        return updated;
      });

      if (user) {
        fetch("/api/progress/draft", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ userId: user.id, slug, draftCode: code }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const recordAttemptResult = useCallback(
    async ({
      slug,
      problemId,
      code,
      passedAll,
      runtimeMs,
      isDailyChallenge = false,
    }: {
      slug: string;
      problemId: string;
      code: string;
      passedAll: boolean;
      runtimeMs: number;
      isDailyChallenge?: boolean;
    }) => {
      const today = utcTodayString();

      setProgressMap((prev) => {
        const existing = prev[slug] ?? { status: "todo", attemptsCount: 0 };
        const nextStatus = passedAll
          ? "solved"
          : existing.status === "solved"
          ? "solved"
          : "attempted";
        const bestRuntime = passedAll
          ? existing.bestRuntimeMs !== undefined
            ? Math.min(existing.bestRuntimeMs, runtimeMs)
            : runtimeMs
          : existing.bestRuntimeMs;

        const nextMap: Record<string, UserProblemState> = {
          ...prev,
          [slug]: {
            ...existing,
            status: nextStatus,
            draftCode: code,
            draftUpdatedAt: new Date().toISOString(),
            attemptsCount: existing.attemptsCount + 1,
            bestRuntimeMs: bestRuntime,
            solvedAt:
              passedAll && !existing.solvedAt ? new Date().toISOString() : existing.solvedAt,
          },
        };
        window.localStorage.setItem(STORAGE_PROGRESS_KEY, JSON.stringify(nextMap));
        return nextMap;
      });

      setActivityList((prev) => {
        const idx = prev.findIndex((item) => item.date === today);
        const next = [...prev];
        if (idx >= 0) {
          next[idx] = {
            ...next[idx],
            submissionsCount: next[idx].submissionsCount + 1,
            solvedCount: next[idx].solvedCount + (passedAll ? 1 : 0),
            completedDailyChallenge:
              next[idx].completedDailyChallenge || (passedAll && isDailyChallenge),
          };
        } else {
          next.push({
            date: today,
            submissionsCount: 1,
            solvedCount: passedAll ? 1 : 0,
            completedDailyChallenge: passedAll && isDailyChallenge,
          });
        }
        window.localStorage.setItem(STORAGE_ACTIVITY_KEY, JSON.stringify(next));
        return next;
      });

      if (user) {
        fetch("/api/submissions", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId: user.id,
            slug,
            problemId,
            code,
            passedAll,
            runtimeMs,
            isDailyChallenge,
          }),
        }).catch(() => {});
      }
    },
    [user]
  );

  const { current, longest } = computeStreaks(activityList);

  return (
    <UserSessionContext.Provider
      value={{
        user,
        progressMap,
        activityList,
        currentStreak: current,
        longestStreak: longest,
        signInDemoOrNeon,
        signOut,
        saveDraft,
        recordAttemptResult,
      }}
    >
      {children}
    </UserSessionContext.Provider>
  );
}

export function useUserSession() {
  return useContext(UserSessionContext);
}
