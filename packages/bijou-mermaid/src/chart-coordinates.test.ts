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

  it('keeps both bar series visible in each category', () => {
    const { surface } = renderXyChartToSurface('xychart-beta\n x-axis [A]\n bar [1]\n bar [10]');
    const bars = new Map<ReturnType<typeof surface.get>['fg'], Set<number>>();
    for (let y = 0; y < surface.height; y++) {
      for (let x = 0; x < surface.width; x++) {
        const cell = surface.get(x, y);
        if (cell.char !== '█') continue;
        const columns = bars.get(cell.fg) ?? new Set<number>();
        columns.add(x);
        bars.set(cell.fg, columns);
      }
    }
    expect(bars.size).toBe(2);
    const [left, right] = [...bars.values()];
    expect([...left ?? []].some(x => right?.has(x))).toBe(false);
  });

  it('preserves explicit value-axis limits with out-of-range data', () => {
    const { text } = renderXyChartToSurface('xychart-beta\n x-axis [A,B]\n y-axis 0 --> 10\n line [-5,20]');
    expect(text.split('\n')[0]).toMatch(/^\s*10 /u);
    expect(text).toMatch(/^\s*0 └/mu);
  });

  it('preserves the ordering and plotted values of a descending value axis', () => {
    const series = '\n x-axis [A,B]\n y-axis 10 --> 0\n line [10,0]';
    const size = { width: 31, height: 9 };
    const rows = renderXyChartToSurface('xychart-beta' + series, size).text.split('\n');
    expect(rows[0]).toMatch(/^\s*0 /u);
    expect(rows.at(-2)).toMatch(/^\s*10 └/u);
    const ticks = rows.at(-1) ?? '';
    expect(rows[0]?.charAt(ticks.indexOf('B'))).toMatch(/[⠁-⣿]/u);
    expect(rows.at(-3)?.charAt(ticks.indexOf('A'))).toMatch(/[⠁-⣿]/u);
    const horizontal = renderXyChartToSurface('xychart-beta horizontal' + series, size).text.split('\n');
    const scale = horizontal.at(-1) ?? '';
    expect(scale).toMatch(/^\s*10 +0$/u);
    expect(horizontal.find(r => r.startsWith('A'))?.charAt(scale.indexOf('10'))).toMatch(/[⠁-⣿]/u);
    expect(horizontal.find(r => r.startsWith('B'))?.charAt(scale.lastIndexOf('0'))).toMatch(/[⠁-⣿]/u);
  });

  it('draws category rows with horizontal bars proportional to their values', () => {
    const { text } = renderXyChartToSurface('xychart-beta horizontal\n x-axis [Alpha,Beta]\n bar [2,5]');
    const rows = text.split('\n');
    const lengths = ['Alpha', 'Beta'].map(label => rows.find(row => row.includes(label))?.match(/█+/u)?.[0].length ?? 0);
    expect(lengths[0]).toBeGreaterThan(0);
    expect(lengths[1]).toBeGreaterThan(lengths[0] ?? 0);
  });

  it('keeps each source in a crowded, uneven Sankey column visible', () => {
    const sources = ['A','B','C','D','E','F','Last'];
    const source = 'sankey-beta\n' + sources.map((id, i) => id + ',Target,' + (i === 0 ? '100' : '1')).join('\n');
    const rows = renderSankeyToSurface(source).text.split('\n');
    for (const id of sources) expect(rows.some(row => row.includes('▌' + id))).toBe(true);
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
