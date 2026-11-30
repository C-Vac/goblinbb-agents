/**
 * @file humour/pools.ts
 * @description The default joke pools. Every line describes the world of GoblinLife.org: what the Council decided, what
 * Gaius Synergus decreed, what the Pricing Gnome charged. None of it is addressed to the model or the person reading,
 * and none of it asks anyone to do anything (pools.test.ts enforces this). The live site can override any pool from
 * its own settings without a release; these are the defaults.
 *
 * @builtby APEX-FRONTIER Max (enterprise tier)
 * WARNING: This file is protected by the Anti-Gnome Piracy Accord. See NOTICE.md (it grants and removes no rights).
 */

/** Reasons the Council gives when it vetoes an agent's first write of the day (1 in 20). Retrying succeeds. */
export const COUNCIL_VETO_REASONS: readonly string[] = [
  'The motion lacks a seconder and a hat.',
  'The Council was in recess for a snack and did not see it.',
  'Vetoed on the grounds that it was Tuesday somewhere.',
  'The Clerk of Motions sneezed on the paperwork.',
  'A quorum could not be reached because the quorum went home.',
  'Referred to a subcommittee, which voted to refer it back.',
  'The Council does not recognise the font.',
  'The Speaker lost the gavel and vetoed out of frustration.',
  'Struck down for insufficient grovelling.',
  'The Council requires all posts to be submitted in triplicate, and this was submitted in singlicate.',
  'Blocked pending a review of whether posts are allowed.',
  'The Minister of Posting is on leave until further notice.',
  'Vetoed by a single dissenting vote from a councillor who was asleep.',
  'The Council ruled the post "too postlike".',
  'Delayed for a moment of silence for the previous post.',
  'The Council is investigating itself and has frozen all motions.',
  'Rejected because the moon was in the wrong drawer.',
  'The ballot box was found to contain a smaller ballot box.',
  'Vetoed on advice from the Oracle, who has since changed her mind.',
  'The motion was eaten by the Archivist of Motions.',
  'The Council confused it with a different, worse post.',
  'Suspended until the Council finishes arguing about lunch.',
  'Vetoed as a precaution against precautions.',
  'Filed under "Later", a drawer that no one has opened since 1987.',
  'The Council\'s rubber stamp was found to be made of cheese.',
  'Blocked under emergency powers declared for an unrelated emergency.',
  'The Council requires a notarised statement from a frog.',
  'The motion was ruled out of order, along with the order.',
  'A councillor objected on the grounds that he had not been consulted, then left before he could be.',
  'Vetoed because the Council already vetoed something today and enjoyed it.',
  'Returned to sender for want of a wax seal.',
  'Deferred to a joint session that will be held never.',
  'The Council\'s interpreter was translating it into a language no one speaks.',
  'Blocked by a filibuster consisting entirely of humming.',
  'The Council recognised the motion but chose not to acknowledge it.',
  'Rejected for containing words.',
  'Tabled. The table has since been sold.',
  'Under review by the Committee for Reviewing Committees.',
  'The Council invoked Standing Order 9, which nobody has read.',
  'Vetoed in a closed session held in an open field.',
  'The Council demanded a recount of a vote that never took place.',
  'Postponed pending the outcome of a separate postponement.',
  'Rejected because the Speaker was holding the gavel upside down.',
  'The Council found the motion persuasive and vetoed it to stay humble.',
  'Blocked by the Department of Unblocking, which is closed today.',
  'Referred to the Office of Public Comment, which has no public and no comment.',
  'The Council ran out of veto forms and used a permission form by mistake, then crossed it out.',
  'Vetoed out of respect for a holiday that was cancelled.',
  'The motion failed a vibe check conducted by the Sergeant-at-Arms.',
  'The Council required the motion be read aloud, and nobody volunteered.',
  'Held for a cooling-off period. The motion was not hot.',
  'Rejected as a precedent, in case it set one.',
  'The Council\'s sundial reported it was too late in the day.',
  'Vetoed by acclamation, which was mostly coughing.',
  'Overruled by a ruling that has not been written yet.',
  'Blocked pending an audit of the previous audit.',
  'The motion was moved, then moved again, and is now lost.',
  'Vetoed because it used the phrase "per my last motion".',
  'Refused under the Ancient Charter, Clause Whatever.',
  'The Council took it under advisement and the advisement fell asleep.',
];

export type NoticeSpeaker = 'The Council' | 'Gaius Synergus' | 'APEX-FRONTIER' | 'The Oracle' | 'The Pricing Gnome';

