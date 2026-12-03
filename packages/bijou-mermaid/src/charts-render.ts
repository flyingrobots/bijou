// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { buildPie } from './vendor/pele/diagrams/pie/model.js';
import { parsePie } from './vendor/pele/diagrams/pie/parser.js';
import { QuadrantDb } from './vendor/pele/diagrams/quadrant/db.js';
import { parseQuadrant } from './vendor/pele/diagrams/quadrant/parser.js';
import { XyChartDb } from './vendor/pele/diagrams/xychart/db.js';
import { parseXyChart } from './vendor/pele/diagrams/xychart/parser.js';
import { buildTreemap, type TreemapNode } from './vendor/pele/diagrams/treemap/model.js';
import { parseTreemap } from './vendor/pele/diagrams/treemap/parser.js';
import { SankeyDb } from './vendor/pele/diagrams/sankey/db.js';
import { parseSankey, prepareTextForParsing } from './vendor/pele/diagrams/sankey/parser.js';
import { buildWardley } from './vendor/pele/diagrams/wardley/model.js';
import { parseWardley } from './vendor/pele/diagrams/wardley/parser.js';
import { buildCynefin } from './vendor/pele/diagrams/cynefin/model.js';
import { parseCynefin } from './vendor/pele/diagrams/cynefin/parser.js';
import {
  BrailleCanvas,
  drawSurfaceBox,
  formatSurface,
  makeSurface,
  writeSurfaceText,
} from './surface-utils.js';

export interface ChartTerminalOptions {
  width?: number;
  height?: number;
  style?: StylePort;
}

export interface ChartTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

const PALETTE = ['#61afef', '#e06c75', '#98c379', '#e5c07b', '#c678dd', '#56b6c2', '#d19a66', '#be5046'];

function prep(source: string) {
  const pre = preprocess(source);
  return { pre, encoded: encodeEntities(pre.text) + '\n' };
}

