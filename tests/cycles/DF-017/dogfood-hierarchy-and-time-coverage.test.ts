import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-017 DOGFOOD hierarchy and time/dependency coverage cycle', () => {
  it('preserves hierarchy and temporal/dependency coverage', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(31);
    expect(coverage.percent).toBeGreaterThanOrEqual(89);
    expect(coverage.coveredFamilyIds).toContain('hierarchy');
    expect(coverage.coveredFamilyIds).toContain('temporal-or-dependency-views');
  });

  it('adds real DOGFOOD stories for hierarchy and time/dependency structure', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'hierarchy')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'temporal-or-dependency-views')).toBe(true);
  });

  it('moves the floor beyond 79 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(79);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(84);
  });
});
