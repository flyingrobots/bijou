import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { createTestContext } from '../adapters/test/index.js';
import { _resetDefaultContextForTesting, setDefaultContext } from '../context.js';
import { blockRenderNode, renderBlockTree } from './block-tree-render.js';
import { drawnFrame } from './standard-blocks-drawn.test-support.js';
import {
  hierarchyBlock,
  pathProgressBlock,
  progressIndicatorBlock,
  progressiveDisclosureBlock,
  shortcutCueBlock,
  temporalDependencyBlock,
} from './standard-blocks.js';

function draw(block: typeof hierarchyBlock, slots: Readonly<Record<string, unknown>>, width = 60) {
  return drawnFrame(renderBlockTree(blockRenderNode(block, { mode: 'interactive', slots, config: { width } })));
}

describe('standard block drawers call Components under explicit context (flyingrobots/bijou#951)', () => {
  beforeEach(() => {
    setDefaultContext(createTestContext({ mode: 'interactive' }));
  });

  afterEach(() => {
    _resetDefaultContextForTesting();
  });

  it('keeps the block interactive mode when the default context is pipe mode', () => {
    setDefaultContext(createTestContext({ mode: 'pipe' }));

    const treeRows = draw(hierarchyBlock, { root: 'docs/', nodes: ['design/', 'METHOD.md'], selected: 'design/' }).rows.join('\n');
    expect(treeRows).toContain('├─');
    expect(treeRows).toContain('└─');

    const timelineRows = draw(temporalDependencyBlock, {
      title: 'Timeline',
      events: ['09:00 build', '09:05 test'],
      dependency: 'test waits for build',
      selected: '09:00 build',
    }).rows.join('\n');
    expect(timelineRows).toContain('● 09:00 build');
    expect(timelineRows).toContain('│');
    expect(timelineRows).toContain('○ 09:05 test');

    const stepperRow = draw(pathProgressBlock, {
      path: ['Setup', 'Blocks', 'Preview'],
      current: 'Blocks',
      step: 2,
      total: 3,
    }).rows[0] ?? '';
    expect(stepperRow).toContain('✓ Setup');
    expect(stepperRow).toContain('● Blocks');
    expect(stepperRow).toContain('○ Preview');

    const disclosureRow = draw(progressiveDisclosureBlock, {
      label: 'Advanced',
      state: 'closed',
      hiddenCount: 2,
      summary: '2 hidden',
    }).rows[0] ?? '';
    expect(disclosureRow).toContain('▶ Advanced');

    const barRow = draw(progressIndicatorBlock, { label: 'Install', value: '3', total: '5', percent: '60%' }).rows[1] ?? '';
    expect(barRow).toContain('█');
    expect(barRow).toContain('⠐');

    const cueRow = draw(shortcutCueBlock, { shortcuts: ['Esc Close'] }).rows[0] ?? '';
    expect(cueRow).toContain('Esc');
    expect(cueRow).toContain('Close');
  });

  it('mirrors stepper, accordion, and progressBar blocks under a right-to-left test context', () => {
    setDefaultContext(createTestContext({ mode: 'interactive', direction: 'rtl' }));

    const stepperRow = draw(pathProgressBlock, {
      path: ['Setup', 'Blocks', 'Preview'],
      current: 'Blocks',
      step: 2,
      total: 3,
    }).rows[0] ?? '';
    expect(stepperRow.indexOf('○ Preview')).toBeLessThan(stepperRow.indexOf('● Blocks'));
    expect(stepperRow.indexOf('● Blocks')).toBeLessThan(stepperRow.indexOf('✓ Setup'));

    const disclosureRow = draw(progressiveDisclosureBlock, {
      label: 'Advanced',
      state: 'closed',
      hiddenCount: 2,
      summary: '2 hidden',
    }).rows[0] ?? '';
    expect(disclosureRow).toContain('◀');
    expect(disclosureRow.trimStart().endsWith('◀')).toBe(true);

    const barRow = draw(progressIndicatorBlock, { label: 'Install', value: '3', total: '5', percent: '60%' }).rows[1] ?? '';
    expect(barRow).toMatch(/^⠐{22}█{33} 60% $/u);
  });
});
