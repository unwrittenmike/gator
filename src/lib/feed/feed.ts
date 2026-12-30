import { XMLParser } from "fast-xml-parser";
import * as z from "zod";

const RSSItemSchema = z.object({
  title: z.string().optional(),
  link: z.string().optional(),
  description: z.string().optional(),
  pubDate: z.string().optional(),
});

const RSSFeedSchema = z
  .object({
    channel: z.object({
      title: z.string().min(1),
      link: z.string().min(1),
      description: z.string().min(1),
      item: z.array(RSSItemSchema).default([]),
    }),
  })
  .transform(({ channel }) => ({
    title: channel.title,
    link: channel.link,
    description: channel.description,
    items: channel.item,
  }));

export type RSSItem = z.infer<typeof RSSItemSchema>;
export type RSSFeed = z.infer<typeof RSSFeedSchema>;

const parser = new XMLParser({
  processEntities: false,
  parseTagValue: false,
  isArray: (tagName) => tagName === "item",
});

export async function fetchFeed(feedURL: string): Promise<string> {
  const response = await fetch(feedURL, {
    headers: {
      "User-Agent": "gator",
    },
  });
  if (!response.ok) {
    throw new Error(
      `Could not fetch feed ${feedURL}: ${response.status} ${response.statusText}`,
    );
  }
  return response.text();
}

export function parseFeed(xmlString: string): RSSFeed {
  const { rss } = parser.parse(xmlString);
  if (!rss) {
    throw new Error("Not an RSS feed: no <rss> element found");
  }

  const result = RSSFeedSchema.safeParse(rss);
  if (!result.success) {
    throw new Error(`Invalid RSS feed:\n${z.prettifyError(result.error)}`, {
      cause: result.error,
    });
  }
  return result.data;
}