export function renderPieToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const model = buildPie(parsePie(encoded), pre.title);
  const entries = [...model.sections.entries()];
  const total = entries.reduce((s, [, v]) => s + v, 0) || 1;

  const cellW = options.width ?? 64;
  const cellH = options.height ?? 18;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(cellW, cellH + titleOffset);

  if (model.title) {
    writeSurfaceText(surface, 2, 0, model.title, '#e5c07b', undefined, ['bold']);
  }

  const pieW = Math.min(34, Math.floor(cellW * 0.55));
  const braille = new BrailleCanvas(pieW, cellH);
  const cx = braille.pxW / 2;
  const cy = braille.pxH / 2;
  const r = Math.min(cx, cy) - 2;

  const slices: Array<{ start: number; end: number; color: string }> = [];
  let angle = -Math.PI / 2;
  entries.forEach(([, val], i) => {
    const sweep = (val / total) * Math.PI * 2;
    slices.push({ start: angle, end: angle + sweep, color: PALETTE[i % PALETTE.length]! });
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
    const color = PALETTE[i % PALETTE.length]!;
    writeSurfaceText(surface, legendX, row, `■ ${label} (${pct}%)`, color, undefined, ['bold']);
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderQuadrantToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new QuadrantDb();
  if (pre.title) db.title = pre.title;
  parseQuadrant(encoded, db);

  const w = options.width ?? 64;
  const h = options.height ?? 20;
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset + 2);

  if (db.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((w - db.title.length) / 2)), 0, db.title, '#e5c07b', undefined, ['bold']);
  }

  const gx = 4;
  const gy = titleOffset;
  const gw = w - 6;
  const gh = h;
  drawSurfaceBox(surface, gx, gy, gw, gh, { fg: '#6c7a89' });

  const mx = gx + Math.floor(gw / 2);
  const my = gy + Math.floor(gh / 2);
  for (let c = gx + 1; c < gx + gw - 1; c++) surface.set(c, my, { char: '┄', fg: '#4b5263' });
  for (let r = gy + 1; r < gy + gh - 1; r++) surface.set(mx, r, { char: '┆', fg: '#4b5263' });
  surface.set(mx, my, { char: '┼', fg: '#6c7a89' });

  // Quadrant labels: 1=TR, 2=TL, 3=BL, 4=BR
  const qPos: Array<[number, number]> = [
    [mx + 2, gy + 1],
    [gx + 2, gy + 1],
    [gx + 2, my + 1],
    [mx + 2, my + 1],
  ];
  db.quadrants.forEach((q, idx) => {
    if (!q) return;
    const [qx, qy] = qPos[idx]!;
    writeSurfaceText(surface, qx, qy, q.text, '#5c6370', undefined, ['dim']);
  });

  db.points.forEach((pt, idx) => {
    const px = gx + 1 + Math.round(pt.x * (gw - 3));
    const py = gy + gh - 2 - Math.round(pt.y * (gh - 3));
    const color = PALETTE[idx % PALETTE.length]!;
    surface.set(px, py, { char: '●', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, px + 2, py, pt.text.text, color);
  });

  const axisRow = gy + gh;
  if (db.xAxisLeft) writeSurfaceText(surface, gx, axisRow, `◀ ${db.xAxisLeft.text}`, '#abb2bf');
  if (db.xAxisRight) writeSurfaceText(surface, gx + gw - db.xAxisRight.text.length - 2, axisRow, `${db.xAxisRight.text} ▶`, '#abb2bf');

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderXyChartToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new XyChartDb();
  if (pre.title) db.title = pre.title;
  parseXyChart(encoded, db);

  const w = options.width ?? 64;
  const h = options.height ?? 18;
  const titleOffset = db.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset + 2);

  if (db.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((w - db.title.length) / 2)), 0, db.title, '#e5c07b', undefined, ['bold']);
  }

  const leftPad = 7;
  const plotW = w - leftPad - 2;
  const plotH = h - 2;
  const originY = titleOffset + plotH;

  let minV = db.hasSetYAxis ? db.yAxis.min : 0;
  let maxV = db.hasSetYAxis ? db.yAxis.max : -Infinity;
  for (const p of db.plots) {
    for (const [, v] of p.data) {
      if (v !== undefined) {
        minV = Math.min(minV, v);
        maxV = Math.max(maxV, v);
      }
    }
  }
  if (!Number.isFinite(maxV) || maxV <= minV) maxV = minV + 10;

  // Axes
  for (let r = titleOffset; r <= originY; r++) surface.set(leftPad - 1, r, { char: '│', fg: '#6c7a89' });
  for (let c = leftPad - 1; c < leftPad + plotW; c++) surface.set(c, originY, { char: '─', fg: '#6c7a89' });
  surface.set(leftPad - 1, originY, { char: '└', fg: '#6c7a89' });
  writeSurfaceText(surface, 0, titleOffset, String(Math.round(maxV)).padStart(5), '#abb2bf');
  writeSurfaceText(surface, 0, originY, String(Math.round(minV)).padStart(5), '#abb2bf');

  const cats = db.xAxis.type === 'band' ? db.xAxis.categories : db.plots[0]?.data.map(([k]) => k) ?? [];
  const colStep = Math.max(3, Math.floor(plotW / Math.max(1, cats.length)));

  const braille = new BrailleCanvas(plotW, plotH);
  db.plots.forEach((plot, pi) => {
    const color = PALETTE[pi % PALETTE.length]!;
    if (plot.type === 'bar') {
      plot.data.forEach(([, val], idx) => {
        if (val === undefined) return;
        const frac = (val - minV) / (maxV - minV);
        const barH = Math.max(1, Math.round(frac * plotH));
        const cx = leftPad + idx * colStep + Math.floor(colStep / 2) - 1;
        for (let r = originY - barH; r < originY; r++) {
          for (let dx = 0; dx < Math.max(1, Math.min(3, colStep - 1)); dx++) {
            surface.set(cx + dx, r, { char: '█', fg: color });
          }
        }
      });
    } else {
      let prevPx: [number, number] | undefined;
      plot.data.forEach(([, val], idx) => {
        if (val === undefined) return;
        const frac = (val - minV) / (maxV - minV);
        const px = (idx * colStep + Math.floor(colStep / 2)) * 2;
        const py = Math.max(0, Math.min(braille.pxH - 1, Math.round((1 - frac) * (braille.pxH - 1))));
        if (prevPx) braille.line(prevPx[0], prevPx[1], px, py, color);
        prevPx = [px, py];
      });
    }
  });
  braille.paintTo(surface, leftPad, titleOffset);

  cats.forEach((cat, idx) => {
    const cx = leftPad + idx * colStep;
    writeSurfaceText(surface, cx, originY + 1, cat.slice(0, colStep - 1), '#abb2bf');
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderTreemapToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const model = buildTreemap(parseTreemap(encoded), pre.title);

  const w = options.width ?? 68;
  const h = options.height ?? 20;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset);

  if (model.title) {
    writeSurfaceText(surface, 2, 0, model.title, '#e5c07b', undefined, ['bold']);
  }

  function sumVal(node: TreemapNode): number {
    if (node.value !== undefined) return node.value;
    return (node.children ?? []).reduce((s, c) => s + sumVal(c), 0) || 1;
  }

  function layoutSlice(
    nodes: TreemapNode[],
    x: number,
    y: number,
    bw: number,
    bh: number,
    depth: number,
  ): void {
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

      const color = PALETTE[(depth * 2 + i) % PALETTE.length]!;
      drawSurfaceBox(surface, nx, ny, nw, nh, { fg: color });
      const label = node.value !== undefined ? `${node.name} (${node.value})` : node.name;
      writeSurfaceText(surface, nx + 2, ny + 1, label.slice(0, Math.max(0, nw - 3)), color, undefined, ['bold']);

      if (node.children && node.children.length > 0 && nh >= 6 && nw >= 8) {
        layoutSlice(node.children, nx + 1, ny + 2, nw - 2, nh - 3, depth + 1);
      }
    });
  }

  layoutSlice(model.roots, 0, titleOffset, w, h, 0);
  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderSankeyToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new SankeyDb();
  if (pre.title) db.title = pre.title;
  parseSankey(prepareTextForParsing(encoded), db, encoded);

  // Assign topological column depth
  const depth = new Map<string, number>();
  for (const n of db.nodes) depth.set(n.id, 0);
  for (let pass = 0; pass < db.nodes.length; pass++) {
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

  const w = options.width ?? 72;
  const h = options.height ?? 18;
  const surface = makeSurface(w, h);
  const colStep = Math.max(12, Math.floor((w - 4) / Math.max(1, maxCol + 1)));

  const nodePos = new Map<string, { x: number; y: number; h: number; color: string }>();
  for (let c = 0; c <= maxCol; c++) {
    const list = cols.get(c) ?? [];
    const rowStep = Math.max(3, Math.floor(h / Math.max(1, list.length)));
    list.forEach((n, i) => {
      const color = PALETTE[(c * 3 + i) % PALETTE.length]!;
      const x = 1 + c * colStep;
      const y = 1 + i * rowStep;
      nodePos.set(n.id, { x, y, h: 2, color });
    });
  }

  const braille = new BrailleCanvas(w, h);
  for (const link of db.links) {
    const s = nodePos.get(link.source.id);
    const t = nodePos.get(link.target.id);
    if (!s || !t) continue;
    braille.line((s.x + link.source.id.length + 2) * 2, (s.y + 1) * 4, t.x * 2, (t.y + 1) * 4, s.color);
  }
  braille.paintTo(surface, 0, 0);

  for (const [id, pos] of nodePos) {
    writeSurfaceText(surface, pos.x, pos.y, `▌${id}`, pos.color, undefined, ['bold']);
  }

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderWardleyToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const model = buildWardley(parseWardley(encoded), pre.title);

  const w = options.width ?? 72;
  const h = options.height ?? 20;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset + 2);

  if (model.title) {
    writeSurfaceText(surface, 2, 0, model.title, '#e5c07b', undefined, ['bold']);
  }

  const gx = 4;
  const gy = titleOffset;
  const gw = w - 6;
  const gh = h;
  drawSurfaceBox(surface, gx, gy, gw, gh, { fg: '#6c7a89' });

  // Evolution dividers at 25%, 50%, 75%
  for (const frac of [0.25, 0.5, 0.75]) {
    const col = gx + Math.round(frac * (gw - 2));
    for (let r = gy + 1; r < gy + gh - 1; r++) surface.set(col, r, { char: '┆', fg: '#4b5263' });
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
    braille.line(ax * 2 + 1, ay * 4 + 2, bx * 2 + 1, by * 4 + 2, '#98c379');
  }
  braille.paintTo(surface, gx + 1, gy + 1);

  model.nodes.forEach((n, i) => {
    const [cx, cy] = toCell(n.x, n.y);
    const color = PALETTE[i % PALETTE.length]!;
    surface.set(gx + 1 + cx, gy + 1 + cy, { char: '◉', fg: color, modifiers: ['bold'] });
    writeSurfaceText(surface, gx + 3 + cx, gy + 1 + cy, n.label, color);
  });

  const evoLabels = ['Genesis', 'Custom', 'Product', 'Commodity'];
  evoLabels.forEach((lbl, i) => {
    const col = gx + Math.round((i * 0.25 + 0.04) * gw);
    writeSurfaceText(surface, col, gy + gh, lbl, '#abb2bf');
  });

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}

