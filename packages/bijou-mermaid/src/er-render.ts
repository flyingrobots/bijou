// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
import {
  cnode,
  compoundLayout,
  direction,
  shiftLayout,
  type CEdge,
  type CNode,
} from './vendor/pele/layout/compound.js';
import { preprocess, encodeEntities } from './vendor/pele/preprocess.js';
import { ErDb } from './vendor/pele/diagrams/er/db.js';
import { buildErGraph, type ErGraphNode } from './vendor/pele/diagrams/er/graph.js';
import { parseEr } from './vendor/pele/diagrams/er/parser.js';
import {
  drawSurfaceBox,
  formatSurface,
  junctionChar,
  makeSurface,
  rasterizeOrthoRoute,
  writeSurfaceText,
} from './surface-utils.js';

export interface ErTerminalOptions {
  padding?: number;
  style?: StylePort;
  colors?: {
    border?: string;
    header?: string;
    key?: string;
    type?: string;
    attr?: string;
    edge?: string;
    label?: string;
    cluster?: string;
  };
}

export interface ErTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

const DEFAULT_COLORS = {
  border: '#6c7a89',
  header: '#61afef',
  key: '#e5c07b',
  type: '#56b6c2',
  attr: '#abb2bf',
  edge: '#98c379',
  label: '#e06c75',
  cluster: '#c678dd',
};

function cardinalityGlyph(card: string): string {
  switch (card) {
    case 'ONLY_ONE':
      return '‖';
    case 'ZERO_OR_ONE':
      return 'o';
    case 'ONE_OR_MORE':
      return '┼';
    case 'ZERO_OR_MORE':
      return '✳';
    default:
      return '•';
  }
}

