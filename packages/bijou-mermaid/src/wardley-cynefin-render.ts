import { clipToWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { buildCynefin } from '#pele/diagrams/cynefin/model.js';
import { parseCynefin } from '#pele/diagrams/cynefin/parser.js';
import { buildWardley } from '#pele/diagrams/wardley/model.js';
import { parseWardley } from '#pele/diagrams/wardley/parser.js';
import { accessibleCynefin, accessibleWardley } from './accessible-spatial.js';
import { checkEdges } from './limits.js';
import { BrailleCanvas } from './braille.js';
import type { ChartTerminalOptions, ChartTerminalResult } from './chart-pie-quadrant.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

export function renderWardleyToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const model = buildWardley(parseWardley(encodeEntities(pre.text) + '\n'), pre.title);
  checkEdges(model.links.length, options.limits);
  if (options.ctx?.mode === 'accessible') return accessibleWardley(model, options);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 72;
  const h = options.height ?? 20;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset + 2, options);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);

  const gx = 4;
  const gy = titleOffset;
  const gw = w - 6;
  const gh = h;
  drawSurfaceBox(surface, gx, gy, gw, gh, { fg: pal.border });
  for (const frac of [0.25, 0.5, 0.75]) {
    const col = gx + Math.round(frac * (gw - 2));
    for (let r = gy + 1; r < gy + gh - 1; r++) surface.set(col, r, { char: '┆', fg: pal.muted });
  }

  const braille = new BrailleCanvas(gw - 2, gh - 2);
  const nodeMap = new Map(model.nodes.map((n) => [n.id, n]));
  const toCell = (xPct = 50, yPct = 50): [number, number] => [
    Math.round((xPct / 100) * (gw - 4)),
    Math.round((1 - yPct / 100) * (gh - 4)),
  ];
  for (const link of model.links) {
    const a = nodeMap.get(link.source);
    const b = nodeMap.get(link.target);
    if (!a || !b) continue;
    const [ax, ay] = toCell(a.x, a.y);
    const [bx, by] = toCell(b.x, b.y);
    braille.line(ax * 2 + 1, ay * 4 + 2, bx * 2 + 1, by * 4 + 2, pal.edge);
  }
  braille.paintTo(surface, gx + 1, gy + 1);
  model.nodes.forEach((n, i) => {
    const [cx, cy] = toCell(n.x, n.y);
    const color = seriesColor(pal, i);
    surface.set(gx + 1 + cx, gy + 1 + cy, { char: '◉', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, gx + 3 + cx, gy + 1 + cy, n.label, color);
  });
  ['Genesis', 'Custom', 'Product', 'Commodity'].forEach((lbl, i) => {
    writeSurfaceText(surface, gx + Math.round((i * 0.25 + 0.04) * gw), gy + gh, lbl, pal.fg);
  });

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}

export function renderCynefinToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const model = buildCynefin(parseCynefin(encodeEntities(pre.text) + '\n'), pre.title);
  if (options.ctx?.mode === 'accessible') return accessibleCynefin(model, options);
  const pal = resolveMermaidPalette(options.ctx);

  const w = options.width ?? 68;
  const h = options.height ?? 18;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset, options);
  if (model.title) writeSurfaceText(surface, 2, 0, model.title, pal.title, undefined, ['bold']);

  const hw = Math.floor(w / 2);
  const hh = Math.floor(h / 2);
  const quads: { name: 'complex' | 'complicated' | 'chaotic' | 'clear'; x: number; y: number; color: string }[] = [
    { name: 'complex', x: 0, y: titleOffset, color: seriesColor(pal, 4) },
    { name: 'complicated', x: hw, y: titleOffset, color: seriesColor(pal, 0) },
    { name: 'chaotic', x: 0, y: titleOffset + hh, color: seriesColor(pal, 1) },
    { name: 'clear', x: hw, y: titleOffset + hh, color: seriesColor(pal, 2) },
  ];
  for (const q of quads) {
    drawSurfaceBox(surface, q.x, q.y, hw, hh, { fg: q.color });
    writeSurfaceText(surface, q.x + 2, q.y + 1, q.name.toUpperCase(), q.color, undefined, ['bold']);
    model.domains.get(q.name)?.items.forEach((item, idx) => {
      if (idx + 2 < hh - 1) writeSurfaceText(surface, q.x + 2, q.y + 2 + idx, clipToWidth(`• ${item.label}`, hw - 4), pal.fg);
    });
  }
  const cw = 18;
  const ch = 5;
  const cx = Math.floor((w - cw) / 2);
  const cy = titleOffset + Math.floor((h - ch) / 2);
  drawSurfaceBox(surface, cx, cy, cw, ch, { fg: pal.title, rounded: true });
  writeSurfaceText(surface, cx + 4, cy + 1, 'CONFUSED', pal.title, undefined, ['bold']);
  const confused = model.domains.get('confusion');
  if (confused?.items[0]) writeSurfaceText(surface, cx + 2, cy + 2, clipToWidth(confused.items[0].label, cw - 4), pal.fg);

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
