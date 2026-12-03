"use client";

import React, { useEffect, useState } from "react";
import { ArrowUp, MessageSquare, Plus } from "lucide-react";
import type { DiscussionPost } from "@/lib/types";
import { MarkdownMathRenderer } from "@/components/workspace/MarkdownMathRenderer";
import { useUserSession } from "@/components/layout/UserSessionProvider";

interface EditorialDiscussionTabProps {
  problemSlug: string;
  editorialMd: string;
  solutionCode: string;
  track: string;
}

const APPROACH_OPTIONS = [
  "Vectorized",
  "Window Function",
  "GroupBy & Transform",
  "Pipeline & ColumnTransformer",
  "CTE & Join",
  "Broadcasting",
];

export function EditorialDiscussionTab({
  problemSlug,
  editorialMd,
  solutionCode,
  track,
}: EditorialDiscussionTabProps) {
  const { user } = useUserSession();
  const [posts, setPosts] = useState<DiscussionPost[]>([]);
  const [showSolution, setShowSolution] = useState(false);
  const [composerOpen, setComposerOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [approachTag, setApproachTag] = useState(APPROACH_OPTIONS[0]);
  const [complexityNote, setComplexityNote] = useState("");
  const [bodyMd, setBodyMd] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const storageKey = `databench:discussions:${problemSlug}`;

  useEffect(() => {
    const load = async () => {
      try {
        const res = await fetch(`/api/discussions?slug=${encodeURIComponent(problemSlug)}`);
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.posts)) {
            setPosts(data.posts);
            return;
          }
        }
      } catch {
        // Fallback to localStorage notes
      }
      try {
        const raw = window.localStorage.getItem(storageKey);
        if (raw) setPosts(JSON.parse(raw));
      } catch {
        // Ignore
      }
    };
    load();
  }, [problemSlug, storageKey]);

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !bodyMd.trim()) return;
    setSubmitting(true);

    const optimistic: DiscussionPost = {
      id: `note_${Date.now()}`,
      problemSlug,
      userId: user?.id ?? "guest",
      authorName: user?.name ?? "Community Contributor",
      title: title.trim(),
      approachTag,
      complexityNote: complexityNote.trim() || "O(N) vectorized pass",
      bodyMd: bodyMd.trim(),
      upvotesCount: 1,
      upvotedByMe: true,
      createdAt: new Date().toISOString(),
    };

    try {
      const res = await fetch("/api/discussions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(optimistic),
      });
      if (res.ok) {
        const data = await res.json();
        const created = data.post ?? optimistic;
        setPosts((prev) => {
          const next = [created, ...prev];
          window.localStorage.setItem(storageKey, JSON.stringify(next));
          return next;
        });
      } else {
        setPosts((prev) => {
          const next = [optimistic, ...prev];
          window.localStorage.setItem(storageKey, JSON.stringify(next));
          return next;
        });
      }
    } catch {
      setPosts((prev) => {
        const next = [optimistic, ...prev];
        window.localStorage.setItem(storageKey, JSON.stringify(next));
        return next;
      });
    }

    setTitle("");
    setComplexityNote("");
    setBodyMd("");
    setComposerOpen(false);
    setSubmitting(false);
  };

  const handleToggleUpvote = async (postId: string) => {
    setPosts((prev) => {
      const next = prev
        .map((p) => {
          if (p.id !== postId) return p;
          const toggled = !p.upvotedByMe;
          return {
            ...p,
            upvotedByMe: toggled,
            upvotesCount: Math.max(0, p.upvotesCount + (toggled ? 1 : -1)),
          };
        })
        .sort((a, b) => b.upvotesCount - a.upvotesCount);
      window.localStorage.setItem(storageKey, JSON.stringify(next));
      return next;
    });

    fetch("/api/discussions/upvote", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ discussionId: postId, userId: user?.id ?? "guest" }),
    }).catch(() => {});
  };

  return (
    <div className="space-y-8">
      {/* Official Editorial */}
      <section className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-[18px] font-semibold text-[var(--ink-primary)]">
            Official Editorial
          </h3>
          <button
            type="button"
            onClick={() => setShowSolution((s) => !s)}
            className="h-8 px-3 rounded-[5px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] hover:bg-[var(--bg-canvas)] text-[13.5px] font-medium text-[var(--ink-primary)] cursor-pointer"
          >
            {showSolution ? "Hide Reference Solution" : "Reveal Reference Solution"}
          </button>
        </div>

        <MarkdownMathRenderer content={editorialMd} />

        {showSolution && (
          <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] overflow-hidden">
            <div className="px-4 py-2 border-b border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-mono text-[var(--ink-muted)]">
              Verified Reference Solution ({track === "sql" ? "DuckDB SQL" : "Python 3.12"})
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-[13.5px] leading-relaxed text-[var(--ink-primary)]">
              <code>{solutionCode}</code>
            </pre>
          </div>
        )}
      </section>

      {/* Community Solution Notes & Discussion */}
      <section className="pt-6 border-t border-[var(--border-hairline)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[var(--accent-primary)]" strokeWidth={1.75} />
            <h3 className="text-[18px] font-semibold text-[var(--ink-primary)]">
              Community Notes & Approaches ({posts.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => setComposerOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[14px] font-medium cursor-pointer"
          >
            <Plus className="w-4 h-4" strokeWidth={2} />
            <span>Share Approach</span>
          </button>
        </div>

        {composerOpen && (
          <form
            onSubmit={handleCreatePost}
            className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-5 space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[13.5px] font-medium text-[var(--ink-primary)] mb-1">
                  Title
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Zero-copy broadcasting approach"
                  className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14.5px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                />
              </div>
              <div>
                <label className="block text-[13.5px] font-medium text-[var(--ink-primary)] mb-1">
                  Approach Tag
                </label>
                <select
                  value={approachTag}
                  onChange={(e) => setApproachTag(e.target.value)}
                  className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
                >
                  {APPROACH_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[13.5px] font-medium text-[var(--ink-primary)] mb-1">
                Complexity / Vectorization Note
              </label>
              <input
                type="text"
                value={complexityNote}
                onChange={(e) => setComplexityNote(e.target.value)}
                placeholder="e.g., O(N log N) single sort + vectorized transform, no apply()"
                className="w-full h-10 px-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14.5px] text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div>
              <label className="block text-[13.5px] font-medium text-[var(--ink-primary)] mb-1">
                Explanation & Code (Markdown supported)
              </label>
              <textarea
                required
                rows={5}
                value={bodyMd}
                onChange={(e) => setBodyMd(e.target.value)}
                placeholder="Explain why your vectorized or SQL approach handles edge cases cleanly..."
                className="w-full p-3 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14.5px] font-mono text-[var(--ink-primary)] focus:outline-none focus:border-[var(--accent-primary)]"
              />
            </div>

            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setComposerOpen(false)}
                className="h-9 px-3.5 rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[14px] font-medium text-[var(--ink-secondary)] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="h-9 px-4 rounded-[6px] bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-[var(--accent-foreground)] text-[14px] font-medium cursor-pointer"
              >
                {submitting ? "Posting..." : "Post Note"}
              </button>
            </div>
          </form>
        )}

        {posts.length === 0 ? (
          <div className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-6 text-[15px] text-[var(--ink-muted)]">
            No community notes yet for this challenge. Share your vectorized approach or SQL
            optimization above.
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-[6px] border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 space-y-3"
              >
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <h4 className="text-[16px] font-semibold text-[var(--ink-primary)]">
                      {post.title}
                    </h4>
                    <div className="flex flex-wrap items-center gap-2 mt-1.5 text-[13.5px] text-[var(--ink-muted)]">
                      <span className="font-medium text-[var(--ink-secondary)]">
                        {post.authorName}
                      </span>
                      <span>·</span>
                      <span className="px-2 py-0.5 rounded-[4px] border border-[var(--border-hairline)] bg-[var(--bg-surface-subtle)] text-[13px] font-medium text-[var(--ink-secondary)]">
                        {post.approachTag}
                      </span>
                      {post.complexityNote && (
                        <>
                          <span>·</span>
                          <span className="font-mono text-[13px]">{post.complexityNote}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleToggleUpvote(post.id)}
                    className={`inline-flex items-center gap-1.5 h-8 px-3 rounded-[5px] border text-[13.5px] font-medium transition-colors cursor-pointer shrink-0 ${
                      post.upvotedByMe
                        ? "border-[var(--accent-primary)] bg-[var(--accent-tint)] text-[var(--accent-primary)]"
                        : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--ink-secondary)] hover:text-[var(--ink-primary)]"
                    }`}
                  >
                    <ArrowUp className="w-3.5 h-3.5" strokeWidth={2} />
                    <span>{post.upvotesCount}</span>
                  </button>
                </div>

                <MarkdownMathRenderer content={post.bodyMd} />
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
