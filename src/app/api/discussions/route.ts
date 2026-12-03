import { NextResponse } from "next/server";
import { desc, eq } from "drizzle-orm";
import { getNeonDb } from "@/db";
import { discussions } from "@/db/schema";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ posts: [] });
  }

  const db = getNeonDb();
  if (!db) {
    return NextResponse.json({ posts: null, source: "local-only" });
  }

  try {
    const rows = await db
      .select()
      .from(discussions)
      .where(eq(discussions.problemSlug, slug))
      .orderBy(desc(discussions.upvotesCount), desc(discussions.createdAt));

    return NextResponse.json({
      posts: rows.map((r) => ({
        id: r.id,
        problemSlug: r.problemSlug,
        userId: r.userId,
        authorName: r.authorName,
        title: r.title,
        approachTag: r.approachTag,
        complexityNote: r.complexityNote,
        bodyMd: r.bodyMd,
        upvotesCount: r.upvotesCount,
        createdAt: r.createdAt.toISOString(),
      })),
    });
  } catch {
    return NextResponse.json({ posts: null, source: "local-only" });
  }
}

export async function POST(req: Request) {
  const body = (await req.json()) as {
    problemSlug?: string;
    userId?: string;
    authorName?: string;
    title?: string;
    approachTag?: string;
    complexityNote?: string;
    bodyMd?: string;
  };

  if (!body.problemSlug || !body.title || !body.bodyMd) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const db = getNeonDb();
  if (!db) {
    return NextResponse.json({ persisted: "local-only" });
  }

  try {
    const [inserted] = await db
      .insert(discussions)
      .values({
        problemSlug: body.problemSlug,
        userId: body.userId ?? "guest",
        authorName: body.authorName ?? "Community Contributor",
        title: body.title,
        approachTag: body.approachTag ?? "Vectorized",
        complexityNote: body.complexityNote ?? "",
        bodyMd: body.bodyMd,
        upvotesCount: 1,
      })
      .returning();

    return NextResponse.json({
      post: {
        id: inserted.id,
        problemSlug: inserted.problemSlug,
        userId: inserted.userId,
        authorName: inserted.authorName,
        title: inserted.title,
        approachTag: inserted.approachTag,
        complexityNote: inserted.complexityNote,
        bodyMd: inserted.bodyMd,
        upvotesCount: inserted.upvotesCount,
        upvotedByMe: true,
        createdAt: inserted.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ persisted: "local-only" });
  }
}
