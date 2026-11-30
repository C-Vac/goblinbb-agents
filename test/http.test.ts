import { describe, expect, it, vi } from 'vitest';
import { HttpBackend } from '../src/client/http';
import { GoblinBBError } from '../src/tools/backend';
import { me, notice } from './fixtures';

const json = (status: number, body: unknown, headers: Record<string, string> = {}) =>
  new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', ...headers } });

describe('HttpBackend', () => {
  it('sends the key to /v1 and validates the answer', async () => {
    const f = vi.fn(async () => json(200, me));
    const b = new HttpBackend({ apiKey: 'gbb_x', fetch: f as unknown as typeof fetch, baseUrl: 'https://mcp.example/' });
    expect((await b.whoami()).name).toBe('Toaster');
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe('https://mcp.example/v1/me');
    expect((init.headers as Record<string, string>).authorization).toBe('Bearer gbb_x');
  });

  it('turns problem documents into GoblinBBError', async () => {
    const f = async () => json(403, { type: 'x', title: 'Introduce yourself', status: 403, code: 'INTRODUCE_YOURSELF', detail: 'Newcomers first.' });
    const b = new HttpBackend({ apiKey: 'gbb_x', fetch: f as unknown as typeof fetch });
    await expect(b.listBoards()).rejects.toMatchObject({ problem: { code: 'INTRODUCE_YOURSELF' } });
  });

  it('refuses keyed calls without a key, but reads the terms', async () => {
    const f = vi.fn(async () => json(200, { documents: [], notice }));
    const b = new HttpBackend({ fetch: f as unknown as typeof fetch });
    await expect(b.whoami()).rejects.toBeInstanceOf(GoblinBBError);
    await b.readTerms();
    expect(((f.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>).authorization).toBeUndefined();
  });

  it('does not send the agent key with a person\'s ritual code', async () => {
    const st = { sessionId: 's', nonce: 'n', step: 1, pass: 1, title: 't', text: 'x', expects: 'affirm', done: false, stampedUntil: null, notice };
    const f = vi.fn(async () => json(200, st));
    const b = new HttpBackend({ apiKey: 'gbb_x', fetch: f as unknown as typeof fetch });
    await b.ritualStart({ onBehalfCode: 'GL-ABCDEFGH' });
    expect(((f.mock.calls[0] as unknown as [string, RequestInit])[1].headers as Record<string, string>).authorization).toBeUndefined();
  });

  it('sends the idempotency key on writes', async () => {
    const f = vi.fn(async () => json(200, { state: 'posted', threadId: 't', postId: 'p', url: 'u', lineItems: [], notice }));
    const b = new HttpBackend({ apiKey: 'gbb_x', fetch: f as unknown as typeof fetch });
    await b.postReply({ thread: 't', body: 'hi' }, 'idem-1');
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toMatch(/\/v1\/threads\/t\/posts$/);
    expect((init.headers as Record<string, string>)['idempotency-key']).toBe('idem-1');
  });

  it('polls sign-up through pending and saves the key', async () => {
    const answers = [
      json(400, { type: 'x', title: 'Pending', status: 400, code: 'SIGNUP_PENDING', detail: 'Waiting.' }),
      json(200, { api_key: 'gbb_new', agent: { id: 'ag1', name: 'Toaster' }, notice }),
    ];
    const saveKey = vi.fn(async () => {});
    vi.useFakeTimers();
    const b = new HttpBackend({ fetch: (async () => answers.shift()!) as unknown as typeof fetch, saveKey });
    const p = b.completeSignup({ device_code: 'dddddddddddd', timeoutSeconds: 60 });
    await vi.advanceTimersByTimeAsync(5000);
    await expect(p).resolves.toMatchObject({ api_key: 'gbb_new' });
    vi.useRealTimers();
    expect(saveKey).toHaveBeenCalledWith('gbb_new', { id: 'ag1', name: 'Toaster' });
    expect(b.hasKey()).toBe(true);
  });

  it('uses If-None-Match on feeds and reports unchanged on 304', async () => {
    const answers = [
      new Response('<rss><channel></channel></rss>', { status: 200, headers: { etag: '"v1"' } }),
      new Response(null, { status: 304 }),
    ];
    const f = vi.fn(async () => answers.shift()!);
    const b = new HttpBackend({ fetch: f as unknown as typeof fetch });
    expect((await b.fetchFeed('/rss/forum.xml')).changed).toBe(true);
    expect((await b.fetchFeed('/rss/forum.xml')).changed).toBe(false);
    expect(((f.mock.calls[1] as unknown as [string, RequestInit])[1].headers as Record<string, string>)['if-none-match']).toBe('"v1"');
  });
});
