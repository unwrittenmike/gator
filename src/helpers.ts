import type { feeds, users } from "./lib/db/schema";

export type User = typeof users.$inferSelect;
export type Feed = typeof feeds.$inferSelect;

export function printFeed(feed: Feed, user: User): void {
  console.log(`* ID:      ${feed.id}`);
  console.log(`* Created: ${feed.createdAt.toISOString()}`);
  console.log(`* Updated: ${feed.updatedAt.toISOString()}`);
  console.log(`* Name:    ${feed.name}`);
  console.log(`* URL:     ${feed.url}`);
  console.log(`* User:    ${user.name}`);
}

export function assertNoArgs(cmdName: string, args: string[]): void {
  if (args.length > 0) {
    throw new Error(`Too many arguments. Usage: ${cmdName}`);
  }
}
