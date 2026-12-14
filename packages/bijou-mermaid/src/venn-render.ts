import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { VennDb } from '#pele/diagrams/venn/db.js';
import { findSpot, layoutCircles } from '#pele/diagrams/venn/layout.js';
import { parseVenn } from '#pele/diagrams/venn/parser.js';
import { accessibleVenn } from './accessible-spatial.js';
import { BrailleCanvas } from './braille.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface VennTerminalOptions extends BijouRenderOptions {
  width?: number;
  height?: number;
}

export interface VennTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderVennToSurface(source: string, options: VennTerminalOptions = {}): VennTerminalResult {
  const pre = preprocess(source);
  const db = new VennDb();
  if (pre.title) db.title = pre.title;
  parseVenn(encodeEntities(pre.text) + '\n', db);
  if (options.ctx?.mode === 'accessible') return accessibleVenn(db, options);

  const pal = resolveMermaidPalette(options.ctx);
  const circles = layoutCircles(db.subsets);
  const index = new Map<string, number>();
  circles.forEach((c, i) => index.set(c.id, i));

  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const c of circles) {
    minX = Math.min(minX, c.x - c.r);
    minY = Math.min(minY, c.y - c.r);
    maxX = Math.max(maxX, c.x + c.r);
    maxY = Math.max(maxY, c.y + c.r);
  }
  if (!Number.isFinite(minX)) {
    minX = 0;
    minY = 0;
    maxX = 1;
    maxY = 1;
  }

  const titleOffset = db.title ? 2 : 0;
  const cellW = options.width ?? 64;
  const cellH = options.height ?? 24;
  const surface = makeSurface(cellW, cellH + titleOffset, options);
  if (db.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((cellW - graphemeWidth(db.title)) / 2)), 0, db.title, pal.title, undefined, ['bold']);
  }

  const braille = new BrailleCanvas(cellW, cellH);
  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const scale = Math.min((braille.pxW - 8) / spanX, (braille.pxH - 8) / spanY);
  const ox = (braille.pxW - spanX * scale) / 2 - minX * scale;
  const oy = (braille.pxH - spanY * scale) / 2 - minY * scale;

  circles.forEach((c, i) => {
    braille.circleOutline(c.x * scale + ox, c.y * scale + oy, c.r * scale, seriesColor(pal, i));
  });
  braille.paintTo(surface, 0, titleOffset);

  for (const subset of db.subsets) {
    const label = subset.label?.length ? subset.label : subset.sets.length === 1 ? subset.sets[0] : undefined;
    if (!label) continue;
    const inside = subset.sets.map((id) => index.get(id)).filter((v): v is number => v !== undefined);
    if (inside.length === 0) continue;
    const insideSet = new Set(inside);
    const outside = circles.map((_, i) => i).filter((i) => !insideSet.has(i));
    const spot = findSpot(circles, inside, outside);
    if (spot.margin <= 0) continue;
    const col = Math.round((spot.x * scale + ox) / 2 - graphemeWidth(label) / 2);
    const row = Math.round((spot.y * scale + oy) / 4) + titleOffset;
    const color = inside.length === 1 && inside[0] !== undefined ? seriesColor(pal, inside[0]) : pal.fg;
    writeSurfaceText(surface, col, row, label, color, undefined, ['bold']);
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
