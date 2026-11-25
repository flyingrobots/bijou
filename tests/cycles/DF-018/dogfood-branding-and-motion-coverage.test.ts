import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-018 DOGFOOD branding and motion coverage cycle', () => {
  it('preserves expressive-branding and motion/shader coverage', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(33);
    expect(coverage.percent).toBeGreaterThanOrEqual(94);
    expect(coverage.coveredFamilyIds).toContain('expressive-branding-and-decorative-emphasis');
    expect(coverage.coveredFamilyIds).toContain('motion-and-shader-effects');
  });

  it('adds real DOGFOOD stories for branding and shader/motion surfaces', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'expressive-branding')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'motion-and-shader-effects')).toBe(true);
  });

  it('moves the floor beyond 84 percent', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(84);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(89);
  });
});
