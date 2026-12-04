import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { cnode, compoundLayout, shiftLayout, type CEdge, type CNode, type Dir } from './vendor/pele/layout/compound.js';
import { drawGraphEdges } from './graph-edges-draw.js';
import { drawSurfaceBox, makeSurface, writeSurfaceText } from './surface-draw.js';
import { formatSurfaceForOptions, resolveMermaidPalette, type BijouRenderOptions } from './theme.js';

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

export interface GenericEdge {
  start: string;
  end: string;
  label?: string;
  dashed?: boolean;
  arrowEnd?: boolean;
  arrowStart?: boolean;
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
  const pad = options.padding ?? 1;
  const dir = spec.dir ?? 'TB';
  const pal = resolveMermaidPalette(options.ctx);
  const index = new Map<string, number>();
  spec.nodes.forEach((n, i) => index.set(n.id, i));

  const boxes: Array<{ node: GenericNode; w: number; h: number }> = [];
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

  for (let i = 0; i < spec.nodes.length; i++) {
    const p = spec.nodes[i]!.parentId;
    if (p !== undefined && index.has(p)) cnodes[i]!.parent = index.get(p)!;
  }

  const drawnEdges = spec.edges.filter((e) => index.has(e.start) && index.has(e.end));
  const cedges: CEdge[] = drawnEdges.map((edge) => ({
    src: index.get(edge.start)!,
    dst: index.get(edge.end)!,
    minlen: 1,
    labelW: edge.label ? graphemeWidth(edge.label) + 2 : 0,
    labelH: edge.label ? 1 : 0,
    route: [],
    labelX: 0,
    labelY: 0,
  }));

  const rankSep = options.rankSep ?? (dir === 'LR' || dir === 'RL' ? 5 : 3);
  const layout = compoundLayout(cnodes, cedges, dir, {
    nodeSep: options.nodeSep ?? 4,
    edgeSep: options.edgeSep ?? 2,
    rankSep,
    portSep: 2,
  });

  const titleOffset = spec.title ? 2 : 0;
  shiftLayout(cnodes, cedges, pad, pad + titleOffset);
  const width = Math.max(1, Math.ceil(layout.width + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = makeSurface(width, height);

  if (spec.title) {
    const tx = Math.max(0, Math.floor((width - graphemeWidth(spec.title)) / 2));
    writeSurfaceText(surface, tx, pad, spec.title, pal.title, undefined, ['bold']);
  }

  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (!c.isGroup) continue;
    const gx0 = Math.round(c.x - c.w / 2);
    const gy0 = Math.round(c.y - c.h / 2);
    drawSurfaceBox(surface, gx0, gy0, c.w, c.h, { dashed: true, fg: b.node.color ?? pal.cluster });
    if (b.node.lines[0]) {
      writeSurfaceText(surface, gx0 + 2, gy0, ` ${b.node.lines[0]} `, b.node.color ?? pal.cluster, undefined, ['bold']);
    }
  }

  drawGraphEdges(surface, width, height, cedges, drawnEdges, pal);
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    const color = b.node.color ?? pal.series[i % pal.series.length]!;
    drawSurfaceBox(surface, x0, y0, b.w, b.h, { rounded: b.node.rounded, fg: color });
    b.node.lines.forEach((line, li) => {
      const tx = x0 + Math.floor((b.w - graphemeWidth(line)) / 2);
      writeSurfaceText(surface, tx, y0 + 1 + li, line, pal.fg, undefined, li === 0 ? ['bold'] : undefined);
    });
  }

  return { surface, text: formatSurfaceForOptions(surface, options), width, height };
}
