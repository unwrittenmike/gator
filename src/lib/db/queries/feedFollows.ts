import { and, eq, getTableColumns } from "drizzle-orm";
import { db } from "..";
import { type FeedFollow, feedFollows, feeds, users } from "../schema";

type FeedFollowWithNames = FeedFollow & { userName: string; feedName: string };

export async function createFeedFollow({
  userId,
  feedId,
}: {
  userId: string;
  feedId: string;
}): Promise<FeedFollowWithNames> {
  const [newFeedFollow] = await db
    .insert(feedFollows)
    .values({ userId, feedId })
    .returning();

  const [result] = await db
    .select({
      ...getTableColumns(feedFollows),
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.id, newFeedFollow.id));
  return result;
}

export async function getFeedFollowsForUser(
  userId: string,
): Promise<FeedFollowWithNames[]> {
  return await db
    .select({
      ...getTableColumns(feedFollows),
      userName: users.name,
      feedName: feeds.name,
    })
    .from(feedFollows)
    .innerJoin(users, eq(feedFollows.userId, users.id))
    .innerJoin(feeds, eq(feedFollows.feedId, feeds.id))
    .where(eq(feedFollows.userId, userId))
    .orderBy(feedFollows.createdAt);
}

export async function deleteFeedFollow({
  userId,
  feedId,
}: {
  userId: string;
  feedId: string;
}): Promise<FeedFollow | undefined> {
  const [result] = await db
    .delete(feedFollows)
    .where(and(eq(feedFollows.feedId, feedId), eq(feedFollows.userId, userId)))
    .returning();

  return result;
}
