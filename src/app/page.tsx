import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Database,
  FlaskConical,
  Grid,
  Layers,
  Scale,
  Table2,
  Zap,
} from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { WorkspacePreviewCard } from "@/components/landing/WorkspacePreviewCard";
import { getAllProblemSummaries } from "@/lib/catalog";

export default function LandingPage() {
  const summaries = getAllProblemSummaries();
  const counts = {
    numpy: summaries.filter((p) => p.track === "numpy").length,
    pandas: summaries.filter((p) => p.track === "pandas").length,
    sql: summaries.filter((p) => p.track === "sql").length,
    "scikit-learn": summaries.filter((p) => p.track === "scikit-learn").length,
  };

  const tracks = [
    {
      id: "numpy",
      name: "NumPy",
      icon: Grid,
      count: counts.numpy,
      topics: "Indexing · Broadcasting · Vectorization · Linear Algebra",
      description:
        "Replace slow Python loops with strided array operations, boolean masks, reductions, and numerically stable matrix math.",
    },
    {
      id: "pandas",
      name: "Pandas",
      icon: Table2,
      count: counts.pandas,
      topics: "GroupBy · Joins · Reshaping · Time Series · Cleaning",
      description:
        "Transform messy tabular datasets using multi-key merges, rolling windows, pivot tables, and missing-data strategies.",
    },
    {
      id: "sql",
      name: "SQL",
      icon: Database,
      count: counts.sql,
      topics: "Joins · CTEs · Window Functions · Cohort Analytics",
      description:
        "Write analytical queries against relational schemas in DuckDB-Wasm with instant row, column, and aggregate verification.",
    },
    {
      id: "scikit-learn",
      name: "Scikit-learn",
      icon: Cpu,
      count: counts["scikit-learn"],
      topics: "Preprocessing · ColumnTransformer · Pipelines · Metrics",
      description:
        "Build leakage-free ML pipelines, custom transformers, stratified evaluators, and calibrated classifiers.",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopNav />

      <main className="flex-1">
        {/* Editorial Hero */}
        <section className="max-w-7xl mx-auto px-5 pt-16 pb-14 md:pt-24 md:pb-16">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 h-7 px-3 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[13px] font-medium text-[var(--ink-secondary)] mb-6">
              <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)]" />
              <span>Open-Source Data Science & ML Practice Environment</span>
            </div>

            <h1 className="text-[38px] sm:text-[48px] md:text-[54px] font-semibold tracking-[-0.03em] leading-[1.1] text-[var(--ink-primary)]">
              Sharpen data manipulation, SQL analytics, and ML pipelines in your browser.
            </h1>

            <p className="mt-6 text-[17px] md:text-[18px] leading-[1.65] text-[var(--ink-secondary)] max-w-2xl">
              Practice curated exercises sourced from permissive open-source repositories across{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">NumPy</strong>,{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">Pandas</strong>,{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">SQL</strong>, and{" "}
              <strong className="font-semibold text-[var(--ink-primary)]">Scikit-learn</strong>.
              Powered by Pyodide and DuckDB Web Workers with structured cell-by-cell output diffs.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                href="/problems"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[15px] font-medium transition-colors"
              >
                <span>Start Practicing</span>
                <ArrowRight className="w-4 h-4" strokeWidth={2} />
              </Link>

              <Link
                href="/sandbox"
                className="inline-flex items-center gap-2 h-12 px-6 rounded-[6px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[var(--ink-primary)] text-[15px] font-medium transition-colors"
              >
                <FlaskConical className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
                <span>Open Data Sandbox</span>
              </Link>
            </div>
          </div>

          {/* Interactive Split-Pane Workspace Preview */}
          <div className="mt-14">
            <WorkspacePreviewCard />
          </div>
        </section>

        {/* Four Core Tracks Overview */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
          <div className="max-w-7xl mx-auto px-5 py-16 md:py-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
              <div>
                <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--accent-primary)] mb-2">
                  Structured Curriculum
                </div>
                <h2 className="text-[28px] md:text-[32px] font-semibold tracking-[-0.02em] text-[var(--ink-primary)]">
                  Four Disciplines. One Unified Workbench.
                </h2>
              </div>
              <Link
                href="/problems"
                className="inline-flex items-center gap-1.5 text-[15px] font-medium text-[var(--accent-primary)] hover:underline"
              >
                <span>Browse full problem directory ({summaries.length} challenges)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 border-t border-l border-[var(--border-hairline)]">
              {tracks.map((track) => {
                const Icon = track.icon;
                return (
                  <Link
                    key={track.id}
                    href={`/problems?track=${track.id}`}
                    className="group p-6 border-r border-b border-[var(--border-hairline)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] transition-colors flex flex-col justify-between gap-6"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-5">
                        <div className="w-10 h-10 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-center text-[var(--accent-primary)]">
                          <Icon className="w-5 h-5" strokeWidth={1.75} />
                        </div>
                        <span className="font-mono text-[13px] font-medium text-[var(--ink-muted)]">
                          {track.count} problems
                        </span>
                      </div>

                      <h3 className="text-[20px] font-semibold text-[var(--ink-primary)] mb-2">
                        {track.name}
                      </h3>
                      <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)] mb-4">
                        {track.description}
                      </p>
                    </div>

                    <div className="pt-4 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                      <span className="text-[13px] text-[var(--ink-muted)] leading-snug">
                        {track.topics}
                      </span>
                      <ArrowRight className="w-4 h-4 text-[var(--accent-primary)] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>

        {/* Engineering & Pedagogy Principles */}
        <section className="border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
          <div className="max-w-7xl mx-auto px-5 py-16 md:py-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <Layers className="w-5 h-5 text-[var(--accent-primary)] mb-4" strokeWidth={1.75} />
                <h3 className="text-[18px] font-semibold text-[var(--ink-primary)] mb-2">
                  Structured Cell-by-Cell Diffs
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Never squint at raw terminal tracebacks. Mismatched DataFrames, NumPy arrays, and
                  SQL result sets render side-by-side with exact row, column, and dtype diagnostics.
                </p>
              </div>

              <div className="p-6 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <Zap className="w-5 h-5 text-[var(--accent-primary)] mb-4" strokeWidth={1.75} />
                <h3 className="text-[18px] font-semibold text-[var(--ink-primary)] mb-2">
                  Isolated Browser Web Workers
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Pyodide and DuckDB-Wasm execute locally in dedicated worker threads with hard
                  10-second timeouts, instant cancellation, and automatic draft persistence.
                </p>
              </div>

              <div className="p-6 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)]">
                <Scale className="w-5 h-5 text-[var(--accent-primary)] mb-4" strokeWidth={1.75} />
                <h3 className="text-[18px] font-semibold text-[var(--ink-primary)] mb-2">
                  Permissive Open-Source Attribution
                </h3>
                <p className="text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                  Every challenge is adapted from community classics including{" "}
                  <code className="font-mono text-[13.5px]">numpy-100</code>,{" "}
                  <code className="font-mono text-[13.5px]">100-pandas-puzzles</code>,{" "}
                  <code className="font-mono text-[13.5px]">pandas_exercises</code>, and{" "}
                  <code className="font-mono text-[13.5px]">scikit-learn</code> with full license
                  credits.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[var(--border-hairline)] bg-[var(--bg-surface)]">
        <div className="max-w-7xl mx-auto px-5 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[14px] text-[var(--ink-muted)]">
          <div>DataBench · Open-Source Data Science & ML Practice Workbench</div>
          <div className="flex items-center gap-6">
            <Link href="/problems" className="hover:text-[var(--ink-primary)]">
              Problem Directory
            </Link>
            <Link href="/sandbox" className="hover:text-[var(--ink-primary)]">
              Interactive Sandbox
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
