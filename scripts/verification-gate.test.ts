import { describe, expect, it } from 'vitest';
import { FAST_REQUIRED, FULL_REQUIRED, gateDecision } from './verification-gate.js';

const all = (names: readonly string[], result: string) => Object.fromEntries(names.map((name) => [name, { result }]));

describe('the Verification gate (DL-046)', () => {
  it('names the fast lane\'s jobs, and the full lane\'s, which never include the fast-only doc tests', () => {
    expect([...FAST_REQUIRED].sort()).toEqual(['changes', 'code_dojo', 'docs_tests', 'smoke_dogfood', 'test']);
    expect(FULL_REQUIRED).toEqual(expect.arrayContaining(['changes', 'test', 'suite', 'smoke_gates', 'browser_web_gpu', 'unit_cross_platform', 'unit_windows', 'smoke_dogfood', 'bench_gradient', 'code_dojo']));
    expect(FULL_REQUIRED).not.toContain('docs_tests');
  });

  it('passes the fast lane when its jobs succeed and the full lane\'s were skipped', () => {
    const results = { ...all(FULL_REQUIRED, 'skipped'), ...all(FAST_REQUIRED, 'success') };
    expect(gateDecision('fast', results)).toEqual({ pass: true, problems: [] });
  });

  it('fails the fast lane when one of its jobs failed, was cancelled or was skipped', () => {
    for (const result of ['failure', 'cancelled', 'skipped']) {
      const decision = gateDecision('fast', { ...all(FAST_REQUIRED, 'success'), docs_tests: { result } });
      expect(decision.pass).toBe(false);
      expect(decision.problems.join(' ')).toMatch(/docs_tests/u);
    }
  });

  it('passes the full lane only when every full job succeeded; the doc tests may be skipped', () => {
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), docs_tests: { result: 'skipped' } }).pass).toBe(true);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), suite: { result: 'skipped' } }).pass).toBe(false);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), unit_windows: { result: 'failure' } }).pass).toBe(false);
  });

  it('fails either lane when Code Dojo fails', () => {
    expect(gateDecision('fast', { ...all(FAST_REQUIRED, 'success'), code_dojo: { result: 'failure' } }).pass).toBe(false);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), code_dojo: { result: 'failure' } }).pass).toBe(false);
  });

  it('fails without individual proof for the required matrix legs', () => {
    expect(gateDecision('fast', all(FAST_REQUIRED, 'success')).pass).toBe(false);
    expect(gateDecision('full', all(FULL_REQUIRED, 'success')).pass).toBe(false);
  });

  it('treats an unknown lane, or a missing job, as a failure', () => {
    expect(gateDecision('', all(FULL_REQUIRED, 'success')).pass).toBe(false);
    expect(gateDecision('full', {}).pass).toBe(false);
  });
});
