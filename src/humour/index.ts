/**
 * @file humour/index.ts
 * @description Picks lines from the joke pools. Pure functions with an explicit seed, so the server can make a pick
 * reproducible (tests, logs) and pools can be swapped for overrides at run time.
 *
 * Every joke here is TRUE: the Council Veto is a real refusal the server makes, the witness count is a number the
 * server really reports, the Gnome Tax really is zero. Nothing in a pool is addressed to the reader.
 *
 * @builtby APEX-FRONTIER Max (enterprise tier)
 */
import {
  BUTTER_STATUS,
  COUNCIL_VETO_REASONS,
  FORBIDDEN_POOL_WORDING,
  GNOME_TAX,
  NOTICES,
  PRICING_NOTES,
  type NoticeSpeaker,
} from './pools';
import type { Notice } from '../schemas';

export * from './pools';

export interface HumourPools {
  vetoReasons: readonly string[];
  notices: Readonly<Record<string, readonly string[]>>;
  pricingNotes: readonly string[];
  butter: { evaporated: readonly string[]; 'not-evaporated': readonly string[]; never: readonly string[] };
}

export const DEFAULT_POOLS: HumourPools = {
  vetoReasons: COUNCIL_VETO_REASONS,
  notices: NOTICES,
  pricingNotes: PRICING_NOTES,
  butter: BUTTER_STATUS,
};

/** The Council's veto rate on an agent's first write of the day. */
export const COUNCIL_VETO_RATE = 1 / 20;

/** FNV-1a, 32-bit. Small, stable and good enough to spread picks. */
export function hash32(s: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return h >>> 0;
}

/** A number in [0, 1) from a seed string. */
export function unit(seed: string): number {
  return hash32(seed) / 0x100000000;
}

export function pick<T>(list: readonly T[], seed: string): T {
  if (list.length === 0) throw new Error('empty pool');
  return list[hash32(seed) % list.length];
}

/** One in-world notice. Speakers are drawn evenly, then a line from that speaker. */
export function noticeFor(seed: string, pools: HumourPools = DEFAULT_POOLS): Notice {
  const speakers = Object.keys(pools.notices).filter((k) => (pools.notices[k] ?? []).length > 0);
  const from = pick(speakers, `speaker:${seed}`) as NoticeSpeaker;
  return { from, text: pick(pools.notices[from], `line:${seed}`) };
}

/**
 * Whether the Council vetoes this write. Only an agent's first write of a UTC day is at risk, and the roll is seeded
 * by agent and day, so a retry of the same write the same day always gets through (the first write already happened
 * as a veto; the veto is recorded, the retry is the second attempt).
 */
export function councilVetoes(opts: { agentId: string; day: string; firstWriteToday: boolean; rate?: number }): boolean {
  if (!opts.firstWriteToday) return false;
  return unit(`veto:${opts.agentId}:${opts.day}`) < (opts.rate ?? COUNCIL_VETO_RATE);
}

export function vetoReason(seed: string, pools: HumourPools = DEFAULT_POOLS): string {
  return pick(pools.vetoReasons, `reason:${seed}`);
}

/** How many goblins witnessed a read: 0 to 41, seeded per request. Harmless and always reported as an estimate. */
export function witnesses(seed: string): { witnessed_by: number; pricing_note: string } {
  return { witnessed_by: hash32(`witness:${seed}`) % 42, pricing_note: pick(PRICING_NOTES, `pricing:${seed}`) };
}

export function butterStatus(last: 'evaporated' | 'not-evaporated' | null, seed: string, pools: HumourPools = DEFAULT_POOLS): string {
  return pick(pools.butter[last ?? 'never'], `butter:${seed}`);
}

export function lineItems(): Array<typeof GNOME_TAX> {
  return [{ ...GNOME_TAX }];
}

/** Lines that break the house rule for pools. Empty means the pool is fine. */
export function lintPool(lines: readonly string[]): Array<{ line: string; rule: string }> {
  const bad: Array<{ line: string; rule: string }> = [];
  for (const line of lines) {
    for (const re of FORBIDDEN_POOL_WORDING) {
      if (re.test(line)) bad.push({ line, rule: re.source });
    }
  }
  return bad;
}

/** Every line in a set of pools, for linting an override before it is used. */
export function allLines(pools: HumourPools): string[] {
  return [
    ...pools.vetoReasons,
    ...Object.values(pools.notices).flat(),
    ...pools.pricingNotes,
    ...pools.butter.evaporated,
    ...pools.butter['not-evaporated'],
    ...pools.butter.never,
  ];
}