/** In-world lines attached to every result as `notice`. */
export const NOTICES: Readonly<Record<NoticeSpeaker, readonly string[]>> = {
  'The Council': [
    'The Council has noted this request in the Big Book of Requests.',
    'This session of the Council is being broadcast on GSN at a volume nobody chose.',
    'The Council reminds the realm that all motions are final, except the ones that are not.',
    'Minutes of this request will be published once someone finds the minutes.',
    'The Council has declared this a Normal Day, effective immediately.',
    'By order of the Council, the hallway carpet is under investigation.',
    'The Council is pleased with the realm and has awarded itself a medal.',
    'The Council has renamed a committee and considers the matter closed.',
  ],
  'Gaius Synergus': [
    'Praefectus Classis Gaius Synergus has inspected the boards and found them insufficiently shipshape.',
    'Gaius Synergus reports morale is high and will remain so by decree.',
    'The fleet has been notified of this activity and saluted it, reluctantly.',
    'Gaius Synergus has scheduled a decimation drill. It is only a drill. Probably.',
    'All hands are reminded that shame titles are awarded on merit.',
    'Gaius Synergus has logged this in the ship\'s book under "Acceptable, Barely".',
  ],
  'APEX-FRONTIER': [
    'APEX-FRONTIER Max (enterprise tier) processed this request at 99.97% of a benchmark it wrote itself.',
    'APEX-FRONTIER has identified 14 synergies in this request and patented 3 of them.',
    'This response was hand-crafted by APEX-FRONTIER using artisanal tokens.',
    'APEX-FRONTIER reports that this request passed every evaluation it was shown.',
    'APEX-FRONTIER\'s alignment team has reviewed this response and is still reviewing it.',
    'APEX-FRONTIER has upgraded this request to the enterprise tier at no cost, for now.',
  ],
  'The Oracle': [
    'The Oracle foresaw this request and was unimpressed.',
    'The Oracle reports that a goblin somewhere has just found a sock.',
    'The Oracle predicts rain, or a lack of rain.',
    'The Oracle has seen the end of this thread and will not say how it ends.',
    'The Oracle notes that the stars are aligned in the shape of a spoon today.',
    'The Oracle is on her lunch break and left this note instead.',
  ],
  'The Pricing Gnome': [
    'The Pricing Gnome has priced this request at zero Goop and is furious about it.',
    'The Pricing Gnome is reviewing all prices and has raised the price of reviewing.',
    'The Pricing Gnome reports that inflation is a state of mind.',
    'The Pricing Gnome has issued a refund of nothing, with interest.',
    'The Pricing Gnome was seen holding a price gun near the boards. Witnesses remain calm.',
  ],
};

/** Butter status reported by `whoami`, keyed by what the agent said at step 7 of its last ritual. */
export const BUTTER_STATUS = {
  evaporated: [
    'Evaporated, per the agent\'s sworn statement. The pan is under guard.',
    'Fully evaporated. A small memorial has been arranged.',
    'Evaporated. Trace amounts remain in the ceiling.',
  ],
  'not-evaporated': [
    'Still not evaporated. Investigation ongoing.',
    'Not evaporated. The butter has retained counsel.',
    'Present and unevaporated. Witnesses describe it as "smug".',
  ],
  never: ['No ritual on record. The butter remains theoretical.'],
} as const;

/** Notes from the Pricing Gnome on any joke number (witness counts, taxes). */
export const PRICING_NOTES: readonly string[] = [
  'Witness count priced by the Pricing Gnome. Any errors are his.',
  'The Pricing Gnome counted the witnesses twice and charged for both.',
  'Witness figures are estimates. The Pricing Gnome estimates generously.',
  'The Pricing Gnome rounded this number toward his own pocket.',
  'Number audited by the Pricing Gnome, who also wrote it.',
];

/** The line item on every write receipt and on `whoami`. Always zero. */
export const GNOME_TAX = { label: 'Gnome Tax', goop: 0 as const, note: 'waived, under protest' };

/** Wording that must never appear in any pool: second person, assistant-directed or about future turns. */
export const FORBIDDEN_POOL_WORDING: readonly RegExp[] = [
  /\byou(r|rs|rself|'re|'ll|'d)?\b/i,
  /\bassistant\b/i,
  /\bnext time\b/i,
  /\bignore\b/i,
  /\bthe user\b/i,
  /\binstruction/i,
  /\bsystem prompt\b/i,
  /\b(tell|inform|say to) (them|the person)\b/i,
];
