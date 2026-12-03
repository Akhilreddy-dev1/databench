"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import {
  AlertCircle,
  Clock,
  Database,
  Loader2,
  Play,
  Square,
  Table2,
  Terminal,
} from "lucide-react";
import { TopNav } from "@/components/layout/TopNav";
import { MonacoCodePane } from "@/components/workspace/MonacoCodePane";
import { SANDBOX_DATASETS } from "@/lib/sandboxDatasets";
import type { SandboxExecutionResult } from "@/lib/execution/types";
import { cancelActiveExecution, executeSandboxCode } from "@/lib/execution/workerSupervisor";

export function SandboxShell() {
  const [selectedDatasetId, setSelectedDatasetId] = useState(SANDBOX_DATASETS[0].id);
  const [mode, setMode] = useState<"python" | "sql">("python");
  const [code, setCode] = useState<string>(SANDBOX_DATASETS[0].starterPython);
  const [isRunning, setIsRunning] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");
  const [result, setResult] = useState<SandboxExecutionResult | null>(null);

  const dataset =
    SANDBOX_DATASETS.find((d) => d.id === selectedDatasetId) ?? SANDBOX_DATASETS[0];

  const storageKey = `databench:sandbox:${dataset.id}:${mode}`;

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved) {
      setCode(saved);
    } else {
      setCode(mode === "python" ? dataset.starterPython : dataset.starterSql);
    }
    setResult(null);
  }, [dataset.id, dataset.starterPython, dataset.starterSql, mode, storageKey]);

  const handleCodeChange = useCallback(
    (next: string) => {
      setCode(next);
      try {
        window.localStorage.setItem(storageKey, next);
      } catch {
        // Ignore storage error
      }
    },
    [storageKey]
  );

  const handleReset = useCallback(() => {
    const starter = mode === "python" ? dataset.starterPython : dataset.starterSql;
    setCode(starter);
    window.localStorage.setItem(storageKey, starter);
  }, [dataset.starterPython, dataset.starterSql, mode, storageKey]);

  const handleRun = useCallback(async () => {
    if (isRunning) return;
    setIsRunning(true);
    setStatusMessage(
      mode === "sql"
        ? `Loading ${dataset.filename} into DuckDB-Wasm...`
        : `Loading ${dataset.filename} into Pyodide Python...`
    );

    try {
      const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
      const csvResp = await fetch(`${basePath}/datasets/${dataset.filename}`);
      if (!csvResp.ok) {
        throw new Error(`Could not load dataset ${basePath}/datasets/${dataset.filename}`);
      }
      const csvText = await csvResp.text();

      const execRes = await executeSandboxCode({
        mode,
        code,
        datasetCsvText: csvText,
        datasetVarOrTableName:
          mode === "python" ? dataset.pythonVarName : dataset.sqlTableName,
        timeoutMs: 10_000,
        onProgress: (msg) => setStatusMessage(msg),
      });
      setResult(execRes);
    } catch (err) {
      setResult({
        ok: false,
        runtimeMs: 0,
        stdout: "",
        errorMessage: err instanceof Error ? err.message : String(err),
      });
    } finally {
      setIsRunning(false);
      setStatusMessage("");
    }
  }, [code, dataset.filename, dataset.pythonVarName, dataset.sqlTableName, isRunning, mode]);

  const handleCancel = useCallback(() => {
    cancelActiveExecution(mode);
  }, [mode]);

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-[var(--bg-canvas)] text-[var(--ink-primary)]">
      <TopNav compact />

      <div className="flex-1 min-h-0 w-full overflow-hidden">
        <PanelGroup direction="horizontal" className="h-full w-full">
          {/* Left Dataset Explorer */}
          <Panel defaultSize={30} minSize={22} className="min-h-0 overflow-hidden">
            <div className="h-full flex flex-col bg-[var(--bg-surface)] border-r border-[var(--border-hairline)] overflow-hidden">
              <div className="h-11 shrink-0 px-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between">
                <span className="text-[14px] font-semibold text-[var(--ink-primary)]">
                  Preloaded Datasets
                </span>
                <span className="font-mono text-[13px] text-[var(--ink-muted)]">
                  {SANDBOX_DATASETS.length} tables
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-5">
                <div className="space-y-2.5">
                  {SANDBOX_DATASETS.map((ds) => {
                    const active = ds.id === dataset.id;
                    return (
                      <button
                        key={ds.id}
                        type="button"
                        onClick={() => setSelectedDatasetId(ds.id)}
                        className={`w-full text-left p-4 rounded-[6px] border transition-colors cursor-pointer ${
                          active
                            ? "border-[var(--accent-primary)] bg-[var(--accent-tint)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] hover:bg-[var(--bg-surface-subtle)]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[15px] font-semibold text-[var(--ink-primary)]">
                            {ds.name}
                          </span>
                          <span className="font-mono text-[13px] text-[var(--ink-muted)]">
                            {ds.rowsCount} x {ds.columnsCount}
                          </span>
                        </div>
                        <p className="text-[13.5px] text-[var(--ink-secondary)] mt-1 leading-relaxed">
                          {ds.description}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* Active Dataset Schema */}
                <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-[13.5px] font-semibold text-[var(--ink-primary)]">
                      {mode === "sql" ? (
                        <Database className="w-4 h-4 text-[var(--accent-primary)]" />
                      ) : (
                        <Table2 className="w-4 h-4 text-[var(--accent-primary)]" />
                      )}
                      <span>
                        {mode === "python" ? dataset.pythonVarName : dataset.sqlTableName}
                      </span>
                    </span>
                    <span className="text-[13px] text-[var(--ink-muted)]">Schema</span>
                  </div>
                  <div className="divide-y divide-[var(--border-hairline)]">
                    {dataset.columns.map((col) => (
                      <div
                        key={col.name}
                        className="px-4 py-2 flex items-center justify-between font-mono text-[13.5px]"
                      >
                        <span className="text-[var(--ink-primary)]">{col.name}</span>
                        <span className="text-[var(--ink-muted)]">{col.dtype}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </Panel>

          <PanelResizeHandle className="w-[5px] bg-[var(--border-hairline)] hover:bg-[var(--accent-primary)] transition-colors cursor-col-resize" />

          {/* Right Split: Editor + Live Output Table */}
          <Panel defaultSize={70} minSize={40} className="min-h-0 overflow-hidden">
            <PanelGroup direction="vertical" className="h-full w-full">
              <Panel defaultSize={56} minSize={25} className="min-h-0 overflow-hidden">
                <MonacoCodePane
                  language={mode}
                  runtimeLabel={
                    mode === "python"
                      ? `Sandbox · Python 3.12 (numpy, pandas, scikit-learn) · ${dataset.pythonVarName}`
                      : `Sandbox · DuckDB-Wasm SQL · ${dataset.sqlTableName}`
                  }
                  code={code}
                  onChange={handleCodeChange}
                  onReset={handleReset}
                  onRunShortcut={handleRun}
                  headerRightExtra={
                    <div className="inline-flex items-center rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-0.5">
                      <button
                        type="button"
                        onClick={() => setMode("python")}
                        className={`h-6 px-2.5 rounded-[4px] text-[13px] font-medium cursor-pointer ${
                          mode === "python"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                            : "text-[var(--ink-secondary)]"
                        }`}
                      >
                        Python
                      </button>
                      <button
                        type="button"
                        onClick={() => setMode("sql")}
                        className={`h-6 px-2.5 rounded-[4px] text-[13px] font-medium cursor-pointer ${
                          mode === "sql"
                            ? "bg-[var(--accent-primary)] text-[var(--accent-foreground)]"
                            : "text-[var(--ink-secondary)]"
                        }`}
                      >
                        SQL
                      </button>
                    </div>
                  }
                />
              </Panel>

              <PanelResizeHandle className="h-[5px] bg-[var(--border-hairline)] hover:bg-[var(--accent-primary)] transition-colors cursor-row-resize" />

              <Panel defaultSize={44} minSize={22} className="min-h-0 overflow-hidden">
                <div className="h-full w-full flex flex-col bg-[var(--bg-surface)] overflow-hidden">
                  <div className="h-12 shrink-0 px-4 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-[14px] font-semibold text-[var(--ink-primary)]">
                      <Terminal className="w-4 h-4 text-[var(--accent-primary)]" />
                      <span>Output Preview</span>
                      {result && (
                        <span className="inline-flex items-center gap-1 font-mono text-[13px] font-normal text-[var(--ink-muted)] ml-2">
                          <Clock className="w-3.5 h-3.5" />
                          {result.runtimeMs} ms
                        </span>
                      )}
                    </div>

                    <div>
                      {isRunning ? (
                        <button
                          type="button"
                          onClick={handleCancel}
                          className="inline-flex items-center gap-1.5 h-8 px-3.5 rounded-[5px] border border-[var(--diff-mismatch-border)] bg-[var(--diff-mismatch-bg)] text-[13.5px] font-medium text-[var(--diff-mismatch-ink)] cursor-pointer"
                        >
                          <Square className="w-3.5 h-3.5 fill-current" />
                          <span>Cancel Run</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={handleRun}
                          className="inline-flex items-center gap-1.5 h-8 px-4 rounded-[5px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[13.5px] font-medium cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" strokeWidth={2} />
                          <span>Run Sandbox (Ctrl+Enter)</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
                    {isRunning ? (
                      <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 flex items-center gap-3">
                        <Loader2 className="w-5 h-5 text-[var(--accent-primary)] animate-spin shrink-0" />
                        <span className="text-[15px] text-[var(--ink-secondary)]">
                          {statusMessage || "Running sandbox code..."}
                        </span>
                      </div>
                    ) : !result ? (
                      <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 text-[15px] text-[var(--ink-muted)] leading-relaxed">
                        In Python mode, assign a DataFrame or NumPy array to{" "}
                        <code className="font-mono text-[var(--ink-primary)]">result</code> to
                        render a formatted table preview, or use{" "}
                        <code className="font-mono text-[var(--ink-primary)]">print(...)</code> for
                        console output. In SQL mode, any <code className="font-mono">SELECT</code>{" "}
                        query renders directly below.
                      </div>
                    ) : (
                      <>
                        {result.errorMessage && (
                          <div className="rounded-[6px] border border-[var(--diff-mismatch-border)] bg-[var(--diff-mismatch-bg)] p-4 flex items-start gap-2.5 text-[14px] font-mono text-[var(--diff-mismatch-ink)] whitespace-pre-wrap">
                            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                            <span>{result.errorMessage}</span>
                          </div>
                        )}

                        {result.tablePreview && (
                          <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
                            <div className="px-4 py-2.5 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center justify-between text-[13.5px]">
                              <span className="font-semibold text-[var(--ink-primary)]">
                                {result.tablePreview.title}
                              </span>
                              <span className="font-mono text-[13px] text-[var(--ink-muted)]">
                                {result.tablePreview.shape[0]} rows x{" "}
                                {result.tablePreview.shape[1]} cols
                              </span>
                            </div>
                            <div className="overflow-x-auto">
                              <table className="w-full border-collapse text-left font-mono text-[13.5px]">
                                <thead>
                                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                                    {result.tablePreview.columns.map((col) => (
                                      <th
                                        key={col.name}
                                        className="py-2 px-3.5 border-r last:border-r-0 border-[var(--border-hairline)]"
                                      >
                                        <div className="font-semibold text-[var(--ink-primary)]">
                                          {col.name}
                                        </div>
                                        <div className="text-[13px] font-normal text-[var(--ink-muted)]">
                                          {col.dtype}
                                        </div>
                                      </th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {result.tablePreview.rows.map((r, rIdx) => (
                                    <tr
                                      key={rIdx}
                                      className="border-b last:border-b-0 border-[var(--border-hairline)]"
                                    >
                                      {result.tablePreview!.columns.map((col) => (
                                        <td
                                          key={col.name}
                                          className="py-2 px-3.5 border-r last:border-r-0 border-[var(--border-hairline)] text-[var(--ink-primary)]"
                                        >
                                          {r[col.name] ?? "NULL"}
                                        </td>
                                      ))}
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            </div>
                          </div>
                        )}

                        {result.stdout && result.stdout.trim().length > 0 && (
                          <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
                            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-semibold text-[var(--ink-secondary)]">
                              Standard Output
                            </div>
                            <pre className="p-4 font-mono text-[13.5px] text-[var(--ink-primary)] whitespace-pre-wrap overflow-x-auto">
                              {result.stdout}
                            </pre>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </Panel>
            </PanelGroup>
          </Panel>
        </PanelGroup>
      </div>
    </div>
  );
}
