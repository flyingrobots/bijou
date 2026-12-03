import type { StylePort, Surface } from '@flyingrobots/bijou';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { VennDb } from './vendor/pele/diagrams/venn/db.js';
import { parseVenn } from './vendor/pele/diagrams/venn/parser.js';
import { findSpot, layoutCircles } from './vendor/pele/diagrams/venn/layout.js';
import {
  BrailleCanvas,
  formatSurface,
  makeSurface,
  writeSurfaceText,
} from './surface-utils.js';

export interface VennTerminalOptions {
  width?: number;
  height?: number;
  style?: StylePort;
  palette?: string[];
}

export interface VennTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

const DEFAULT_PALETTE = [
  '#61afef',
  '#e06c75',
  '#98c379',
  '#e5c07b',
  '#c678dd',
  '#56b6c2',
];

export function renderVennToSurface(
  source: string,
  options: VennTerminalOptions = {},
): VennTerminalResult {
  const pre = preprocess(source);
  const encoded = encodeEntities(pre.text) + '\n';
  const db = new VennDb();
  if (pre.title) db.title = pre.title;
  parseVenn(encoded, db);

  const model = db;
  const palette = options.palette ?? DEFAULT_PALETTE;
  const circles = layoutCircles(model.subsets);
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

  const titleOffset = model.title ? 2 : 0;
  const cellW = options.width ?? 64;
  const cellH = options.height ?? 24;
  const surface = makeSurface(cellW, cellH + titleOffset);

  if (model.title) {
    writeSurfaceText(
      surface,
      Math.max(0, Math.floor((cellW - model.title.length) / 2)),
      0,
      model.title,
      '#e5c07b',
      undefined,
      ['bold'],
    );
  }

  const braille = new BrailleCanvas(cellW, cellH);
  const padPx = 4;
  const spanX = Math.max(1e-6, maxX - minX);
  const spanY = Math.max(1e-6, maxY - minY);
  const scale = Math.min(
    (braille.pxW - padPx * 2) / spanX,
    (braille.pxH - padPx * 2) / spanY,
  );
  const ox = (braille.pxW - spanX * scale) / 2 - minX * scale;
  const oy = (braille.pxH - spanY * scale) / 2 - minY * scale;

  for (let i = 0; i < circles.length; i++) {
    const c = circles[i]!;
    const color = palette[i % palette.length];
    braille.circleOutline(c.x * scale + ox, c.y * scale + oy, c.r * scale, color);
  }

  braille.paintTo(surface, 0, titleOffset);

  // Place labels at Pele's computed interior Spots.
  for (const subset of model.subsets) {
    const label = subset.label || (subset.sets.length === 1 ? subset.sets[0]! : '');
    if (!label) continue;
    const inside: number[] = [];
    for (const id of subset.sets) {
      const idx = index.get(id);
      if (idx !== undefined) inside.push(idx);
    }
    if (inside.length === 0) continue;
    const insideSet = new Set(inside);
    const outside: number[] = [];
    for (let i = 0; i < circles.length; i++) {
      if (!insideSet.has(i)) outside.push(i);
    }
    const spot = findSpot(circles, inside, outside);
    if (spot.margin <= 0) continue;

    const col = Math.round((spot.x * scale + ox) / 2 - label.length / 2);
    const row = Math.round((spot.y * scale + oy) / 4) + titleOffset;
    const color = inside.length === 1
      ? palette[inside[0]! % palette.length]
      : '#ffffff';
    writeSurfaceText(surface, col, row, label, color, undefined, ['bold']);
  }

  return {
    surface,
    text: formatSurface(surface, options.style),
    width: surface.width,
    height: surface.height,
  };
}
