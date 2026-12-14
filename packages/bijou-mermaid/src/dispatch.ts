import { clipToWidth, sanitizeTerminalText, type BijouContext } from '@flyingrobots/bijou';
import { preprocess } from '#pele/preprocess.js';
import { renderPieToSurface, renderQuadrantToSurface } from './chart-pie-quadrant.js';
import { renderTreemapToSurface, renderXyChartToSurface } from './chart-xy-treemap.js';
import { renderErToSurface } from './er-render.js';
import {
  renderArchitectureToSurface, renderBlockToSurface, renderC4ToSurface, renderClassToSurface, renderStateToSurface,
} from './graph-adapters-a.js';
import {
  renderAgentflowToSurface, renderEventModelingToSurface, renderRequirementToSurface,
  renderSwimlaneToSurface, renderUsecaseToSurface,
} from './graph-adapters-b.js';
import { MERMAID_LIMITS } from './limits.js';
import {
  renderInfoToSurface, renderIshikawaToSurface, renderPacketToSurface, renderRailroadToSurface,
} from './packet-railroad-ishikawa-render.js';
import { renderRadarToSurface } from './radar-render.js';
import { renderSankeyToSurface } from './sankey-render.js';
import { renderGanttToSurface, renderSequenceToSurface } from './seq-gantt-render.js';
import { renderMermaidToSurface } from './terminal-render.js';
import { renderGitGraphToSurface, renderJourneyToSurface, renderTimelineToSurface } from './timeline-journey-git-render.js';
import { renderKanbanToSurface, renderMindmapToSurface, renderTreeViewToSurface } from './tree-kanban-render.js';
import { renderVennToSurface } from './venn-render.js';
import { renderCynefinToSurface, renderWardleyToSurface } from './wardley-cynefin-render.js';

// Match the entire header keyword. Several parsers accept other headers or silently ignore unknown text.
const diagrams = [
  ['flowchart', /^(?:graph|flowchart(?:-elk)?)$/u, renderMermaidToSurface],
  ['sequence', /^sequenceDiagram$/u, renderSequenceToSurface],
  ['state', /^stateDiagram(?:-v2)?$/u, renderStateToSurface],
  ['class', /^classDiagram(?:-v2)?$/u, renderClassToSurface],
  ['er', /^erDiagram$/u, renderErToSurface],
  ['gantt', /^gantt$/u, renderGanttToSurface],
  ['pie', /^pie$/u, renderPieToSurface],
  ['quadrant', /^quadrantChart$/u, renderQuadrantToSurface],
  ['xychart', /^xychart(?:-beta)?$/u, renderXyChartToSurface],
  ['treemap', /^treemap(?:-beta)?$/u, renderTreemapToSurface],
  ['sankey', /^sankey(?:-beta)?$/u, renderSankeyToSurface],
  ['radar', /^radar-beta$/u, renderRadarToSurface],
  ['venn', /^venn-beta$/u, renderVennToSurface],
  ['timeline', /^timeline$/u, renderTimelineToSurface],
  ['journey', /^journey$/u, renderJourneyToSurface],
  ['gitGraph', /^gitGraph$/u, renderGitGraphToSurface],
  ['mindmap', /^mindmap$/u, renderMindmapToSurface],
  ['treeView', /^treeView-beta$/u, renderTreeViewToSurface],
  ['kanban', /^kanban$/u, renderKanbanToSurface],
  ['packet', /^packet(?:-beta)?$/u, renderPacketToSurface],
  ['railroad', /^railroad(?:-ebnf|-abnf|-peg)?-beta$/iu, renderRailroadToSurface],
  ['ishikawa', /^ishikawa(?:-beta)?$/iu, renderIshikawaToSurface],
  ['info', /^info$/u, renderInfoToSurface],
  ['block', /^block(?:-beta)?$/u, renderBlockToSurface],
  ['architecture', /^architecture(?:-beta)?$/u, renderArchitectureToSurface],
  ['c4', /^C4(?:Context|Container|Component|Dynamic|Deployment)$/u, renderC4ToSurface],
  ['requirement', /^requirement(?:Diagram)?$/u, renderRequirementToSurface],
  ['agentflow', /^agentflow-beta$/u, renderAgentflowToSurface],
  ['usecase', /^usecase-beta$/u, renderUsecaseToSurface],
  ['eventModeling', /^eventmodeling$/u, renderEventModelingToSurface],
  ['swimlane', /^swimlane-beta$/u, renderSwimlaneToSurface],
  ['wardley', /^wardley-beta$/iu, renderWardleyToSurface],
  ['cynefin', /^cynefin-beta$/u, renderCynefinToSurface],
] as const;

export const MERMAID_KINDS = Object.freeze(diagrams.map(([kind]) => kind));
export type MermaidKind = typeof MERMAID_KINDS[number];

function resolveDiagram(source: string) {
  if (source.length === 0 || source.length > MERMAID_LIMITS.sourceUnits) {
    throw new RangeError('Mermaid source must contain 1 to 50,000 UTF-16 code units.');
  }
  const { text } = preprocess(source);
  const keyword = text.split(/[\s:;]/u, 1)[0] ?? '';
  const diagram = diagrams.find(([, header]) => header.test(keyword));
  if (!diagram) throw new Error('Unrecognized Mermaid diagram header.');
  return diagram;
}

export function detectMermaidKind(source: string): MermaidKind {
  return resolveDiagram(source)[0];
}

export interface MermaidDiagramOptions {
  readonly ctx: BijouContext;
  readonly kind?: MermaidKind | 'auto';
  readonly width?: number;
}

/** Render bounded plain text, preserving the natural Surface height even when pipe output trims blank rows. */
export function renderMermaidDiagram(source: string, options: MermaidDiagramOptions) {
  const { ctx, kind = 'auto', width = MERMAID_LIMITS.defaultWidth } = options;
  if (!Number.isInteger(width) || width < MERMAID_LIMITS.minWidth || width > MERMAID_LIMITS.maxWidth) {
    throw new RangeError('Mermaid width must be an integer from 20 to 240.');
  }
  const [resolved, , render] = resolveDiagram(source);
  if (kind !== 'auto' && kind !== resolved) {
    throw new Error(`Mermaid kind "${kind}" does not match the "${resolved}" header.`);
  }
  const result = render(source, { ctx, width, limits: MERMAID_LIMITS });
  const plain = sanitizeTerminalText(result.text);
  const text = result.width > width ? plain.split('\n').map(line => clipToWidth(line, width)).join('\n') : plain;
  return { kind: resolved, text, width: Math.min(result.width, width), height: result.height };
}
