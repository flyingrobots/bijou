import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-016 DOGFOOD data comparison and list coverage cycle', () => {
  it('preserves dense-comparison and exploration-list coverage', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(29);
    expect(coverage.percent).toBeGreaterThanOrEqual(83);
    expect(coverage.coveredFamilyIds).toContain('dense-comparison');
    expect(coverage.coveredFamilyIds).toContain('lists-for-exploration');
  });

  it('adds real DOGFOOD stories for comparison and exploration lists', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'dense-comparison')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'lists-for-exploration')).toBe(true);
  });

  it('moves the floor beyond 74 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(74);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(79);
  });
});
