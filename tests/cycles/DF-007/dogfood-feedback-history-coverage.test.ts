import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-007 DOGFOOD feedback and history coverage cycle', () => {
  it('preserves the feedback and history families this ratchet added even after later coverage increases', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(11);
    expect(coverage.percent).toBeGreaterThanOrEqual(31);
    expect(coverage.coveredFamilyIds).toContain('low-level-transient-overlay');
    expect(coverage.coveredFamilyIds).toContain('activity-stream');
  });

  it('adds real DOGFOOD stories for low-level transient overlays and activity streams', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'toast')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'log')).toBe(true);
  });

  it('keeps the ratchet moving upward in 5-point increments after this cycle', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(29);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBe(
      Math.min(100, DOGFOOD_COVERAGE_FLOOR_PERCENT + DOGFOOD_COVERAGE_INCREMENT_PERCENT),
    );
  });
});
