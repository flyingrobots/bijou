import { appendFileSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/**
 * DL-046's CI lane: `fast` only when every changed path of a pull request classifies `docs-only`
 * under the DL-030 rule table; anything else, an error or no decision at all, is `full`.
 */
export interface CiLane {
  readonly lane: 'fast' | 'full';
  /** Why, in one line, for the job summary. */
  readonly reason: string;
}

const field = (value: unknown, key: string): unknown => (typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined);

function parsed(line: string): unknown {
  try {
    return JSON.parse(line);
  } catch {
    return undefined;
  }
}

/** The CI lane for the JSON Lines `npm run verify:lane` printed. */
export function ciLane(output: string): CiLane {
  const decision = output.split('\n').map((line) => parsed(line.trim())).find((line) => field(line, 'kind') === 'lane-decision');
  if (decision === undefined) return { lane: 'full', reason: 'full: the classifier gave no decision (an error, or no output)' };
  const reasons = field(decision, 'reasons');
  const kinds = Array.isArray(reasons) ? reasons.map((entry) => field(entry, 'reason')).map((kind) => (typeof kind === 'string' ? kind : 'unknown')) : [];
  if (kinds.length === 0) return { lane: 'full', reason: 'full: no changed path' };
  const others = [...new Set(kinds.filter((kind) => kind !== 'docs-only'))].sort();
  if (field(decision, 'lane') !== 'fast' || others.length > 0) return { lane: 'full', reason: `full: not docs-only (${others.join(', ') || 'full'})` };
  return { lane: 'fast', reason: `fast: all ${String(kinds.length)} changed paths are docs-only` };
}

// `npx tsx scripts/verification-lane-ci.ts < verify-lane.jsonl` writes `lane=` to $GITHUB_OUTPUT.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const read = (): string => {
    try {
      return readFileSync(0, 'utf8');
    } catch {
      return '';
    }
  };
  const { lane, reason } = ciLane(read());
  if (process.env['GITHUB_OUTPUT'] !== undefined) appendFileSync(process.env['GITHUB_OUTPUT'], `lane=${lane}\n`);
  if (process.env['GITHUB_STEP_SUMMARY'] !== undefined) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `Verification lane: ${reason}\n`);
  process.stdout.write(`${reason}\n`);
}
