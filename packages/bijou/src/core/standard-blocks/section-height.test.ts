import { describe, expect, it } from 'vitest';
import { createTestContext } from '../../adapters/test/index.js';
import { createTextSurface } from '../components/surface-text.js';
import { stripAnsi } from '../text/grapheme.js';
import { surfaceToString } from '../render/differ.js';
import { isSurfaceOutput } from '../standard-blocks.test-support.part01.js';
import {
  activityStreamBlock,
  explainabilityWalkthroughBlock,
  formattedDocumentBlock,
  framedGroupBlock,
  inspectorPanelBlock,
  readerSurfaceBlock,
} from './block-definitions.js';

function renderLines(
  block: typeof formattedDocumentBlock,
  slots: Record<string, unknown>,
  sectionHeight?: number,
): string[] {
  const ctx = createTestContext({ mode: 'interactive' });
  const result = block.render({
    mode: 'interactive',
    slots,
    config: sectionHeight === undefined ? { width: 50 } : { width: 50, sectionHeight },
  });
  if (!isSurfaceOutput(result)) {
    throw new Error('expected Surface output');
  }
  return stripAnsi(surfaceToString(result.output, ctx.style)).split('\n');
}

describe('standard block drawers honour config.sectionHeight (flyingrobots/bijou#952)', () => {
  const twelveRows = createTextSurface(
    Array.from({ length: 12 }, (_, idx) => `row-${String(idx + 1)}`).join('\n'),
  );

  it('caps a 12-row Surface slot in FormattedDocumentBlock to sectionHeight with an ellipsis marker', () => {
    const lines = renderLines(formattedDocumentBlock, {
      heading: 'Doc',
      body: twelveRows,
    }, 4);

    expect(lines).toContain('row-1');
    expect(lines).toContain('row-3');
    expect(lines).not.toContain('row-4');
    expect(lines).toContain('…');
  });

  it('caps ActivityStreamBlock, ExplainabilityWalkthroughBlock, FramedGroupBlock, ReaderSurface, and InspectorPanel', () => {
    const events = Array.from({ length: 12 }, (_, idx) => `event-${String(idx + 1)}`);
    const activity = renderLines(activityStreamBlock, { events }, 4);
    expect(activity).toHaveLength(4);
    expect(activity[3]?.trimEnd()).toBe('…');

    const walkthrough = renderLines(explainabilityWalkthroughBlock, {
      title: 'Why',
      steps: events,
      evidence: 'e',
      decision: 'd',
      nextStep: 'n',
    }, 4);
    expect(walkthrough).toContain('…');
    expect(walkthrough).not.toContain('12. event-12');

    const framed = renderLines(framedGroupBlock, { title: 'Group', items: events }, 4);
    expect(framed.some((line) => line.includes('…'))).toBe(true);
    expect(framed.some((line) => line.includes('event-12'))).toBe(false);

    const reader = renderLines(readerSurfaceBlock, {
      navigation: 'Nav',
      outline: ['a', 'b'],
      content: twelveRows,
    }, 4);
    expect(reader.some((line) => line.includes('…'))).toBe(true);

    const inspector = renderLines(inspectorPanelBlock, {
      selection: 'Sel',
      details: twelveRows,
      actions: ['act'],
    }, 4);
    expect(inspector.some((line) => line.includes('…'))).toBe(true);
  });

  it('supports sectionHeight 1 and leaves exact-height content unmarked', () => {
    const oneRow = renderLines(activityStreamBlock, { events: ['a', 'b', 'c'] }, 1);
    expect(oneRow).toHaveLength(1);
    expect(oneRow[0]?.trimEnd()).toBe('…');

    const exact = renderLines(activityStreamBlock, { events: ['a', 'b', 'c', 'd'] }, 4);
    expect(exact).toHaveLength(4);
    expect(exact).not.toContain('…');
  });
});
