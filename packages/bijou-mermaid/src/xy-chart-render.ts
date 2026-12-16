import { clipToWidth, graphemeWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { XyChartDb } from '#pele/diagrams/xychart/db.js';
import { parseXyChart } from '#pele/diagrams/xychart/parser.js';
import { accessibleXyChart } from './accessible-charts.js';
import { BrailleCanvas } from './braille.js';
import type { ChartTerminalOptions, ChartTerminalResult } from './chart-pie-quadrant.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

interface Sample { category: number; value: number }

function clipValueRange(a: Sample, b: Sample): [Sample, Sample] | undefined {
  if (Math.max(a.value, b.value) < 0 || Math.min(a.value, b.value) > 1) return;
  function clip(point: Sample): Sample {
    const value = Math.max(0, Math.min(1, point.value));
    if (value === point.value) return point;
    return { category: a.category + (b.category - a.category) * ((value - a.value) / (b.value - a.value)), value };
  }
  return [clip(a), clip(b)];
}

export function renderXyChartToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const db = new XyChartDb();
  if (pre.title) db.title = pre.title;
  parseXyChart(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleXyChart(db, options);
  const pal = resolveMermaidPalette(options.ctx);
  const horizontal = db.orientation === 'horizontal';
  const axis = db.xAxis;
  const ticks = axis.type === 'band' ? axis.categories : [...new Set(db.plots.flatMap(plot => plot.data.map(([key]) => key)))];
  const min = Number.isFinite(db.yAxis.min) ? (db.hasSetYAxis ? db.yAxis.min : Math.min(0, db.yAxis.min)) : 0;
  const upper = db.hasSetYAxis ? db.yAxis.max : Math.max(0, db.yAxis.max);
  const max = Number.isFinite(upper) && upper !== min ? upper : min + 10;
  const w = options.width ?? 64;
  const h = options.height ?? 18;
  const top = db.title ? 2 : 0;
  const surface = makeSurface(w, h + top + 2, options);
  if (db.title) writeSurfaceText(surface, Math.max(0, Math.floor((w - graphemeWidth(db.title)) / 2)), 0, db.title, pal.title, undefined, ['bold']);
  const labelWidth = horizontal ? Math.min(Math.floor(w / 2), Math.max(1, ...ticks.map(graphemeWidth))) : Math.max(5, String(min).length, String(max).length);
  const left = labelWidth + 2;
  const width = Math.max(1, w - left - 2);
  const height = Math.max(1, h - 2);
  const bottom = top + height;
  const categories = horizontal ? height : width;
  const valueCells = horizontal ? width : height;
  const count = Math.max(1, ...db.plots.map(plot => plot.data.length));
  const step = categories / count;
  function categoryPosition(key: string, index: number): number {
    if (axis.type === 'band') return Math.min(categories - 1, Math.floor((index + 0.5) * step));
    if (axis.max === axis.min) return Math.floor(categories / 2);
    return Math.round((Number(key) - axis.min) / (axis.max - axis.min) * (categories - 1));
  }
  for (let r = top; r < bottom; r++) surface.set(left - 1, r, { char: '│', fg: pal.border });
  for (let c = left; c < left + width; c++) surface.set(c, bottom, { char: '─', fg: pal.border });
  surface.set(left - 1, bottom, { char: '└', fg: pal.border });
  if (horizontal) {
    writeSurfaceText(surface, left, bottom + 1, String(min), pal.fg);
    writeSurfaceText(surface, left + width - String(max).length, bottom + 1, String(max), pal.fg);
  } else {
    writeSurfaceText(surface, 0, top, String(max).padStart(labelWidth), pal.fg);
    writeSurfaceText(surface, 0, bottom, String(min).padStart(labelWidth), pal.fg);
  }
  for (const [index, tick] of ticks.entries()) {
    const cell = categoryPosition(tick, index);
    if (horizontal) writeSurfaceText(surface, 0, top + cell, clipToWidth(tick, labelWidth), pal.fg);
    else {
      const label = clipToWidth(tick, Math.max(1, Math.floor(step)));
      const labelSize = graphemeWidth(label);
      const x = Math.max(0, Math.min(width - labelSize, cell - Math.floor(labelSize / 2)));
      writeSurfaceText(surface, left + x, bottom + 1, label, pal.fg);
    }
  }
  const canvas = new BrailleCanvas(width, height);
  const pixel = (p: Sample): [number, number] => horizontal
    ? [Math.round(p.value * (canvas.pxW - 1)), Math.round(p.category * 4)]
    : [Math.round(p.category * 2), Math.round((1 - p.value) * (canvas.pxH - 1))];
  const barCount = db.plots.filter(p => p.type === 'bar').length;
  const thickness = Math.max(1, Math.min(3, Math.floor((step - 1) / Math.max(1, barCount))));
  const cellValue = (value: number): number => Math.round(Math.max(0, Math.min(1, value)) * valueCells);
  const zero = cellValue(-min / (max - min));
  let series = 0;
  for (const [pi, plot] of db.plots.entries()) {
    const color = seriesColor(pal, pi);
    let previous: Sample | undefined;
    for (const [i, [key, raw]] of plot.data.entries()) {
      if (raw === undefined) { previous = undefined; continue; }
      const category = categoryPosition(key, i);
      const value = (raw - min) / (max - min);
      if (plot.type === 'bar') {
        const groupSize = thickness * barCount;
        const group = Math.max(0, Math.min(categories - groupSize, category - Math.floor(groupSize / 2)));
        const start = group + series * thickness;
        const end = cellValue(value);
        for (let n = Math.min(zero, end); n < Math.max(zero, end); n++) {
          for (let c = start; c < Math.min(categories, start + thickness); c++) {
            surface.set(horizontal ? left + n : left + c, horizontal ? top + c : bottom - n - 1, { char: '█', fg: color });
          }
        }
      } else {
        const sample = { category, value };
        const segment = clipValueRange(previous ?? sample, sample);
        if (segment) canvas.line(...pixel(segment[0]), ...pixel(segment[1]), color);
        previous = sample;
      }
    }
    if (plot.type === 'bar') series++;
  }
  canvas.paintTo(surface, left, top);
  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
