import { PROBLEMS_CATALOG } from "@/data/problemsCatalog";
import type { ProblemRecord, ProblemSummary } from "@/lib/types";

export function getAllProblems(): ProblemRecord[] {
  return PROBLEMS_CATALOG;
}

export function getAllProblemSummaries(): ProblemSummary[] {
  return PROBLEMS_CATALOG.map((p) => ({
    id: p.id,
    slug: p.slug,
    ordinal: p.ordinal,
    title: p.title,
    track: p.track,
    difficulty: p.difficulty,
    complexityScore: p.complexityScore,
    tags: p.tags,
    sourceRepo: p.sourceRepo,
    license: p.license,
  }));
}

export function getProblemBySlug(slug: string): ProblemRecord | undefined {
  return PROBLEMS_CATALOG.find((p) => p.slug === slug);
}

/**
 * Deterministic UTC daily problem selector so every visitor sees the same
 * "Daily Data Problem" on a given UTC calendar day even without a DB round-trip.
 */
export function getDailyProblemSummary(utcDateIso: string): ProblemSummary {
  const summaries = getAllProblemSummaries();
  let hash = 0;
  for (let i = 0; i < utcDateIso.length; i++) {
    hash = (hash * 31 + utcDateIso.charCodeAt(i)) >>> 0;
  }
  return summaries[hash % summaries.length];
}
