import { describe, expect, it } from 'vitest';
import { renderPacketToSurface, renderQuadrantToSurface, renderRailroadToSurface, renderSankeyToSurface, renderXyChartToSurface } from './index.js';

describe('terminal chart coordinates and labels', () => {
  it.each([['Low Reach', 'High Reach'], ['High Reach', 'Low Reach']])('places quadrant endpoints %s and %s on the correct sides', (bottom, top) => {
    const source = `quadrantChart\n x-axis Left --> Right\n y-axis ${bottom} --> ${top}\n Center: [0.5, 0.5]`;
    const rows = renderQuadrantToSurface(source).text.split('\n');
    const center = rows.findIndex((row) => row.includes('Center'));
    const upper = rows.findIndex((row) => row.includes(top));
    expect(upper).toBeGreaterThanOrEqual(0);
    expect(upper).toBeLessThan(center);
    expect(rows.findIndex((row) => row.includes(bottom))).toBeGreaterThan(center);
    expect(rows.some((row) => row.includes('Left') && row.includes('Right'))).toBe(true);
  });

  it('plots both endpoints at the same numeric x for different series lengths', () => {
    const source = 'xychart-beta\n x-axis 0 --> 10\n y-axis 0 --> 10\n line [0,0]\n line [10,10,10]';
    const { text } = renderXyChartToSurface(source);
    const runs = text.split('\n').filter(line => /[⠁-⣿]/u.test(line));
    expect(runs).toHaveLength(2);
    const [top, bottom] = runs;
    expect(top?.length).toBe(bottom?.length);
  });

  it('draws one sample as a visible Braille point', () => {
    expect(renderXyChartToSurface('xychart-beta\n x-axis [A]\n line [5]').text).toMatch(/[⠁-⣿]/u);
  });

  it('extends negative bars below zero and positive bars above it', () => {
    const { text } = renderXyChartToSurface('xychart-beta\n x-axis [A,B,C]\n bar [-10,0,10]');
    const rows = text.split('\n');
    const bars = rows.flatMap((row, y) => Array.from(row.matchAll(/█+/gu), m => ({ x: m.index, y })));
    const xs = [...new Set(bars.map(bar => bar.x))].sort((a, b) => a - b);
    expect(xs).toHaveLength(2);
    const negative = bars.filter(bar => bar.x === xs[0]).map(bar => bar.y);
    const positive = bars.filter(bar => bar.x === xs[1]).map(bar => bar.y);
    expect(Math.min(...negative)).toBeGreaterThan(Math.max(...positive));
  });

  it('aligns every packet field divider with the bit ruler', () => {
    const { surface } = renderPacketToSurface('packet-beta\n 0-15: "A"\n 16-31: "B"');
    expect(surface.get(33, 2).char).toBe('│');
    expect(surface.get(65, 2).char).toBe('│');
  });

  it('reports exact, bounded and unbounded ABNF repetitions distinctly', () => {
    const rule = (count: string) => renderRailroadToSurface('railroad-abnf-beta\n digits = ' + count + 'DIGIT;').text;
    expect(rule('2')).toContain('{2}');
    expect(rule('1*3')).toContain('{1,3}');
    expect(rule('1*')).toContain('+');
    expect(rule('*')).toContain('*');
  });

  it('keeps the end of a seven-node Sankey flow inside the requested width', () => {
    const { text, width } = renderSankeyToSurface('sankey-beta\nA,B,1\nB,C,1\nC,D,1\nD,E,1\nE,F,1\nF,Finish,1', { width: 74 });
    expect(width).toBe(74);
    expect(text).toContain('Finish');
  });
});
