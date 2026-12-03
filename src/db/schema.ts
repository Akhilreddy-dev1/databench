import {
  pgTable,
  pgEnum,
  uuid,
  text,
  integer,
  boolean,
  doublePrecision,
  jsonb,
  date,
  timestamp,
  uniqueIndex,
  index,
  primaryKey,
} from "drizzle-orm/pg-core";
import type { SchemaPreviewPayload } from "@/lib/types";

export const trackEnum = pgEnum("track", ["numpy", "pandas", "sql", "scikit-learn"]);
export const difficultyEnum = pgEnum("difficulty", ["easy", "medium", "hard"]);
export const progressStatusEnum = pgEnum("progress_status", ["todo", "attempted", "solved"]);
export const submissionStatusEnum = pgEnum("submission_status", [
  "accepted",
  "wrong_answer",
  "runtime_error",
  "time_limit_exceeded",
]);
export const assertionTypeEnum = pgEnum("assertion_type", [
  "dataframe_equal",
  "series_equal",
  "ndarray_allclose",
  "scalar_equal",
  "sklearn_estimator",
  "sklearn_metric",
  "sql_result_set",
]);

export const problems = pgTable(
  "problems",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    slug: text("slug").notNull(),
    ordinal: integer("ordinal").notNull(),
    title: text("title").notNull(),
    track: trackEnum("track").notNull(),
    difficulty: difficultyEnum("difficulty").notNull(),
    complexityScore: integer("complexity_score").notNull().default(1),
    tags: jsonb("tags").$type<string[]>().notNull().default([]),
    sourceRepo: text("source_repo").notNull(),
    sourceUrl: text("source_url").notNull(),
    license: text("license").notNull(),
    attributionText: text("attribution_text").notNull(),
    descriptionMd: text("description_md").notNull(),
    schemaPreviewJson: jsonb("schema_preview_json").$type<SchemaPreviewPayload>().notNull(),
    starterCode: text("starter_code").notNull(),
    setupCode: text("setup_code").notNull(),
    solutionCode: text("solution_code").notNull(),
    entryFunctionOrVar: text("entry_function_or_var"),
    hints: jsonb("hints").$type<string[]>().notNull().default([]),
    editorialMd: text("editorial_md").notNull(),
    isPublished: boolean("is_published").notNull().default(true),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    uniqueIndex("problems_slug_idx").on(table.slug),
    index("problems_track_diff_idx").on(table.track, table.difficulty),
  ]
);

export const testCases = pgTable(
  "test_cases",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    problemId: uuid("problem_id")
      .notNull()
      .references(() => problems.id, { onDelete: "cascade" }),
    ordinal: integer("ordinal").notNull(),
    label: text("label").notNull(),
    isHidden: boolean("is_hidden").notNull().default(false),
    assertionType: assertionTypeEnum("assertion_type").notNull(),
    caseSetupCode: text("case_setup_code").notNull().default(""),
    expectedCode: text("expected_code").notNull(),
    checkOrder: boolean("check_order").notNull().default(true),
    checkDtype: boolean("check_dtype").notNull().default(true),
    rtol: doublePrecision("rtol").notNull().default(1e-4),
    atol: doublePrecision("atol").notNull().default(1e-6),
    metricThreshold: doublePrecision("metric_threshold"),
  },
  (table) => [index("test_cases_problem_ord_idx").on(table.problemId, table.ordinal)]
);

export const userProgress = pgTable(
  "user_progress",
  {
    userId: text("user_id").notNull(),
    problemSlug: text("problem_slug").notNull(),
    status: progressStatusEnum("status").notNull().default("todo"),
    draftCode: text("draft_code"),
    draftUpdatedAt: timestamp("draft_updated_at", { withTimezone: true }),
    attemptsCount: integer("attempts_count").notNull().default(0),
    bestRuntimeMs: integer("best_runtime_ms"),
    firstSolvedAt: timestamp("first_solved_at", { withTimezone: true }),
    lastSubmittedAt: timestamp("last_submitted_at", { withTimezone: true }),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.problemSlug] }),
    index("user_progress_user_status_idx").on(table.userId, table.status),
  ]
);

export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    userId: text("user_id").notNull(),
    problemSlug: text("problem_slug").notNull(),
    code: text("code").notNull(),
    status: submissionStatusEnum("status").notNull(),
    executionTimeMs: integer("execution_time_ms").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("submissions_user_slug_idx").on(table.userId, table.problemSlug)]
);

export const dailyChallenges = pgTable("daily_challenges", {
  challengeDate: date("challenge_date").primaryKey(),
  problemSlug: text("problem_slug").notNull(),
});

export const dailyActivity = pgTable(
  "daily_activity",
  {
    userId: text("user_id").notNull(),
    activityDate: date("activity_date").notNull(),
    solvedCount: integer("solved_count").notNull().default(0),
    submissionsCount: integer("submissions_count").notNull().default(0),
    completedDailyChallenge: boolean("completed_daily_challenge").notNull().default(false),
  },
  (table) => [
    primaryKey({ columns: [table.userId, table.activityDate] }),
    index("daily_activity_user_date_idx").on(table.userId, table.activityDate),
  ]
);

export const discussions = pgTable(
  "discussions",
  {
    id: uuid("id").defaultRandom().primaryKey(),
    problemSlug: text("problem_slug").notNull(),
    userId: text("user_id").notNull(),
    authorName: text("author_name").notNull(),
    title: text("title").notNull(),
    approachTag: text("approach_tag").notNull(),
    complexityNote: text("complexity_note").notNull().default(""),
    bodyMd: text("body_md").notNull(),
    upvotesCount: integer("upvotes_count").notNull().default(1),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [index("discussions_slug_upvotes_idx").on(table.problemSlug, table.upvotesCount)]
);

export const discussionUpvotes = pgTable(
  "discussion_upvotes",
  {
    discussionId: uuid("discussion_id")
      .notNull()
      .references(() => discussions.id, { onDelete: "cascade" }),
    userId: text("user_id").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [primaryKey({ columns: [table.discussionId, table.userId] })]
);