export function renderErToSurface(
  source: string,
  options: ErTerminalOptions = {},
): ErTerminalResult {
  const pre = preprocess(source);
  const encoded = encodeEntities(pre.text) + '\n';
  const db = new ErDb();
  if (pre.title) db.title = pre.title;
  parseEr(encoded, db);

  const graph = buildErGraph(db);
  const pad = options.padding ?? 1;
  const colors = { ...DEFAULT_COLORS, ...options.colors };

  const index = new Map<string, number>();
  graph.nodes.forEach((n, i) => index.set(n.id, i));

  interface EntityBox {
    node: ErGraphNode;
    title: string;
    rows: Array<{ key: string; type: string; name: string }>;
    w: number;
    h: number;
  }

  const boxes: EntityBox[] = [];
  const cnodes: CNode[] = [];

  for (const node of graph.nodes) {
    const title = node.alias || node.label || node.id;
    if (node.isGroup) {
      boxes.push({ node, title, rows: [], w: 0, h: 0 });
      const c = cnode(0, 0);
      c.isGroup = true;
      c.dir = node.dir ? direction(node.dir) : undefined;
      c.padX = 2;
      c.padTop = title ? 2 : 1;
      c.padBottom = 1;
      c.minW = title.length + 4;
      cnodes.push(c);
    } else {
      const rows = node.attributes.map((a) => ({
        key: a.keys.length > 0 ? a.keys.join(',') : '',
        type: a.type,
        name: a.name,
      }));
      const maxKey = rows.reduce((m, r) => Math.max(m, r.key.length), 0);
      const maxType = rows.reduce((m, r) => Math.max(m, r.type.length), 0);
      const maxName = rows.reduce((m, r) => Math.max(m, r.name.length), 0);
      const rowW = rows.length > 0
        ? (maxKey > 0 ? maxKey + 1 : 0) + maxType + 1 + maxName
        : 0;
      const w = Math.max(title.length + 4, rowW + 4, 9);
      const h = rows.length > 0 ? rows.length + 4 : 3;
      boxes.push({ node, title, rows, w, h });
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

  const drawnEdges = graph.edges.filter((e) => index.has(e.start) && index.has(e.end));
  const cedges: CEdge[] = drawnEdges.map((edge) => ({
    src: index.get(edge.start)!,
    dst: index.get(edge.end)!,
    minlen: 1,
    labelW: edge.label ? edge.label.length + 2 : 0,
    labelH: edge.label ? 1 : 0,
    route: [],
    labelX: 0,
    labelY: 0,
  }));

  const dir = direction(db.direction);
  const layout = compoundLayout(cnodes, cedges, dir, {
    nodeSep: 5,
    edgeSep: 2,
    rankSep: dir === 'LR' || dir === 'RL' ? 6 : 4,
    portSep: 2,
  });

  const titleOffset = db.title ? 2 : 0;
  shiftLayout(cnodes, cedges, pad, pad + titleOffset);

  const width = Math.max(1, Math.ceil(layout.width + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = makeSurface(width, height);

  if (db.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((width - db.title.length) / 2)), pad, db.title, colors.header, undefined, ['bold']);
  }

  // 1. Subgraphs
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (!c.isGroup) continue;
    const gx0 = Math.round(c.x - c.w / 2);
    const gy0 = Math.round(c.y - c.h / 2);
    drawSurfaceBox(surface, gx0, gy0, c.w, c.h, { dashed: true, fg: colors.cluster });
    if (b.title) writeSurfaceText(surface, gx0 + 2, gy0, ` ${b.title} `, colors.cluster, undefined, ['bold']);
  }

  // 2. Edges
  const solidGrid = new Uint8Array(width * height);
  const dashedGrid = new Uint8Array(width * height);
  const markers: Array<{ c: number; r: number; glyph: string }> = [];

  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (ce.route.length < 6) continue;
    const grid = edge.pattern === 'dashed' ? dashedGrid : solidGrid;
    const { startDir, endDir, startPt, endPt } = rasterizeOrthoRoute(grid, width, height, ce.route);
    markers.push({
      c: startPt[0] + startDir[0],
      r: startPt[1] + startDir[1],
      glyph: cardinalityGlyph(edge.arrowTypeStart),
    });
    markers.push({
      c: endPt[0] - endDir[0],
      r: endPt[1] - endDir[1],
      glyph: cardinalityGlyph(edge.arrowTypeEnd),
    });
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const sm = solidGrid[r * width + c]!;
      const dm = dashedGrid[r * width + c]!;
      if (sm !== 0) surface.set(c, r, { char: junctionChar(sm, false), fg: colors.edge });
      else if (dm !== 0) surface.set(c, r, { char: junctionChar(dm, true), fg: colors.edge });
    }
  }

  for (const m of markers) {
    if (m.c >= 0 && m.c < width && m.r >= 0 && m.r < height) {
      surface.set(m.c, m.r, { char: m.glyph, fg: colors.edge, modifiers: ['bold'] });
    }
  }

  // 3. Edge labels
  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (!edge.label) continue;
    const text = ` ${edge.label} `;
    writeSurfaceText(surface, Math.round(ce.labelX - text.length / 2), Math.round(ce.labelY), text, colors.label, undefined, ['italic']);
  }

  // 4. Entity table boxes
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    drawSurfaceBox(surface, x0, y0, b.w, b.h, { fg: colors.border });
    const tx = x0 + Math.floor((b.w - b.title.length) / 2);
    writeSurfaceText(surface, tx, y0 + 1, b.title, colors.header, undefined, ['bold']);

    if (b.rows.length > 0) {
      // Divider
      surface.set(x0, y0 + 2, { char: '├', fg: colors.border });
      for (let col = x0 + 1; col < x0 + b.w - 1; col++) {
        surface.set(col, y0 + 2, { char: '─', fg: colors.border });
      }
      surface.set(x0 + b.w - 1, y0 + 2, { char: '┤', fg: colors.border });

      const maxKey = b.rows.reduce((m, r) => Math.max(m, r.key.length), 0);
      const maxType = b.rows.reduce((m, r) => Math.max(m, r.type.length), 0);

      for (let ri = 0; ri < b.rows.length; ri++) {
        const row = b.rows[ri]!;
        const ry = y0 + 3 + ri;
        let cx = x0 + 2;
        if (maxKey > 0) {
          if (row.key) writeSurfaceText(surface, cx, ry, row.key.padEnd(maxKey), colors.key, undefined, ['bold']);
          cx += maxKey + 1;
        }
        writeSurfaceText(surface, cx, ry, row.type.padEnd(maxType), colors.type);
        cx += maxType + 1;
        writeSurfaceText(surface, cx, ry, row.name, colors.attr);
      }
    }
  }

  return {
    surface,
    text: formatSurface(surface, options.style),
    width,
    height,
  };
}
