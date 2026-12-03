import { NextResponse } from "next/server";
import { getNeonDb } from "@/db";
import { userProgress } from "@/db/schema";

export async function POST(req: Request) {
  const body = (await req.json()) as {
    userId?: string;
    slug?: string;
    draftCode?: string;
  };

  if (!body.userId || !body.slug || typeof body.draftCode !== "string") {
    return NextResponse.json({ error: "Invalid draft payload" }, { status: 400 });
  }

  const db = getNeonDb();
  if (!db) {
    return NextResponse.json({ persisted: "local-only" });
  }

  try {
    await db
      .insert(userProgress)
      .values({
        userId: body.userId,
        problemSlug: body.slug,
        status: "todo",
        draftCode: body.draftCode,
        draftUpdatedAt: new Date(),
      })
      .onConflictDoUpdate({
        target: [userProgress.userId, userProgress.problemSlug],
        set: {
          draftCode: body.draftCode,
          draftUpdatedAt: new Date(),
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
