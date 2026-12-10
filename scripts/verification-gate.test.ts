import { describe, expect, it } from 'vitest';
import { FAST_MATRIX_JOBS, FAST_REQUIRED, FULL_MATRIX_JOBS, FULL_REQUIRED, gateDecision } from './verification-gate.js';

const matrix = (jobs: readonly string[]) => new Map(jobs.map((name) => [name, 'success']));

const all = (names: readonly string[], result: string) => Object.fromEntries(names.map((name) => [name, { result }]));

describe('the Verification gate (DL-046)', () => {
  it('names the fast lane\'s jobs, and the full lane\'s, which never include the fast-only doc tests', () => {
    expect([...FAST_REQUIRED].sort()).toEqual(['changes', 'code_dojo', 'docs_tests', 'smoke_dogfood', 'test']);
    expect(FULL_REQUIRED).toEqual(expect.arrayContaining(['changes', 'test', 'suite', 'smoke_gates', 'browser_web_gpu', 'unit_cross_platform', 'unit_windows', 'smoke_dogfood', 'bench_gradient', 'host_conformance', 'code_dojo']));
    expect(FULL_REQUIRED).not.toContain('docs_tests');
  });

  it('passes the fast lane when its jobs succeed and the full lane\'s were skipped', () => {
    const results = { ...all(FULL_REQUIRED, 'skipped'), ...all(FAST_REQUIRED, 'success') };
    expect(gateDecision('fast', results, matrix(FAST_MATRIX_JOBS))).toEqual({ pass: true, problems: [] });
  });

  it('fails the fast lane when one of its jobs failed, was cancelled or was skipped', () => {
    for (const result of ['failure', 'cancelled', 'skipped']) {
      const decision = gateDecision('fast', { ...all(FAST_REQUIRED, 'success'), docs_tests: { result } }, matrix(FAST_MATRIX_JOBS));
      expect(decision.pass).toBe(false);
      expect(decision.problems.join(' ')).toMatch(/docs_tests/u);
    }
  });

  it('passes the full lane only when every full job succeeded; the doc tests may be skipped', () => {
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), docs_tests: { result: 'skipped' } }, matrix(FULL_MATRIX_JOBS)).pass).toBe(true);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), suite: { result: 'skipped' } }, matrix(FULL_MATRIX_JOBS)).pass).toBe(false);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), unit_windows: { result: 'failure' } }, matrix(FULL_MATRIX_JOBS)).pass).toBe(false);
  });

  it('fails either lane when Code Dojo fails', () => {
    expect(gateDecision('fast', { ...all(FAST_REQUIRED, 'success'), code_dojo: { result: 'failure' } }, matrix(FAST_MATRIX_JOBS)).pass).toBe(false);
    expect(gateDecision('full', { ...all(FULL_REQUIRED, 'success'), code_dojo: { result: 'failure' } }, matrix(FULL_MATRIX_JOBS)).pass).toBe(false);
  });

  it('fails without individual proof for the required matrix legs', () => {
    expect(gateDecision('fast', all(FAST_REQUIRED, 'success')).pass).toBe(false);
    expect(gateDecision('full', all(FULL_REQUIRED, 'success')).pass).toBe(false);
  });

  it('fails when GitHub reports success for a matrix with a cancelled leg', () => {
    const results = matrix(FAST_MATRIX_JOBS);
    results.set('Smoke DOGFOOD (docs)', 'cancelled');
    const decision = gateDecision('fast', all(FAST_REQUIRED, 'success'), results);
    expect(decision).toEqual({ pass: false, problems: ['Smoke DOGFOOD (docs): cancelled'] });
  });

  it('treats an unknown lane, or a missing job, as a failure', () => {
    expect(gateDecision('', all(FULL_REQUIRED, 'success')).pass).toBe(false);
    expect(gateDecision('full', {}).pass).toBe(false);
  });
});
