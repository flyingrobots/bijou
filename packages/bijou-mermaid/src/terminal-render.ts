// code-dojo: allow-large-file
import { createSurface, type Surface } from '@flyingrobots/bijou';
import {
  cnode,
  compoundLayout,
  direction,
  shiftLayout,
  type CEdge,
  type CNode,
  type Dir,
} from './vendor/pele/layout/compound.js';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { FlowDb } from './vendor/pele/diagrams/flowchart/db.js';
import { buildFlowGraph, type GraphNode } from './vendor/pele/diagrams/flowchart/graph.js';
import { parseFlowchart } from './vendor/pele/diagrams/flowchart/parser.js';
import { canonicalShape } from './vendor/pele/diagrams/flowchart/shapes.js';
import { layoutLabel, type Label } from './vendor/pele/text/label.js';
import type { TextMeasurer } from './vendor/pele/text/measurer.js';
import { decodeEntities } from './vendor/pele/text/entities.js';

// Terminal cell-based measurer: 1 unit = 1 terminal column.
// Uses code-point length for ASCII/BMP; could be swapped for graphemeWidth.
export const terminalMeasurer: TextMeasurer = {
  width(text: string): number {
    return Array.from(text).length;
  },
};

export interface TerminalRenderOptions {
  padding?: number;
  nodeSep?: number;
  edgeSep?: number;
  rankSep?: number;
  maxWidth?: number;
  /** Color overrides (hex strings) for Bijou Surface cells. */
  colors?: {
    nodeFg?: string;
    nodeBorder?: string;
    clusterFg?: string;
    clusterBorder?: string;
    edge?: string;
    edgeLabel?: string;
    title?: string;
  };
}

export interface TerminalRenderResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

// Bitmask for orthogonal line connections in a cell: N=1, E=2, S=4, W=8.
const N = 1;
const E = 2;
const S = 4;
const W = 8;

const JUNCTION: Record<number, string> = {
  [N | S]: '│',
  [N]: '│',
  [S]: '│',
  [E | W]: '─',
  [E]: '─',
  [W]: '─',
  [S | E]: '┌',
  [S | W]: '┐',
  [N | E]: '└',
  [N | W]: '┘',
  [N | S | E]: '├',
  [N | S | W]: '┤',
  [E | W | S]: '┬',
  [E | W | N]: '┴',
  [N | S | E | W]: '┼',
};

function labelLinesText(label: Label): string[] {
  return label.lines.map((line) =>
    decodeEntities(line.map((span) => span.text).join('')),
  );
}

function writeText(
  surface: Surface,
  x: number,
  y: number,
  text: string,
  fg?: string,
  bg?: string,
): void {
  let col = Math.round(x);
  const row = Math.round(y);
  if (row < 0 || row >= surface.height) return;
  for (const ch of text) {
    if (col >= 0 && col < surface.width) {
      surface.set(col, row, { char: ch, fg, bg });
    }
    col++;
  }
}

function drawBox(
  surface: Surface,
  x: number,
  y: number,
  w: number,
  h: number,
  rounded: boolean,
  dashed: boolean,
  fg?: string,
): void {
  const x0 = Math.round(x);
  const y0 = Math.round(y);
  const x1 = x0 + Math.max(2, Math.round(w)) - 1;
  const y1 = y0 + Math.max(2, Math.round(h)) - 1;

  const tl = rounded ? '╭' : '┌';
  const tr = rounded ? '╮' : '┐';
  const bl = rounded ? '╰' : '└';
  const br = rounded ? '╯' : '┘';
  const horiz = dashed ? '┄' : '─';
  const vert = dashed ? '┆' : '│';

  for (let r = y0; r <= y1; r++) {
    for (let c = x0; c <= x1; c++) {
      if (r === y0 && c === x0) surface.set(c, r, { char: tl, fg });
      else if (r === y0 && c === x1) surface.set(c, r, { char: tr, fg });
      else if (r === y1 && c === x0) surface.set(c, r, { char: bl, fg });
      else if (r === y1 && c === x1) surface.set(c, r, { char: br, fg });
      else if (r === y0 || r === y1) surface.set(c, r, { char: horiz, fg });
      else if (c === x0 || c === x1) surface.set(c, r, { char: vert, fg });
      else surface.set(c, r, { char: ' ' });
    }
  }
}

function addSegment(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  c0: number,
  r0: number,
  c1: number,
  r1: number,
): void {
  const setBit = (c: number, r: number, bit: number): void => {
    if (c >= 0 && c < width && r >= 0 && r < height) {
      maskGrid[r * width + c]! |= bit;
    }
  };
  if (c0 === c1 && r0 === r1) return;
  if (r0 === r1) {
    const step = c1 > c0 ? 1 : -1;
    const dirA = step > 0 ? E : W;
    const dirB = step > 0 ? W : E;
    for (let c = c0; c !== c1; c += step) {
      setBit(c, r0, dirA);
      setBit(c + step, r0, dirB);
    }
  } else if (c0 === c1) {
    const step = r1 > r0 ? 1 : -1;
    const dirA = step > 0 ? S : N;
    const dirB = step > 0 ? N : S;
    for (let r = r0; r !== r1; r += step) {
      setBit(c0, r, dirA);
      setBit(c0, r + step, dirB);
    }
  }
}

