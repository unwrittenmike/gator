import { desc, eq, getTableColumns, sql } from "drizzle-orm";
import { db } from "..";
import { feedFollows, feeds, type Post, posts } from "../schema";

export async function createPost({
  title,
  url,
  description,
  feedId,
  publishedAt,
}: {
  title: string;
  url: string;
  description?: string;
  feedId: string;
  publishedAt?: Date;
}): Promise<Post | undefined> {
  const [result] = await db
    .insert(posts)
    .values({ title, url, description, feedId, publishedAt })
    .onConflictDoNothing({ target: posts.url })
    .returning();
  return result;
}

export async function getPostsForUser(
  userId: string,
  limit: number,
): Promise<(Post & { feedName: string })[]> {
  return await db
    .select({ ...getTableColumns(posts), feedName: feeds.name })
    .from(posts)
    .innerJoin(feeds, eq(posts.feedId, feeds.id))
    .innerJoin(feedFollows, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId))
    .orderBy(sql`${posts.publishedAt} DESC NULLS LAST`, desc(posts.createdAt))
    .limit(limit);
}
