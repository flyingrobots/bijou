import { describe, expect, it } from 'vitest';
import { renderBlockToSurface, renderC4ToSurface, renderClassToSurface, renderMermaid, renderSequenceToSurface } from './index.js';

describe('terminal diagram relationships', () => {
  it('draws bidirectional flowcharts with both arrowheads', () => {
    expect(renderMermaid('flowchart LR\n A <--> B')).toMatch(/◀.*▶/u);
  });

  it('retains a front-matter title wider than a single node', () => {
    expect(renderMermaid('---\ntitle: Deployment overview 界\n---\nflowchart LR\n A')).toContain('Deployment overview 界');
  });

  it.each([['<|--', '◁'], ['--|>', '▷'], ['o--', '◇'], ['--*', '◆'], ['--', '']])(
    'retains the class relationship marker for %s', (edge, marker) => {
      const { text } = renderClassToSurface('classDiagram\n direction LR\n Animal ' + edge + ' Duck');
      expect(text.match(/[◀▶◁▷◇◆]/gu) ?? []).toEqual(marker ? [marker] : []);
    },
  );

  it.each([['-x', '×'], ['--x', '×'], ['<<->>', '◀▶'], ['->', ''], ['-)', '▷']])(
    'renders the sequence endpoints of %s', (signal, markers) => {
      const { text } = renderSequenceToSurface('sequenceDiagram\n A' + signal + 'B: message');
      expect(text.match(/[◀▶×▷]/gu)?.join('') ?? '').toBe(markers);
    },
  );

  it('positions nodes along invisible edges and leaves the gap empty', () => {
    const text = renderMermaid('flowchart LR\n A ~~~ B');
    expect(text).toMatch(/│ +A +│ +│ +B +│/u);
    expect(text).toMatch(/┘ +└/u);
  });

  it('keeps composite block descendants and their connections', () => {
    const { text } = renderBlockToSurface('block-beta\n block:group\n  a["First"] --> b["Second"]\n end');
    expect(text).toContain('First');
    expect(text).toContain('Second');
    expect(text).toContain('▶');
  });

  it('places C4 components inside their declared boundary', () => {
    const source = 'C4Container\n System_Boundary(group, "System") {\n Container(a, "Worker", "Go")\n }';
    const line = renderC4ToSurface(source).text.split('\n').find(row => row.includes('Worker'));
    expect(line).toMatch(/┆.*│.*Worker.*│.*┆/u);
  });

  it.each([['->', '─'], ['-->', '┄'], ['-x', '─'], ['--x', '┄']])(
    'draws the declared stroke for %s',
    (signal, stroke) => {
      const { text } = renderSequenceToSurface('sequenceDiagram\n A' + signal + 'B: message');
      expect(text.split('\n').find(line => line.includes(stroke.repeat(3)))).toContain(stroke.repeat(3));
    },
  );

  it.each(['A->>B:', 'B-->>A:', 'B->>B:', 'Note over A,B:'])('retains complete long labels for %s', signal => {
    const label = '1234567890123456789012345678901234567890';
    const source = 'sequenceDiagram\n participant A\n participant B\n ' + signal + ' ' + label + '\n A->>B: Next';
    for (const width of [42, 90]) {
      const result = renderSequenceToSurface(source, { width });
      expect(result.width).toBe(width);
      expect(result.text.match(/[0-9]+/gu)?.join('')).toBe(label);
      expect(result.text.indexOf('Next')).toBeGreaterThan(result.text.lastIndexOf('0'));
    }
  });

  it('shows a two-participant note without a message arrow', () => {
    const { text } = renderSequenceToSurface('sequenceDiagram\n participant A\n participant B\n Note over A,B: Shared');
    expect(text).toContain('Shared');
    expect(text).not.toMatch(/[▶◀]/u);
  });

  it('decodes entity escapes in participant names and messages', () => {
    const { text } = renderSequenceToSurface('sequenceDiagram\n participant A as API #35;1\n A->>B: request #35;2');
    expect(text).toContain('API #1');
    expect(text).toContain('request #2');
  });
});
