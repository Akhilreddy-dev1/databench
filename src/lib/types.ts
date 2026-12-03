import type {
  AssertionType,
  DifficultyLevel,
  ProgressStatus,
  TrackId,
} from "@/lib/execution/types";

export interface SchemaEntityPreview {
  name: string;
  shape?: [number, number] | number[];
  columns?: Array<{ name: string; dtype: string; nullable?: boolean }>;
  sampleRows?: Array<Record<string, string | number | boolean | null>>;
  summary?: string;
}

export interface SchemaPreviewPayload {
  kind: "dataframe" | "ndarray" | "sql_tables" | "sklearn_dataset";
  entities: SchemaEntityPreview[];
}

export interface ProblemTestCase {
  id: string;
  ordinal: number;
  label: string;
  isHidden: boolean;
  assertionType: AssertionType;
  caseSetupCode: string;
  expectedCode: string;
  checkOrder: boolean;
  checkDtype: boolean;
  rtol: number;
  atol: number;
  metricThreshold?: number | null;
  visibleInputSummary?: string;
  visibleExpectedSummary?: string;
}

export interface ProblemRecord {
  id: string;
  slug: string;
  ordinal: number;
  title: string;
  track: TrackId;
  difficulty: DifficultyLevel;
  complexityScore: number;
  tags: string[];
  sourceRepo: string;
  sourceUrl: string;
  license: string;
  attributionText: string;
  descriptionMd: string;
  schemaPreview: SchemaPreviewPayload;
  starterCode: string;
  setupCode: string;
  solutionCode: string;
  entryFunctionOrVar: string | null;
  hints: string[];
  editorialMd: string;
  testCases: ProblemTestCase[];
}

export interface ProblemSummary {
  id: string;
  slug: string;
  ordinal: number;
  title: string;
  track: TrackId;
  difficulty: DifficultyLevel;
  complexityScore: number;
  tags: string[];
  sourceRepo: string;
  license: string;
}

export interface UserProblemState {
  status: ProgressStatus;
  draftCode?: string;
  draftUpdatedAt?: string;
  attemptsCount: number;
  bestRuntimeMs?: number;
  solvedAt?: string;
}

export interface DailyActivityEntry {
  date: string; // YYYY-MM-DD (UTC)
  solvedCount: number;
  submissionsCount: number;
  completedDailyChallenge: boolean;
}

export interface DiscussionPost {
  id: string;
  problemSlug: string;
  userId: string;
  authorName: string;
  title: string;
  approachTag: string;
  complexityNote: string;
  bodyMd: string;
  upvotesCount: number;
  upvotedByMe?: boolean;
  createdAt: string;
}

export interface SandboxDatasetMeta {
  id: string;
  name: string;
  filename: string;
  sqlTableName: string;
  pythonVarName: string;
  rowsCount: number;
  columnsCount: number;
  description: string;
  columns: Array<{ name: string; dtype: string }>;
  starterPython: string;
  starterSql: string;
}
