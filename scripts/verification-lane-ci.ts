/**
 * DL-046's CI lane: `fast` only when every changed path of a pull request classifies `docs-only`
 * under the DL-030 rule table; anything else, an error or no decision at all, is `full`.
 */
export interface CiLane {
  readonly lane: 'fast' | 'full';
  /** Why, in one line, for the job summary. */
  readonly reason: string;
}

/** The CI lane for the JSON Lines `npm run verify:lane` printed. */
export function ciLane(output: string): CiLane {
  void output;
  throw new Error('not implemented');
}
