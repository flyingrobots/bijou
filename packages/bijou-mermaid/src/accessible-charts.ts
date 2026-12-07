import type { PieModel } from '#pele/diagrams/pie/model.js';
import type { QuadrantDb } from '#pele/diagrams/quadrant/db.js';
import type { RadarModel } from '#pele/diagrams/radar/model.js';
import type { TreemapModel, TreemapNode } from '#pele/diagrams/treemap/model.js';
import type { XyChartDb } from '#pele/diagrams/xychart/db.js';
import type { BijouRenderOptions } from './theme.js';
import { accessibleTitleLines, renderAccessibleLines, type AccessibleRenderResult } from './accessible-surface.js';

/** Render a pie chart as plain-text slice percentages for accessible mode. */
export function accessiblePie(model: PieModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const entries = [...model.sections.entries()];
  const total = entries.reduce((sum, [, val]) => sum + val, 0) || 1;
  for (const [label, val] of entries) {
    const pct = Math.round((val / total) * 100);
    lines.push(`- ${label}: ${String(val)} (${String(pct)}%)`);
  }
  return renderAccessibleLines(lines, options);
}

/** Render a quadrant chart as axis bounds and point coordinates for accessible mode. */
export function accessibleQuadrant(db: QuadrantDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  if (db.xAxisLeft || db.xAxisRight) {
    lines.push(`X-axis: ${db.xAxisLeft?.text ?? ''} to ${db.xAxisRight?.text ?? ''}`);
  }
  if (db.yAxisBottom || db.yAxisTop) {
    lines.push(`Y-axis: ${db.yAxisBottom?.text ?? ''} to ${db.yAxisTop?.text ?? ''}`);
  }
  db.quadrants.forEach((quadrant, idx) => {
    if (quadrant) lines.push(`Quadrant ${String(idx + 1)}: ${quadrant.text}`);
  });
  for (const pt of db.points) {
    lines.push(`- ${pt.text.text}: (${String(pt.x)}, ${String(pt.y)})`);
  }
  return renderAccessibleLines(lines, options);
}

/** Render an XY chart as axis ranges and series data for accessible mode. */
export function accessibleXyChart(db: XyChartDb, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(db.title);
  const xLabel = db.xAxis.type === 'band'
    ? db.xAxis.categories.join(', ')
    : `${String(db.xAxis.min)} to ${String(db.xAxis.max)}`;
  lines.push(`X-axis: ${xLabel}`);
  lines.push(`Y-axis: ${String(db.yAxis.min)} to ${String(db.yAxis.max)}`);
  for (const plot of db.plots) {
    const points = plot.data.map(([k, v]) => `${k}=${String(v)}`).join(', ');
    lines.push(`- ${plot.type}: ${points}`);
  }
  return renderAccessibleLines(lines, options);
}

/** Render a treemap as an indented plain-text hierarchy for accessible mode. */
export function accessibleTreemap(model: TreemapModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const walk = (nodes: TreemapNode[], depth: number): void => {
    const indent = '  '.repeat(depth);
    for (const node of nodes) {
      const val = node.value !== undefined ? `: ${String(node.value)}` : '';
      lines.push(`${indent}- ${node.name}${val}`);
      if (node.children) walk(node.children, depth + 1);
    }
  };
  walk(model.roots, 0);
  return renderAccessibleLines(lines, options);
}

/** Render a radar chart as axis labels and curve values for accessible mode. */
export function accessibleRadar(model: RadarModel, options: BijouRenderOptions = {}): AccessibleRenderResult {
  const lines = accessibleTitleLines(model.title);
  const axes = model.axes.map((a) => a.label);
  if (axes.length > 0) lines.push(`Axes: ${axes.join(', ')}`);
  for (const curve of model.curves) {
    const values = curve.entries.map((v, i) => `${axes[i] ?? String(i + 1)}=${String(v)}`).join(', ');
    lines.push(`- ${curve.label}: ${values}`);
  }
  return renderAccessibleLines(lines, options);
}
