import type { GanttDb } from '#pele/diagrams/gantt/db.js';
import type { GitModel } from '#pele/diagrams/git/db.js';
import type { JourneyDb } from '#pele/diagrams/journey/db.js';
import type { KanbanDb } from '#pele/diagrams/kanban/db.js';
import type { MindmapDb, MindmapNode } from '#pele/diagrams/mindmap/db.js';
import { LINETYPE } from '#pele/diagrams/sequence/types.js';
import type { SeqDb } from '#pele/diagrams/sequence/db.js';
import type { TimelineDb } from '#pele/diagrams/timeline/db.js';
import type { TreeNode, TreeViewModel } from '#pele/diagrams/treeview/model.js';
import { decodeEntities } from '#pele/text/entities.js';
import type { BijouRenderOptions } from './theme.js';
import { accessibleTitleLines, renderAccessibleLines, type AccessibleRenderResult } from './accessible-surface.js';

export function accessibleSequence(db: SeqDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  const actors = [...db.actors.values()].map((a) => decodeEntities(a.description));
  if (actors.length > 0) lines.push(`Participants: ${actors.join(', ')}`);
  for (const msg of db.messages) {
    const text = typeof msg.message === 'string' ? decodeEntities(msg.message) : '';
    const from = msg.from ?? '';
    const to = msg.to ?? '';
    if (msg.type === LINETYPE.NOTE) {
      lines.push(`- Note (${from}): ${text}`);
    } else if (from && to) {
      lines.push(`- ${from} -> ${to}: ${text}`);
    } else if (text) {
      lines.push(`- ${text}`);
    }
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleGantt(db: GanttDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const task of db.getTasks()) {
    const status = task.crit ? 'critical' : task.done ? 'done' : task.active ? 'active' : 'planned';
    const range = task.startTime && task.endTime
      ? ` (${task.startTime.toISOString().slice(0, 10)} to ${task.endTime.toISOString().slice(0, 10)})`
      : '';
    lines.push(`- ${task.task} [${status}]${range}`);
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleTimeline(db: TimelineDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const period of db.periods) {
    lines.push(`${period.text}:`);
    for (const ev of period.events) lines.push(`- ${ev}`);
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleJourney(db: JourneyDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const task of db.tasks) {
    lines.push(`- ${task.section}: ${task.task} (score: ${String(task.score)}/5)`);
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleGitGraph(model: GitModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const commits = [...model.commits.values()].sort((a, b) => a.seq - b.seq);
  for (const commit of commits) {
    const tags = commit.tags.length > 0 ? ` [${commit.tags.join(', ')}]` : '';
    lines.push(`- ${commit.branch}: ${commit.id}${tags}`);
  }
  return renderAccessibleLines(lines, options);
}

export function accessibleMindmap(db: MindmapDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  const walk = (node: MindmapNode, depth: number): void => {
    lines.push(`${'  '.repeat(depth)}- ${node.descr}`);
    for (const child of node.children) walk(child, depth + 1);
  };
  if (db.nodes[0]) walk(db.nodes[0], 0);
  return renderAccessibleLines(lines, options);
}

export function accessibleTreeView(model: TreeViewModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const walk = (node: TreeNode, depth: number): void => {
    const kind = node.nodeType === 'directory' ? '[dir]' : '[file]';
    lines.push(`${'  '.repeat(depth)}- ${kind} ${node.name}`);
    for (const child of node.children) walk(child, depth + 1);
  };
  for (const child of model.root.children) walk(child, 0);
  return renderAccessibleLines(lines, options);
}

export function accessibleKanban(db: KanbanDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  for (const sec of db.sections) {
    lines.push(`${sec.label}:`);
    for (const item of sec.items) {
      const priority = item.priority ? ` [${item.priority}]` : '';
      lines.push(`- ${item.label}${priority}`);
    }
  }
  return renderAccessibleLines(lines, options);
}
