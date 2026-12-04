import { direction } from '#pele/layout/compound.js';
import { encodeEntities, preprocess } from '#pele/preprocess.js';
import { ArchitectureDb, populate as populateArch } from '#pele/diagrams/architecture/db.js';
import { parseArchitecture } from '#pele/diagrams/architecture/parser.js';
import type { Block } from '#pele/diagrams/block/types.js';
import { BlockDb } from '#pele/diagrams/block/db.js';
import { parseBlock } from '#pele/diagrams/block/parser.js';
import { C4Db } from '#pele/diagrams/c4/db.js';
import { parseC4 } from '#pele/diagrams/c4/parser.js';
import { ClassDb } from '#pele/diagrams/class/db.js';
import { buildClassGraph, type EndMarker } from '#pele/diagrams/class/graph.js';
import { parseClassDiagram } from '#pele/diagrams/class/parser.js';
import { StateDb } from '#pele/diagrams/state/db.js';
import { buildStateGraph } from '#pele/diagrams/state/graph.js';
import { parseState } from '#pele/diagrams/state/parser.js';
import {
  renderGenericGraphToSurface,
  type EdgeMarker,
  type GenericNode,
  type GraphTerminalOptions,
  type GraphTerminalResult,
} from './generic-graph-render.js';

function prep(source: string) {
  const pre = preprocess(source);
  return { pre, encoded: encodeEntities(pre.text) + '\n' };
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
        lines: n.shape === 'start' || n.shape === 'end' ? ['●'] : [n.label?.length ? n.label : n.id],
        isGroup: n.isGroup,
        parentId: n.parentId,
        rounded: true,
      })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label })),
    },
    options,
  );
}

function classMarker(marker: EndMarker): EdgeMarker {
  if (marker === 'none') return false;
  return marker === 'dependency' || marker;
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
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label, dashed: e.pattern !== 'solid',
        arrowStart: classMarker(e.arrowTypeStart), arrowEnd: classMarker(e.arrowTypeEnd) })),
    },
    options,
  );
}

export function renderBlockToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new BlockDb();
  if (pre.title) db.title = pre.title;
  parseBlock(encoded, db);
  const nodes: GenericNode[] = [];
  function addBlocks(blocks: readonly Block[], parentId?: string): void {
    for (const block of blocks) {
      nodes.push({ id: block.id, lines: [block.label?.length ? block.label : block.id], parentId,
        isGroup: Boolean(block.children?.length), rounded: block.type === 'round' });
      if (block.children) addBlocks(block.children, block.id);
    }
  }
  addBlocks(db.blocks);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: 'LR',
      nodes,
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
  for (const g of db.groups.values()) nodes.push({ id: g.id, lines: [g.title?.length ? g.title : g.id], isGroup: true, parentId: g.in });
  for (const n of db.nodes.values()) {
    const title = 'title' in n ? (n.title || n.id) : n.id;
    nodes.push({ id: n.id, lines: [title], parentId: n.in, rounded: true });
  }
  return renderGenericGraphToSurface(
    { title: db.title, dir: 'LR', nodes, edges: db.edges.map((e) => ({ start: e.lhsId, end: e.rhsId, label: e.title })) },
    options,
  );
}

export function renderC4ToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const db = new C4Db();
  if (pre.title) db.title = pre.title;
  parseC4(encoded, db);
  const nodes: GenericNode[] = [];
  const [root, ...boundaries] = db.boundaries;
  for (const b of boundaries) nodes.push({ id: b.alias, lines: [b.label || b.alias], isGroup: true, parentId: b.parent === root ? undefined : b.parent?.alias });
  for (const s of db.shapes) nodes.push({ id: s.alias, parentId: s.parent === root ? undefined : s.parent?.alias, lines: s.techn ? [s.label, `[${s.techn}]`] : [s.label], rounded: true });
  return renderGenericGraphToSurface(
    { title: db.title, dir: 'TB', nodes, edges: db.rels.map((r) => ({ start: r.from, end: r.to, label: r.label, dashed: true })) },
    options,
  );
}
