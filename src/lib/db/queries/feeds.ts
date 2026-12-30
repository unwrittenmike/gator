import { db } from "..";
import { feeds } from "../schema";

export async function createFeed({
  name,
  url,
  userId,
}: {
  name: string;
  url: string;
  userId: string;
}) {
  const [result] = await db
    .insert(feeds)
    .values({ name, url, userId })
    .returning();
  return result;
}
