import React, { Suspense } from "react";
import { TopNav } from "@/components/layout/TopNav";
import { ProblemDirectoryClient } from "@/components/directory/ProblemDirectoryClient";
import { getAllProblemSummaries, getDailyProblemSummary } from "@/lib/catalog";

export default function ProblemsDirectoryPage() {
  const summaries = getAllProblemSummaries();
  const todayIso = new Date().toISOString().slice(0, 10);
  const dailyProblem = getDailyProblemSummary(todayIso);

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopNav />
      <Suspense
        fallback={
          <div className="max-w-7xl w-full mx-auto px-5 py-12 text-[15px] text-[var(--ink-muted)]">
            Loading problem directory...
          </div>
        }
      >
        <ProblemDirectoryClient
          problems={summaries}
          dailyProblem={dailyProblem}
          todayIso={todayIso}
        />
      </Suspense>
    </div>
  );
}
