import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { getNeonDb } from "@/db";
import { dailyActivity, submissions, userProgress } from "@/db/schema";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    userId?: string;
    slug?: string;
    code?: string;
    passedAll?: boolean;
    runtimeMs?: number;
    isDailyChallenge?: boolean;
  };

  if (!body.userId || !body.slug || typeof body.code !== "string") {
    return NextResponse.json({ error: "Invalid submission payload" }, { status: 400 });
  }

  const db = getNeonDb();
  if (!db) {
    return NextResponse.json({ persisted: "local-only" });
  }

  const todayIso = new Date().toISOString().slice(0, 10);
  const now = new Date();
  const status = body.passedAll ? "accepted" : "wrong_answer";

  try {
    await db.insert(submissions).values({
      userId: body.userId,
      problemSlug: body.slug,
      code: body.code,
      status,
      executionTimeMs: Math.max(1, Math.round(body.runtimeMs ?? 1)),
    });

    await db
      .insert(userProgress)
      .values({
        userId: body.userId,
        problemSlug: body.slug,
        status: body.passedAll ? "solved" : "attempted",
        draftCode: body.code,
        draftUpdatedAt: now,
        attemptsCount: 1,
        bestRuntimeMs: body.passedAll ? Math.round(body.runtimeMs ?? 1) : null,
        firstSolvedAt: body.passedAll ? now : null,
        lastSubmittedAt: now,
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.problemSlug],
        set: {
          status: body.passedAll
            ? "solved"
            : sql`CASE WHEN ${userProgress.status} = 'solved' THEN 'solved' ELSE 'attempted' END`,
          draftCode: body.code,
          draftUpdatedAt: now,
          attemptsCount: sql`${userProgress.attemptsCount} + 1`,
          lastSubmittedAt: now,
        },
      });

    await db
      .insert(dailyActivity)
      .values({
        userId: body.userId,
        activityDate: todayIso,
        solvedCount: body.passedAll ? 1 : 0,
        submissionsCount: 1,
        completedDailyChallenge: Boolean(body.passedAll && body.isDailyChallenge),
      })
      .onConflictDoUpdate({
        target: [dailyActivity.userId, dailyActivity.activityDate],
        set: {
          solvedCount: sql`${dailyActivity.solvedCount} + ${body.passedAll ? 1 : 0}`,
          submissionsCount: sql`${dailyActivity.submissionsCount} + 1`,
          completedDailyChallenge: sql`${dailyActivity.completedDailyChallenge} OR ${Boolean(
            body.passedAll && body.isDailyChallenge
          )}`,
        },
      });

    return NextResponse.json({ persisted: "neon" });
  } catch (err) {
    return NextResponse.json(
      { persisted: "local-only", error: err instanceof Error ? err.message : "DB error" },
      { status: 200 }
    );
  }
}
