"use client";

import React from "react";
import { Database, Grid, Table2 } from "lucide-react";
import type { SchemaPreviewPayload } from "@/lib/types";

interface SchemaPreviewTabProps {
  preview: SchemaPreviewPayload;
}

export function SchemaPreviewTab({ preview }: SchemaPreviewTabProps) {
  return (
    <div className="space-y-6">
      <div className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
        Live structural preview of the preloaded in-memory inputs available to your solution before
        each test case runs.
      </div>

      {preview.entities.map((entity) => (
        <div
          key={entity.name}
          className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] overflow-hidden"
        >
          <div className="px-4 py-3 bg-[var(--bg-surface-subtle)] border-b border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-2">
              {preview.kind === "sql_tables" ? (
                <Database className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
              ) : preview.kind === "ndarray" ? (
                <Grid className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
              ) : (
                <Table2 className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
              )}
              <span className="font-mono text-[14.5px] font-semibold text-[var(--ink-primary)]">
                {entity.name}
              </span>
            </div>

            {entity.shape && (
              <span className="font-mono text-[13px] text-[var(--ink-muted)]">
                shape: ({entity.shape.join(", ")})
              </span>
            )}
          </div>

          {entity.summary && (
            <div className="px-4 py-3 border-b border-[var(--border-hairline)] text-[14.5px] text-[var(--ink-secondary)]">
              {entity.summary}
            </div>
          )}

          {entity.columns && entity.columns.length > 0 && (
            <div className="p-4 border-b border-[var(--border-hairline)]">
              <div className="text-[13px] font-semibold uppercase tracking-wider text-[var(--ink-muted)] mb-2.5">
                Columns & Types
              </div>
              <div className="flex flex-wrap gap-2">
                {entity.columns.map((col) => (
                  <div
                    key={col.name}
                    className="inline-flex items-center gap-2 px-3 py-1 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-mono text-[13.5px]"
                  >
                    <span className="font-semibold text-[var(--ink-primary)]">{col.name}</span>
                    <span className="text-[var(--ink-muted)]">{col.dtype}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {entity.sampleRows && entity.sampleRows.length > 0 && (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left font-mono text-[13.5px]">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)]">
                    {Object.keys(entity.sampleRows[0]).map((key) => (
                      <th
                        key={key}
                        className="py-2.5 px-3.5 font-semibold border-r last:border-r-0 border-[var(--border-hairline)]"
                      >
                        {key}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entity.sampleRows.map((row, idx) => (
                    <tr
                      key={idx}
                      className="border-b last:border-b-0 border-[var(--border-hairline)]"
                    >
                      {Object.values(row).map((val, cIdx) => (
                        <td
                          key={cIdx}
                          className={`py-2 px-3.5 border-r last:border-r-0 border-[var(--border-hairline)] ${
                            val === null
                              ? "text-[var(--ink-muted)] italic"
                              : "text-[var(--ink-primary)]"
                          }`}
                        >
                          {val === null ? "NULL" : String(val)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
