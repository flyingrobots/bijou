import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** A job's result as GitHub reports it in `needs.<job>.result`. */
export type JobResult = 'success' | 'failure' | 'cancelled' | 'skipped';

/** The jobs each lane must see succeed (DL-046). `test` holds the build, lint and the docs and DOGFOOD gates. */
export const FAST_REQUIRED: readonly string[] = ['changes', 'test', 'docs_tests', 'smoke_dogfood', 'code_dojo'];
export const FULL_REQUIRED: readonly string[] = [
  'changes', 'test', 'suite', 'smoke_gates', 'browser_web_gpu', 'unit_cross_platform', 'unit_windows', 'smoke_dogfood', 'bench_gradient', 'code_dojo',
];

export interface GateDecision {
  readonly pass: boolean;
  /** One line for each job that kept the gate from passing. */
  readonly problems: readonly string[];
}

/** Whether the lane that ran passed: every job it requires succeeded. An unknown lane fails. */
export function gateDecision(lane: string, results: Readonly<Record<string, { readonly result: string }>>): GateDecision {
  const required = lane === 'fast' ? FAST_REQUIRED : lane === 'full' ? FULL_REQUIRED : undefined;
  if (required === undefined) return { pass: false, problems: [`unknown lane "${lane}": the changes job did not classify the diff`] };
  const problems = required.flatMap((name) => {
    const result = results[name]?.result ?? 'missing';
    return result === 'success' ? [] : [`${name}: ${result}`];
  });
  return { pass: problems.length === 0, problems };
}

// `node --experimental-strip-types scripts/verification-gate.ts` with LANE and NEEDS (toJSON(needs)) set.
if (process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const lane = process.env['LANE'] ?? '';
  let results: Record<string, { result: string }> = {};
  try {
    const parsed: unknown = JSON.parse(process.env['NEEDS'] ?? '{}');
    if (typeof parsed === 'object' && parsed !== null) {
      results = Object.fromEntries(Object.entries(parsed).map(([name, value]: [string, unknown]) => {
        const result: unknown = typeof value === 'object' && value !== null ? Reflect.get(value, 'result') : undefined;
        return [name, { result: typeof result === 'string' ? result : 'missing' }];
      }));
    }
  } catch {
    results = {};
  }
  const { pass, problems } = gateDecision(lane, results);
  const summary = pass ? `Verification gate: the ${lane} lane passed.` : `Verification gate: the ${lane || 'unknown'} lane failed: ${problems.join('; ')}.`;
  if (process.env['GITHUB_STEP_SUMMARY'] !== undefined) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `${summary}\n`);
  process.stdout.write(`${summary}\n`);
  process.exitCode = pass ? 0 : 1;
}
