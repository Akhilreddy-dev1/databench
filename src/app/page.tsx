import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { getAllProblemSummaries } from "@/lib/catalog";

export default function LandingPage() {
  const summaries = getAllProblemSummaries();

  const tracks = [
    {
      id: "numpy",
      name: "NumPy",
      source: "rougier/numpy-100 (MIT)",
      topics: "Indexing, broadcasting, strided slicing, linear algebra, reductions",
    },
    {
      id: "pandas",
      name: "Pandas",
      source: "100-pandas-puzzles & pandas_exercises (BSD/MIT)",
      topics: "GroupBy, merges, rolling windows, reshaping, time series, cleaning",
    },
    {
      id: "sql",
      name: "SQL",
      source: "pgexercises & analytical SQL sets (CC-BY-SA)",
      topics: "Joins, CTEs, window functions, cohort retention, DuckDB analytics",
    },
    {
      id: "scikit-learn",
      name: "Scikit-learn",
      source: "scikit-learn User Guide (BSD-3-Clause)",
      topics: "Preprocessing, ColumnTransformer, pipelines, cross-validation, metrics",
    },
  ].map((t) => {
    const items = summaries.filter((p) => p.track === t.id);
    return {
      ...t,
      total: items.length,
      easy: items.filter((p) => p.difficulty === "easy").length,
      medium: items.filter((p) => p.difficulty === "medium").length,
      hard: items.filter((p) => p.difficulty === "hard").length,
    };
  });

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-base)] text-[var(--text-primary)]">
      <TopNav />

      <main className="flex-1">
        {/* Asymmetric Hero (No eyebrow kickers, no gradients, no static preview clutter) */}
        <section className="max-w-7xl mx-auto px-6 pt-16 pb-16 md:pt-24 md:pb-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-end">
            <div className="lg:col-span-8">
              <h1 className="text-[40px] sm:text-[50px] md:text-[56px] font-semibold tracking-[-0.03em] leading-[1.08] text-[var(--text-primary)]">
                Practice NumPy, Pandas, SQL, and Scikit-learn directly in your browser.
              </h1>

              <p className="mt-6 text-[17px] leading-[1.68] text-[var(--text-secondary)] max-w-2xl">
                Write real data manipulation code, analytical queries, and leakage-free ML
                pipelines against verified test suites. Execution runs locally inside Pyodide and
                DuckDB WebAssembly workers with side-by-side DataFrame and table diffs.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link
                  href="/problems"
                  className="btn-primary inline-flex items-center gap-2 h-11 px-5 rounded-[6px] text-[15px] font-medium"
                >
                  <span>Start Practicing</span>
                  <ArrowRight className="w-4 h-4" strokeWidth={2} />
                </Link>

                <Link
                  href="/sandbox"
                  className="inline-flex items-center gap-2 h-11 px-5 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)] text-[var(--text-primary)] text-[15px] font-medium transition-colors"
                >
                  <span>Open Data Sandbox</span>
                </Link>
              </div>
            </div>

            {/* Grounded Specification Ledger */}
            <div className="lg:col-span-4 rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-surface)] divide-y divide-[var(--border-subtle)]">
              <div className="px-5 py-3.5 flex items-center justify-between text-[14px]">
                <span className="text-[var(--text-secondary)]">Verified Challenges</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  {summaries.length}
                </span>
              </div>
              <div className="px-5 py-3.5 flex items-center justify-between text-[14px]">
                <span className="text-[var(--text-secondary)]">Python Runtime</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  Pyodide 3.12 (WASM)
                </span>
              </div>
              <div className="px-5 py-3.5 flex items-center justify-between text-[14px]">
                <span className="text-[var(--text-secondary)]">SQL Engine</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  DuckDB-Wasm
                </span>
              </div>
              <div className="px-5 py-3.5 flex items-center justify-between text-[14px]">
                <span className="text-[var(--text-secondary)]">Execution Cost</span>
                <span className="font-mono font-medium text-[var(--text-primary)]">
                  $0 · In-Browser
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Structured Curriculum Index Table */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <h2 className="text-[28px] md:text-[32px] font-semibold tracking-[-0.02em] text-[var(--text-primary)]">
                Four tracks, structured by topic and difficulty.
              </h2>
              <Link
                href="/problems"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[var(--text-primary)] hover:opacity-80 transition-opacity"
              >
                <span>Browse all {summaries.length} problems</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="rounded-[6px] border border-[var(--border-subtle)] bg-[var(--bg-base)] overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] text-[13.5px] font-medium text-[var(--text-secondary)]">
                      <th className="py-3.5 px-5 w-40">Track</th>
                      <th className="py-3.5 px-4 w-28">Problems</th>
                      <th className="py-3.5 px-4 w-44">Easy / Med / Hard</th>
                      <th className="py-3.5 px-4">Core Topics</th>
                      <th className="py-3.5 px-5 w-36 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {tracks.map((track) => (
                      <tr
                        key={track.id}
                        className="hover:bg-[var(--bg-surface)] transition-colors"
                      >
                        <td className="py-4 px-5">
                          <div className="text-[16px] font-semibold text-[var(--text-primary)]">
                            {track.name}
                          </div>
                          <div className="text-[13px] font-mono text-[var(--text-secondary)] mt-0.5">
                            {track.source}
                          </div>
                        </td>
                        <td className="py-4 px-4 font-mono text-[14.5px] text-[var(--text-primary)]">
                          {track.total}
                        </td>
                        <td className="py-4 px-4 font-mono text-[14px] text-[var(--text-secondary)]">
                          {track.easy} / {track.medium} / {track.hard}
                        </td>
                        <td className="py-4 px-4 text-[14.5px] text-[var(--text-secondary)]">
                          {track.topics}
                        </td>
                        <td className="py-4 px-5 text-right">
                          <Link
                            href={`/problems?track=${track.id}`}
                            className="inline-flex items-center gap-1.5 text-[14px] font-medium text-[var(--text-primary)] hover:opacity-75 transition-opacity"
                          >
                            <span>Open</span>
                            <ArrowRight className="w-4 h-4" />
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* Asymmetric Engineering Details Section */}
        <section className="border-t border-[var(--border-subtle)] bg-[var(--bg-base)]">
          <div className="max-w-7xl mx-auto px-6 py-16 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <h2 className="text-[26px] md:text-[30px] font-semibold tracking-[-0.02em] leading-snug text-[var(--text-primary)]">
                Built for deterministic grading and fast iteration.
              </h2>
              <p className="mt-4 text-[15.5px] leading-relaxed text-[var(--text-secondary)]">
                No backend containers to warm up and no rate limits. Every exercise is verified
                against deterministic fixtures before publishing.
              </p>
            </div>

            <div className="lg:col-span-7 divide-y divide-[var(--border-subtle)] border-t border-b border-[var(--border-subtle)]">
              <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-4 text-[15px] font-semibold text-[var(--text-primary)]">
                  Cell-by-cell diffs
                </div>
                <div className="sm:col-span-8 text-[15px] text-[var(--text-secondary)] leading-relaxed">
                  Failing DataFrames, NumPy arrays, and SQL result sets render side-by-side with
                  exact shape, dtype, column, and row mismatch highlights.
                </div>
              </div>

              <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-4 text-[15px] font-semibold text-[var(--text-primary)]">
                  Isolated Web Workers
                </div>
                <div className="sm:col-span-8 text-[15px] text-[var(--text-secondary)] leading-relaxed">
                  Code executes off the main UI thread with a hard 10-second timeout and instant
                  worker termination so infinite loops never freeze your browser.
                </div>
              </div>

              <div className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2">
                <div className="sm:col-span-4 text-[15px] font-semibold text-[var(--text-primary)]">
                  Open Data Sandbox
                </div>
                <div className="sm:col-span-8 text-[15px] text-[var(--text-secondary)] leading-relaxed">
                  Explore preloaded E-Commerce, Titanic, Iris, and SaaS telemetry datasets freely
                  in Python or DuckDB SQL without leaving the browser.
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-6 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[var(--text-secondary)]">
          <div>DataBench · Open-Source Data Science & ML Practice</div>
          <div className="flex items-center gap-6">
            <Link href="/problems" className="hover:text-[var(--text-primary)]">
              Problem Directory
            </Link>
            <Link href="/sandbox" className="hover:text-[var(--text-primary)]">
              Data Sandbox
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
