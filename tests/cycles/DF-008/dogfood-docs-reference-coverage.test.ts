import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-008 DOGFOOD docs and reference coverage cycle', () => {
  it('preserves the docs and reference families this ratchet added even after later coverage increases', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(13);
    expect(coverage.percent).toBeGreaterThanOrEqual(37);
    expect(coverage.coveredFamilyIds).toContain('formatted-documents-and-prose');
    expect(coverage.coveredFamilyIds).toContain('linked-destinations');
  });

  it('adds real DOGFOOD stories for formatted prose and explicit links', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'markdown')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'hyperlink')).toBe(true);
  });

  it('keeps the ratchet moving upward in 5-point increments after this cycle', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(34);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBe(
      Math.min(100, DOGFOOD_COVERAGE_FLOOR_PERCENT + DOGFOOD_COVERAGE_INCREMENT_PERCENT),
    );
  });
});
