import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildPie } from '#pele/diagrams/pie/model.js';
import { parsePie } from '#pele/diagrams/pie/parser.js';
import { QuadrantDb } from '#pele/diagrams/quadrant/db.js';
import { parseQuadrant } from '#pele/diagrams/quadrant/parser.js';
import { accessiblePie, accessibleQuadrant } from './accessible-charts.js';
import { BrailleCanvas } from './braille.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface ChartTerminalOptions extends BijouRenderOptions {
  width?: number;
  height?: number;
}

export interface ChartTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderPieToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const model = buildPie(parsePie(encodeEntities(pre.text) + '\n'), pre.title);
  if (options.ctx?.mode === 'accessible') return accessiblePie(model, options);
  const pal = resolveMermaidPalette(options.ctx);
  const entries = [...model.sections.entries()];
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;

  const cellW = options.width ?? 64;
  const cellH = options.height ?? 18;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(cellW, cellH + titleOffset, options);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);

  const pieW = Math.min(34, Math.floor(cellW * 0.55));
  const braille = new BrailleCanvas(pieW, cellH);
  const cx = braille.pxW / 2;
  const cy = braille.pxH / 2;
  const r = Math.min(cx, cy) - 2;

  const slices: { start: number; end: number; color: string }[] = [];
  let angle = -Math.PI / 2;
  entries.forEach(([, val], i) => {
    const sweep = (val / total) * Math.PI * 2;
    slices.push({ start: angle, end: angle + sweep, color: seriesColor(pal, i) });
    angle += sweep;
  });

  for (let py = 0; py < braille.pxH; py++) {
    for (let px = 0; px < braille.pxW; px++) {
      const dx = px - cx;
      const dy = py - cy;
      if (dx * dx + dy * dy <= r * r) {
        let a = Math.atan2(dy, dx);
        if (a < -Math.PI / 2) a += Math.PI * 2;
        const sl = slices.find((s) => a >= s.start && a <= s.end) ?? slices[slices.length - 1];
        if (sl) braille.plot(px, py, sl.color);
      }
    }
  }
  braille.paintTo(surface, 0, titleOffset);

  const legendX = pieW + 2;
  entries.forEach(([label, val], i) => {
    const row = titleOffset + 1 + i;
    if (row >= surface.height) return;
    const pct = ((val / total) * 100).toFixed(1);
    writeSurfaceText(surface, legendX, row, `■ ${label} (${pct}%)`, seriesColor(pal, i), undefined, ['bold']);
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderQuadrantToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const db = new QuadrantDb();
  if (pre.title) db.title = pre.title;
  parseQuadrant(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleQuadrant(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 64;
  const h = options.height ?? 20;
  const titleOffset = db.title ? 2 : 0;
  const gy = titleOffset + (db.yAxisTop ? 1 : 0);
  const xAxisRow = gy + h + (db.yAxisBottom ? 1 : 0);
  const surface = makeSurface(w, xAxisRow + 2, options);
  if (db.title) writeSurfaceText(surface, Math.max(0, Math.floor((w - graphemeWidth(db.title)) / 2)), 0, db.title, pal.title, undefined, ['bold']);

  const gx = 4;
  const gw = w - 6;
  const gh = h;
  drawSurfaceBox(surface, gx, gy, gw, gh, { fg: pal.border });
  const mx = gx + Math.floor(gw / 2);
  const my = gy + Math.floor(gh / 2);
  for (let c = gx + 1; c < gx + gw - 1; c++) surface.set(c, my, { char: '┄', fg: pal.muted });
  for (let r = gy + 1; r < gy + gh - 1; r++) surface.set(mx, r, { char: '┆', fg: pal.muted });
  surface.set(mx, my, { char: '┼', fg: pal.border });

  const qPos: [number, number][] = [[mx + 2, gy + 1], [gx + 2, gy + 1], [gx + 2, my + 1], [mx + 2, my + 1]];
  db.quadrants.forEach((q, idx) => {
    const position = qPos[idx];
    if (q && position) writeSurfaceText(surface, position[0], position[1], q.text, pal.muted, undefined, ['dim']);
  });

  db.points.forEach((pt, idx) => {
    const px = gx + 1 + Math.round(pt.x * (gw - 3));
    const py = gy + gh - 2 - Math.round(pt.y * (gh - 3));
    const color = seriesColor(pal, idx);
    surface.set(px, py, { char: '●', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, px + 2, py, pt.text.text, color);
  });

  if (db.yAxisTop) writeSurfaceText(surface, gx, gy - 1, `▲ ${db.yAxisTop.text}`, pal.fg);
  if (db.yAxisBottom) writeSurfaceText(surface, gx, gy + gh, `▼ ${db.yAxisBottom.text}`, pal.fg);
  if (db.xAxisLeft) writeSurfaceText(surface, gx, xAxisRow, `◀ ${db.xAxisLeft.text}`, pal.fg);
  if (db.xAxisRight) writeSurfaceText(surface, gx + gw - graphemeWidth(db.xAxisRight.text) - 2, xAxisRow, `${db.xAxisRight.text} ▶`, pal.fg);

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
