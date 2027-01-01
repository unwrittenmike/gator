import { User } from "src/lib/db/schema";
import { parseArgs, printFeed } from "../helpers";
import { createFeedFollow } from "../lib/db/queries/feedFollows";
import {
  createFeed,
  getFeeds,
  getNextFeedToFetch,
  markFeedFetched,
} from "../lib/db/queries/feeds";
import { createPost } from "../lib/db/queries/posts";
import { fetchFeed, parseFeed } from "../lib/feed/feed";
import { decodeEntities, parsePubDate } from "../lib/feed/parse";

function parseDuration(durationStr: string): number {
  const regex = /^(\d+)(ms|s|m|h)$/;
  const match = durationStr.match(regex);
  if (!match) {
    throw new Error(
      `Invalid duration: ${durationStr} (expected e.g. 500ms, 1s, 1m, 1h)`,
    );
  }

  const value = Number(match[1]);
  switch (match[2]) {
    case "ms":
      return value;
    case "s":
      return value * 1000;
    case "m":
      return value * 60 * 1000;
    case "h":
      return value * 60 * 60 * 1000;
    default:
      throw new Error(`Unknown duration unit: ${match[2]}`);
  }
}

async function scrapeFeeds() {
  const nextFeed = await getNextFeedToFetch();
  if (!nextFeed) {
    throw new Error(`Could not fetch next feed`);
  }
  await markFeedFetched(nextFeed.id);
  let feed: string;
  try {
    feed = await fetchFeed(nextFeed.url);
  } catch (e) {
    throw new Error(`Could not fetch ${nextFeed.name} (${nextFeed.url})`, {
      cause: e,
    });
  }
  const parsedFeed = parseFeed(feed);
  let savedCount = 0;
  for (const item of parsedFeed.items) {
    if (!item.title || !item.link) {
      continue;
    }
    const post = await createPost({
      title: decodeEntities(item.title),
      url: decodeEntities(item.link),
      description: item.description,
      feedId: nextFeed.id,
      publishedAt: parsePubDate(item.pubDate),
    });
    if (post) {
      savedCount++;
    }
  }
  console.log(`Saved ${savedCount} new posts from ${nextFeed.name}`);
}

function handleError(e: unknown) {
  console.error(e instanceof Error ? e.message : e);
}

export async function handlerAgg(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const [time_between_reqs] = parseArgs(cmdName, args, ["time_between_reqs"]);
  console.log(`Collecting feeds every ${time_between_reqs}`);
  const timeInMs = parseDuration(time_between_reqs);
  scrapeFeeds().catch(handleError);

  const interval = setInterval(() => {
    scrapeFeeds().catch(handleError);
  }, timeInMs);

  await new Promise<void>((resolve) => {
    process.on("SIGINT", () => {
      console.log("Shutting down feed aggregator...");
      clearInterval(interval);
      resolve();
    });
  });
}

export async function handlerAddFeed(
  cmdName: string,
  user: User,
  ...args: string[]
): Promise<void> {
  const [name, url] = parseArgs(cmdName, args, ["name", "url"]);
  if (!URL.canParse(url)) {
    throw new Error(`Invalid feed URL: ${url}`);
  }

  const feed = await createFeed({ name, url, userId: user.id });
  console.log(`Feed ${feed.name} added`);
  printFeed(feed, user);

  const follow = await createFeedFollow({ userId: user.id, feedId: feed.id });
  console.log(`${follow.userName} is now following ${follow.feedName}`);
}

export async function handlerFeeds(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  parseArgs(cmdName, args, []);
  const feeds = await getFeeds();
  if (feeds.length === 0) {
    console.log("No feeds found");
    return;
  }
  for (const feed of feeds) {
    console.log(`* Name: ${feed.name}`);
    console.log(`  URL:  ${feed.url}`);
    console.log(`  User: ${feed.userName}`);
  }
}
