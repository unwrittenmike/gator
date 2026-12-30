import { eq } from "drizzle-orm";
import { db } from "..";
import { type Feed, feeds, users } from "../schema";

export async function createFeed({
  name,
  url,
  userId,
}: {
  name: string;
  url: string;
  userId: string;
}): Promise<Feed> {
  const [result] = await db
    .insert(feeds)
    .values({ name, url, userId })
    .returning();
  return result;
}

export async function getFeedByUrl(url: string): Promise<Feed | undefined> {
  const [result] = await db.select().from(feeds).where(eq(feeds.url, url));
  return result;
}

export async function getFeeds(): Promise<
  { name: string; url: string; userName: string }[]
> {
  return await db
    .select({ name: feeds.name, url: feeds.url, userName: users.name })
    .from(feeds)
    .innerJoin(users, eq(feeds.userId, users.id))
    .orderBy(feeds.createdAt);
}
