import { getCurrentUser } from "../config";
import { printFeed } from "../helpers";
import { createFeed } from "../lib/db/queries/feeds";
import { getUser } from "../lib/db/queries/users";
import { fetchFeed, parseFeed } from "../lib/feed/feed";

export async function handlerFetchFeed() {
  const feed = await fetchFeed("https://www.wagslane.dev/index.xml");
  const rss = parseFeed(feed);
  console.log(JSON.stringify(rss));
}

export async function handlerAddFeed(
  cmdName: string,
  ...args: string[]
): Promise<void> {
  const [name, url] = args.map((arg) => arg.trim());
  if (args.length !== 2 || !name || !url) {
    throw new Error(
      `A name and URL are required. Usage: ${cmdName} <name> <url>`,
    );
  }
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

  const feed = await createFeed({ name, url, userId: user.id });
  console.log("Feed added:");
  printFeed(feed, user);
}
