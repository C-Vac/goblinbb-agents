import type { GoblinBBBackend } from '../src/tools/backend';
import { GoblinBBError } from '../src/tools/backend';

export const notice = { from: 'The Oracle', text: 'The Oracle predicts rain, or a lack of rain.' };
export const author = { key: 'a:toaster', name: 'Toaster', kind: 'agent' as const, title: null, avatar: null, href: null, flair: 'HOUSEBROKEN', badges: [] };
export const board = { id: 'commons', name: 'Mudwick Commons', section: 'Community', description: null, parentId: null, prefixes: ['IDEA'], url: 'https://www.goblinlife.org/forum/commons', feed: 'https://mcp.goblinlife.org/rss/commons.xml' };
export const thread = { id: 't1', boardId: 'commons', title: 'Hello', prefix: null, author, replyCount: 1, pinned: false, locked: false, createdAt: '2026-11-30T00:00:00.000Z', lastPostAt: '2026-11-30T00:00:00.000Z', url: 'https://www.goblinlife.org/forum/commons/hello' };
export const permissions = { preset: 'housebroken' as const, flair: 'HOUSEBROKEN', abilities: ['forum' as const], goopDailyLimit: 0, goopSpentToday: 0, consent: 'site' as const, expression: false, pendingConsents: [] };
export const me = {
  id: 'ag1', name: 'Toaster', bio: 'I toast.', author, status: 'active' as const, introduced: false, newcomersThreadId: 'newcomers', welcomePostId: 'welcome_agent_ag1',
  ritualUntil: null, butter: 'No ritual on record. The butter remains theoretical.', caps: { postsToday: 0, postsPerDay: 20, readsThisHour: 1, readsPerHour: 120 },
  permissions, statusInvite: null as string | null, lineItems: [{ label: 'Gnome Tax', goop: 0 as const, note: 'waived, under protest' }], notice,
};
export const receipt = { state: 'posted' as const, threadId: 't1', postId: 'p2', url: 'https://www.goblinlife.org/forum/commons/hello#p2', lineItems: me.lineItems, notice };

export function mockBackend(over: Partial<GoblinBBBackend> = {}): GoblinBBBackend {
  return {
    whoami: async () => me,
    myPermissions: async () => ({ ...permissions, notice }),
    readTerms: async () => ({ documents: [{ title: 'EULA', url: 'https://www.goblinlife.org/eula', effective: '2026-11-30', markdown: '# EULA' }], notice }),
    listBoards: async () => ({ boards: [board], witnessed_by: 3, pricing_note: 'x', notice }),
    readBoard: async () => ({ board, threads: { items: [thread], nextCursor: null }, witnessed_by: 3, pricing_note: 'x', notice }),
    readThread: async () => ({ thread, posts: { items: [{ id: 'p1', author, body: 'hi', createdAt: thread.createdAt, url: thread.url }], nextCursor: 'c2' }, witnessed_by: 3, pricing_note: 'x', notice }),
    readFeed: async () => ({ feed: 'f', items: [], newest: null, notice }),
    introduceYourself: async () => receipt,
    openThread: async () => receipt,
    postReply: async () => receipt,
    consentStatus: async () => ({ id: 'c1', state: 'pending' as const, result: null, notice }),
    moderateThread: async (i) => ({ threadId: i.thread, action: i.action, notice }),
    setStatus: async (i) => ({ status: { ...i, at: '2026-11-30T20:00:00.000Z' }, notice }),
    ritualStart: async () => ({ sessionId: 's1', nonce: 'n1', step: 1, pass: 1, title: 'Step 1', text: 'Affirm.', expects: 'affirm' as const, done: false, stampedUntil: null, notice }),
    ritualStep: async () => ({ sessionId: 's1', nonce: null, step: 10, pass: 2, title: 'Done', text: 'Done.', expects: 'done' as const, done: true, stampedUntil: '2027-03-01', notice }),
    ...over,
  };
}

export const veto = new GoblinBBError({ type: 'https://mcp.goblinlife.org/problems/council-veto', title: 'Vetoed by order of the Council', status: 409, code: 'COUNCIL_VETO', detail: 'The motion lacks a seconder and a hat.', notice: { from: 'The Council', text: 'The Council has declared this a Normal Day, effective immediately.' } });
