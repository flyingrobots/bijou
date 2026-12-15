import { expect, it } from 'vitest';
import { verifyMilestone } from './milestone-evidence.js';
import { runReleaseReadiness } from './release-readiness.js';

const milestone = 'v8.0.0-alpha.5';
const revision = 'a'.repeat(40);
const now = 1800000000000;
const item = { number: 1, state: 'closed', labels: [], kind: 'issue', milestone: 11 };
const pull = { ...item, number: 2, kind: 'pull-request' };
const sample = {
  repository: 'flyingrobots/bijou', milestone, number: 11, revision, observed: now,
  open: 0, closed: 2, items: [item, pull],
};
const checkout = { status: '', packet: '[release](https://github.com/flyingrobots/bijou/milestone/11)', version: '8.0.0-alpha.5' };
const check = (data: unknown) => verifyMilestone(data, milestone, revision, now, checkout);
it.each([
  undefined, {}, { ...sample, repository: 'another/project' }, { ...sample, milestone: 'v7' },
  { ...sample, revision: 'b'.repeat(40) }, { ...sample, observed: now - 600001 },
  { ...sample, observed: now + 1 }, { ...sample, items: [item] }, { ...sample, items: [item, item] },
  { ...sample, items: [item, { ...pull, labels: null }] },
  { ...sample, items: [item, { ...pull, milestone: 12 }] },
  { ...sample, open: 1, closed: 1 },
])('rejects invalid or incomplete observation %#', data => {
  expect(() => check(data)).toThrow();
});

function gate(data: unknown, status: number) {
  const steps: string[] = [];
  const result = runReleaseReadiness({
    milestone, trackerItems: check(data),
    docs: { changelog: '## [Unreleased]', releaseGuide: 'Release Dry Run', releasePacketExists: true },
    stdout: () => undefined, stderr: () => undefined,
    runCommand: step => { steps.push(step.label); return { status }; },
  });
  return { result, steps };
}
it('preserves blockers on both issue and pull request evidence', () => {
  for (const number of [1, 2]) {
    const change = (fields: object) => sample.items.map(row => row.number === number ? { ...row, ...fields } : row);
    expect(gate({ ...sample, open: 1, closed: 1, items: change({ state: 'open' }) }, 0))
      .toEqual({ result: 1, steps: [] });
    expect(gate({ ...sample, items: change({ labels: ['work-in-progress'] }) }, 0))
      .toEqual({ result: 1, steps: [] });
  }
});
it('runs the gate for closed evidence and propagates failure', () => {
  expect(gate(sample, 0).result).toBe(0);
  expect(gate(sample, 1)).toEqual({ result: 1, steps: ['build'] });
});

it('refuses an empty replacement with the same title but a different milestone number', () => {
  expect(() => check({ ...sample, number: 99, closed: 0, items: [] })).toThrow();
});

it.each([{ status: ' M package.json' }, { status: '?? unexpected.ts' }, { packet: '' }, { version: '7.2.0' }])(
  'rejects a changed checkout or missing release identity %#', change => {
    expect(() => verifyMilestone(sample, milestone, revision, now, { ...checkout, ...change })).toThrow();
  },
);

it('recognizes only the exact omissions of tracked files excluded by the seal', () => {
  const omitted = ['.claude/skills/bijou/SKILL.md'];
  const status = ' D .claude/skills/bijou/SKILL.md\0';
  const run = (change: string) => verifyMilestone(sample, milestone, revision, now,
    { ...checkout, status: change, omitted });
  expect(run(status)).toHaveLength(2);
  expect(() => run('')).toThrow();
  expect(() => run('D  .claude/skills/bijou/SKILL.md\0')).toThrow();
  expect(() => run(status + ' M package.json\0')).toThrow();
});