function drawOrthogonalRoute(
  maskGrid: Uint8Array,
  width: number,
  height: number,
  route: number[],
): { startDir: [number, number]; endDir: [number, number]; endPt: [number, number] } {
  const pts: Array<{ c: number; r: number; axis: number }> = [];
  for (let i = 0; i < route.length; i += 3) {
    const c = Math.round(route[i]!);
    const r = Math.round(route[i + 1]!);
    const axis = route[i + 2]!;
    const prev = pts[pts.length - 1];
    if (!prev || prev.c !== c || prev.r !== r) {
      pts.push({ c, r, axis });
    }
  }
  if (pts.length < 2) {
    const p = pts[0] ?? { c: 0, r: 0 };
    return { startDir: [0, 0], endDir: [0, 1], endPt: [p.c, p.r] };
  }

  // Expand diagonal steps into orthogonal Z-bends or L-bends.
  const expanded: Array<[number, number]> = [[pts[0]!.c, pts[0]!.r]];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1]!;
    const b = pts[i]!;
    if (a.c !== b.c && a.r !== b.r) {
      if (a.axis === 0) {
        // Horizontal flow: step vertically at midpoint column
        const mc = Math.round((a.c + b.c) / 2);
        expanded.push([mc, a.r], [mc, b.r]);
      } else {
        // Vertical flow: step horizontally at midpoint row
        const mr = Math.round((a.r + b.r) / 2);
        expanded.push([a.c, mr], [b.c, mr]);
      }
    }
    expanded.push([b.c, b.r]);
  }

  for (let i = 1; i < expanded.length; i++) {
    const [c0, r0] = expanded[i - 1]!;
    const [c1, r1] = expanded[i]!;
    addSegment(maskGrid, width, height, c0, r0, c1, r1);
  }

  const [sc0, sr0] = expanded[0]!;
  const [sc1, sr1] = expanded[1]!;
  const [ec0, er0] = expanded[expanded.length - 2]!;
  const [ec1, er1] = expanded[expanded.length - 1]!;

  return {
    startDir: [Math.sign(sc1 - sc0), Math.sign(sr1 - sr0)],
    endDir: [Math.sign(ec1 - ec0), Math.sign(er1 - er0)],
    endPt: [ec1, er1],
  };
}

function arrowGlyph(dx: number, dy: number): string {
  if (dx > 0) return '▶';
  if (dx < 0) return '◀';
  if (dy > 0) return '▼';
  if (dy < 0) return '▲';
  return '▼';
}

