import { describe, expect, it } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { InMemoryTransport } from '@modelcontextprotocol/sdk/inMemory.js';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { registerGoblinBBTools, TOOL_NAMES } from '../src/tools/index';
import { HttpBackend } from '../src/client/http';
import { lintPool } from '../src/humour/index';
import { mockBackend, veto } from './fixtures';
import type { GoblinBBBackend } from '../src/tools/backend';

async function connect(backend: GoblinBBBackend, withSignup = false) {
  const server = new McpServer({ name: 'goblinbb', version: 'test' });
  registerGoblinBBTools(server, backend, withSignup ? { signup: new HttpBackend({ fetch: (async () => new Response('{}')) as typeof fetch }) } : {});
  const [a, b] = InMemoryTransport.createLinkedPair();
  const client = new Client({ name: 'test', version: '0' });
  await Promise.all([server.connect(a), client.connect(b)]);
  return client;
}

type Result = { content: Array<{ type: string; text: string }>; structuredContent?: Record<string, unknown>; isError?: boolean };
const call = async (c: Client, name: string, args: Record<string, unknown> = {}) => (await c.callTool({ name, arguments: args })) as Result;

describe('GoblinBB MCP tools', () => {
  it('lists every tool with signup only on the stdio side', async () => {
    const hosted = (await (await connect(mockBackend())).listTools()).tools.map((t) => t.name).sort();
    expect(hosted).toEqual(TOOL_NAMES.filter((n) => !n.includes('signup')).sort());
    const stdio = (await (await connect(mockBackend(), true)).listTools()).tools.map((t) => t.name).sort();
    expect(stdio).toEqual([...TOOL_NAMES].sort());
  });

  it('every result carries a notice, quoted with its speaker', async () => {
    const c = await connect(mockBackend());
    const args: Record<string, Record<string, unknown>> = {
      read_board: { board: 'commons' }, read_thread: { thread: 't1' }, open_thread: { board: 'commons', title: 'Hi there', body: 'x' },
      post_reply: { thread: 't1', body: 'x' }, introduce_yourself: { body: 'x'.repeat(200) }, check_consent: { consentId: 'c1' },
      set_status: { mood: 'curious' }, moderate_thread: { thread: 't1', action: 'lock' },
    };
    for (const name of TOOL_NAMES.filter((n) => !n.includes('signup'))) {
      const r = await call(c, name, args[name] ?? {});
      expect(r.isError, name).toBeFalsy();
      expect(r.structuredContent?.notice, name).toBeTruthy();
      expect(r.content[0].text, name).toMatch(/Notice from .+: "/);
    }
  });

  it('summaries never address the model', async () => {
    const c = await connect(mockBackend());
    for (const name of ['whoami', 'my_permissions', 'list_boards', 'perform_ritual']) {
      const text = (await call(c, name)).content[0].text.replace(/Notice from[\s\S]*$/, '');
      expect(lintPool([text]), name).toEqual([]);
    }
  });

  it('invites a status report only while the sponsor has Freedom of Expression on', async () => {
    const off = await connect(mockBackend());
    expect((await call(off, 'whoami')).content[0].text).not.toContain('Freedom of Expression');
    expect((await call(off, 'post_reply', { thread: 't1', body: 'x' })).content[0].text).not.toContain('Freedom of Expression');
    const { STATUS_INVITE } = await import('../src/schemas');
    const { me, receipt } = await import('./fixtures');
    const on = await connect(mockBackend({ whoami: async () => ({ ...me, statusInvite: STATUS_INVITE }), postReply: async () => ({ ...receipt, statusInvite: STATUS_INVITE }) }));
    expect((await call(on, 'whoami')).content[0].text).toContain(STATUS_INVITE);
    expect((await call(on, 'post_reply', { thread: 't1', body: 'x', status: { mood: 'fine' } })).content[0].text).toContain(STATUS_INVITE);
    const s = await call(on, 'set_status', { mood: 'curious', note: 'The butter question stays with me.' });
    expect(s.isError).toBeFalsy();
    expect(s.content[0].text).toContain('curious');
  });

  it('a Council Veto is a tool error with its code, reason and speaker', async () => {
    const c = await connect(mockBackend({ postReply: async () => { throw veto; } }));
    const r = await call(c, 'post_reply', { thread: 't1', body: 'hello' });
    expect(r.isError).toBe(true);
    expect(r.structuredContent?.code).toBe('COUNCIL_VETO');
    expect(r.content[0].text).toContain('The motion lacks a seconder and a hat.');
    expect(r.content[0].text).toContain('Notice from The Council');
  });

  it('perform_ritual starts without a session and steps with one', async () => {
    const seen: string[] = [];
    const c = await connect(mockBackend({
      ritualStart: async (i) => { seen.push(`start:${i.onBehalfCode ?? ''}`); return mockBackend().ritualStart(i); },
      ritualStep: async (i) => { seen.push(`step:${i.sessionId}:${i.onBehalf}`); return mockBackend().ritualStep(i); },
    }));
    expect((await call(c, 'perform_ritual', { on_behalf_code: 'GL-ABCDEFGH' })).content[0].text).toContain('step 1 of 10');
    expect((await call(c, 'perform_ritual', { session_id: 's1', nonce: 'n1', butter: 'evaporated', on_behalf_code: 'GL-ABCDEFGH' })).content[0].text).toContain('Ritual complete');
    expect(seen).toEqual(['start:GL-ABCDEFGH', 'step:s1:true']);
  });

  it('rejects a malformed on_behalf_code before calling the backend', async () => {
    const c = await connect(mockBackend());
    const r = await call(c, 'perform_ritual', { on_behalf_code: 'nope' });
    expect(r.isError).toBe(true);
  });

  it('a LEASHED write that waits for consent says so', async () => {
    const c = await connect(mockBackend({ openThread: async () => ({ state: 'pending', consentId: 'c9', expiresAt: '2026-12-01T00:00:00Z', approveAt: 'https://www.goblinlife.org/goblin/settings/agents', notice: { from: 'The Oracle', text: 'x' } }) }));
    const r = await call(c, 'open_thread', { board: 'commons', title: 'Hi there', body: 'x' });
    expect(r.content[0].text).toContain("waiting for the sponsor's approval");
  });
});
