import { appendFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

/** A job's result as GitHub reports it in `needs.<job>.result`. */
export type JobResult = 'success' | 'failure' | 'cancelled' | 'skipped';

/** The jobs each lane must see succeed (DL-046). `test` holds the build, lint and the docs and DOGFOOD gates. */
export const FAST_REQUIRED: readonly string[] = ['changes', 'test', 'docs_tests', 'smoke_dogfood', 'code_dojo'];
export const FULL_REQUIRED: readonly string[] = [
  'changes', 'test', 'suite', 'smoke_gates', 'browser_web_gpu', 'unit_cross_platform', 'unit_windows', 'smoke_dogfood', 'bench_gradient', 'host_conformance', 'code_dojo',
];

// Actions can report a successful matrix dependency when a queued leg was cancelled.
export const FAST_MATRIX_JOBS: readonly string[] = [
  'test (20)', 'test (22)', 'Smoke DOGFOOD (landing)', 'Smoke DOGFOOD (docs)',
];
export const FULL_MATRIX_JOBS: readonly string[] = [
  ...FAST_MATRIX_JOBS,
  'Focused Unit Tests (ubuntu, Node 22)',
  'Host Conformance (node)',
  'Host Conformance (bun)',
  ...[20, 22].flatMap((version) => Array.from({ length: 8 }, (_, index) =>
    `Full test suite (Node ${String(version)}, shard ${String(index + 1)} of 8)`)),
];

export interface GateDecision {
  readonly pass: boolean;
  /** One line for each job that kept the gate from passing. */
  readonly problems: readonly string[];
}

/** Whether the lane that ran passed: every job it requires succeeded. An unknown lane fails. */
export function gateDecision(
  lane: string,
  results: Readonly<Record<string, { readonly result: string }>>,
  matrixResults: ReadonlyMap<string, string> = new Map(),
): GateDecision {
  const required = lane === 'fast' ? FAST_REQUIRED : lane === 'full' ? FULL_REQUIRED : undefined;
  if (required === undefined) return { pass: false, problems: [`unknown lane "${lane}": the changes job did not classify the diff`] };
  const problems = required.flatMap((name) => {
    const result = results[name]?.result ?? 'missing';
    return result === 'success' ? [] : [`${name}: ${result}`];
  });
  for (const name of lane === 'fast' ? FAST_MATRIX_JOBS : FULL_MATRIX_JOBS) {
    const result = matrixResults.get(name) ?? 'missing';
    if (result !== 'success') problems.push(`${name}: ${result}`);
  }
  return { pass: problems.length === 0, problems };
}

function workflowJobs(body: unknown): readonly unknown[] {
  const jobs: unknown = typeof body === 'object' && body !== null ? Reflect.get(body, 'jobs') : undefined;
  if (!Array.isArray(jobs)) throw new Error('GitHub Actions returned no jobs list');
  return jobs;
}

async function readMatrixResults(): Promise<ReadonlyMap<string, string>> {
  const { GITHUB_REPOSITORY: repo, GITHUB_RUN_ID: runId, GITHUB_TOKEN: token } = process.env;
  if (!repo || !runId || !token) throw new Error('GitHub Actions job evidence is unavailable');
  const latest = new Map<string, { readonly attempt: number; readonly result: string }>();
  // A partial rerun leaves passing legs in an older attempt. Use the newest
  // record for each name, including any newer cancellation or failure.
  for (let page = 1; page <= 10; page += 1) {
    const url = `https://api.github.com/repos/${repo}/actions/runs/${runId}/jobs?filter=all&per_page=100&page=${String(page)}`;
    const response = await fetch(url, {
      headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' },
      signal: AbortSignal.timeout(15_000),
    });
    if (!response.ok) throw new Error(`GitHub Actions jobs request failed with HTTP ${String(response.status)}`);
    const jobs = workflowJobs(await response.json());
    for (const job of jobs) {
      if (typeof job !== 'object' || job === null) throw new Error('GitHub Actions returned an invalid job');
      const name: unknown = Reflect.get(job, 'name');
      const attempt: unknown = Reflect.get(job, 'run_attempt');
      const conclusion: unknown = Reflect.get(job, 'conclusion');
      if (typeof name !== 'string' || typeof attempt !== 'number') throw new Error('GitHub Actions returned an invalid job identity');
      const result = typeof conclusion === 'string' ? conclusion : 'pending';
      const previous = latest.get(name);
      if (previous === undefined || attempt > previous.attempt || (attempt === previous.attempt && result !== 'success')) {
        latest.set(name, { attempt, result });
      }
    }
    if (jobs.length < 100) return new Map([...latest].map(([name, { result }]) => [name, result]));
  }
  throw new Error('GitHub Actions job evidence exceeded the page limit');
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
  let decision: GateDecision;
  try {
    decision = gateDecision(lane, results, await readMatrixResults());
  } catch (error: unknown) {
    decision = { pass: false, problems: [error instanceof Error ? error.message : String(error)] };
  }
  const { pass, problems } = decision;
  const summary = pass ? `Verification gate: the ${lane} lane passed.` : `Verification gate: the ${lane || 'unknown'} lane failed: ${problems.join('; ')}.`;
  if (process.env['GITHUB_STEP_SUMMARY'] !== undefined) appendFileSync(process.env['GITHUB_STEP_SUMMARY'], `${summary}\n`);
  process.stdout.write(`${summary}\n`);
  process.exitCode = pass ? 0 : 1;
}
