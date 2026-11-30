import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parse } from 'yaml';
import { FAST_REQUIRED, FULL_REQUIRED } from './verification-gate.js';

// DL-046 in ci.yml: a docs-only pull request runs only the fast lane, and one gate reports the result.
const workflow: unknown = parse(readFileSync(new URL('../.github/workflows/ci.yml', import.meta.url), 'utf8'));
const get = (value: unknown, key: string): unknown => (typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined);
const job = (name: string): unknown => get(get(workflow, 'jobs'), name);
const text = (name: string, key: string): string | undefined => { const value = get(job(name), key); return typeof value === 'string' ? value : undefined; };
const needs = (name: string): string[] => {
  const value = get(job(name), 'needs');
  if (typeof value === 'string') return [value];
  return Array.isArray(value) ? value.filter((entry): entry is string => typeof entry === 'string') : [];
};
const runs = (name: string): string[] => {
  const steps = get(job(name), 'steps');
  return Array.isArray(steps) ? steps.map((step) => get(step, 'run')).filter((run): run is string => typeof run === 'string') : [];
};
const HEAVY = FULL_REQUIRED.filter((name) => !FAST_REQUIRED.includes(name));

describe('ci.yml runs only the fast lane for docs-only pull requests', () => {
  it('classifies the lane in the changes job with the DL-046 script', () => {
    expect(get(get(job('changes'), 'outputs'), 'lane')).toMatch(/steps\.\w+\.outputs\.lane/u);
    expect(runs('changes').some((run) => run.includes('verify:lane') && run.includes('verification-lane-ci.ts'))).toBe(true);
  });

  it('skips every heavy job on the fast lane', () => {
    expect(HEAVY.length).toBeGreaterThan(0);
    for (const name of HEAVY) {
      expect(job(name), name).toBeDefined();
      expect(needs(name), name).toContain('changes');
      expect(text(name, 'if'), name).toBe("needs.changes.outputs.lane != 'fast'");
    }
  });

  it('runs the doc-reading tests only on the fast lane, from the selection script', () => {
    expect(text('docs_tests', 'if')).toBe("needs.changes.outputs.lane == 'fast'");
    expect(needs('docs_tests')).toContain('changes');
    expect(runs('docs_tests').some((run) => run.includes('verification-lane-doc-tests.ts'))).toBe(true);
  });

  it('runs doc selection in a shell that propagates pipeline failures', () => {
    const run = runs('docs_tests').find((command) => command.includes('verification-lane-doc-tests.ts'));
    expect(run).toMatch(/bash -e -o pipefail -c/u);
  });

  it('executes DOGFOOD smoke even when fast-lane paths are outside docs/', () => {
    const steps = get(job('smoke_dogfood'), 'steps');
    expect(Array.isArray(steps)).toBe(true);
    if (!Array.isArray(steps)) return;
    const [skip, ...proof] = steps;
    expect(get(skip, 'if')).toContain("needs.changes.outputs.lane != 'fast'");
    expect(proof.length).toBeGreaterThan(0);
    for (const step of proof) {
      expect(get(step, 'if')).toContain("needs.changes.outputs.lane == 'fast'");
    }
  });

  it('has one always-reporting Verification gate that waits for every lane job and decides with the gate script', () => {
    expect(text('verification_gate', 'name')).toBe('Verification gate');
    expect(text('verification_gate', 'if')).toBe('always()');
    expect(needs('verification_gate').sort()).toEqual([...new Set([...FAST_REQUIRED, ...FULL_REQUIRED])].sort());
    expect(runs('verification_gate').some((run) => run.includes('verification-gate.ts'))).toBe(true);
  });

  it('keeps the wall-time summary waiting for the doc tests too', () => {
    expect(needs('wall_time_summary')).toContain('docs_tests');
  });
});
