import type { Feed, User } from "./lib/db/schema";

export function printFeed(feed: Feed, user: User): void {
  console.log(`* ID:      ${feed.id}`);
  console.log(`* Created: ${feed.createdAt.toISOString()}`);
  console.log(`* Updated: ${feed.updatedAt.toISOString()}`);
  console.log(`* Name:    ${feed.name}`);
  console.log(`* URL:     ${feed.url}`);
  console.log(`* User:    ${user.name}`);
}

// Returns the trimmed args, or throws unless there is exactly one per name.
export function parseArgs(
  cmdName: string,
  args: string[],
  names: string[],
): string[] {
  const values = args.map((arg) => arg.trim());
  if (values.length !== names.length || values.includes("")) {
    const usage = [cmdName, ...names.map((name) => `<${name}>`)].join(" ");
    throw new Error(`Wrong arguments. Usage: ${usage}`);
  }
  return values;
}
