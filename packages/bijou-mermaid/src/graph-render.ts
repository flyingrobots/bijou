// code-dojo: allow-large-file
import type { StylePort, Surface } from '@flyingrobots/bijou';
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
import { StateDb } from './vendor/pele/diagrams/state/db.js';
import { parseState } from './vendor/pele/diagrams/state/parser.js';
import { buildStateGraph } from './vendor/pele/diagrams/state/graph.js';
import { ClassDb } from './vendor/pele/diagrams/class/db.js';
import { parseClassDiagram } from './vendor/pele/diagrams/class/parser.js';
import { buildClassGraph } from './vendor/pele/diagrams/class/graph.js';
import { BlockDb } from './vendor/pele/diagrams/block/db.js';
import { parseBlock } from './vendor/pele/diagrams/block/parser.js';
import { ArchitectureDb, populate as populateArch } from './vendor/pele/diagrams/architecture/db.js';
import { parseArchitecture } from './vendor/pele/diagrams/architecture/parser.js';
import { C4Db } from './vendor/pele/diagrams/c4/db.js';
import { parseC4 } from './vendor/pele/diagrams/c4/parser.js';
import { RequirementDb } from './vendor/pele/diagrams/requirement/db.js';
import { parseRequirement } from './vendor/pele/diagrams/requirement/parser.js';
import { buildRequirementGraph } from './vendor/pele/diagrams/requirement/graph.js';
import { AgentflowDb } from './vendor/pele/diagrams/agentflow/db.js';
import { parseAgentflow } from './vendor/pele/diagrams/agentflow/parser.js';
import { buildAgentGraph } from './vendor/pele/diagrams/agentflow/graph.js';
import { parseUsecase } from './vendor/pele/diagrams/usecase/parser.js';
import { buildUsecaseGraph } from './vendor/pele/diagrams/usecase/graph.js';
import { buildEventModel } from './vendor/pele/diagrams/eventmodeling/model.js';
import { parseEventModel } from './vendor/pele/diagrams/eventmodeling/parser.js';
import { renderMermaidToSurface } from './terminal-render.js';
import {
  drawSurfaceBox,
  formatSurface,
  junctionChar,
  makeSurface,
  rasterizeOrthoRoute,
  writeSurfaceText,
} from './surface-utils.js';

export interface GraphTerminalOptions {
  padding?: number;
  style?: StylePort;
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
}

export interface GenericGraphSpec {
  title?: string;
  dir?: Dir;
  nodes: GenericNode[];
  edges: GenericEdge[];
}

const PALETTE = ['#61afef', '#e06c75', '#98c379', '#e5c07b', '#c678dd', '#56b6c2'];

function prep(source: string) {
  const pre = preprocess(source);
  return { pre, encoded: encodeEntities(pre.text) + '\n' };
}

