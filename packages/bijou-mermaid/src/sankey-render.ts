import { graphemeWidth } from '@flyingrobots/bijou';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { SankeyDb } from '#pele/diagrams/sankey/db.js';
import { parseSankey, prepareTextForParsing } from '#pele/diagrams/sankey/parser.js';
import { accessibleSankey } from './accessible-spatial.js';
import { checkEdges } from './limits.js';
import { BrailleCanvas } from './braille.js';
import type { ChartTerminalOptions, ChartTerminalResult } from './chart-pie-quadrant.js';
import { makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette } from './theme.js';

export function renderSankeyToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const pre = preprocess(source);
  const encoded = encodeEntities(pre.text) + '\n';
  const db = new SankeyDb();
  if (pre.title) db.title = pre.title;
  parseSankey(prepareTextForParsing(encoded), db, encoded);
  checkEdges(db.links.length, options.limits);
  if (options.ctx?.mode === 'accessible') return accessibleSankey(db, options);
  const pal = resolveMermaidPalette(options.ctx);

  const depth = new Map<string, number>();
  for (const n of db.nodes) depth.set(n.id, 0);
  for (let remaining = db.nodes.length; remaining > 0; remaining--) {
    for (const l of db.links) {
      const d = (depth.get(l.source.id) ?? 0) + 1;
      if (d > (depth.get(l.target.id) ?? 0)) depth.set(l.target.id, d);
    }
  }

  const cols = new Map<number, typeof db.nodes>();
  let maxCol = 0;
  for (const n of db.nodes) {
    const c = depth.get(n.id) ?? 0;
    maxCol = Math.max(maxCol, c);
    const list = cols.get(c) ?? [];
    list.push(n);
    cols.set(c, list);
  }

  const w = options.width ?? 74;
  const tallestColumn = Math.max(0, ...Array.from(cols.values(), nodes => nodes.length));
  const h = Math.max(options.height ?? 18, 3 * tallestColumn + 1);
  const surface = makeSurface(w, h, options);
  const lastLabelWidth = Math.max(1, ...(cols.get(maxCol) ?? []).map(node => graphemeWidth(node.id)));
  const colStep = Math.min(Math.max(14, Math.floor((w - 4) / (maxCol + 1))),
    Math.max(0, w - lastLabelWidth - 3) / Math.max(1, maxCol));

  const flowOf = (id: string): number => {
    const outSum = db.links.filter((l) => l.source.id === id).reduce((s, l) => s + l.value, 0);
    const inSum = db.links.filter((l) => l.target.id === id).reduce((s, l) => s + l.value, 0);
    return Math.max(1, outSum, inSum);
  };

  const nodePos = new Map<string, { x: number; y: number; h: number; color: string; outOff: number; inOff: number }>();
  for (let c = 0; c <= maxCol; c++) {
    const list = cols.get(c) ?? [];
    const colTotal = list.reduce((s, n) => s + flowOf(n.id), 0) || 1;
    const spareRows = h - 1 - list.length * 3;
    let usedFlow = 0;
    let curY = 1;
    list.forEach((n, i) => {
      const start = Math.round(spareRows * (usedFlow / colTotal));
      usedFlow += flowOf(n.id);
      const nh = 2 + Math.round(spareRows * (usedFlow / colTotal)) - start;
      const color = seriesColor(pal, c * 3 + i);
      nodePos.set(n.id, { x: 1 + Math.floor(c * colStep), y: curY, h: nh, color, outOff: 0, inOff: 0 });
      curY += nh + 1;
    });
  }

  const braille = new BrailleCanvas(w, h);
  for (const link of db.links) {
    const s = nodePos.get(link.source.id);
    const t = nodePos.get(link.target.id);
    if (!s || !t) continue;
    const sy = s.y + Math.min(s.h - 1, s.outOff++);
    const ty = t.y + Math.min(t.h - 1, t.inOff++);
    const sx = (s.x + graphemeWidth(link.source.id) + 2) * 2;
    const tx = (t.x - 1) * 2;
    const bands = Math.max(1, Math.round((link.value / flowOf(link.source.id)) * s.h * 2));
    for (let b = 0; b < bands; b++) braille.line(sx, sy * 4 + 1 + b, tx, ty * 4 + 1 + b, s.color);
  }
  braille.paintTo(surface, 0, 0);

  for (const [id, pos] of nodePos) {
    for (let r = pos.y; r < pos.y + pos.h && r < h; r++) surface.set(pos.x, r, { char: '▌', fg: pos.color });
    writeSurfaceText(surface, pos.x + 1, pos.y + Math.floor(pos.h / 2), id, pos.color, undefined, ['bold']);
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width: surface.width, height: surface.height };
}
