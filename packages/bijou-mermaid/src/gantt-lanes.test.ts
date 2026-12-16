import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { expect, test } from 'vitest';
import { renderGanttToSurface } from './seq-gantt-render.js';

const source = `gantt
dateFormat YYYY-MM-DD HH:mm:ss
Write :w, 2026-12-14 00:00:00, 40s
Check :c, 2026-12-14 00:01:00, 10s
Retry :r, 2026-12-14 00:01:20, 10s
Review :v, 2026-12-14 00:00:10, 10s
Merge :milestone, m, 2026-12-14 00:01:40, 0s
`;
const gantt = {
  selected: 'r',
  intervals: {
    w: { lane: 'Law', phase: 'Work' },
    c: { lane: 'Law', phase: 'CI' },
    r: { lane: 'Law', phase: 'CI' },
    v: { lane: 'Policy', phase: 'Review' },
    m: { lane: 'Facts', phase: 'Merge' },
  },
};

test('grouped intervals keep identity and bounded geometry on resize', () => {
  for (const width of [14, 38, 120]) {
    const chart = renderGanttToSurface(source, { width, gantt });
    const cells = chart.geometry;
    expect(cells?.size).toBe(5);
    expect(cells?.get('c')?.y).toBe(cells?.get('r')?.y);
    expect(cells?.get('m')?.width).toBe(1);
    expect(cells?.get('r')?.selected).toBe(true);
    for (const cell of cells?.values() ?? []) {
      expect(cell.x + cell.width).toBeLessThanOrEqual(width);
      expect(cell.y).toBeLessThan(chart.height);
    }
    if (width === 120) {
      expect(chart.text).toContain('Work 40s');
      expect(chart.text).toContain('00:01:40');
      expect(chart.text).toContain('◆');
    }
  }
});

test('default diagram keeps ordinary Mermaid rows', () => {
  expect(renderGanttToSurface(source).geometry).toBeUndefined();
});

test('accessible output keeps original sub-day times and selection', () => {
  const ctx = createTestContext({ mode: 'accessible' });
  const { text } = renderGanttToSurface(source, { ctx, gantt });
  expect(text).toContain('Selected Law / CI (r) 2026-12-14 00:01:20 to 2026-12-14 00:01:30');
  expect(text).not.toContain('◆');
});

test.each(['pipe', 'static'] as const)('overlap stacks and lane colors survive in %s', mode => {
  const ctx = createTestContext({ mode });
  const intervals = { ...gantt.intervals, v: { lane: 'Law', phase: 'Review', color: '#ff9900' } };
  const { surface, geometry, text } = renderGanttToSurface(source, { ctx, gantt: { ...gantt, intervals } });
  const review = geometry?.get('v');
  if (!review) throw new Error('Missing review geometry');
  expect(review.y).not.toBe(geometry?.get('w')?.y);
  expect(surface.get(review.x, review.y).fg).toBe('#ff9900');
  expect(text).toContain('CI');
});

test('one-cell chart separates collisions', () => {
  const { geometry } = renderGanttToSurface(source, { width: 1, gantt });
  expect(new Set(Array.from(geometry?.values() ?? [], cell => cell.y)).size).toBe(5);
});

test('sub-cell temporal overlap cannot collapse into one track', () => {
  const overlapping = source.replace('40s','51s').replace('00:01:00','00:00:50');
  const { geometry } = renderGanttToSurface(overlapping, { width: 14, gantt });
  expect(geometry?.get('w')?.y).not.toBe(geometry?.get('c')?.y);
});

test('the first explicit lane color survives consecutive spans', () => {
  const intervals = { ...gantt.intervals, w: { lane: 'Law', phase: 'Work', laneColor: '#69c8c0' } };
  const { surface, geometry } = renderGanttToSurface(source, { gantt: { ...gantt, intervals } });
  expect(surface.get(0, geometry?.get('w')?.y ?? 0).fg).toBe('#69c8c0');
});

test('styled labels cannot spill into the gap after a bar', () => {
  const intervals = { ...gantt.intervals, c: { lane: 'Law', phase: '\x1b[31mCI\x1b[0m' } };
  const { geometry, surface } = renderGanttToSurface(source, { width: 120, gantt: { intervals } });
  const check = geometry?.get('c');
  if (!check) throw new Error('Missing CI');
  expect(surface.get(check.x + check.width, check.y).char).toBe(' ');
  expect(check.phase).toBe('CI');
});
