import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildRadar } from '#pele/diagrams/radar/model.js';
import { parseRadar } from '#pele/diagrams/radar/parser.js';
import { accessibleRadar } from './accessible-charts.js';
import { BrailleCanvas } from './braille.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface RadarTerminalOptions extends BijouRenderOptions {
  width?: number;
  height?: number;
}

export interface RadarTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderRadarToSurface(source: string, options: RadarTerminalOptions = {}): RadarTerminalResult {
  const pre = preprocess(source);
  const model = buildRadar(parseRadar(encodeEntities(pre.text) + '\n'), pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleRadar(model, options);

  const pal = resolveMermaidPalette(options.ctx);
  const cellW = options.width ?? 64;
  const cellH = options.height ?? 24;
  const titleOffset = model.title ? 2 : 0;
  const legendOffset = model.options.showLegend && model.curves.length > 0 ? 2 : 0;

  const surface = makeSurface(cellW, cellH + titleOffset + legendOffset, options);
  if (model.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((cellW - graphemeWidth(model.title)) / 2)), 0, model.title, pal.title, undefined, ['bold']);
  }

  const braille = new BrailleCanvas(cellW, cellH);
  const cx = braille.pxW / 2;
  const cy = braille.pxH / 2;
  const radius = Math.min(braille.pxW * 0.34, braille.pxH * 0.38);
  const n = Math.max(1, model.axes.length);
  const angleAt = (i: number): number => -Math.PI / 2 + (i / n) * Math.PI * 2;

  let maxVal = model.options.max ?? -Infinity;
  if (!Number.isFinite(maxVal)) {
    for (const c of model.curves) for (const v of c.entries) maxVal = Math.max(maxVal, v);
    if (!Number.isFinite(maxVal) || maxVal <= model.options.min) maxVal = model.options.min + 1;
  }
  const minVal = model.options.min;
  const span = Math.max(1e-6, maxVal - minVal);

  const ticks = Math.max(1, model.options.ticks);
  for (let t = 1; t <= ticks; t++) {
    const r = (t / ticks) * radius;
    if (model.options.graticule === 'circle') {
      braille.circleOutline(cx, cy, r, pal.muted);
    } else {
      for (let i = 0; i < n; i++) {
        const a0 = angleAt(i);
        const a1 = angleAt((i + 1) % n);
        braille.line(cx + r * Math.cos(a0), cy + r * Math.sin(a0), cx + r * Math.cos(a1), cy + r * Math.sin(a1), pal.muted);
      }
    }
  }
  for (let i = 0; i < n; i++) {
    const a = angleAt(i);
    braille.line(cx, cy, cx + radius * Math.cos(a), cy + radius * Math.sin(a), pal.muted);
  }

  model.curves.forEach((curve, ci) => {
    const color = seriesColor(pal, ci);
    const pts = Array.from({ length: n }, (_, i) => {
      const frac = Math.max(0, Math.min(1, ((curve.entries[i] ?? minVal) - minVal) / span));
      const a = angleAt(i);
      return [cx + frac * radius * Math.cos(a), cy + frac * radius * Math.sin(a)] as const;
    });
    for (const [i, [x0, y0]] of pts.entries()) {
      const next = pts[(i + 1) % pts.length];
      if (!next) continue;
      const [x1, y1] = next;
      braille.line(x0, y0, x1, y1, color);
    }
  });
  braille.paintTo(surface, 0, titleOffset);

  model.axes.forEach((axis, i) => {
    const a = angleAt(i);
    const cos = Math.cos(a);
    let col = Math.round((cx + (radius + 6) * cos) / 2);
    const row = Math.round((cy + (radius + 5) * Math.sin(a)) / 4) + titleOffset;
    const lw = graphemeWidth(axis.label);
    if (cos < -0.25) col -= lw;
    else if (Math.abs(cos) <= 0.25) col -= Math.floor(lw / 2);
    writeSurfaceText(surface, col, row, axis.label, pal.fg, undefined, ['bold']);
  });

  if (legendOffset > 0) {
    let col = 2;
    model.curves.forEach((curve, ci) => {
      const item = `■ ${curve.label}`;
      writeSurfaceText(surface, col, titleOffset + cellH + 1, item, seriesColor(pal, ci), undefined, ['bold']);
      col += graphemeWidth(item) + 3;
    });
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
