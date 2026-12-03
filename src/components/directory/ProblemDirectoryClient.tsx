"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Clock,
  RotateCcw,
  Search,
} from "lucide-react";
import type { ProblemSummary } from "@/lib/types";
import type { DifficultyLevel, ProgressStatus, TrackId } from "@/lib/execution/types";
import { useUserSession } from "@/components/layout/UserSessionProvider";
import { DifficultyPill } from "@/components/layout/TopNav";
import { ActivityHeatmap } from "@/components/directory/ActivityHeatmap";

const TRACK_LABELS: Record<TrackId, string> = {
  numpy: "NumPy",
  pandas: "Pandas",
  sql: "SQL",
  "scikit-learn": "Scikit-learn",
};

interface ProblemDirectoryClientProps {
  problems: ProblemSummary[];
  dailyProblem: ProblemSummary;
  todayIso: string;
}

export function ProblemDirectoryClient({
  problems,
  dailyProblem,
  todayIso,
}: ProblemDirectoryClientProps) {
  const searchParams = useSearchParams();
  const initialTrack = (searchParams.get("track") as TrackId | null) ?? "all";

  const { progressMap, activityList, currentStreak, longestStreak } = useUserSession();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<TrackId | "all">(
    initialTrack === "numpy" ||
      initialTrack === "pandas" ||
      initialTrack === "sql" ||
      initialTrack === "scikit-learn"
      ? initialTrack
      : "all"
  );
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyLevel | "all">("all");
  const [selectedStatus, setSelectedStatus] = useState<ProgressStatus | "all">("all");
  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [page, setPage] = useState<number>(1);
  const PAGE_SIZE = 25;

  const allTags = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of problems) {
      if (selectedTrack !== "all" && p.track !== selectedTrack) continue;
      for (const t of p.tags) {
        counts.set(t, (counts.get(t) ?? 0) + 1);
      }
    }
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .map(([tag]) => tag);
  }, [problems, selectedTrack]);

  const trackProgress = useMemo(() => {
    const tracks: TrackId[] = ["numpy", "pandas", "sql", "scikit-learn"];
    return tracks.map((track) => {
      const inTrack = problems.filter((p) => p.track === track);
      const solved = inTrack.filter((p) => progressMap[p.slug]?.status === "solved").length;
      return {
        track,
        label: TRACK_LABELS[track],
        solved,
        total: inTrack.length,
        pct: inTrack.length > 0 ? Math.round((solved / inTrack.length) * 100) : 0,
      };
    });
  }, [problems, progressMap]);

  const filteredProblems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return problems.filter((p) => {
      if (selectedTrack !== "all" && p.track !== selectedTrack) return false;
      if (selectedDifficulty !== "all" && p.difficulty !== selectedDifficulty) return false;

      const userStatus: ProgressStatus = progressMap[p.slug]?.status ?? "todo";
      if (selectedStatus !== "all" && userStatus !== selectedStatus) return false;
      if (selectedTag !== "all" && !p.tags.includes(selectedTag)) return false;

      if (q) {
        const hay = `${p.ordinal} ${p.title} ${p.track} ${p.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    problems,
    searchQuery,
    selectedTrack,
    selectedDifficulty,
    selectedStatus,
    selectedTag,
    progressMap,
  ]);

  const dailySolved = progressMap[dailyProblem.slug]?.status === "solved";
  const totalPages = Math.max(1, Math.ceil(filteredProblems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedProblems = filteredProblems.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedTrack("all");
    setSelectedDifficulty("all");
    setSelectedStatus("all");
    setSelectedTag("all");
    setPage(1);
  };

  return (
    <main className="flex-1 max-w-7xl w-full mx-auto px-5 py-8 space-y-8">
      {/* Top Row: Daily Challenge Card + Streak Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 flex flex-col justify-between gap-5">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="inline-flex items-center gap-2 text-[13px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                <Calendar className="w-4 h-4" strokeWidth={2} />
                <span>Daily Data Problem · {todayIso}</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="h-6 px-2.5 inline-flex items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-medium text-[var(--ink-secondary)]">
                  {TRACK_LABELS[dailyProblem.track]}
                </span>
                <DifficultyPill difficulty={dailyProblem.difficulty} />
              </div>
            </div>

            <h1 className="text-[22px] md:text-[24px] font-semibold tracking-tight text-[var(--ink-primary)]">
              {String(dailyProblem.ordinal).padStart(3, "0")}. {dailyProblem.title}
            </h1>

            <div className="flex flex-wrap items-center gap-2 mt-3">
              {dailyProblem.tags.map((tag) => (
                <span
                  key={tag}
                  className="h-6 px-2.5 inline-flex items-center rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[13px] text-[var(--ink-muted)]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <div className="text-[14px] text-[var(--ink-secondary)]">
              {dailySolved
                ? "Completed for today. Your daily streak is active."
                : "Solve today's challenge to extend your daily streak."}
            </div>
            <Link
              href={`/problems/${dailyProblem.slug}?daily=1`}
              className="inline-flex items-center gap-2 h-10 px-4 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[14px] font-medium transition-colors"
            >
              <span>{dailySolved ? "Review Solution" : "Solve Daily Problem"}</span>
              <ArrowRight className="w-4 h-4" strokeWidth={2} />
            </Link>
          </div>
        </div>

        <div className="lg:col-span-5">
          <ActivityHeatmap
            activityList={activityList}
            currentStreak={currentStreak}
            longestStreak={longestStreak}
          />
        </div>
      </div>

      {/* Per-Track Progress Indicators */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {trackProgress.map((tp) => {
          const isSelected = selectedTrack === tp.track;
          return (
            <button
              key={tp.track}
              type="button"
              onClick={() => setSelectedTrack(isSelected ? "all" : tp.track)}
              className={`text-left p-5 rounded-[6px] border transition-colors cursor-pointer ${
                isSelected
                  ? "border-[var(--accent-primary)] bg-[var(--bg-surface)]"
                  : "border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)]"
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[16px] font-semibold text-[var(--ink-primary)]">
                  {tp.label}
                </span>
                <span className="font-mono text-[14px] text-[var(--ink-muted)]">
                  {tp.solved} / {tp.total}
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-[var(--bg-surface-subtle)] overflow-hidden border border-[var(--border-hairline)]">
                <div
                  className="h-full bg-[var(--accent-primary)] transition-all duration-300"
                  style={{ width: `${tp.pct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>

      {/* Search, Dropdown Filters & Topic Pills */}
      <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-5 relative">
            <Search className="w-4 h-4 text-[var(--ink-muted)] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search problem title, number, or sub-topic..."
              className="w-full h-10 pl-10 pr-3.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[15px] text-[var(--ink-primary)] placeholder:text-[var(--ink-muted)] focus:outline-none focus:border-[var(--accent-primary)]"
            />
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by track"
              value={selectedTrack}
              onChange={(e) => {
                setSelectedTrack(e.target.value as TrackId | "all");
                setSelectedTag("all");
              }}
              className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            >
              <option value="all">All Tracks</option>
              <option value="numpy">NumPy</option>
              <option value="pandas">Pandas</option>
              <option value="sql">SQL</option>
              <option value="scikit-learn">Scikit-learn</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by difficulty"
              value={selectedDifficulty}
              onChange={(e) => setSelectedDifficulty(e.target.value as DifficultyLevel | "all")}
              className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            >
              <option value="all">All Difficulties</option>
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
            </select>
          </div>

          <div className="md:col-span-2">
            <select
              aria-label="Filter by completion status"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as ProgressStatus | "all")}
              className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[14px] font-medium text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
            >
              <option value="all">All Statuses</option>
              <option value="solved">Solved</option>
              <option value="attempted">Attempted</option>
              <option value="todo">Todo</option>
            </select>
          </div>

          <div className="md:col-span-1">
            <button
              type="button"
              onClick={resetFilters}
              title="Reset filters"
              className="w-full h-10 inline-flex items-center justify-center gap-1.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-canvas)] text-[14px] font-medium text-[var(--ink-secondary)] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>
        </div>

        {/* Topic Tag Strip */}
        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={`h-8 px-3 rounded-[5px] text-[13.5px] font-medium transition-colors cursor-pointer ${
              selectedTag === "all"
                ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            All Topics
          </button>
          {allTags.map((tag) => {
            const active = selectedTag === tag;
            return (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(active ? "all" : tag)}
                className={`h-8 px-3 rounded-[5px] text-[13.5px] font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                    : "border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                }`}
              >
                {tag}
              </button>
            );
          })}
        </div>
      </div>

      {/* Problem Directory Table */}
      <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13.5px] font-semibold text-[var(--ink-secondary)]">
                <th className="py-3.5 px-5 w-24">Status</th>
                <th className="py-3.5 px-4">Problem</th>
                <th className="py-3.5 px-4 w-36">Track</th>
                <th className="py-3.5 px-4 hidden md:table-cell">Sub-Topics</th>
                <th className="py-3.5 px-4 w-28">Difficulty</th>
                <th className="py-3.5 px-5 w-44 hidden lg:table-cell">Source License</th>
              </tr>
            </thead>
            <tbody>
              {filteredProblems.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="py-12 px-6 text-center text-[15px] text-[var(--ink-muted)]"
                  >
                    No problems match the current filter criteria. Reset filters to view all{" "}
                    {problems.length} challenges.
                  </td>
                </tr>
              ) : (
                paginatedProblems.map((problem) => {
                  const pState = progressMap[problem.slug]?.status ?? "todo";
                  return (
                    <tr
                      key={problem.slug}
                      className="border-b last:border-b-0 border-[var(--border-hairline)] hover:bg-[var(--bg-canvas)] transition-colors"
                    >
                      <td className="py-4 px-5">
                        {pState === "solved" ? (
                          <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--accent-primary)]">
                            <CheckCircle2 className="w-4 h-4" strokeWidth={2} />
                            <span>Solved</span>
                          </span>
                        ) : pState === "attempted" ? (
                          <span className="inline-flex items-center gap-1.5 text-[13.5px] font-medium text-[var(--ink-secondary)]">
                            <Clock className="w-4 h-4" strokeWidth={1.75} />
                            <span>Tried</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 text-[13.5px] text-[var(--ink-muted)]">
                            <Circle className="w-4 h-4" strokeWidth={1.5} />
                            <span>Todo</span>
                          </span>
                        )}
                      </td>

                      <td className="py-4 px-4">
                        <Link
                          href={`/problems/${problem.slug}`}
                          className="text-[15.5px] font-medium text-[var(--ink-primary)] hover:text-[var(--accent-primary)] transition-colors"
                        >
                          <span className="font-mono text-[14px] text-[var(--ink-muted)] mr-2">
                            {String(problem.ordinal).padStart(3, "0")}.
                          </span>
                          {problem.title}
                        </Link>
                      </td>

                      <td className="py-4 px-4">
                        <span className="inline-flex items-center h-6 px-2.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13.5px] font-medium text-[var(--ink-secondary)]">
                          {TRACK_LABELS[problem.track]}
                        </span>
                      </td>

                      <td className="py-4 px-4 hidden md:table-cell">
                        <div className="flex flex-wrap gap-1.5">
                          {problem.tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center h-6 px-2 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] text-[var(--ink-muted)]"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <DifficultyPill difficulty={problem.difficulty} />
                      </td>

                      <td className="py-4 px-5 hidden lg:table-cell font-mono text-[13px] text-[var(--ink-muted)]">
                        {problem.license}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        {filteredProblems.length > 0 && (
          <div className="px-5 py-3.5 border-t border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex flex-wrap items-center justify-between gap-3 text-[14px]">
            <span className="text-[var(--ink-secondary)]">
              Showing{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredProblems.length)}
              </strong>{" "}
              of{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">
                {filteredProblems.length}
              </strong>{" "}
              problems
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="h-8 px-3 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] font-medium text-[var(--ink-primary)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <span className="font-mono text-[13.5px] text-[var(--ink-secondary)] px-2">
                Page {safePage} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="h-8 px-3 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13.5px] font-medium text-[var(--ink-primary)] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
