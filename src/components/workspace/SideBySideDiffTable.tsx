"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2 } from "lucide-react";
import type { StructuredDiffPayload } from "@/lib/execution/types";

interface SideBySideDiffTableProps {
  diff: StructuredDiffPayload;
}

export function SideBySideDiffTable({ diff }: SideBySideDiffTableProps) {
  const [onlyMismatches, setOnlyMismatches] = useState(false);

  const visibleRows = onlyMismatches
    ? diff.rows.filter((r) => r.rowStatus !== "match")
    : diff.rows;

  const mismatchRowCount = diff.rows.filter((r) => r.rowStatus !== "match").length;

  return (
    <div className="space-y-4">
      {diff.diagnostics.length > 0 ? (
        <div className="rounded-[6px] border border-[var(--diff-mismatch-border)] bg-[var(--diff-mismatch-bg)] p-4 space-y-1.5">
          {diff.diagnostics.map((d, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 text-[14px] font-medium text-[var(--diff-mismatch-ink)] leading-relaxed"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-1" strokeWidth={2} />
              <span>{d.message}</span>
            </div>
          ))}
        </div>
      ) : (
        <div className="rounded-[6px] border border-[var(--accent-border)] bg-[var(--diff-match-bg)] p-3.5 flex items-center gap-2.5 text-[14px] font-medium text-[var(--diff-match-ink)]">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={2} />
          <span>
            All {diff.expectedShape[0]} rows and {diff.expectedShape[1]} columns matched expected
            schema and values.
          </span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-4 text-[13.5px] font-mono text-[var(--ink-secondary)]">
          <span>
            Your Shape: {diff.actualShape[0]} x {diff.actualShape[1]}
          </span>
          <span className="text-[var(--border-strong)]">|</span>
          <span>
            Expected Shape: {diff.expectedShape[0]} x {diff.expectedShape[1]}
          </span>
        </div>

        {mismatchRowCount > 0 && (
          <div className="inline-flex items-center rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] p-0.5">
            <button
              type="button"
              onClick={() => setOnlyMismatches(false)}
              className={`h-7 px-3 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
                !onlyMismatches
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              All Rows ({diff.rows.length})
            </button>
            <button
              type="button"
              onClick={() => setOnlyMismatches(true)}
              className={`h-7 px-3 rounded-[4px] text-[13px] font-medium transition-colors cursor-pointer ${
                onlyMismatches
                  ? "bg-[var(--bg-surface)] text-[var(--ink-primary)]"
                  : "text-[var(--ink-muted)] hover:text-[var(--ink-primary)]"
              }`}
            >
              Mismatched ({mismatchRowCount})
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-4 py-2.5 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
              Your Output
            </span>
            <span className="font-mono text-[13px] text-[var(--ink-muted)]">
              {diff.columns.actual.length} cols
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <th className="py-2 px-3 text-[var(--ink-muted)] font-medium border-r border-[var(--border-hairline)] w-14">
                    idx
                  </th>
                  {diff.columns.actual.map((col) => (
                    <th
                      key={col.name}
                      className={`py-2 px-3 border-r last:border-r-0 border-[var(--border-hairline)] ${
                        col.status !== "match"
                          ? "bg-[var(--diff-mismatch-bg)] text-[var(--diff-mismatch-ink)]"
                          : "text-[var(--ink-primary)]"
                      }`}
                    >
                      <div className="font-semibold">{col.name}</div>
                      <div className="text-[13px] font-normal opacity-80">{col.dtype}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => (
                  <tr
                    key={`${row.rowLabel}-${idx}`}
                    className="border-b last:border-b-0 border-[var(--border-hairline)]"
                  >
                    <td className="py-2 px-3 text-[var(--ink-muted)] border-r border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                      {row.rowLabel}
                    </td>
                    {row.actualCells === null ? (
                      <td
                        colSpan={Math.max(1, diff.columns.actual.length)}
                        className="py-2 px-3 bg-[var(--diff-mismatch-bg)] text-[var(--diff-mismatch-ink)] italic"
                      >
                        [Missing row in your output]
                      </td>
                    ) : (
                      diff.columns.actual.map((col) => {
                        const cell = row.actualCells?.[col.name];
                        const isBad =
                          row.mismatchedColumns.includes(col.name) || col.status !== "match";
                        return (
                          <td
                            key={col.name}
                            className={`py-2 px-3 border-r last:border-r-0 border-[var(--border-hairline)] ${
                              isBad
                                ? "bg-[var(--diff-mismatch-bg)] text-[var(--diff-mismatch-ink)] font-semibold"
                                : cell?.isNull
                                ? "text-[var(--ink-muted)] italic"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {cell ? cell.display : "-"}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden">
          <div className="px-4 py-2.5 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-hairline)] flex items-center justify-between">
            <span className="text-[13.5px] font-semibold text-[var(--ink-primary)]">
              Expected Output
            </span>
            <span className="font-mono text-[13px] text-[var(--ink-muted)]">
              {diff.columns.expected.length} cols
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-[13.5px]">
              <thead>
                <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                  <th className="py-2 px-3 text-[var(--ink-muted)] font-medium border-r border-[var(--border-hairline)] w-14">
                    idx
                  </th>
                  {diff.columns.expected.map((col) => (
                    <th
                      key={col.name}
                      className={`py-2 px-3 border-r last:border-r-0 border-[var(--border-hairline)] ${
                        col.status !== "match"
                          ? "bg-[var(--diff-match-bg)] text-[var(--diff-match-ink)]"
                          : "text-[var(--ink-primary)]"
                      }`}
                    >
                      <div className="font-semibold">{col.name}</div>
                      <div className="text-[13px] font-normal opacity-80">{col.dtype}</div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {visibleRows.map((row, idx) => (
                  <tr
                    key={`${row.rowLabel}-${idx}`}
                    className="border-b last:border-b-0 border-[var(--border-hairline)]"
                  >
                    <td className="py-2 px-3 text-[var(--ink-muted)] border-r border-[var(--border-hairline)] bg-[var(--bg-canvas)]">
                      {row.rowLabel}
                    </td>
                    {row.expectedCells === null ? (
                      <td
                        colSpan={Math.max(1, diff.columns.expected.length)}
                        className="py-2 px-3 text-[var(--ink-muted)] italic"
                      >
                        [Extra row not present in expected output]
                      </td>
                    ) : (
                      diff.columns.expected.map((col) => {
                        const cell = row.expectedCells?.[col.name];
                        const isHighlighted =
                          row.mismatchedColumns.includes(col.name) || col.status !== "match";
                        return (
                          <td
                            key={col.name}
                            className={`py-2 px-3 border-r last:border-r-0 border-[var(--border-hairline)] ${
                              isHighlighted
                                ? "bg-[var(--diff-match-bg)] text-[var(--diff-match-ink)] font-semibold"
                                : cell?.isNull
                                ? "text-[var(--ink-muted)] italic"
                                : "text-[var(--ink-primary)]"
                            }`}
                          >
                            {cell ? cell.display : "-"}
                          </td>
                        );
                      })
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {diff.truncatedRowCount > 0 && (
        <div className="text-[13.5px] text-[var(--ink-muted)]">
          Showing top {diff.rows.length} rows (mismatches prioritized). {diff.truncatedRowCount}{" "}
          additional rows omitted.
        </div>
      )}
    </div>
  );
}
