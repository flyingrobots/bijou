import { accessibleEr } from './accessible-graphs.js';
import { checkEdges } from './limits.js';
import { layoutEdges } from './graph-layout-edges.js';
import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { cnode, compoundLayout, direction, shiftLayout, type CNode } from '#pele/layout/compound.js';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { ErDb } from '#pele/diagrams/er/db.js';
import { buildErGraph, type ErGraphNode } from '#pele/diagrams/er/graph.js';
import { parseEr } from '#pele/diagrams/er/parser.js';
import { junctionChar, rasterizeOrthoRoute } from './ortho-route.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface ErTerminalOptions extends BijouRenderOptions {
  padding?: number;
}

export interface ErTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

function cardinalityGlyph(card: string): string {
  if (card === 'only_one') return '‖';
  if (card === 'zero_or_one') return 'o';
  if (card === 'one_or_more') return '┼';
  if (card === 'zero_or_more') return '✳';
  return '•';
}

export function renderErToSurface(source: string, options: ErTerminalOptions = {}): ErTerminalResult {
  const pre = preprocess(source);
  const db = new ErDb();
  if (pre.title) db.title = pre.title;
  parseEr(encodeEntities(pre.text) + '\n', db);

  const graph = buildErGraph(db);
  checkEdges(graph.edges.length, options.limits);
  if (options.ctx?.mode === 'accessible') return accessibleEr(db, graph, options);
  const pad = options.padding ?? 1;
  const pal = resolveMermaidPalette(options.ctx);
  const index = new Map<string, number>();
  graph.nodes.forEach((n, i) => index.set(n.id, i));

  const boxes: { node: ErGraphNode; title: string; rows: { key: string; type: string; name: string }[]; w: number; h: number }[] = [];
  const cnodes: CNode[] = [];
  for (const node of graph.nodes) {
    const title = node.alias || node.label || node.id;
    if (node.isGroup) {
      boxes.push({ node, title, rows: [], w: 0, h: 0 });
      const c = cnode(0, 0);
      c.isGroup = true;
      c.padX = 2;
      c.padTop = title ? 2 : 1;
      c.padBottom = 1;
      c.minW = graphemeWidth(title) + 4;
      cnodes.push(c);
    } else {
      const rows = node.attributes.map((a) => ({ key: a.keys.join(','), type: a.type, name: a.name }));
      const maxKey = rows.reduce((m, r) => Math.max(m, graphemeWidth(r.key)), 0);
      const maxType = rows.reduce((m, r) => Math.max(m, graphemeWidth(r.type)), 0);
      const maxName = rows.reduce((m, r) => Math.max(m, graphemeWidth(r.name)), 0);
      const rowW = rows.length > 0 ? (maxKey > 0 ? maxKey + 1 : 0) + maxType + 1 + maxName : 0;
      const w = Math.max(graphemeWidth(title) + 4, rowW + 4, 9);
      const h = rows.length > 0 ? rows.length + 4 : 3;
      boxes.push({ node, title, rows, w, h });
      cnodes.push(cnode(w, h));
    }
  }

  for (const [i, node] of graph.nodes.entries()) {
    const child = cnodes[i];
    const parent = node.parentId === undefined ? undefined : index.get(node.parentId);
    if (child && parent !== undefined) child.parent = parent;
  }

  const edges = layoutEdges(graph.edges, index);
  const cedges = edges.map(item => item.layout);

  const dir = direction(db.direction);
  const layout = compoundLayout(cnodes, cedges, dir, { nodeSep: 5, edgeSep: 2, rankSep: dir === 'LR' || dir === 'RL' ? 6 : 4, portSep: 2 });
  const titleOffset = db.title ? 2 : 0;
  shiftLayout(cnodes, cedges, pad, pad + titleOffset);
  const width = Math.max(1, Math.ceil(layout.width + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = makeSurface(width, height, options);

  if (db.title) writeSurfaceText(surface, Math.max(0, Math.floor((width - graphemeWidth(db.title)) / 2)), pad, db.title, pal.accent, undefined, ['bold']);

  const solidGrid = new Uint8Array(width * height);
  const dashedGrid = new Uint8Array(width * height);
  const markers: { c: number; r: number; glyph: string }[] = [];
  for (const { layout: ce, edge } of edges) {
    if (ce.route.length < 6) continue;
    const { startDir, endDir, startPt, endPt } = rasterizeOrthoRoute(edge.pattern === 'dashed' ? dashedGrid : solidGrid, width, height, ce.route);
    markers.push({ c: startPt[0] + startDir[0], r: startPt[1] + startDir[1], glyph: cardinalityGlyph(edge.arrowTypeStart) });
    markers.push({ c: endPt[0] - endDir[0], r: endPt[1] - endDir[1], glyph: cardinalityGlyph(edge.arrowTypeEnd) });
  }
  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const sm = solidGrid[r * width + c] ?? 0;
      const dm = dashedGrid[r * width + c] ?? 0;
      if (sm !== 0) surface.set(c, r, { char: junctionChar(sm, false), fg: pal.edge });
      else if (dm !== 0) surface.set(c, r, { char: junctionChar(dm, true), fg: pal.edge });
    }
  }
  for (const m of markers) if (m.c >= 0 && m.c < width && m.r >= 0 && m.r < height) surface.set(m.c, m.r, { char: m.glyph, fg: pal.edge, modifiers: ['bold'] });
  for (const { layout, edge } of edges) {
    if (edge.label) writeSurfaceText(surface, Math.round(layout.labelX - graphemeWidth(edge.label) / 2), Math.round(layout.labelY), edge.label, pal.title, undefined, ['italic']);
  }

  for (const [i, c] of cnodes.entries()) {
    const b = boxes[i];
    if (!b || c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    drawSurfaceBox(surface, x0, y0, b.w, b.h, { fg: pal.border });
    writeSurfaceText(surface, x0 + Math.floor((b.w - graphemeWidth(b.title)) / 2), y0 + 1, b.title, pal.accent, undefined, ['bold']);
    if (b.rows.length > 0) {
      surface.set(x0, y0 + 2, { char: '├', fg: pal.border });
      for (let col = x0 + 1; col < x0 + b.w - 1; col++) surface.set(col, y0 + 2, { char: '─', fg: pal.border });
      surface.set(x0 + b.w - 1, y0 + 2, { char: '┤', fg: pal.border });
      const maxKey = b.rows.reduce((m, r) => Math.max(m, graphemeWidth(r.key)), 0);
      const maxType = b.rows.reduce((m, r) => Math.max(m, graphemeWidth(r.type)), 0);
      b.rows.forEach((row, ri) => {
        const ry = y0 + 3 + ri;
        let cx = x0 + 2;
        if (maxKey > 0) {
          if (row.key) writeSurfaceText(surface, cx, ry, row.key, pal.title, undefined, ['bold']);
          cx += maxKey + 1;
        }
        writeSurfaceText(surface, cx, ry, row.type, pal.series[5] ?? pal.accent);
        writeSurfaceText(surface, cx + maxType + 1, ry, row.name, pal.fg);
      });
    }
  }
  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
