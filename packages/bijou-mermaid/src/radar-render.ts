// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { buildRadar } from './vendor/pele/diagrams/radar/model.js';
import { parseRadar } from './vendor/pele/diagrams/radar/parser.js';
import {
  BrailleCanvas,
  formatSurface,
  makeSurface,
  writeSurfaceText,
} from './surface-utils.js';

export interface RadarTerminalOptions {
  width?: number;
  height?: number;
  style?: StylePort;
  palette?: string[];
}

export interface RadarTerminalResult {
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
];

export function renderRadarToSurface(
  source: string,
  options: RadarTerminalOptions = {},
): RadarTerminalResult {
  const pre = preprocess(source);
  const encoded = encodeEntities(pre.text) + '\n';
  const model = buildRadar(parseRadar(encoded), pre.title);

  const palette = options.palette ?? DEFAULT_PALETTE;
  const cellW = options.width ?? 64;
  const cellH = options.height ?? 24;
  const titleOffset = model.title ? 2 : 0;
  const legendOffset = model.options.showLegend && model.curves.length > 0 ? 2 : 0;

  const surface = makeSurface(cellW, cellH + titleOffset + legendOffset);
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
  const cx = braille.pxW / 2;
  const cy = braille.pxH / 2;
  const radius = Math.min(braille.pxW * 0.34, braille.pxH * 0.38);

  const n = Math.max(1, model.axes.length);
  const angleAt = (i: number): number => -Math.PI / 2 + (i / n) * Math.PI * 2;

  let maxVal = model.options.max ?? -Infinity;
  if (!Number.isFinite(maxVal)) {
    for (const c of model.curves) {
      for (const v of c.entries) maxVal = Math.max(maxVal, v);
    }
    if (!Number.isFinite(maxVal) || maxVal <= model.options.min) {
      maxVal = model.options.min + 1;
    }
  }
  const minVal = model.options.min;
  const span = Math.max(1e-6, maxVal - minVal);

  // Graticule rings
  const ticks = Math.max(1, model.options.ticks);
  const ringColor = '#4b5263';
  for (let t = 1; t <= ticks; t++) {
    const r = (t / ticks) * radius;
    if (model.options.graticule === 'circle') {
      braille.circleOutline(cx, cy, r, ringColor);
    } else {
      for (let i = 0; i < n; i++) {
        const a0 = angleAt(i);
        const a1 = angleAt((i + 1) % n);
        braille.line(
          cx + r * Math.cos(a0),
          cy + r * Math.sin(a0),
          cx + r * Math.cos(a1),
          cy + r * Math.sin(a1),
          ringColor,
        );
      }
    }
  }

  // Axis spokes
  for (let i = 0; i < n; i++) {
    const a = angleAt(i);
    braille.line(cx, cy, cx + radius * Math.cos(a), cy + radius * Math.sin(a), ringColor);
  }

  // Curves
  for (let ci = 0; ci < model.curves.length; ci++) {
    const curve = model.curves[ci]!;
    const color = palette[ci % palette.length];
    const pts: Array<[number, number]> = [];
    for (let i = 0; i < n; i++) {
      const v = curve.entries[i] ?? minVal;
      const frac = Math.max(0, Math.min(1, (v - minVal) / span));
      const r = frac * radius;
      const a = angleAt(i);
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    for (let i = 0; i < pts.length; i++) {
      const [x0, y0] = pts[i]!;
      const [x1, y1] = pts[(i + 1) % pts.length]!;
      braille.line(x0, y0, x1, y1, color);
    }
  }

  braille.paintTo(surface, 0, titleOffset);

  // Axis labels around perimeter
  for (let i = 0; i < model.axes.length; i++) {
    const axis = model.axes[i]!;
    const a = angleAt(i);
    const cos = Math.cos(a);
    const sin = Math.sin(a);
    const lx = cx + (radius + 6) * cos;
    const ly = cy + (radius + 5) * sin;
    let col = Math.round(lx / 2);
    const row = Math.round(ly / 4) + titleOffset;
    if (cos < -0.25) col -= axis.label.length;
    else if (Math.abs(cos) <= 0.25) col -= Math.floor(axis.label.length / 2);
    writeSurfaceText(surface, col, row, axis.label, '#abb2bf', undefined, ['bold']);
  }

  // Legend
  if (legendOffset > 0) {
    const row = titleOffset + cellH + 1;
    let col = 2;
    for (let ci = 0; ci < model.curves.length; ci++) {
      const curve = model.curves[ci]!;
      const color = palette[ci % palette.length];
      const item = `■ ${curve.label}`;
      writeSurfaceText(surface, col, row, item, color, undefined, ['bold']);
      col += item.length + 3;
    }
  }

  return {
    surface,
    text: formatSurface(surface, options.style),
    width: surface.width,
    height: surface.height,
  };
}
