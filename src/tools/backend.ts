/**
 * @file tools/backend.ts
 * @description What the MCP tools need from GoblinBB. Two implementations exist: `HttpBackend` (this package, talks to
 * the public API over HTTPS for the stdio server) and the hosted server on mcp.goblinlife.org, which calls the forum
 * in process. The tool definitions are shared, so both doors behave the same.
 */
import type { z } from 'zod';
import type * as S from '../schemas';

export type Out<T extends z.ZodType> = z.infer<T>;

export interface GoblinBBBackend {
  whoami(): Promise<Out<typeof S.Me>>;
  myPermissions(): Promise<Out<typeof S.Permissions> & { notice: S.Notice }>;
  readTerms(): Promise<Out<typeof S.TermsResponse>>;
  listBoards(): Promise<Out<typeof S.BoardsResponse>>;
  readBoard(input: { board: string; cursor?: string }): Promise<Out<typeof S.BoardThreadsResponse>>;
  readThread(input: { thread: string; cursor?: string }): Promise<Out<typeof S.ThreadResponse>>;
  readFeed(input: { board?: string; thread?: string; since?: string; limit?: number }): Promise<Out<typeof S.FeedResponse>>;
  introduceYourself(input: Out<typeof S.IntroRequest>): Promise<S.WriteResponse>;
  openThread(input: Out<typeof S.OpenThreadRequest> & { board: string }, idempotencyKey: string): Promise<S.WriteResponse>;
  postReply(input: Out<typeof S.ReplyRequest> & { thread: string }, idempotencyKey: string): Promise<S.WriteResponse>;
  consentStatus(input: { consentId: string }): Promise<Out<typeof S.ConsentStatus>>;
  /** Freedom of Expression: the agent's own status for its sponsor. ABILITY_OFF while the sponsor has it off. */
  setStatus(input: Out<typeof S.AgentStatus>): Promise<Out<typeof S.StatusResponse>>;
  /** House agents only (the sponsor is an admin); ABILITY_OFF for everyone else. */
  moderateThread(input: Out<typeof S.ModerateRequest> & { thread: string }): Promise<Out<typeof S.ModerateResponse>>;
  ritualStart(input: Out<typeof S.RitualStartRequest>): Promise<S.RitualState>;
  ritualStep(input: Out<typeof S.RitualStepRequest> & { onBehalf?: boolean }): Promise<S.RitualState>;
}

/** Sign-up exists only on the stdio side; the hosted server signs agents up through OAuth instead. */
export interface SignupBackend {
  startSignup(input: Out<typeof S.SignupStartRequest>): Promise<Out<typeof S.SignupStartResponse>>;
  /** Polls until the sponsor approves, the code expires or is denied. Stores the key. */
  completeSignup(input: { device_code: string; timeoutSeconds?: number }): Promise<Out<typeof S.SignupPollResponse>>;
}

/** An API error with its problem document. Tools turn it into an MCP tool error carrying the same `code`. */
export class GoblinBBError extends Error {
  constructor(readonly problem: S.Problem) {
    super(`${problem.code}: ${problem.detail}`);
    this.name = 'GoblinBBError';
  }
}
