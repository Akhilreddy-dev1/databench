"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useSearchParams } from "next/navigation";
import type { ProblemRecord } from "@/lib/types";
import type { SuiteExecutionResult, TrackId } from "@/lib/execution/types";
import { TopNav } from "@/components/layout/TopNav";
import { LeftInfoPane } from "@/components/workspace/LeftInfoPane";
import { MonacoCodePane } from "@/components/workspace/MonacoCodePane";
import { TestExecutionDrawer } from "@/components/workspace/TestExecutionDrawer";
import { useUserSession } from "@/components/layout/UserSessionProvider";
import { cancelActiveExecution, executeProblemSuite } from "@/lib/execution/workerSupervisor";

const TRACK_LABELS: Record<TrackId, string> = {
  numpy: "NumPy",
  pandas: "Pandas",
  sql: "SQL",
  "scikit-learn": "Scikit-learn",
};

interface WorkspaceShellProps {
  problem: ProblemRecord;
}

export function WorkspaceShell({ problem }: WorkspaceShellProps) {
  const searchParams = useSearchParams();
  const isDailyChallenge = searchParams.get("daily") === "1";

  const { progressMap, saveDraft, recordAttemptResult } = useUserSession();

  const [code, setCode] = useState<string>(problem.starterCode);
  const [draftStatus, setDraftStatus] = useState<string>("Ready");
  const [isRunning, setIsRunning] = useState(false);
  const [runtimeStatusText, setRuntimeStatusText] = useState("");
  const [result, setResult] = useState<SuiteExecutionResult | null>(null);
  const hydratedRef = useRef(false);
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Hydrate saved draft once from localStorage / Neon progress
  useEffect(() => {
    if (hydratedRef.current) return;
    const saved = progressMap[problem.slug]?.draftCode;
    if (saved && saved.trim().length > 0) {
      setCode(saved);
      setDraftStatus("Draft restored");
      hydratedRef.current = true;
    }
  }, [problem.slug, progressMap]);

  const handleCodeChange = useCallback(
    (nextVal: string) => {
      setCode(nextVal);
      setDraftStatus("Saving draft...");
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
      saveTimerRef.current = setTimeout(() => {
        saveDraft(problem.slug, nextVal);
        setDraftStatus("Saved locally");
      }, 400);
    },
    [problem.slug, saveDraft]
  );

  const handleReset = useCallback(() => {
    setCode(problem.starterCode);
    saveDraft(problem.slug, problem.starterCode);
    setDraftStatus("Reset to starter");
  }, [problem.slug, problem.starterCode, saveDraft]);

  const runSuite = useCallback(
    async (mode: "run" | "submit") => {
      if (isRunning) return;
      setIsRunning(true);
      setRuntimeStatusText(
        problem.track === "sql"
          ? "Starting DuckDB-Wasm analytical worker..."
          : "Loading Pyodide Python runtime (numpy, pandas, scikit-learn)..."
      );

      const casesToRun =
        mode === "run"
          ? problem.testCases.filter((tc) => !tc.isHidden)
          : problem.testCases;

      try {
        const suiteResult = await executeProblemSuite({
          track: problem.track,
          userCode: code,
          setupCode: problem.setupCode,
          entryFunctionOrVar: problem.entryFunctionOrVar,
          testCases: casesToRun,
          timeoutMs: 10_000,
          onProgress: (msg) => setRuntimeStatusText(msg),
        });

        setResult(suiteResult);

        if (mode === "submit") {
          await recordAttemptResult({
            slug: problem.slug,
            problemId: problem.id,
            code,
            passedAll: suiteResult.status === "accepted",
            runtimeMs: suiteResult.totalRuntimeMs,
            isDailyChallenge,
          });
        }
      } catch (err) {
        setResult({
          status: "runtime_error",
          passedCount: 0,
          totalCount: casesToRun.length,
          totalRuntimeMs: 0,
          stdout: "",
          errorMessage: err instanceof Error ? err.message : String(err),
          caseResults: [],
        });
      } finally {
        setIsRunning(false);
        setRuntimeStatusText("");
      }
    },
    [code, isDailyChallenge, isRunning, problem, recordAttemptResult]
  );

  const handleCancel = useCallback(() => {
    cancelActiveExecution(problem.track === "sql" ? "sql" : "python");
  }, [problem.track]);

  const visibleTestCases = problem.testCases.filter((tc) => !tc.isHidden);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopNav
        compact
        workspaceContext={{
          problemOrdinal: problem.ordinal,
          problemTitle: problem.title,
          trackLabel: TRACK_LABELS[problem.track],
          difficultyLabel: problem.difficulty,
        }}
      />

      <div className="flex-1 min-h-0 w-full overflow-hidden">
        <PanelGroup direction="horizontal" className="h-full w-full">
          {/* Left Pane: Problem Description, Schema, Hints, Editorial */}
          <Panel defaultSize={44} minSize={28} className="min-h-0 overflow-hidden">
            <LeftInfoPane problem={problem} />
          </Panel>

          <PanelResizeHandle className="w-[5px] bg-[var(--border-hairline)] hover:bg-[var(--accent-primary)] transition-colors cursor-col-resize" />

          {/* Right Pane: Top Monaco Editor + Bottom Test/Diff Drawer */}
          <Panel defaultSize={56} minSize={34} className="min-h-0 overflow-hidden">
            <PanelGroup direction="vertical" className="h-full w-full">
              <Panel defaultSize={56} minSize={24} className="min-h-0 overflow-hidden">
                <MonacoCodePane
                  language={problem.track === "sql" ? "sql" : "python"}
                  runtimeLabel={
                    problem.track === "sql"
                      ? "DuckDB SQL (WASM)"
                      : `Python 3.12 · ${TRACK_LABELS[problem.track]} (Pyodide)`
                  }
                  code={code}
                  draftSavedLabel={draftStatus}
                  onChange={handleCodeChange}
                  onReset={handleReset}
                  onRunShortcut={() => runSuite("run")}
                  onSubmitShortcut={() => runSuite("submit")}
                />
              </Panel>

              <PanelResizeHandle className="h-[5px] bg-[var(--border-hairline)] hover:bg-[var(--accent-primary)] transition-colors cursor-row-resize" />

              <Panel defaultSize={44} minSize={22} className="min-h-0 overflow-hidden">
                <TestExecutionDrawer
                  visibleTestCases={visibleTestCases}
                  result={result}
                  isRunning={isRunning}
                  runtimeStatusText={runtimeStatusText}
                  onRun={() => runSuite("run")}
                  onSubmit={() => runSuite("submit")}
                  onCancel={handleCancel}
                />
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
