import { User } from "src/lib/db/schema";
import { parseArgs } from "../helpers";
import {
  createFeedFollow,
  deleteFeedFollow,
  getFeedFollowsForUser,
} from "../lib/db/queries/feedFollows";
import { getFeedByUrl } from "../lib/db/queries/feeds";

export async function handlerFollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const [url] = parseArgs(cmdName, args, ["url"]);
  const feed = await getFeedByUrl(url);
  if (!feed) {
    throw new Error(`Feed ${url} does not exist. Add it with addfeed first.`);
  }

  const follows = await getFeedFollowsForUser(user.id);
  if (follows.some((follow) => follow.feedId === feed.id)) {
    throw new Error(`${user.name} is already following ${feed.name}`);
  }
  const follow = await createFeedFollow({ userId: user.id, feedId: feed.id });
  console.log(`${follow.userName} is now following ${follow.feedName}`);
}

export async function handlerFollowing(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  parseArgs(cmdName, args, []);
  const follows = await getFeedFollowsForUser(user.id);
  if (follows.length === 0) {
    console.log(`${user.name} is not following any feeds`);
    return;
  }
  for (const follow of follows) {
    console.log(`* ${follow.feedName}`);
  }
}

export async function handlerUnfollow(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const [url] = parseArgs(cmdName, args, ["url"]);
  const feed = await getFeedByUrl(url);
  if (!feed) {
    throw new Error(`Feed ${url} does not exist`);
  }

  const deleted = await deleteFeedFollow({ userId: user.id, feedId: feed.id });
  if (!deleted) {
    throw new Error(`${user.name} is not following ${feed.name}`);
  }
  console.log(`${user.name} is no longer following ${feed.name}`);
}
