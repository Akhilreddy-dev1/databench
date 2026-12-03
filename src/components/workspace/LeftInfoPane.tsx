"use client";

import React, { useState } from "react";
import { BookOpen, Database, ExternalLink, FileText, Lightbulb } from "lucide-react";
import type { ProblemRecord } from "@/lib/types";
import { MarkdownMathRenderer } from "@/components/workspace/MarkdownMathRenderer";
import { SchemaPreviewTab } from "@/components/workspace/SchemaPreviewTab";
import { EditorialDiscussionTab } from "@/components/workspace/EditorialDiscussionTab";

type LeftTab = "description" | "schema" | "hints" | "editorial";

interface LeftInfoPaneProps {
  problem: ProblemRecord;
}

export function LeftInfoPane({ problem }: LeftInfoPaneProps) {
  const [activeTab, setActiveTab] = useState<LeftTab>("description");
  const [revealedHints, setRevealedHints] = useState<number>(0);

  const tabs: Array<{ id: LeftTab; label: string; icon: React.ComponentType<{ className?: string; strokeWidth?: number }> }> = [
    { id: "description", label: "Description", icon: FileText },
    { id: "schema", label: "Schema / Preview", icon: Database },
    { id: "hints", label: `Hints (${problem.hints.length})`, icon: Lightbulb },
    { id: "editorial", label: "Editorial", icon: BookOpen },
  ];

  return (
    <div className="h-full w-full flex flex-col bg-[var(--bg-surface)] min-h-0 overflow-hidden">
      {/* Tab Strip */}
      <div className="h-11 shrink-0 px-3 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] flex items-center gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[5px] text-[13.5px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                active
                  ? "bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-hairline)]"
                  : "text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" strokeWidth={1.75} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Independent Scrollable Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-6">
        {activeTab === "description" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-[22px] font-semibold tracking-tight text-[var(--ink-primary)]">
                {String(problem.ordinal).padStart(3, "0")}. {problem.title}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-3">
                {problem.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center h-6 px-2.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[13px] font-medium text-[var(--ink-muted)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            <MarkdownMathRenderer content={problem.descriptionMd} />

            {/* Open-Source License Attribution */}
            <div className="pt-5 border-t border-[var(--border-hairline)] text-[13.5px] text-[var(--ink-muted)] flex flex-wrap items-center justify-between gap-2">
              <div>
                <span className="font-medium text-[var(--ink-secondary)]">Attribution:</span>{" "}
                {problem.attributionText} ({problem.license})
              </div>
              <a
                href={problem.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-[var(--accent-primary)] hover:underline font-medium"
              >
                <span>{problem.sourceRepo}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>
        )}

        {activeTab === "schema" && <SchemaPreviewTab preview={problem.schemaPreview} />}

        {activeTab === "hints" && (
          <div className="space-y-4">
            <p className="text-[15px] text-[var(--ink-secondary)] leading-relaxed">
              Reveal progressive hints one at a time if you get stuck on edge cases or
              vectorization.
            </p>

            {problem.hints.map((hint, idx) => {
              const isRevealed = idx < revealedHints;
              return (
                <div
                  key={idx}
                  className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[14px] font-semibold text-[var(--ink-primary)]">
                      Hint {idx + 1}
                    </span>
                    {!isRevealed && (
                      <button
                        type="button"
                        onClick={() => setRevealedHints(Math.max(revealedHints, idx + 1))}
                        className="h-8 px-3 rounded-[5px] border border-[var(--border-strong)] bg-[var(--bg-surface)] hover:bg-[var(--bg-surface-subtle)] text-[13.5px] font-medium text-[var(--ink-primary)] cursor-pointer"
                      >
                        Reveal Hint
                      </button>
                    )}
                  </div>
                  {isRevealed && (
                    <div className="mt-3 text-[15px] leading-relaxed text-[var(--ink-secondary)]">
                      <MarkdownMathRenderer content={hint} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {activeTab === "editorial" && (
          <EditorialDiscussionTab
            problemSlug={problem.slug}
            editorialMd={problem.editorialMd}
            solutionCode={problem.solutionCode}
            track={problem.track}
          />
        )}
      </div>
    </div>
  );
}
