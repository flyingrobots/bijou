import { direction } from './vendor/pele/layout/compound.js';
import { encodeEntities, preprocess } from './vendor/pele/preprocess.js';
import { AgentflowDb } from './vendor/pele/diagrams/agentflow/db.js';
import { buildAgentGraph } from './vendor/pele/diagrams/agentflow/graph.js';
import { parseAgentflow } from './vendor/pele/diagrams/agentflow/parser.js';
import { buildEventModel } from './vendor/pele/diagrams/eventmodeling/model.js';
import { parseEventModel } from './vendor/pele/diagrams/eventmodeling/parser.js';
import { RequirementDb } from './vendor/pele/diagrams/requirement/db.js';
import { buildRequirementGraph } from './vendor/pele/diagrams/requirement/graph.js';
import { parseRequirement } from './vendor/pele/diagrams/requirement/parser.js';
import { buildUsecaseGraph } from './vendor/pele/diagrams/usecase/graph.js';
import { parseUsecase } from './vendor/pele/diagrams/usecase/parser.js';
import {
  renderGenericGraphToSurface,
  type GraphTerminalOptions,
  type GraphTerminalResult,
} from './generic-graph-render.js';
import { renderMermaidToSurface } from './terminal-render.js';
import { seriesColor, resolveMermaidPalette } from './theme.js';

function prep(source: string) {
  const pre = preprocess(source);
  return { pre, encoded: encodeEntities(pre.text) + '\n' };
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
        lines: n.requirement ? [`«${n.requirement.type}»`, n.id] : [`«${n.element?.type ?? 'element'}»`, n.id],
        rounded: n.element !== undefined,
      })),
      edges: g.edges.map((e) => ({ start: e.start ?? '', end: e.end ?? '', label: e.type, dashed: true })),
    },
    options,
  );
}

export function renderAgentflowToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const pal = resolveMermaidPalette(options.ctx);
  const db = new AgentflowDb({ maxEdges: 5000 });
  if (pre.title) db.title = pre.title;
  parseAgentflow(encoded, db);
  const g = buildAgentGraph(db, pal.series.length);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: direction(db.direction),
      nodes: g.nodes.map((n) => ({ id: n.id, lines: [n.label?.length ? n.label : n.id], isGroup: n.isGroup, parentId: n.parentId, rounded: true })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label })),
    },
    { ...options, rankSep: options.rankSep ?? 6 },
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
      nodes: g.nodes.map((n) => ({ id: n.id, lines: [n.label.length ? n.label : n.id], isGroup: n.isGroup, parentId: n.parentId, rounded: n.shape === 'usecaseEllipse' })),
      edges: g.edges.map((e) => ({ start: e.start, end: e.end, label: e.label, dashed: e.pattern === 'dotted' })),
    },
    options,
  );
}

export function renderEventModelingToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  const { pre, encoded } = prep(source);
  const pal = resolveMermaidPalette(options.ctx);
  const model = buildEventModel(parseEventModel(encoded), pre.title);
  const colorMap: Record<string, string> = {
    command: seriesColor(pal, 0),
    event: seriesColor(pal, 3),
    readmodel: seriesColor(pal, 2),
  };
  return renderGenericGraphToSurface(
    {
      title: model.title,
      dir: 'LR',
      nodes: model.boxes.map((b) => ({
        id: b.id,
        lines: [`[${b.kind}]`, b.name],
        rounded: b.kind === 'ui',
        color: colorMap[b.kind] ?? pal.cluster,
      })),
      edges: model.relations.map((r) => ({ start: r.source.id, end: r.target.id })),
    },
    options,
  );
}

export function renderSwimlaneToSurface(source: string, options: GraphTerminalOptions = {}): GraphTerminalResult {
  return renderMermaidToSurface(source, options);
}
