"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Code2, FlaskConical, LogOut, Terminal, User, X } from "lucide-react";
import { ThemeToggle } from "@/components/layout/ThemeToggle";
import { useUserSession } from "@/components/layout/UserSessionProvider";

interface TopNavProps {
  compact?: boolean;
  workspaceContext?: {
    problemOrdinal: number;
    problemTitle: string;
    trackLabel: string;
    difficultyLabel: string;
  };
}

export function TopNav({ compact = false, workspaceContext }: TopNavProps) {
  const pathname = usePathname();
  const { user, currentStreak, signInDemoOrNeon, signOut } = useUserSession();
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [nameInput, setNameInput] = useState("");
  const [emailInput, setEmailInput] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput.trim()) return;
    setSubmitting(true);
    await signInDemoOrNeon(nameInput || emailInput.split("@")[0], emailInput);
    setSubmitting(false);
    setAuthModalOpen(false);
  };

  return (
    <>
      <header className="h-14 shrink-0 w-full border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] z-30">
        <div
          className={`h-full flex items-center justify-between gap-4 px-5 ${
            compact ? "w-full" : "max-w-7xl mx-auto"
          }`}
        >
          <div className="flex items-center gap-6 min-w-0">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-[16px] font-semibold tracking-tight text-[var(--ink-primary)] shrink-0"
            >
              <span className="w-7 h-7 rounded-[5px] bg-[var(--accent-primary)] text-[var(--accent-foreground)] inline-flex items-center justify-center">
                <Terminal className="w-4 h-4" strokeWidth={2} />
              </span>
              <span>DataBench</span>
            </Link>

            {workspaceContext ? (
              <div className="flex items-center gap-3 min-w-0 border-l border-[var(--border-hairline)] pl-4">
                <Link
                  href="/problems"
                  className="text-[14px] font-medium text-[var(--ink-muted)] hover:text-[var(--ink-primary)] transition-colors shrink-0"
                >
                  Problems
                </Link>
                <span className="text-[var(--border-strong)]">/</span>
                <span className="text-[15px] font-semibold text-[var(--ink-primary)] truncate">
                  {String(workspaceContext.problemOrdinal).padStart(3, "0")}.{" "}
                  {workspaceContext.problemTitle}
                </span>
                <span className="hidden md:inline-flex items-center h-6 px-2.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-medium text-[var(--ink-secondary)] shrink-0">
                  {workspaceContext.trackLabel}
                </span>
                <DifficultyPill difficulty={workspaceContext.difficultyLabel} />
              </div>
            ) : (
              <nav className="hidden md:flex items-center gap-1">
                <NavLink href="/problems" active={pathname?.startsWith("/problems")}>
                  <Code2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>Problems</span>
                </NavLink>
                <NavLink href="/sandbox" active={pathname?.startsWith("/sandbox")}>
                  <FlaskConical className="w-4 h-4" strokeWidth={1.75} />
                  <span>Sandbox</span>
                </NavLink>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            {workspaceContext && (
              <Link
                href="/sandbox"
                className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-subtle)] transition-colors"
              >
                <FlaskConical className="w-4 h-4" strokeWidth={1.75} />
                <span>Sandbox</span>
              </Link>
            )}

            <Link
              href="/problems"
              title="Daily solved streak"
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[14px] font-medium text-[var(--ink-primary)]"
            >
              <Activity className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={2} />
              <span>{currentStreak}d streak</span>
            </Link>

            <ThemeToggle />

            {user ? (
              <div className="inline-flex items-center gap-2 h-9 pl-3 pr-2 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px]">
                <User className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
                <span className="font-medium text-[var(--ink-primary)] max-w-[120px] truncate">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={signOut}
                  title="Sign out"
                  className="p-1 rounded hover:bg-[var(--bg-surface-subtle)] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" strokeWidth={1.75} />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 h-9 px-3.5 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[14px] font-medium transition-colors cursor-pointer"
              >
                <span>Sign In</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {authModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-[8px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 mb-4">
              <div>
                <h2 className="text-[20px] font-semibold text-[var(--ink-primary)]">
                  Sign in to Sync Progress
                </h2>
                <p className="text-[15px] text-[var(--ink-muted)] mt-1 leading-relaxed">
                  Sync your code drafts, daily streaks, and solution notes with Neon Auth &
                  Serverless Postgres.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setAuthModalOpen(false)}
                className="p-1.5 rounded-[6px] text-[var(--ink-muted)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label className="block text-[14px] font-medium text-[var(--ink-primary)] mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  required
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Ada Lovelace"
                  className="w-full h-10 px-3.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[15px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-[14px] font-medium text-[var(--ink-primary)] mb-1.5">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="ada@analytical-engine.org"
                  className="w-full h-10 px-3.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[15px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(false)}
                  className="h-10 px-4 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-secondary)] hover:bg-[var(--bg-surface-subtle)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="h-10 px-4 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[14px] font-medium cursor-pointer disabled:opacity-60"
                >
                  {submitting ? "Connecting..." : "Continue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

function NavLink({
  href,
  active,
  children,
}: {
  href: string;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-2 h-9 px-3.5 rounded-[6px] text-[15px] font-medium transition-colors ${
        active
          ? "bg-[var(--accent-tint)] text-[var(--accent-primary)]"
          : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)] hover:bg-[var(--bg-surface-subtle)]"
      }`}
    >
      {children}
    </Link>
  );
}

export function DifficultyPill({ difficulty }: { difficulty: string }) {
  const norm = difficulty.toLowerCase();
  if (norm === "easy") {
    return (
      <span className="inline-flex items-center h-6 px-2.5 rounded-[4px] border border-[var(--accent-border)] bg-[var(--accent-tint)] text-[13px] font-medium text-[var(--accent-primary)] capitalize shrink-0">
        Easy
      </span>
    );
  }
  if (norm === "medium") {
    return (
      <span className="inline-flex items-center h-6 px-2.5 rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-surface-subtle)] text-[13px] font-medium text-[var(--ink-primary)] capitalize shrink-0">
        Medium
      </span>
    );
  }
  return (
    <span className="inline-flex items-center h-6 px-2.5 rounded-[4px] border-l-2 border-l-[var(--ink-primary)] border border-[var(--border-strong)] bg-[var(--bg-surface)] text-[13px] font-semibold text-[var(--ink-primary)] capitalize shrink-0">
      Hard
    </span>
  );
}
