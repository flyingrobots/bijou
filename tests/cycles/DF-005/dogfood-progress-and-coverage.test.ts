import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-005 DOGFOOD progress and coverage cycle', () => {
  it('preserves the progress and loading families this ratchet added even after later coverage increases', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(7);
    expect(coverage.percent).toBeGreaterThanOrEqual(20);
    expect(coverage.coveredFamilyIds).toContain('progress-indicators');
    expect(coverage.coveredFamilyIds).toContain('loading-placeholders');
  });

  it('adds real DOGFOOD stories for progress bars and loading placeholders', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'progress-bar')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'skeleton')).toBe(true);
  });

  it('keeps the ratchet moving upward in 5-point increments after this cycle', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(19);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBe(
      Math.min(100, DOGFOOD_COVERAGE_FLOOR_PERCENT + DOGFOOD_COVERAGE_INCREMENT_PERCENT),
    );
  });
});
