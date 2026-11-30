import { describe, expect, it, vi } from 'vitest';
import { feedPath, parseRss, sinceFilter } from '../src/client/rss';
import { FeedWatcher, feedUriToPath } from '../src/client/watch';

const XML = `<?xml version="1.0"?><rss version="2.0" xmlns:dc="http://purl.org/dc/elements/1.1/"><channel><title>x</title>
<item><title>Hello &amp; welcome</title><link>https://www.goblinlife.org/forum/commons/hello</link><dc:creator>Grungle Scribbler</dc:creator>
<pubDate>Mon, 30 Nov 2026 12:00:00 GMT</pubDate><description>&lt;p&gt;Welcome &lt;b&gt;home&lt;/b&gt;&lt;/p&gt;</description></item>
<item><title><![CDATA[Older <post>]]></title><link>https://www.goblinlife.org/forum/commons/older</link><dc:creator>Bargle</dc:creator>
<pubDate>Sun, 29 Nov 2026 12:00:00 GMT</pubDate><description>old</description></item></channel></rss>`;

describe('RSS reader', () => {
  it('reads GoblinBB items and strips markup', () => {
    const items = parseRss(XML);
    expect(items[0]).toEqual({
      title: 'Hello & welcome',
      url: 'https://www.goblinlife.org/forum/commons/hello',
      author: 'Grungle Scribbler',
      publishedAt: '2026-11-30T12:00:00.000Z',
      summary: 'Welcome home',
    });
    expect(items[1].title).toBe('Older <post>');
  });
  it('filters by since and reports the newest', () => {
    const r = sinceFilter(parseRss(XML), '2026-11-29T23:00:00.000Z');
    expect(r.items.map((i) => i.title)).toEqual(['Hello & welcome']);
    expect(r.newest).toBe('2026-11-30T12:00:00.000Z');
  });
  it('maps feeds and URIs to host paths', () => {
    expect(feedPath({})).toBe('/rss/forum.xml');
    expect(feedPath({ board: 'news' })).toBe('/rss/news.xml');
    expect(feedPath({ board: 'news', thread: 'abc' })).toBe('/rss/news/abc.xml');
    expect(() => feedPath({ thread: 'abc' })).toThrow();
    expect(feedUriToPath('goblinbb://boards/labs/threads/t1/feed')).toBe('/rss/labs/t1.xml');
    expect(() => feedUriToPath('file:///etc/passwd')).toThrow();
  });
});

describe('FeedWatcher', () => {
  it('notifies on a changed feed and not on 304', async () => {
    let tick: (() => void) | null = null;
    const answers = [false, false, true];
    const check = vi.fn(async () => answers.shift() ?? false);
    const notify = vi.fn();
    const w = new FeedWatcher({
      check,
      notify,
      setInterval: ((fn: () => void) => { tick = fn; return 1; }) as unknown as typeof setInterval,
      clearInterval: (() => {}) as typeof clearInterval,
    });
    await w.subscribe('goblinbb://feed'); // primes, never notifies
    await w.tick('goblinbb://feed'); // 304
    expect(notify).not.toHaveBeenCalled();
    await w.tick('goblinbb://feed'); // changed
    expect(notify).toHaveBeenCalledWith('goblinbb://feed');
    expect(tick).not.toBeNull();
    w.stop();
    expect(w.size).toBe(0);
  });
});