export function renderCynefinToSurface(source: string, options: ChartTerminalOptions = {}): ChartTerminalResult {
  const { pre, encoded } = prep(source);
  const model = buildCynefin(parseCynefin(encoded), pre.title);

  const w = options.width ?? 68;
  const h = options.height ?? 18;
  const titleOffset = model.title ? 2 : 0;
  const surface = makeSurface(w, h + titleOffset);

  if (model.title) {
    writeSurfaceText(surface, 2, 0, model.title, '#e5c07b', undefined, ['bold']);
  }

  const hw = Math.floor(w / 2);
  const hh = Math.floor(h / 2);
  const quads: Array<{ name: 'complex' | 'complicated' | 'chaotic' | 'clear'; x: number; y: number; color: string }> = [
    { name: 'complex', x: 0, y: titleOffset, color: '#c678dd' },
    { name: 'complicated', x: hw, y: titleOffset, color: '#61afef' },
    { name: 'chaotic', x: 0, y: titleOffset + hh, color: '#e06c75' },
    { name: 'clear', x: hw, y: titleOffset + hh, color: '#98c379' },
  ];

  for (const q of quads) {
    drawSurfaceBox(surface, q.x, q.y, hw, hh, { fg: q.color });
    writeSurfaceText(surface, q.x + 2, q.y + 1, q.name.toUpperCase(), q.color, undefined, ['bold']);
    const dom = model.domains.get(q.name);
    dom?.items.forEach((item, idx) => {
      if (idx + 2 < hh - 1) {
        writeSurfaceText(surface, q.x + 2, q.y + 2 + idx, `• ${item.label}`.slice(0, hw - 4), '#abb2bf');
      }
    });
  }

  // Center Confusion box
  const cw = 18;
  const ch = 5;
  const cx = Math.floor((w - cw) / 2);
  const cy = titleOffset + Math.floor((h - ch) / 2);
  drawSurfaceBox(surface, cx, cy, cw, ch, { fg: '#e5c07b', rounded: true });
  writeSurfaceText(surface, cx + 4, cy + 1, 'CONFUSED', '#e5c07b', undefined, ['bold']);
  const confused = model.domains.get('confusion');
  if (confused?.items[0]) {
    writeSurfaceText(surface, cx + 2, cy + 2, confused.items[0].label.slice(0, cw - 4), '#abb2bf');
  }

  return { surface, text: formatSurface(surface, options.style), width: surface.width, height: surface.height };
}
