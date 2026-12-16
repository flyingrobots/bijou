import { describe, expect, it } from 'vitest';
import { ciLane } from './verification-lane-ci.js';

// DL-046: only a pull request whose every path is docs-only takes CI's fast lane.
const decision = (reasons: readonly string[], lane = 'fast'): string => JSON.stringify({
  _schema: { id: 'bijou.verify-lane.event', version: '1.0.0' }, kind: 'lane-decision', lane, dogfood: true,
  reasons: reasons.map((reason, index) => ({ path: `p${String(index)}`, status: 'M', lane: reason === 'docs-only' || reason === 'test-only' || reason === 'script-tooling' ? 'fast' : 'full', reason, pattern: '**', escalation: null })),
  requiredPolicy: 'bijou.verify.fast.v1', base: null,
});

describe('the CI lane for a pull request (DL-046)', () => {
  it('is fast when every path is docs-only', () => {
    expect(ciLane(decision(['docs-only', 'docs-only'])).lane).toBe('fast');
  });

  it('is full when a docs path comes with a test or script path, which DL-030 alone would call fast', () => {
    expect(ciLane(decision(['docs-only', 'script-tooling'])).lane).toBe('full');
    expect(ciLane(decision(['docs-only', 'test-only'])).lane).toBe('full');
  });

  it('is full when the classifier says full, errs, prints nothing, or prints something unreadable', () => {
    expect(ciLane(decision(['docs-only', 'core-runtime'], 'full')).lane).toBe('full');
    expect(ciLane(JSON.stringify({ kind: 'error', code: 'git-failed', lane: 'full' })).lane).toBe('full');
    expect(ciLane('').lane).toBe('full');
    expect(ciLane('not json').lane).toBe('full');
    expect(ciLane(decision([])).lane).toBe('full');
  });

  it('gives a one-line reason', () => {
    expect(ciLane(decision(['docs-only'])).reason).toMatch(/docs-only/u);
    expect(ciLane(decision(['docs-only', 'test-only'])).reason).toMatch(/test-only/u);
  });
});
