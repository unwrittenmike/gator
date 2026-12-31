import { and, eq, getTableColumns, inArray } from "drizzle-orm";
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

// Returns the deleted record, or undefined if the user wasn't following the feed.
export async function deleteFeedFollow({
  userId,
  feedUrl,
}: {
  userId: string;
  feedUrl: string;
}): Promise<FeedFollow | undefined> {
  const feedIds = db
    .select({ id: feeds.id })
    .from(feeds)
    .where(eq(feeds.url, feedUrl));
  const [result] = await db
    .delete(feedFollows)
    .where(
      and(eq(feedFollows.userId, userId), inArray(feedFollows.feedId, feedIds)),
    )
    .returning();
  return result;
}
