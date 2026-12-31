import { User } from "src/lib/db/schema";
import { parseArgs, printFeed } from "../helpers";
import { createFeedFollow } from "../lib/db/queries/feedFollows";
import { createFeed, getFeedByUrl, getFeeds } from "../lib/db/queries/feeds";
import { fetchFeed, parseFeed } from "../lib/feed/feed";

export async function handlerAgg(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  parseArgs(cmdName, args, []);
  const feed = await fetchFeed("https://www.wagslane.dev/index.xml");
  const rss = parseFeed(feed);
  console.log(JSON.stringify(rss));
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
