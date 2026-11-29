/** A job's result as GitHub reports it in `needs.<job>.result`. */
export type JobResult = 'success' | 'failure' | 'cancelled' | 'skipped';

/** The jobs each lane must see succeed (DL-046). */
export const FAST_REQUIRED: readonly string[] = [];
export const FULL_REQUIRED: readonly string[] = [];

export interface GateDecision {
  readonly pass: boolean;
  /** One line for each job that kept the gate from passing. */
  readonly problems: readonly string[];
}

/** Whether the lane that ran passed: every job it requires succeeded. */
export function gateDecision(lane: string, results: Readonly<Record<string, { readonly result: string }>>): GateDecision {
  void lane; void results;
  throw new Error('not implemented');
}
