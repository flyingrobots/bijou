import { graphemeWidth } from '@flyingrobots/bijou';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { z } from 'zod';
import { renderMermaidToSurface, renderXyChartToSurface } from '../../../packages/bijou-mermaid/src/index.js';
import { MermaidSession } from './stdio.js';

const flow = 'flowchart LR\n  Start --> Finish';
const xy = 'xychart-beta\n  x-axis [A, B]\n  y-axis "Jobs" 0 --> 10\n  bar [3, 9]';
const modes = ['interactive', 'static', 'pipe', 'accessible'] as const;
const visualModes = ['interactive', 'static', 'pipe'] as const;

describe('Mermaid output over stdio', () => {
  const server = new MermaidSession();
  beforeAll(() => server.start());
  afterAll(() => server.close());

  it('defaults to auto detection, interactive text and an 80-column XY chart', async () => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 80 } });
    const { text, height } = renderXyChartToSurface(xy, { ctx, width: 80 });
    const result = await server.call({ source: xy });
    expect(result.content).toEqual([{ type: 'text', text }]);
    expect(result.structuredContent).toMatchObject({
      output: 'text', rendered: text, data: { kind: 'xychart', mode: 'interactive', source: xy, width: 80, height },
    });
  });

  it.each(modes.flatMap((mode) => ['text', 'both'].map((output) => ({ mode, output }))))(
    'returns the $mode rendering and resolved metadata for output=$output',
    async ({ mode, output }) => {
      const input = { mode, source: flow, terminalWidth: 80 };
      const ctx = createTestContext({ mode, runtime: { columns: 80 } });
      const { text, width, height } = renderMermaidToSurface(flow, { ctx });
      const result = await server.call({ ...input, output, kind: 'auto' });
      expect(result.isError).not.toBe(true);
      expect(result.content).toEqual([{ type: 'text', text }]);
      expect(result.structuredContent).toEqual({
        output, rendered: text, data: { ...input, kind: 'flowchart', width, height },
      });
      expect(text).not.toContain('\u001b');
    },
  );

  it.each(modes)('omits all rendered text for data-only %s output', async (mode) => {
    const input = { mode, source: flow, terminalWidth: 80 };
    const ctx = createTestContext({ mode, runtime: { columns: 80 } });
    const { width, height } = renderMermaidToSurface(flow, { ctx });
    const result = await server.call({ ...input, output: 'data', kind: 'auto' });
    expect(result.content).toEqual([]);
    expect(result.structuredContent).toEqual({
      output: 'data', data: { ...input, kind: 'flowchart', width, height },
    });
  });

  it.each(visualModes.flatMap((mode) => [20, 240].map((width) => ({ mode, width }))))(
    'lays out the $mode XY chart at $width columns, including the last category',
    async ({ mode, width }) => {
      const ctx = createTestContext({ mode, runtime: { columns: width } });
      const expected = renderXyChartToSurface(xy, { ctx, width });
      const result = await server.call({ source: xy, mode, terminalWidth: width });
      expect(result.structuredContent).toMatchObject({
        rendered: expected.text, data: { width, height: expected.height },
      });
      expect(result.content[0]).toHaveProperty('text', expect.stringContaining('B'));
    },
  );

  it('preserves semantic XY values at the minimum accessible width', async () => {
    const result = await server.call({ source: xy, terminalWidth: 20, mode: 'accessible' });
    const text = z.string().parse(result.structuredContent?.['rendered']);
    expect(text).toContain('X-axis: A, B');
    expect(text).toContain('A=3, B=9');
    expect(text).not.toMatch(/[\u2500-\u257f\u2800-\u28ff]/u);
    expect(Math.max(...text.split('\n').map(graphemeWidth))).toBeLessThanOrEqual(20);
  });

  it.each(visualModes)('bounds content-sized %s output in terminal columns', async (mode) => {
    const source = 'mindmap\n  Root\n    連続連続連続連続連続連続連続';
    const result = await server.call({ source, terminalWidth: 20, mode });
    const { rendered, data } = z.object({
      rendered: z.string(), data: z.object({ width: z.number().int().positive().max(20) }),
    }).parse(result.structuredContent);
    expect(rendered).toContain('Root');
    expect(rendered).toContain('連');
    expect(Math.max(...rendered.split('\n').map(graphemeWidth))).toBeLessThanOrEqual(data.width);
    expect(result.content).toEqual([{ type: 'text', text: rendered }]);
  });
});
