import React, { Suspense } from "react";
import { notFound } from "next/navigation";
import { getAllProblemSummaries, getProblemBySlug } from "@/lib/catalog";
import { WorkspaceShell } from "@/components/workspace/WorkspaceShell";

export function generateStaticParams() {
  return getAllProblemSummaries().map((p) => ({ slug: p.slug }));
}

export default async function ProblemWorkspacePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const problem = getProblemBySlug(slug);
  if (!problem) {
    notFound();
  }

  return (
    <Suspense
      fallback={
        <div className="h-screen w-screen flex items-center justify-center bg-[var(--bg-canvas)] text-[15px] text-[var(--ink-muted)]">
          Loading workspace...
        </div>
      }
    >
      <WorkspaceShell problem={problem} />
    </Suspense>
  );
}
