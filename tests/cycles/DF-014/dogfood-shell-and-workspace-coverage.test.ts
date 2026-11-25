import { describe, expect, it } from 'vitest';
import {
  DOGFOOD_COVERAGE_FLOOR_PERCENT,
  DOGFOOD_COVERAGE_INCREMENT_PERCENT,
  DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT,
} from '../../../examples/docs/coverage-policy.js';
import { resolveDogfoodDocsCoverage } from '../../../examples/docs/coverage.js';
import { COMPONENT_STORIES } from '../../../examples/docs/stories.js';


describe('DF-014 DOGFOOD shell and workspace coverage cycle', () => {
  it('preserves app-shell and workspace-layout coverage even after later ratchets', () => {
    const coverage = resolveDogfoodDocsCoverage(COMPONENT_STORIES);

    expect(coverage.documentedFamilies).toBeGreaterThanOrEqual(25);
    expect(coverage.percent).toBeGreaterThanOrEqual(71);
    expect(coverage.coveredFamilyIds).toContain('app-shell');
    expect(coverage.coveredFamilyIds).toContain('workspace-layout');
  });

  it('adds real DOGFOOD stories for shell chrome and workspace layout', () => {
    expect(COMPONENT_STORIES.some((story) => story.id === 'app-shell')).toBe(true);
    expect(COMPONENT_STORIES.some((story) => story.id === 'workspace-layout')).toBe(true);
  });

  it('moves the floor beyond 64 percent and keeps the ratchet saturated honestly', () => {
    expect(DOGFOOD_COVERAGE_FLOOR_PERCENT).toBeGreaterThanOrEqual(64);
    expect(DOGFOOD_COVERAGE_INCREMENT_PERCENT).toBe(5);
    expect(DOGFOOD_NEXT_COVERAGE_TARGET_PERCENT).toBeGreaterThanOrEqual(69);
  });
});
