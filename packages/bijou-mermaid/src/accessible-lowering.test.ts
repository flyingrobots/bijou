import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import { DEMOS_A } from '../examples/demo-samples-a.js';
import { DEMOS_B } from '../examples/demo-samples-b.js';
import { renderMermaidToSurface, renderXyChartToSurface } from './index.js';

const ALL_DEMOS = [...DEMOS_A, ...DEMOS_B];
const BRAILLE_RE = /[\u2800-\u28ff]/;
const BOX_DRAWING_RE = /[\u2500-\u257f]/;

describe('Mermaid accessible lowering', () => {
  it.each(ALL_DEMOS.map((demo) => ({ name: demo.name, demo })))(
    'emits plain-text accessible output without Braille or box-drawing for $name',
    ({ demo }) => {
      const ctx = createTestContext({ mode: 'accessible' });
      const { text } = demo.render(ctx);

      expect(text.trim().length).toBeGreaterThan(0);
      expect(text).not.toMatch(BRAILLE_RE);
      expect(text).not.toMatch(BOX_DRAWING_RE);
    },
  );

  it('includes structured semantic labels for charts, graphs, and sequences', () => {
    const ctx = createTestContext({ mode: 'accessible' });
    const byName = new Map(ALL_DEMOS.map((demo) => [demo.name, demo]));

    expect(byName.get('pie')?.render(ctx).text).toContain('%');
    expect(byName.get('xychart')?.render(ctx).text).toContain('X-axis:');
    expect(byName.get('flowchart')?.render(ctx).text).toContain('Edges:');
    expect(byName.get('sequence')?.render(ctx).text).toContain('Participants:');
    expect(byName.get('er')?.render(ctx).text).toContain('Relationships:');
    expect(byName.get('journey')?.render(ctx).text).toContain('score:');
  });

  it('handles empty graphs and descending XY axes cleanly in accessible mode', () => {
    const ctx = createTestContext({ mode: 'accessible' });
    const emptyFlow = renderMermaidToSurface('flowchart LR', { ctx });
    expect(emptyFlow.text).toBe('(empty diagram)');

    const descendingXy = renderXyChartToSurface(
      'xychart-beta\n  x-axis [A, B]\n  y-axis "Latency" 100 --> 0\n  line [80, 20]',
      { ctx },
    );
    expect(descendingXy.text).toContain('Y-axis: 100 to 0');
    expect(descendingXy.text).toContain('A=80, B=20');
  });
});
