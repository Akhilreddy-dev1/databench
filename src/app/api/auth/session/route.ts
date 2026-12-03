import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { eq } from "drizzle-orm";
import { getNeonDb } from "@/db";
import { dailyActivity, userProgress } from "@/db/schema";

const SESSION_COOKIE = "databench_session";

interface CookieSession {
  id: string;
  name: string;
  email: string;
  isNeonAuthenticated: boolean;
}

export async function GET() {
  const cookieStore = await cookies();
  const raw = cookieStore.get(SESSION_COOKIE)?.value;
  if (!raw) {
    return NextResponse.json({ user: null, progressMap: {}, activityList: [] });
  }

  let user: CookieSession | null = null;
  try {
    user = JSON.parse(raw) as CookieSession;
  } catch {
    return NextResponse.json({ user: null, progressMap: {}, activityList: [] });
  }

  const db = getNeonDb();
  if (!db || !user) {
    return NextResponse.json({ user, progressMap: {}, activityList: [] });
  }

  try {
    const [progressRows, activityRows] = await Promise.all([
      db.select().from(userProgress).where(eq(userProgress.userId, user.id)),
      db.select().from(dailyActivity).where(eq(dailyActivity.userId, user.id)),
    ]);

    const progressMap: Record<string, unknown> = {};
    for (const row of progressRows) {
      progressMap[row.problemSlug] = {
        status: row.status,
        draftCode: row.draftCode ?? undefined,
        draftUpdatedAt: row.draftUpdatedAt?.toISOString(),
        attemptsCount: row.attemptsCount,
        bestRuntimeMs: row.bestRuntimeMs ?? undefined,
        solvedAt: row.firstSolvedAt?.toISOString(),
      };
    }

    const activityList = activityRows.map((a) => ({
      date: a.activityDate,
      solvedCount: a.solvedCount,
      submissionsCount: a.submissionsCount,
      completedDailyChallenge: a.completedDailyChallenge,
    }));

    return NextResponse.json({ user, progressMap, activityList });
  } catch {
    return NextResponse.json({ user, progressMap: {}, activityList: [] });
  }
}

export async function POST(req: Request) {
  const body = (await req.json()) as { name?: string; email?: string };
  const email = (body.email ?? "").trim().toLowerCase();
  const name = (body.name ?? "").trim() || email.split("@")[0] || "Practitioner";
  if (!email) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const db = getNeonDb();
  const user: CookieSession = {
    id: `usr_${email.replace(/[^a-z0-9]/g, "_")}`,
    name,
    email,
    isNeonAuthenticated: Boolean(db),
  };

  const res = NextResponse.json({ user });
  res.cookies.set(SESSION_COOKIE, JSON.stringify(user), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ ok: true });
  res.cookies.delete(SESSION_COOKIE);
  return res;
}
