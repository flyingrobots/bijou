import { graphemeWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from './vendor/pele/preprocess.js';
import { XyChartDb } from './vendor/pele/diagrams/xychart/db.js';
import { parseXyChart } from './vendor/pele/diagrams/xychart/parser.js';
import { buildTreemap, type TreemapNode } from './vendor/pele/diagrams/treemap/model.js';
import { parseTreemap } from './vendor/pele/diagrams/treemap/parser.js';
import { BrailleCanvas } from './braille.js';
import type { ChartTerminalOptions, ChartTerminalResult } from './chart-pie-quadrant.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

export function renderXyChartToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const db = new XyChartDb();
  if (pre.title) db.title = pre.title;
  parseXyChart(encodeEntities(pre.text) + '\n', db);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 64;
  const h = options.height ?? 18;
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset + 2);
  if (db.title) writeSurfaceText(surface, Math.max(0, Math.floor((w - graphemeWidth(db.title)) / 2)), 0, db.title, pal.title, undefined, ['bold']);

  const leftPad = 7;
  const plotW = Math.max(1, w - leftPad - 2);
  const plotH = Math.max(1, h - 2);
  const originY = titleOffset + plotH;

  let minV = db.hasSetYAxis ? db.yAxis.min : 0;
  let maxV = db.hasSetYAxis ? db.yAxis.max : 0;
  for (const p of db.plots) {
    for (const [, v] of p.data) {
      if (v !== undefined) {
        minV = Math.min(minV, v);
        maxV = Math.max(maxV, v);
      }
    }
  }
  if (!Number.isFinite(maxV) || maxV <= minV) maxV = minV + 10;

  for (let r = titleOffset; r <= originY; r++) surface.set(leftPad - 1, r, { char: '│', fg: pal.border });
  for (let c = leftPad - 1; c < leftPad + plotW; c++) surface.set(c, originY, { char: '─', fg: pal.border });
  surface.set(leftPad - 1, originY, { char: '└', fg: pal.border });
  writeSurfaceText(surface, 0, titleOffset, String(Math.round(maxV)).padStart(5), pal.fg);
  writeSurfaceText(surface, 0, originY, String(Math.round(minV)).padStart(5), pal.fg);

  const axis = db.xAxis;
  const count = Math.max(1, ...db.plots.map(plot => plot.data.length));
  const step = plotW / count;
  const colStep = Math.max(1, Math.floor(step));
  const xColumn = (key: string, index: number): number => {
    if (axis.type === 'band') return Math.min(plotW - 1, Math.floor((index + 0.5) * step));
    if (axis.max === axis.min) return Math.floor(plotW / 2);
    return Math.round((Number(key) - axis.min) / (axis.max - axis.min) * (plotW - 1));
  };
  const yFraction = (value: number): number => Math.max(0, Math.min(1, (value - minV) / (maxV - minV)));
  const zeroRow = originY - Math.round(yFraction(0) * plotH);
  const braille = new BrailleCanvas(plotW, plotH);
  db.plots.forEach((plot, pi) => {
    const color = seriesColor(pal, pi);
    let previous: [number, number] | undefined;
    plot.data.forEach(([key, value], index) => {
      if (value === undefined) {
        previous = undefined;
        return;
      }
      const column = xColumn(key, index);
      if (plot.type === 'bar') {
        const row = originY - Math.round(yFraction(value) * plotH);
        const barWidth = Math.max(1, Math.min(3, colStep - 1));
        const start = Math.max(0, Math.min(plotW - barWidth, column - Math.floor(barWidth / 2)));
        for (let y = Math.min(zeroRow, row); y < Math.max(zeroRow, row); y++) {
          for (let dx = 0; dx < barWidth; dx++) surface.set(leftPad + start + dx, y, { char: '█', fg: color });
        }
      } else {
        const px = column * 2;
        const py = Math.round((1 - yFraction(value)) * (braille.pxH - 1));
        if (previous) braille.line(previous[0], previous[1], px, py, color);
        else braille.plot(px, py, color);
        previous = [px, py];
      }
    });
  });
  braille.paintTo(surface, leftPad, titleOffset);
  const ticks = axis.type === 'band' ? axis.categories : [...new Set(db.plots.flatMap(plot => plot.data.map(([key]) => key)))];
  for (const [index, tick] of ticks.entries()) {
    const start = Math.max(0, Math.min(plotW - tick.length, xColumn(tick, index) - Math.floor(tick.length / 2)));
    writeSurfaceText(surface, leftPad + start, originY + 1, tick.slice(0, colStep), pal.fg);
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderTreemapToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const model = buildTreemap(parseTreemap(encodeEntities(pre.text) + '\n'), pre.title);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 68;
  const h = options.height ?? 20;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);

  function sumVal(node: TreemapNode): number {
    if (node.value !== undefined) return node.value;
    const childrenTotal = node.children?.reduce((sum, child) => sum + sumVal(child), 0) ?? 0;
    return childrenTotal === 0 ? 1 : childrenTotal;
  }

  function layoutSlice(nodes: TreemapNode[], x: number, y: number, bw: number, bh: number, depth: number): void {
    if (nodes.length === 0 || bw < 4 || bh < 3) return;
    const total = nodes.reduce((s, n) => s + sumVal(n), 0) || 1;
    const horiz = bw >= bh;
    let offset = 0;
    nodes.forEach((node, i) => {
      const frac = sumVal(node) / total;
      const isLast = i === nodes.length - 1;
      const size = horiz
        ? (isLast ? bw - offset : Math.max(4, Math.round(frac * bw)))
        : (isLast ? bh - offset : Math.max(3, Math.round(frac * bh)));
      const nx = horiz ? x + offset : x;
      const ny = horiz ? y : y + offset;
      const nw = horiz ? Math.min(size, bw - offset) : bw;
      const nh = horiz ? bh : Math.min(size, bh - offset);
      offset += size;
      if (nw < 3 || nh < 3) return;
      const color = seriesColor(pal, depth * 2 + i);
      drawSurfaceBox(surface, nx, ny, nw, nh, { fg: color });
      const label = node.value !== undefined ? `${node.name} (${String(node.value)})` : node.name;
      writeSurfaceText(surface, nx + 2, ny + 1, label.slice(0, Math.max(0, nw - 3)), color, undefined, ['bold']);
      if (node.children && node.children.length > 0 && nh >= 6 && nw >= 8) {
        layoutSlice(node.children, nx + 1, ny + 2, nw - 2, nh - 3, depth + 1);
      }
    });
  }

  layoutSlice(model.roots, 0, titleOffset, w, h, 0);
  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
