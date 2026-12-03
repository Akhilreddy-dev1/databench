import generatedCatalog from "@/data/generatedCatalog.json";
import type { ProblemRecord, ProblemSummary } from "@/lib/types";

const ALL_PROBLEMS = generatedCatalog as unknown as ProblemRecord[];

export function getAllProblems(): ProblemRecord[] {
  return ALL_PROBLEMS;
}

export function getAllProblemSummaries(): ProblemSummary[] {
  return ALL_PROBLEMS.map((p) => ({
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
  return ALL_PROBLEMS.find((p) => p.slug === slug);
}

export function getDailyProblemSummary(utcDateIso: string): ProblemSummary {
  const summaries = getAllProblemSummaries();
  let hash = 0;
  for (let i = 0; i < utcDateIso.length; i++) {
    hash = (hash * 31 + utcDateIso.charCodeAt(i)) >>> 0;
  }
  return summaries[hash % summaries.length];
}
