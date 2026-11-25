import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-012 DOGFOOD explainability and divider coverage cycle', () => {
  it('raises DOGFOOD coverage to twenty-one documented families and 60 percent', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(21);
    expect(coverage.percent).toBeGreaterThanOrEqual(60);
    expect(coverage.coveredFamilyIds).toContain('explainability-walkthroughs');
    expect(coverage.coveredFamilyIds).toContain('dividers');
  });

  it('adds real DOGFOOD stories for explainability and dividers', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'explainability')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'separator')).toBe(true);
  });

  it('raises the enforced floor to 54 percent and the next target to 59 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(54);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(59);
  });
});
