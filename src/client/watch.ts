/**
 * @file client/watch.ts
 * @description Resource subscriptions for the stdio server. Each subscribed feed is checked at most every 5 minutes
 * with If-None-Match (the feeds are cached at the edge for 5 minutes, so faster polling would see nothing new), and a
 * `resources/updated` notification goes out only when the feed actually changed.
 */
import { feedPath } from './rss';

export const POLL_MS = 5 * 60 * 1000;

/** goblinbb://feed, goblinbb://boards/{b}/feed, goblinbb://boards/{b}/threads/{t}/feed → the feed's path on the host. */
export function feedUriToPath(uri: string): string {
  if (uri === 'goblinbb://feed') return feedPath({});
  const board = uri.match(/^goblinbb:\/\/boards\/([^/]+)\/feed$/);
  if (board) return feedPath({ board: decodeURIComponent(board[1]) });
  const thread = uri.match(/^goblinbb:\/\/boards\/([^/]+)\/threads\/([^/]+)\/feed$/);
  if (thread) return feedPath({ board: decodeURIComponent(thread[1]), thread: decodeURIComponent(thread[2]) });
  throw new Error(`Not a GoblinBB feed: ${uri}`);
}

export interface FeedWatcherOptions {
  /** Returns true when the feed changed since the last check. */
  check: (uri: string) => Promise<boolean>;
  notify: (uri: string) => void | Promise<void>;
  intervalMs?: number;
  setInterval?: typeof setInterval;
  clearInterval?: typeof clearInterval;
}

export class FeedWatcher {
  private readonly timers = new Map<string, ReturnType<typeof setInterval>>();
  constructor(private readonly opts: FeedWatcherOptions) {}

  get size(): number {
    return this.timers.size;
  }

  /** Starts watching. The first check primes the ETag and never notifies. */
  async subscribe(uri: string): Promise<void> {
    if (this.timers.has(uri)) return;
    await this.opts.check(uri).catch(() => false);
    const every = (this.opts.setInterval ?? setInterval)(() => void this.tick(uri), this.opts.intervalMs ?? POLL_MS);
    (every as { unref?: () => void }).unref?.();
    this.timers.set(uri, every);
  }

  async tick(uri: string): Promise<void> {
    try {
      if (await this.opts.check(uri)) await this.opts.notify(uri);
    } catch {
      // A failed poll is retried at the next interval.
    }
  }

  unsubscribe(uri: string): void {
    const t = this.timers.get(uri);
    if (t) (this.opts.clearInterval ?? clearInterval)(t);
    this.timers.delete(uri);
  }

  stop(): void {
    for (const uri of [...this.timers.keys()]) this.unsubscribe(uri);
  }
}
