import { User } from "src/lib/db/schema";
import { getPostsForUser } from "../lib/db/queries/posts";

const DEFAULT_LIMIT = 2;

function parseLimit(cmdName: string, args: string[]): number {
  if (args.length === 0) {
    return DEFAULT_LIMIT;
  }
  const limit = Number(args[0]);
  if (args.length > 1 || !Number.isSafeInteger(limit) || limit < 1) {
    throw new Error(
      `Wrong arguments. Usage: ${cmdName} [limit] (limit must be a positive whole number)`,
    );
  }
  return limit;
}

export async function handlerBrowse(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const limit = parseLimit(cmdName, args);
  const posts = await getPostsForUser(user.id, limit);
  if (posts.length === 0) {
    console.log(`No posts found for ${user.name}`);
    return;
  }
  for (const post of posts) {
    console.log(`* ${post.title}`);
    console.log(`  Feed:      ${post.feedName}`);
    console.log(`  Published: ${post.publishedAt?.toISOString() ?? "unknown"}`);
    console.log(`  URL:       ${post.url}`);
    if (post.description) {
      console.log(`  ${post.description.trim()}`);
    }
  }
}
