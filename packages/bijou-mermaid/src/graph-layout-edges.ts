import { graphemeWidth } from '@flyingrobots/bijou';
import type { CEdge } from './vendor/pele/layout/compound.js';

export interface RoutedEdge<T> {
  readonly edge: T;
  readonly layout: CEdge;
}

export function layoutEdges<T extends { start: string; end: string; label?: string }>(
  edges: readonly T[],
  index: ReadonlyMap<string, number>,
): RoutedEdge<T>[] {
  const result: RoutedEdge<T>[] = [];
  for (const edge of edges) {
    const src = index.get(edge.start);
    const dst = index.get(edge.end);
    if (src === undefined || dst === undefined) continue;
    result.push({
      edge,
      layout: {
        src, dst, minlen: 1, labelX: 0, labelY: 0, route: [],
        labelW: edge.label ? graphemeWidth(edge.label) + 2 : 0,
        labelH: edge.label ? 1 : 0,
      },
    });
  }
  return result;
}
