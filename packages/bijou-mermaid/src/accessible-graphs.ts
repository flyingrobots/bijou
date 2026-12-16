import type { ErDb } from '#pele/diagrams/er/db.js';
import type { ErGraph } from '#pele/diagrams/er/graph.js';
import type { GenericGraphSpec } from './generic-graph-render.js';
import type { BijouRenderOptions } from './theme.js';
import { accessibleTitleLines, renderAccessibleLines, type AccessibleRenderResult } from './accessible-surface.js';

/** Render a generic node-and-edge graph as plain-text lines for accessible mode. */
export function accessibleGenericGraph(
  spec: GenericGraphSpec,
  options: BijouRenderOptions = {},
): AccessibleRenderResult {
  const lines = accessibleTitleLines(spec.title);
  const labelOf = new Map<string, string>();
  for (const node of spec.nodes) {
    labelOf.set(node.id, node.lines.join(' / ') || node.id);
  }
  const groups = spec.nodes.filter((n) => n.isGroup);
  if (groups.length > 0) {
    lines.push('Groups:');
    for (const group of groups) {
      lines.push(`- ${labelOf.get(group.id) ?? group.id}`);
    }
  }
  const items = spec.nodes.filter((n) => !n.isGroup);
  if (items.length > 0) {
    lines.push('Nodes:');
    for (const node of items) {
      const parent = node.parentId ? ` (in ${labelOf.get(node.parentId) ?? node.parentId})` : '';
      lines.push(`- ${labelOf.get(node.id) ?? node.id}${parent}`);
    }
  }
  const edges = spec.edges.filter((e) => !e.invisible);
  if (edges.length > 0) {
    lines.push('Edges:');
    for (const edge of edges) {
      const from = labelOf.get(edge.start) ?? edge.start;
      const to = labelOf.get(edge.end) ?? edge.end;
      const connector = edge.arrowStart && edge.arrowEnd ? '<->' : edge.arrowEnd ? '->' : edge.arrowStart ? '<-' : '--';
      const label = edge.label ? ` [${edge.label}]` : '';
      lines.push(`- ${from} ${connector} ${to}${label}`);
    }
  }
  return renderAccessibleLines(lines, options);
}

/** Render an ER diagram as plain-text entity and relationship lines for accessible mode. */
export function accessibleEr(
  db: ErDb,
  graph: ErGraph,
  options: BijouRenderOptions = {},
): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  const titleOf = new Map<string, string>();
  for (const node of graph.nodes) {
    titleOf.set(node.id, node.alias || node.label || node.id);
  }
  lines.push('Entities:');
  for (const node of graph.nodes) {
    const title = titleOf.get(node.id) ?? node.id;
    lines.push(`- ${title}`);
    for (const attr of node.attributes) {
      const keys = attr.keys.length > 0 ? ` (${attr.keys.join(', ')})` : '';
      lines.push(`  - ${attr.type} ${attr.name}${keys}`);
    }
  }
  if (graph.edges.length > 0) {
    lines.push('Relationships:');
    for (const edge of graph.edges) {
      const from = titleOf.get(edge.start) ?? edge.start;
      const to = titleOf.get(edge.end) ?? edge.end;
      const label = edge.label ? `: ${edge.label}` : '';
      lines.push(`- ${from} (${edge.arrowTypeStart}) to ${to} (${edge.arrowTypeEnd})${label}`);
    }
  }
  return renderAccessibleLines(lines, options);
}
