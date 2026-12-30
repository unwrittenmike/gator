import { fetchFeed, parseFeed } from "../lib/feed/feed";

export async function handlerFetchFeed() {
  const feed = await fetchFeed("https://www.wagslane.dev/index.xml");
  const rss = parseFeed(feed);
  console.log(JSON.stringify(rss));
}
