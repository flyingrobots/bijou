import { graphemeWidth } from '@flyingrobots/bijou';
import type { InfoModel } from '#pele/diagrams/info/model.js';
import type { IshikawaDb } from '#pele/diagrams/ishikawa/db.js';
import type { IshikawaNode } from '#pele/diagrams/ishikawa/types.js';
import type { PacketModel } from '#pele/diagrams/packet/model.js';
import type { RailroadDb } from '#pele/diagrams/railroad/db.js';
import type { RailroadNode } from '#pele/diagrams/railroad/types.js';
import { checkCells } from './limits.js';
import type { BijouRenderOptions } from './theme.js';
import { accessibleTitleLines, renderAccessibleLines, type AccessibleRenderResult } from './accessible-surface.js';

export function accessiblePacket(model: PacketModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const height = model.rows.length + lines.length;
  model.rows.forEach((row, idx) => {
    const fields = row.map((blk) => `${blk.label} (bits ${String(blk.start)}-${String(blk.end)})`).join(', ');
    const line = `Row ${String(idx + 1)}: ${fields}`;
    if (options.limits) checkCells(Math.max(1, graphemeWidth(line)), height, options.limits);
    lines.push(line);
  });
  return renderAccessibleLines(lines, options);
}

export function accessibleRailroad(db: RailroadDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  const fmt = (node: RailroadNode): string => {
    if (node.type === 'terminal') return `"${node.value}"`;
    if (node.type === 'nonterminal') return node.name;
    if (node.type === 'special') return `<${node.text}>`;
    if (node.type === 'sequence') return node.elements.map(fmt).join(' ');
    if (node.type === 'choice') return `(${node.alternatives.map(fmt).join(' | ')})`;
    if (node.type === 'optional') return `[${fmt(node.element)}]?`;
    return `(${fmt(node.element)})*`;
  };
  for (const rule of db.rules) lines.push(`${rule.name} ::= ${fmt(rule.definition)}`);
  return renderAccessibleLines(lines, options);
}

export function accessibleIshikawa(db: IshikawaDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  if (db.root) {
    lines.push(`Effect: ${db.root.text}`);
    const walk = (node: IshikawaNode, depth: number): void => {
      lines.push(`${'  '.repeat(depth)}- ${node.text}`);
      for (const child of node.children) walk(child, depth + 1);
    };
    for (const cat of db.root.children) walk(cat, 0);
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleInfo(model: InfoModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const title = model.title ?? 'Pele + Bijou Info';
  return renderAccessibleLines([
    `Title: ${title}`,
    'Diagram Engine: Pele Layout + Bijou Surface',
    'Supported: 33 / 33 Mermaid Types',
  ], options);
}
