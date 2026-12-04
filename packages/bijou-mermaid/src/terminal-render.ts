import { graphemeWidth, type Surface } from '@flyingrobots/bijou';
import { direction } from './vendor/pele/layout/compound.js';
import { encodeEntities, preprocess } from './vendor/pele/preprocess.js';
import { FlowDb } from './vendor/pele/diagrams/flowchart/db.js';
import { buildFlowGraph } from './vendor/pele/diagrams/flowchart/graph.js';
import { parseFlowchart } from './vendor/pele/diagrams/flowchart/parser.js';
import { canonicalShape } from './vendor/pele/diagrams/flowchart/shapes.js';
import { decodeEntities } from './vendor/pele/text/entities.js';
import { layoutLabel } from './vendor/pele/text/label.js';
import type { TextMeasurer } from './vendor/pele/text/measurer.js';
import { renderGenericGraphToSurface } from './generic-graph-render.js';
import { formatSurfaceForOptions, type BijouRenderOptions } from './theme.js';

export const terminalMeasurer: TextMeasurer = {
  width(text: string): number {
    return graphemeWidth(text);
  },
};

export interface TerminalRenderOptions extends BijouRenderOptions {
  padding?: number;
  nodeSep?: number;
  edgeSep?: number;
  rankSep?: number;
}

export interface TerminalRenderResult {
  surface: Surface;
  text: string;
  width: number;
  height: number;
}

export function renderFlowDbToSurface(
  db: FlowDb,
  options: TerminalRenderOptions = {},
): TerminalRenderResult {
  const graph = buildFlowGraph(db);
  return renderGenericGraphToSurface(
    {
      title: db.title,
      dir: direction(db.direction),
      nodes: graph.nodes.map((node) => {
        const label = layoutLabel(
          node.label?.length ? node.label : node.id,
          node.labelType === 'markdown',
          terminalMeasurer,
          1,
          node.isGroup ? 60 : 36,
          0,
        );
        const lines = label.lines.map((l) => decodeEntities(l.map((s) => s.text).join('')));
        const shape = canonicalShape(node.shape);
        return {
          id: node.id,
          lines: lines.length > 0 ? lines : [node.id],
          isGroup: node.isGroup,
          parentId: node.parentId,
          rounded: shape === 'round' || shape === 'stadium' || shape === 'circle',
        };
      }),
      edges: graph.edges.map((e) => ({
        start: e.start,
        end: e.end,
        label: e.label ? decodeEntities(e.label) : undefined,
        dashed: e.pattern === 'dotted',
        invisible: e.pattern === 'invisible',
        arrowStart: e.arrowTypeStart !== 'arrow_open' && e.arrowTypeStart !== 'none',
        arrowEnd: e.arrowTypeEnd !== 'arrow_open' && e.arrowTypeEnd !== 'none',
      })),
    },
    options,
  );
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

export function surfaceToString(surface: Surface, options: BijouRenderOptions = {}): string {
  return formatSurfaceForOptions(surface, options);
}
