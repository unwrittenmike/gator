// Returns undefined when the date is missing or in a format Date can't read,
// so one odd date doesn't stop the post from being saved.
export function parsePubDate(pubDate: string | undefined): Date | undefined {
  if (!pubDate) {
    return undefined;
  }
  const date = new Date(pubDate.trim());
  return Number.isNaN(date.getTime()) ? undefined : date;
}

const XML_ENTITIES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
};

// The parser leaves entities alone, so "&amp;" in a link would otherwise be
// saved as part of the URL.
export function decodeEntities(text: string): string {
  return text.replace(
    /&(?:#(\d+)|#x([\da-f]+)|(amp|lt|gt|quot|apos));/gi,
    (match, dec?: string, hex?: string, name?: string) => {
      if (name) {
        return XML_ENTITIES[name.toLowerCase()];
      }
      const code = dec ? parseInt(dec, 10) : parseInt(hex ?? "", 16);
      return code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : match;
    },
  );
}
