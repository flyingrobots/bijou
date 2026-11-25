import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-011 DOGFOOD text-entry and staged-form coverage cycle', () => {
  it('raises DOGFOOD coverage to nineteen documented families and 54 percent', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(19);
    expect(coverage.percent).toBeGreaterThanOrEqual(54);
    expect(coverage.coveredFamilyIds).toContain('text-entry');
    expect(coverage.coveredFamilyIds).toContain('multi-field-and-staged-forms');
  });

  it('adds real DOGFOOD stories for text entry and grouped or staged forms', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'text-entry')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'group-wizard')).toBe(true);
  });

  it('raises the enforced floor to 49 percent and the next target to 54 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(49);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(54);
  });
});