export function renderGenericGraphToSurface(
  spec: GenericGraphSpec,
  options: GraphTerminalOptions = {},
): GraphTerminalResult {
  const pad = options.padding ?? 1;
  const dir = spec.dir ?? 'TB';
  const index = new Map<string, number>();
  spec.nodes.forEach((n, i) => index.set(n.id, i));

  interface BoxInfo {
    node: GenericNode;
    w: number;
    h: number;
  }

  const boxes: BoxInfo[] = [];
  const cnodes: CNode[] = [];

  for (const node of spec.nodes) {
    if (node.isGroup) {
      const titleW = node.lines.reduce((m, l) => Math.max(m, l.length), 0);
      boxes.push({ node, w: 0, h: 0 });
      const c = cnode(0, 0);
      c.isGroup = true;
      c.padX = 2;
      c.padTop = node.lines.length > 0 ? 2 : 1;
      c.padBottom = 1;
      c.minW = titleW + 4;
      cnodes.push(c);
    } else {
      const maxW = node.lines.reduce((m, l) => Math.max(m, l.length), 0);
      const w = Math.max(maxW + 4, 5);
      const h = Math.max(node.lines.length + 2, 3);
      boxes.push({ node, w, h });
      cnodes.push(cnode(w, h));
    }
  }

  for (let i = 0; i < spec.nodes.length; i++) {
    const p = spec.nodes[i]!.parentId;
    if (p !== undefined) {
      const pi = index.get(p);
      if (pi !== undefined) cnodes[i]!.parent = pi;
    }
  }

  const drawnEdges = spec.edges.filter((e) => index.has(e.start) && index.has(e.end));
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

  const layout = compoundLayout(cnodes, cedges, dir, {
    nodeSep: 4,
    edgeSep: 2,
    rankSep: dir === 'LR' || dir === 'RL' ? 5 : 3,
    portSep: 2,
  });

  const titleOffset = spec.title ? 2 : 0;
  shiftLayout(cnodes, cedges, pad, pad + titleOffset);

  const width = Math.max(1, Math.ceil(layout.width + pad * 2));
  const height = Math.max(1, Math.ceil(layout.height + pad * 2 + titleOffset));
  const surface = makeSurface(width, height);

  if (spec.title) {
    writeSurfaceText(surface, Math.max(0, Math.floor((width - spec.title.length) / 2)), pad, spec.title, '#e5c07b', undefined, ['bold']);
  }

  // 1. Groups
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (!c.isGroup) continue;
    const gx0 = Math.round(c.x - c.w / 2);
    const gy0 = Math.round(c.y - c.h / 2);
    drawSurfaceBox(surface, gx0, gy0, c.w, c.h, { dashed: true, fg: b.node.color ?? '#c678dd' });
    if (b.node.lines[0]) {
      writeSurfaceText(surface, gx0 + 2, gy0, ` ${b.node.lines[0]} `, b.node.color ?? '#c678dd', undefined, ['bold']);
    }
  }

  // 2. Edges
  const solidGrid = new Uint8Array(width * height);
  const dashedGrid = new Uint8Array(width * height);
  const arrows: Array<{ c: number; r: number; glyph: string }> = [];

  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (ce.route.length < 6) continue;
    const grid = edge.dashed ? dashedGrid : solidGrid;
    const { endDir, endPt } = rasterizeOrthoRoute(grid, width, height, ce.route);
    if (edge.arrowEnd !== false) {
      const glyph = endDir[0] > 0 ? '▶' : endDir[0] < 0 ? '◀' : endDir[1] < 0 ? '▲' : '▼';
      arrows.push({ c: endPt[0] - endDir[0], r: endPt[1] - endDir[1], glyph });
    }
  }

  for (let r = 0; r < height; r++) {
    for (let c = 0; c < width; c++) {
      const sm = solidGrid[r * width + c]!;
      const dm = dashedGrid[r * width + c]!;
      if (sm !== 0) surface.set(c, r, { char: junctionChar(sm, false), fg: '#98c379' });
      else if (dm !== 0) surface.set(c, r, { char: junctionChar(dm, true), fg: '#98c379' });
    }
  }

  for (const a of arrows) {
    if (a.c >= 0 && a.c < width && a.r >= 0 && a.r < height) {
      surface.set(a.c, a.r, { char: a.glyph, fg: '#98c379', modifiers: ['bold'] });
    }
  }

  // 3. Edge labels
  for (let i = 0; i < cedges.length; i++) {
    const ce = cedges[i]!;
    const edge = drawnEdges[i]!;
    if (!edge.label) continue;
    const text = ` ${edge.label} `;
    writeSurfaceText(surface, Math.round(ce.labelX - text.length / 2), Math.round(ce.labelY), text, '#e5c07b');
  }

  // 4. Nodes
  for (let i = 0; i < cnodes.length; i++) {
    const c = cnodes[i]!;
    const b = boxes[i]!;
    if (c.isGroup) continue;
    const x0 = Math.round(c.x - b.w / 2);
    const y0 = Math.round(c.y - b.h / 2);
    const color = b.node.color ?? PALETTE[i % PALETTE.length]!;
    drawSurfaceBox(surface, x0, y0, b.w, b.h, { rounded: b.node.rounded, fg: color });
    b.node.lines.forEach((line, li) => {
      const tx = x0 + Math.floor((b.w - line.length) / 2);
      writeSurfaceText(surface, tx, y0 + 1 + li, line, '#abb2bf', undefined, li === 0 ? ['bold'] : undefined);
    });
  }

  return { surface, text: formatSurface(surface, options.style), width, height };
}

export function renderStateToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new StateDb();
  if (pre.title) db.title = pre.title;
  parseState(encoded, db);
  const g = buildStateGraph(db.rootDoc, db.states, db.classes);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: direction(db.direction),
      nodes: g.nodes.map((n) => ({
        id: n.id,
        lines: n.shape === 'start' || n.shape === 'end' ? ['●'] : [n.label || n.id],
        isGroup: n.isGroup,
        parentId: n.parentId,
        rounded: true,
      })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label })),
    },
    options,
  );
}

export function renderClassToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new ClassDb();
  if (pre.title) db.title = pre.title;
  parseClassDiagram(encoded, db);
  const g = buildClassGraph(db);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: direction(db.direction),
      nodes: g.nodes.map((n) => ({
        id: n.id,
        lines: n.isGroup
          ? [n.label]
          : [
              n.label,
              ...(n.classNode?.members ?? []).slice(0, 3).map((m) => m.id),
              ...(n.classNode?.methods ?? []).slice(0, 3).map((m) => `${m.id}()`),
            ],
        isGroup: n.isGroup,
        parentId: n.parentId,
      })),
      edges: g.edges.map((e) => ({
        start: e.start,
        end: e.end,
        label: e.label,
        dashed: e.pattern === 'dashed',
      })),
    },
    options,
  );
}

