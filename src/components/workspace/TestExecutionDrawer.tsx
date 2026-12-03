"use client";

import React, { useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  Play,
  Send,
  Square,
  Terminal,
  XCircle,
} from "lucide-react";
import type { ProblemTestCase } from "@/lib/types";
import type { SuiteExecutionResult } from "@/lib/execution/types";
import { SideBySideDiffTable } from "@/components/workspace/SideBySideDiffTable";

interface TestExecutionDrawerProps {
  visibleTestCases: ProblemTestCase[];
  result: SuiteExecutionResult | null;
  isRunning: boolean;
  runtimeStatusText: string;
  onRun: () => void;
  onSubmit: () => void;
  onCancel: () => void;
}

export function TestExecutionDrawer({
  visibleTestCases,
  result,
  isRunning,
  runtimeStatusText,
  onRun,
  onSubmit,
  onCancel,
}: TestExecutionDrawerProps) {
  const [activeTab, setActiveTab] = useState<"testcases" | "result">("testcases");
  const [selectedCaseIdx, setSelectedCaseIdx] = useState(0);

  // Switch automatically to Test Result when a run starts or finishes
  React.useEffect(() => {
    if (isRunning || result) {
      setActiveTab("result");
      if (result && result.caseResults.length > 0) {
        const firstFailIdx = result.caseResults.findIndex((c) => !c.passed);
        setSelectedCaseIdx(firstFailIdx >= 0 ? firstFailIdx : 0);
      }
    }
  }, [isRunning, result]);

  const activeCaseResult = result?.caseResults[selectedCaseIdx];
  const activeVisibleCase = visibleTestCases[Math.min(selectedCaseIdx, visibleTestCases.length - 1)];

  return (
    <div className="h-full w-full flex flex-col bg-[var(--bg-surface)] min-h-0 overflow-hidden">
      {/* Drawer Header & Execution Buttons */}
      <div className="h-12 shrink-0 px-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between gap-3">
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab("testcases")}
            className={`h-8 px-3 rounded-[5px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "testcases"
                ? "bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-hairline)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Testcases ({visibleTestCases.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("result")}
            className={`h-8 px-3 rounded-[5px] text-[13.5px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === "result"
                ? "bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-hairline)]"
                : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
            }`}
          >
            Test Result
          </button>
        </div>

        <div className="flex items-center gap-2">
          {isRunning ? (
            <button
              type="button"
              onClick={onCancel}
              className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[5px] border border-[var(--diff-mismatch-border)] bg-[var(--diff-mismatch-bg)] text-[13.5px] font-medium text-[var(--diff-mismatch-ink)] cursor-pointer"
            >
              <Square className="w-3.5 h-3.5 fill-current" />
              <span>Cancel Run</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={onRun}
                title="Run visible test cases (Ctrl+Enter)"
                className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-canvas)] text-[13.5px] font-medium text-[var(--ink-primary)] transition-colors cursor-pointer"
              >
                <Play className="w-3.5 h-3.5 text-[var(--accent-primary)]" strokeWidth={2} />
                <span>Run</span>
                <span className="hidden lg:inline font-mono text-[13px] text-[var(--ink-muted)] ml-1">
                  Ctrl+Enter
                </span>
              </button>

              <button
                type="button"
                onClick={onSubmit}
                title="Submit against all visible & hidden test cases (Ctrl+Shift+Enter)"
                className="inline-flex items-center gap-1.5 h-8 px-4 rounded-[5px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[13.5px] font-medium transition-colors cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={2} />
                <span>Submit</span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Scrollable Drawer Content */}
      <div className="flex-1 min-h-0 overflow-y-auto p-5">
        {activeTab === "testcases" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              {visibleTestCases.map((tc, idx) => (
                <button
                  key={tc.id}
                  type="button"
                  onClick={() => setSelectedCaseIdx(idx)}
                  className={`h-8 px-3 rounded-[5px] border text-[13.5px] font-medium cursor-pointer ${
                    selectedCaseIdx === idx
                      ? "border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                  }`}
                >
                  Case {tc.ordinal}: {tc.label}
                </button>
              ))}
            </div>

            {activeVisibleCase && (
              <div className="space-y-4">
                <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                  <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                    Test Input Fixture
                  </div>
                  <p className="text-[14.5px] text-[var(--ink-primary)] font-mono whitespace-pre-wrap">
                    {activeVisibleCase.visibleInputSummary ||
                      activeVisibleCase.caseSetupCode ||
                      "Uses default problem input dataset."}
                  </p>
                </div>

                {activeVisibleCase.visibleExpectedSummary && (
                  <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4">
                    <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-1.5">
                      Expected Target Summary
                    </div>
                    <p className="text-[14.5px] text-[var(--ink-primary)] font-mono whitespace-pre-wrap">
                      {activeVisibleCase.visibleExpectedSummary}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap items-center gap-4 text-[13.5px] text-[var(--ink-muted)] font-mono">
                  <span>Assertion: {activeVisibleCase.assertionType}</span>
                  <span>·</span>
                  <span>Row Order: {activeVisibleCase.checkOrder ? "Strict" : "Order-insensitive"}</span>
                  <span>·</span>
                  <span>Dtype Check: {activeVisibleCase.checkDtype ? "Strict" : "Relaxed"}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === "result" && (
          <div className="space-y-5">
            {isRunning ? (
              <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 flex items-center gap-3.5">
                <Loader2 className="w-5 h-5 text-[var(--accent-primary)] animate-spin shrink-0" />
                <div>
                  <div className="text-[15px] font-semibold text-[var(--ink-primary)]">
                    Executing in isolated Web Worker...
                  </div>
                  <div className="text-[14px] text-[var(--ink-muted)] mt-0.5">
                    {runtimeStatusText || "10-second hard timeout protection active."}
                  </div>
                </div>
              </div>
            ) : !result ? (
              <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 text-[15px] text-[var(--ink-muted)]">
                Press <span className="font-mono text-[var(--ink-primary)]">Run</span> (
                <span className="font-mono">Ctrl+Enter</span>) to test against visible cases or{" "}
                <span className="font-mono text-[var(--ink-primary)]">Submit</span> (
                <span className="font-mono">Ctrl+Shift+Enter</span>) to verify all hidden cases.
              </div>
            ) : (
              <>
                {/* Top Verdict Banner */}
                <div
                  className={`rounded-[6px] border p-4 flex flex-wrap items-center justify-between gap-3 ${
                    result.status === "accepted"
                      ? "border-[var(--accent-border)] bg-[var(--diff-match-bg)]"
                      : "border-[var(--diff-mismatch-border)] bg-[var(--diff-mismatch-bg)]"
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    {result.status === "accepted" ? (
                      <CheckCircle2
                        className="w-5 h-5 text-[var(--diff-match-ink)] shrink-0"
                        strokeWidth={2}
                      />
                    ) : result.status === "time_limit_exceeded" || result.status === "cancelled" ? (
                      <AlertTriangle
                        className="w-5 h-5 text-[var(--diff-mismatch-ink)] shrink-0"
                        strokeWidth={2}
                      />
                    ) : (
                      <XCircle
                        className="w-5 h-5 text-[var(--diff-mismatch-ink)] shrink-0"
                        strokeWidth={2}
                      />
                    )}
                    <div>
                      <div
                        className={`text-[16px] font-semibold ${
                          result.status === "accepted"
                            ? "text-[var(--diff-match-ink)]"
                            : "text-[var(--diff-mismatch-ink)]"
                        }`}
                      >
                        {result.status === "accepted"
                          ? "Accepted"
                          : result.status === "wrong_answer"
                          ? "Wrong Answer"
                          : result.status === "time_limit_exceeded"
                          ? "Time Limit Exceeded (10s Hard Timeout)"
                          : result.status === "cancelled"
                          ? "Execution Cancelled"
                          : "Runtime Error"}
                      </div>
                      <div className="text-[14px] text-[var(--ink-secondary)]">
                        {result.passedCount} / {result.totalCount} test cases passed
                      </div>
                    </div>
                  </div>

                  <div className="inline-flex items-center gap-1.5 font-mono text-[13.5px] text-[var(--ink-secondary)]">
                    <Clock className="w-4 h-4" strokeWidth={1.75} />
                    <span>{result.totalRuntimeMs} ms</span>
                  </div>
                </div>

                {/* Top-Level Error Traceback (Syntax / Timeout / Cancel) */}
                {result.errorMessage && (
                  <div className="rounded-[6px] border border-[var(--diff-mismatch-border)] bg-[var(--bg-canvas)] overflow-hidden">
                    <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center gap-2 text-[13.5px] font-semibold text-[var(--diff-mismatch-ink)]">
                      <Terminal className="w-4 h-4" />
                      <span>Execution Traceback</span>
                    </div>
                    <pre className="p-4 font-mono text-[13.5px] leading-relaxed text-[var(--ink-primary)] overflow-x-auto whitespace-pre-wrap">
                      {result.errorMessage}
                    </pre>
                  </div>
                )}

                {/* Per-Case Tabs */}
                {result.caseResults.length > 0 && (
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center gap-2">
                      {result.caseResults.map((cr, idx) => (
                        <button
                          key={cr.caseId}
                          type="button"
                          onClick={() => setSelectedCaseIdx(idx)}
                          className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[5px] border text-[13.5px] font-medium cursor-pointer ${
                            selectedCaseIdx === idx
                              ? "border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--ink-primary)]"
                              : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              cr.passed
                                ? "bg-[var(--accent-primary)]"
                                : "bg-[var(--diff-mismatch-border)]"
                            }`}
                          />
                          <span>
                            {cr.isHidden ? `Hidden Case ${cr.ordinal}` : `Case ${cr.ordinal}`}
                          </span>
                          <span className="font-mono text-[13px] text-[var(--ink-muted)]">
                            ({cr.runtimeMs}ms)
                          </span>
                        </button>
                      ))}
                    </div>

                    {activeCaseResult && (
                      <div className="space-y-4">
                        {activeCaseResult.errorMessage && (
                          <div className="rounded-[6px] border border-[var(--diff-mismatch-border)] bg-[var(--bg-canvas)] p-4 font-mono text-[13.5px] text-[var(--diff-mismatch-ink)] whitespace-pre-wrap overflow-x-auto">
                            {activeCaseResult.errorMessage}
                          </div>
                        )}

                        {activeCaseResult.diff && (
                          <SideBySideDiffTable diff={activeCaseResult.diff} />
                        )}

                        {activeCaseResult.stdout && activeCaseResult.stdout.trim().length > 0 && (
                          <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
                            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-semibold text-[var(--ink-secondary)]">
                              Standard Output
                            </div>
                            <pre className="p-4 font-mono text-[13.5px] text-[var(--ink-primary)] whitespace-pre-wrap overflow-x-auto">
                              {activeCaseResult.stdout}
                            </pre>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
