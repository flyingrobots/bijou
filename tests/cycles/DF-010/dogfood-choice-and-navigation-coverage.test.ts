import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-010 DOGFOOD choice and navigation coverage cycle', () => {
  it('preserves at least the DF-010 coverage floor and family additions', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(17);
    expect(coverage.percent).toBeGreaterThanOrEqual(49);
    expect(coverage.coveredFamilyIds).toContain('single-choice');
    expect(coverage.coveredFamilyIds).toContain('peer-navigation');
  });

  it('adds real DOGFOOD stories for single choice and peer navigation', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'select')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'tabs')).toBe(true);
  });

  it('preserves at least the DF-010 floor ratchet', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(44);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(49);
  });
});
