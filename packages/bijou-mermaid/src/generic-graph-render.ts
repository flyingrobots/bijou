import { accessibleGenericGraph } from './accessible-graphs.js';
import { checkEdges } from './limits.js';
import { layoutEdges } from './graph-layout-edges.js';
import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { cnode, compoundLayout, shiftLayout, type CNode, type Dir } from '#pele/layout/compound.js';
import { drawGraphEdges } from './graph-edges-draw.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, seriesColor, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

export interface GraphTerminalOptions extends BijouRenderOptions {
  padding?: number;
  nodeSep?: number;
  edgeSep?: number;
  rankSep?: number;
}

export interface GraphTerminalResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export interface GenericNode {
  id: string;
  lines: string[];
  isGroup?: boolean;
  parentId?: string;
  rounded?: boolean;
  color?: string;
}

export type EdgeMarker = boolean | 'extension' | 'aggregation' | 'composition' | 'lollipop';

export interface GenericEdge {
  start: string;
  end: string;
  label?: string;
  dashed?: boolean;
  arrowEnd?: EdgeMarker;
  arrowStart?: EdgeMarker;
  invisible?: boolean;
}

export interface GenericGraphSpec {
  title?: string;
  dir?: Dir;
  nodes: GenericNode[];
  edges: GenericEdge[];
}

export function renderGenericGraphToSurface(
  spec: GenericGraphSpec,
  options: GraphTerminalOptions = {},
): GraphTerminalResult {
  checkEdges(spec.edges.length, options.limits);
  if (options.ctx?.mode === 'accessible') return accessibleGenericGraph(spec, options);
  const pad = options.padding ?? 1;
  const dir = spec.dir ?? 'TB';
  const pal = resolveMermaidPalette(options.ctx);
  const index = new Map<string, number>();
  spec.nodes.forEach((n, i) => index.set(n.id, i));

  const boxes: { node: GenericNode; w: number; h: number }[] = [];
  const cnodes: CNode[] = [];
  for (const node of spec.nodes) {
    if (node.isGroup) {
      const titleW = node.lines.reduce((m, l) => Math.max(m, graphemeWidth(l)), 0);
      boxes.push({ node, w: 0, h: 0 });
      const c = cnode(0, 0);
      c.isGroup = true;
      c.padX = 2;
      c.padTop = node.lines.length > 0 ? 2 : 1;
      c.padBottom = 1;
      c.minW = titleW + 4;
      cnodes.push(c);
    } else {
      const maxW = node.lines.reduce((m, l) => Math.max(m, graphemeWidth(l)), 0);
      const w = Math.max(maxW + 4, 5);
      const h = Math.max(node.lines.length + 2, 3);
      boxes.push({ node, w, h });
      cnodes.push(cnode(w, h));
    }
  }

  for (const [i, node] of spec.nodes.entries()) {
    const child = cnodes[i];
    const parent = node.parentId === undefined ? undefined : index.get(node.parentId);
    if (child && parent !== undefined) child.parent = parent;
  }

  const edges = layoutEdges(spec.edges, index);
  const cedges = edges.map(item => item.layout);

  const rankSep = options.rankSep ?? (dir === 'LR' || dir === 'RL' ? 5 : 3);
  const layout = compoundLayout(cnodes, cedges, dir, {
    nodeSep: options.nodeSep ?? 4,
    edgeSep: options.edgeSep ?? 2,
    rankSep,
    portSep: 2,
  });

  const titleOffset = spec.title ? 2 : 0;
  const contentWidth = Math.max(layout.width, graphemeWidth(spec.title ?? ''));
  shiftLayout(cnodes, cedges, pad + Math.floor((contentWidth - layout.width) / 2), pad + titleOffset);
  const width = Math.max(1, Math.ceil(contentWidth + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = makeSurface(width, height, options);

  if (spec.title) {
    const tx = Math.max(0, Math.floor((width - graphemeWidth(spec.title)) / 2));
    writeSurfaceText(surface, tx, pad, spec.title, pal.title, undefined, ['bold']);
  }

  for (const [i, c] of cnodes.entries()) {
    const b = boxes[i];
    if (!b || !c.isGroup) continue;
    const gx0 = Math.round(c.x - c.w / 2);
    const gy0 = Math.round(c.y - c.h / 2);
    drawSurfaceBox(surface, gx0, gy0, c.w, c.h, { dashed: true, fg: b.node.color ?? pal.cluster });
    if (b.node.lines[0]) {
      writeSurfaceText(surface, gx0 + 2, gy0, ` ${b.node.lines[0]} `, b.node.color ?? pal.cluster, undefined, ['bold']);
    }
  }

  drawGraphEdges(surface, width, height, edges, pal);
  for (const [i, c] of cnodes.entries()) {
    const b = boxes[i];
    if (!b || c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    const color = b.node.color ?? seriesColor(pal, i);
    drawSurfaceBox(surface, x0, y0, b.w, b.h, { rounded: b.node.rounded, fg: color });
    b.node.lines.forEach((line, li) => {
      const tx = x0 + Math.floor((b.w - graphemeWidth(line)) / 2);
      writeSurfaceText(surface, tx, y0 + 1 + li, line, pal.fg, undefined, li === 0 ? ['bold'] : undefined);
    });
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
