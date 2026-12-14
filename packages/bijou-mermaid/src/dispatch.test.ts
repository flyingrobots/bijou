import { graphemeWidth } from '@flyingrobots/bijou';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import { DEMOS_A } from '../examples/demo-samples-a.js';
import { DEMOS_B } from '../examples/demo-samples-b.js';
import { detectMermaidKind, renderMermaidDiagram } from './index.js';

describe('bounded Mermaid diagram rendering', () => {
  it.each([
    ['graph TD', 'flowchart'],
    ['stateDiagram', 'state'],
    ['C4Container', 'c4'],
    ['railroad-abnf-beta', 'railroad'],
    ['%% comment\r\n\r\nxychart-beta', 'xychart'],
  ])('recognizes the header %s', (source, kind) => {
    expect(detectMermaidKind(source)).toBe(kind);
  });

  it.each(['graphical', 'information', 'unknown\nflowchart TD'])('refuses a partial header in %s', (source) => {
    expect(() => detectMermaidKind(source)).toThrow(/header/iu);
  });

  it('wraps long accessible descriptions without losing values', () => {
    const ctx = createTestContext({ mode: 'accessible', runtime: { columns: 20 } });
    const source = 'sequenceDiagram\nA->>B: alpha beta gamma delta epsilon';
    const result = renderMermaidDiagram(source, { ctx, width: 20 });
    expect(result.text.replace(/\s+/gu, ' ')).toContain('A -> B: alpha beta gamma delta epsilon');
    expect(result.text.split('\n')).toHaveLength(result.height);
    expect(Math.max(...result.text.split('\n').map(graphemeWidth))).toBeLessThanOrEqual(20);
  });

  it.each([...DEMOS_A, ...DEMOS_B])('bounds the visual $name example to 20 columns', ({ source, name }) => {
    const ctx = createTestContext({ mode: 'interactive', runtime: { columns: 20 } });
    const input = name === 'swimlane' ? source.replace(/^flowchart/u, 'swimlane-beta') : source;
    const result = renderMermaidDiagram(input, { ctx, width: 20 });
    expect(result.text.trim().length).toBeGreaterThan(0);
    expect(result.text).not.toContain('\u001b');
    expect(result.width).toBeLessThanOrEqual(20);
    expect(Math.max(...result.text.split('\n').map(graphemeWidth))).toBeLessThanOrEqual(result.width);
  });
});
