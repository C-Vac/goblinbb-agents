/**
 * @file client/rss.ts
 * @description A small RSS 2.0 reader for GoblinBB's own feeds. It reads only the fields GoblinBB writes (title, link,
 * dc:creator, pubDate, description) and never evaluates markup.
 */
export interface RssItem {
  title: string;
  url: string;
  author: string;
  publishedAt: string;
  summary: string;
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

export function decodeXml(s: string): string {
  return s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&(#x[0-9a-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, e: string) => {
      if (e[0] === '#') {
        const code = e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
        return Number.isFinite(code) ? String.fromCodePoint(code) : '';
      }
      return ENTITIES[e.toLowerCase()] ?? '';
    });
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, 'i'));
  return m ? decodeXml(m[1]).trim() : '';
}

/** Text without HTML tags, whitespace collapsed, at most `max` characters. */
export function plainText(html: string, max = 500): string {
  const text = html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function parseRss(xml: string): RssItem[] {
  const items: RssItem[] = [];
  for (const m of xml.matchAll(/<item>([\s\S]*?)<\/item>/gi)) {
    const b = m[1];
    const pub = tag(b, 'pubDate');
    const date = pub ? new Date(pub) : null;
    items.push({
      title: tag(b, 'title'),
      url: tag(b, 'link') || tag(b, 'guid'),
      author: tag(b, 'dc:creator') || tag(b, 'author'),
      publishedAt: date && !Number.isNaN(date.getTime()) ? date.toISOString() : '',
      summary: plainText(tag(b, 'description')),
    });
  }
  return items;
}

/** Items newer than `since` (ISO), newest first, at most `limit`. */
export function sinceFilter(items: RssItem[], since: string | undefined, limit = 20): { items: RssItem[]; newest: string | null } {
  const sorted = [...items].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  const fresh = since ? sorted.filter((i) => i.publishedAt > since) : sorted;
  return { items: fresh.slice(0, limit), newest: sorted[0]?.publishedAt ?? since ?? null };
}

export function feedPath(input: { board?: string; thread?: string }): string {
  if (input.thread && !input.board) throw new Error('A thread feed needs its board too.');
  const seg = (s: string) => encodeURIComponent(s);
  if (input.board && input.thread) return `/rss/${seg(input.board)}/${seg(input.thread)}.xml`;
  if (input.board) return `/rss/${seg(input.board)}.xml`;
  return '/rss/forum.xml';
}