export function renderBlockToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new BlockDb();
  if (pre.title) db.title = pre.title;
  parseBlock(encoded, db);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: 'LR',
      nodes: db.blocks.map((b) => ({
        id: b.id,
        lines: [b.label || b.id],
        isGroup: (b.children?.length ?? 0) > 0,
        rounded: b.type === 'round',
      })),
      edges: db.edges.map((e) => ({ start: e.start ?? '', end: e.end ?? '', label: e.label })),
    },
    options,
  );
}

export function renderArchitectureToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new ArchitectureDb();
  if (pre.title) db.title = pre.title;
  populateArch(parseArchitecture(encoded), db);
  const nodes: GenericNode[] = [];
  for (const g of db.groups.values()) {
    nodes.push({ id: g.id, lines: [g.title || g.id], isGroup: true, parentId: g.in });
  }
  for (const n of db.nodes.values()) {
    const title = 'title' in n ? (n.title || n.id) : n.id;
    nodes.push({ id: n.id, lines: [title], parentId: n.in, rounded: true });
  }
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: 'LR',
      nodes,
      edges: db.edges.map((e) => ({ start: e.lhsId, end: e.rhsId, label: e.title })),
    },
    options,
  );
}

export function renderC4ToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new C4Db();
  if (pre.title) db.title = pre.title;
  parseC4(encoded, db);
  const nodes: GenericNode[] = [];
  for (const b of db.boundaries) {
    if (b.alias !== 'global') {
      nodes.push({ id: b.alias, lines: [b.label || b.alias], isGroup: true });
    }
  }
  for (const s of db.shapes) {
    nodes.push({
      id: s.alias,
      lines: s.techn ? [s.label, `[${s.techn}]`] : [s.label],
      rounded: true,
    });
  }
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: 'TB',
      nodes,
      edges: db.rels.map((r) => ({ start: r.from, end: r.to, label: r.label, dashed: true })),
    },
    options,
  );
}

export function renderRequirementToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new RequirementDb();
  if (pre.title) db.title = pre.title;
  parseRequirement(encoded, db);
  const g = buildRequirementGraph(db);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: 'TB',
      nodes: g.nodes.map((n) => ({
        id: n.id,
        lines: n.requirement
          ? [`«${n.requirement.type}»`, n.id]
          : [`«${n.element?.type ?? 'element'}»`, n.id],
        rounded: n.element !== undefined,
      })),
      edges: g.edges.map((e) => ({ start: e.start ?? '', end: e.end ?? '', label: e.type, dashed: true })),
    },
    options,
  );
}

export function renderAgentflowToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new AgentflowDb({ maxEdges: 5000 });
  if (pre.title) db.title = pre.title;
  parseAgentflow(encoded, db);
  const g = buildAgentGraph(db, PALETTE.length);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: direction(db.direction),
      nodes: g.nodes.map((n) => ({
        id: n.id,
        lines: [n.label || n.id],
        isGroup: n.isGroup,
        parentId: n.parentId,
        rounded: true,
      })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label })),
    },
    options,
  );
}

export function renderUsecaseToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const model = parseUsecase(encoded, pre.title);
  const g = buildUsecaseGraph(model);
  return renderGenericGraphToSurface(
    {
      title: model.title,
      dir: 'LR',
      nodes: g.nodes.map((n) => ({
        id: n.id,
        lines: [n.label || n.id],
        isGroup: n.isGroup,
        parentId: n.parentId,
        rounded: n.shape === 'usecaseEllipse',
      })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label, dashed: e.pattern === 'dotted' })),
    },
    options,
  );
}

export function renderEventModelingToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const model = buildEventModel(parseEventModel(encoded), pre.title);
  return renderGenericGraphToSurface(
    {
      title: model.title,
      dir: 'LR',
      nodes: model.boxes.map((b) => ({
        id: b.id,
        lines: [`[${b.kind}]`, b.name],
        rounded: b.kind === 'ui',
        color: b.kind === 'command' ? '#61afef' : b.kind === 'event' ? '#e5c07b' : b.kind === 'readmodel' ? '#98c379' : '#c678dd',
      })),
      edges: model.relations.map((r) => ({ start: r.source.id, end: r.target.id })),
    },
    options,
  );
}

export function renderSwimlaneToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const res = renderMermaidToSurface(source, { padding: options.padding });
  return {
    surface: res.surface,
    text: formatSurface(res.surface, options.style),
    width: res.width,
    height: res.height,
  };
}
