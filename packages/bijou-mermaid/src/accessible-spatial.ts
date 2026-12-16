import type { CynefinModel } from '#pele/diagrams/cynefin/model.js';
import type { SankeyDb } from '#pele/diagrams/sankey/db.js';
import type { VennDb } from '#pele/diagrams/venn/db.js';
import type { WardleyModel } from '#pele/diagrams/wardley/model.js';
import type { BijouRenderOptions } from './theme.js';
import { accessibleTitleLines, renderAccessibleLines, type AccessibleRenderResult } from './accessible-surface.js';

/** Render a Venn diagram as plain-text subset descriptions for accessible mode. */
export function accessibleVenn(db: VennDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const subset of db.subsets) {
    const label = subset.label ?? subset.sets.join(' & ');
    lines.push(`- ${label} (${subset.sets.join(', ')})`);
  }
  return renderAccessibleLines(lines, options);
}

/** Render a Sankey diagram as plain-text flow links for accessible mode. */
export function accessibleSankey(db: SankeyDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const link of db.links) {
    lines.push(`- ${link.source.id} -> ${link.target.id}: ${String(link.value)}`);
  }
  return renderAccessibleLines(lines, options);
}

/** Render a Wardley map as nodes with evolution/value coordinates and links for accessible mode. */
export function accessibleWardley(model: WardleyModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const labelOf = new Map(model.nodes.map((n) => [n.id, n.label]));
  lines.push('Components:');
  for (const node of model.nodes) {
    lines.push(`- ${node.label} (evolution: ${String(node.x ?? 50)}, value: ${String(node.y ?? 50)})`);
  }
  if (model.links.length > 0) {
    lines.push('Dependencies:');
    for (const link of model.links) {
      lines.push(`- ${labelOf.get(link.source) ?? link.source} -> ${labelOf.get(link.target) ?? link.target}`);
    }
  }
  return renderAccessibleLines(lines, options);
}

/** Render a Cynefin diagram as plain-text domain lists for accessible mode. */
export function accessibleCynefin(model: CynefinModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const domains: readonly ('complex' | 'complicated' | 'chaotic' | 'clear' | 'confusion')[] = [
    'complex', 'complicated', 'chaotic', 'clear', 'confusion',
  ];
  for (const domain of domains) {
    const items = model.domains.get(domain)?.items ?? [];
    if (items.length > 0) {
      lines.push(`${domain.toUpperCase()}:`);
      for (const item of items) lines.push(`- ${item.label}`);
    }
  }
  return renderAccessibleLines(lines, options);
}
