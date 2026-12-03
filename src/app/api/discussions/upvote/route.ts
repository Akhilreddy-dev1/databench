import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { getNeonDb } from "@/db";
import { discussions, discussionUpvotes } from "@/db/schema";

export async function POST(req: Request) {
  const body = (await req.json()) as { discussionId?: string; userId?: string };
  if (!body.discussionId || !body.userId) {
    return NextResponse.json({ error: "Invalid upvote request" }, { status: 400 });
  }

  const db = getNeonDb();
  if (!db) {
    return NextResponse.json({ persisted: "local-only" });
  }

  try {
    const existing = await db
      .select()
      .from(discussionUpvotes)
      .where(
        and(
          eq(discussionUpvotes.discussionId, body.discussionId),
          eq(discussionUpvotes.userId, body.userId)
        )
      );

    if (existing.length > 0) {
      await db
        .delete(discussionUpvotes)
        .where(
          and(
            eq(discussionUpvotes.discussionId, body.discussionId),
            eq(discussionUpvotes.userId, body.userId)
          )
        );
      await db
        .update(discussions)
        .set({ upvotesCount: sql`GREATEST(0, ${discussions.upvotesCount} - 1)` })
        .where(eq(discussions.id, body.discussionId));
    } else {
      await db.insert(discussionUpvotes).values({
        discussionId: body.discussionId,
        userId: body.userId,
      });
      await db
        .update(discussions)
        .set({ upvotesCount: sql`${discussions.upvotesCount} + 1` })
        .where(eq(discussions.id, body.discussionId));
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ persisted: "local-only" });
  }
}