export function surfaceToString(surface: Surface): string {
  const lines: string[] = [];
  for (let r = 0; r < surface.height; r++) {
    let row = '';
    for (let c = 0; c < surface.width; c++) {
      row += surface.get(c, r).char || ' ';
    }
    lines.push(row.replace(/\s+$/, ''));
  }
  while (lines.length > 0 && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

export function renderFlowDbToSurface(
  db: FlowDb,
  options: TerminalRenderOptions = {},
): TerminalRenderResult {
  const graph = buildFlowGraph(db);
  const pad = options.padding ?? 1;
  const nodeSep = options.nodeSep ?? 4;
  const edgeSep = options.edgeSep ?? 2;
  const rankSep = options.rankSep ?? (db.direction === 'LR' || db.direction === 'RL' ? 5 : 3);
  const colors = options.colors ?? {};

  const index = new Map<string, number>();
  graph.nodes.forEach((n, i) => index.set(n.id, i));

  interface NodeBox {
    node: GraphNode;
    lines: string[];
    shape: string;
    w: number;
    h: number;
  }

  const boxes: NodeBox[] = [];
  const cnodes: CNode[] = [];

  for (const node of graph.nodes) {
    const markdown = node.labelType === 'markdown';
    if (node.isGroup) {
      const label = layoutLabel(node.label, markdown, terminalMeasurer, 1, 60, 0);
      const lines = labelLinesText(label);
      const titleW = lines.reduce((m, l) => Math.max(m, l.length), 0);
      boxes.push({ node, lines, shape: 'group', w: 0, h: 0 });
      const c = cnode(0, 0);
      c.isGroup = true;
      c.dir = node.dir ? direction(node.dir) : undefined;
      c.padX = 2;
      c.padTop = lines.length > 0 ? lines.length + 1 : 2;
      c.padBottom = 1;
      c.minW = titleW + 4;
      cnodes.push(c);
    } else {
      const shape = canonicalShape(node.shape);
      const label = layoutLabel(node.label || node.id, markdown, terminalMeasurer, 1, 36, 0);
      const lines = labelLinesText(label);
      const textW = lines.reduce((m, l) => Math.max(m, l.length), 0);
      const w = Math.max(textW + 4, 5);
      const h = Math.max(lines.length + 2, 3);
      boxes.push({ node, lines, shape, w, h });
      cnodes.push(cnode(w, h));
    }
  }

  for (let i = 0; i < graph.nodes.length; i++) {
    const p = graph.nodes[i]!.parentId;
    if (p !== undefined) {
      const pi = index.get(p);
      if (pi !== undefined) cnodes[i]!.parent = pi;
    }
  }

  const cedges: CEdge[] = [];
  const edgeLabels: string[][] = [];
  const drawnEdges = graph.edges.filter((e) => index.has(e.start) && index.has(e.end));

  for (const edge of drawnEdges) {
    const label = layoutLabel(edge.label, edge.labelType === 'markdown', terminalMeasurer, 1, 24, 0);
    const lines = labelLinesText(label);
    const lw = lines.reduce((m, l) => Math.max(m, l.length), 0);
    edgeLabels.push(lines);
    cedges.push({
      src: index.get(edge.start)!,
      dst: index.get(edge.end)!,
      minlen: edge.minlen ?? 1,
      labelW: lw > 0 ? lw + 2 : 0,
      labelH: lines.length,
      route: [],
      labelX: 0,
      labelY: 0,
    });
  }

  const layout = compoundLayout(
    cnodes,
    cedges,
    direction(db.direction),
    { nodeSep, edgeSep, rankSep, portSep: 2 },
  );

  const titleLines = db.title ? [db.title] : [];
  const titleOffset = titleLines.length > 0 ? titleLines.length + 1 : 0;
  shiftLayout(cnodes, cedges, pad, pad + titleOffset);

  const width = Math.max(1, Math.ceil(layout.width + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = createSurface(width, height);

  if (titleLines.length > 0) {
    const title = titleLines[0]!;
    writeText(surface, Math.max(0, Math.floor((width - title.length) / 2)), pad, title, colors.title);
  }

  // 1. Draw clusters (subgraphs) underneath everything.
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (!c.isGroup) continue;
    const gx0 = Math.round(c.x - c.w / 2);
    const gy0 = Math.round(c.y - c.h / 2);
    drawBox(surface, gx0, gy0, c.w, c.h, false, true, colors.clusterBorder);
    if (b.lines.length > 0) {
      const title = ` ${b.lines[0]} `;
      writeText(surface, gx0 + 2, gy0, title, colors.clusterFg);
    }
  }

  // 2. Rasterize orthogonal edge lines onto a junction mask grid.
  const maskGrid = new Uint8Array(width * height);
  const arrows: Array<{ c: number; r: number; glyph: string }> = [];

  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (edge.thickness === 'invisible' || ce.route.length < 6) continue;
    const { endDir, endPt } = drawOrthogonalRoute(maskGrid, width, height, ce.route);
    if (edge.arrowTypeEnd !== 'arrow_open' && edge.arrowTypeEnd !== 'none') {
      // Place arrowhead one step before the node border along the incoming direction.
      arrows.push({
        c: endPt[0] - endDir[0],
        r: endPt[1] - endDir[1],
        glyph: arrowGlyph(endDir[0], endDir[1]),
      });
    }
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const mask = maskGrid[r * width + c]!;
      if (mask !== 0) {
        const ch = JUNCTION[mask] ?? '┼';
        surface.set(c, r, { char: ch, fg: colors.edge });
      }
    }
  }

  for (const a of arrows) {
    if (a.c >= 0 && a.c < width && a.r >= 0 && a.r < height) {
      surface.set(a.c, a.r, { char: a.glyph, fg: colors.edge });
    }
  }

  // 3. Draw edge labels over the edges.
  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const lines = edgeLabels[i]!;
    if (lines.length === 0) continue;
    const startR = Math.round(ce.labelY - lines.length / 2);
    for (let li = 0; li < lines.length; li++) {
      const text = ` ${lines[li]} `;
      writeText(surface, Math.round(ce.labelX - text.length / 2), startR + li, text, colors.edgeLabel);
    }
  }

  // 4. Draw node boxes on top so borders cleanly terminate edges.
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    const isRound = b.shape === 'round' || b.shape === 'stadium' || b.shape === 'circle';
    drawBox(surface, x0, y0, b.w, b.h, isRound, false, colors.nodeBorder);
    for (let li = 0; li < b.lines.length; li++) {
      const line = b.lines[li]!;
      const tx = x0 + Math.floor((b.w - line.length) / 2);
      const ty = y0 + 1 + li;
      writeText(surface, tx, ty, line, colors.nodeFg);
    }
  }

  return {
    surface,
    text: surfaceToString(surface),
    width,
    height,
  };
}

export function renderMermaidToSurface(
  source: string,
  options: TerminalRenderOptions = {},
): TerminalRenderResult {
  const pre = preprocess(source);
  const encoded = encodeEntities(pre.text) + '\n';
  const db = new FlowDb({ maxEdges: 5000 });
  if (pre.title) db.title = pre.title;
  parseFlowchart(encoded, db);
  return renderFlowDbToSurface(db, options);
}

export function renderMermaid(
  source: string,
  options: TerminalRenderOptions = {},
): string {
  return renderMermaidToSurface(source, options).text;
}
