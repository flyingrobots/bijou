import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-015 DOGFOOD navigation and organization coverage cycle', () => {
  it('preserves progressive-disclosure and path/progress coverage', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(27);
    expect(coverage.percent).toBeGreaterThanOrEqual(77);
    expect(coverage.coveredFamilyIds).toContain('progressive-disclosure');
    expect(coverage.coveredFamilyIds).toContain('path-and-progress');
  });

  it('adds real DOGFOOD stories for disclosure and path/progress', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'progressive-disclosure')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'path-and-progress')).toBe(true);
  });

  it('moves the floor beyond 69 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(69);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(74);
  });
});
