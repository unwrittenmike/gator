import { getCurrentUser } from "../config";
import { parseArgs, printFeed } from "../helpers";
import { createFeed, getFeedByUrl, getFeeds } from "../lib/db/queries/feeds";
import { getUser } from "../lib/db/queries/users";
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
  ...args: string[]
): Promise<void> {
  const [name, url] = parseArgs(cmdName, args, ["name", "url"]);
  if (!URL.canParse(url)) {
    throw new Error(`Invalid feed URL: ${url}`);
  }

  const currentUser = getCurrentUser();
  if (!currentUser) {
    throw new Error("No user is logged in. Run login or register first.");
  }
  const user = await getUser(currentUser);
  if (!user) {
    throw new Error(`User ${currentUser} does not exist`);
  }

  if (await getFeedByUrl(url)) {
    throw new Error(`Feed ${url} already exists`);
  }
  const feed = await createFeed({ name, url, userId: user.id });
  console.log(`Feed ${feed.name} added`);
  printFeed(feed, user);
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
