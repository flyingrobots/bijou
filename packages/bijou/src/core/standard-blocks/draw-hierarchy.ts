import type { BijouContext } from '../../ports/context.js';
import type { Surface } from '../../ports/surface.js';
import { tree } from '../components/tree.js';
import { stripAnsi } from '../text/index.js';
import { interactiveComponentCtx } from './draw-context.js';
import type { StandardDrawInput } from './draw-input.js';
import {
  SELECTED_MARK, factsRows, listEntries, selectedText, sectionVisual, selectedIndex, stackRows, unmatchedSelectionRows,
} from './draw-data-rows.js';
import { prefixedRows } from './draw-data-wrap.js';

/** The `tree()` connectors and continuation guides resolved from the component. */
function treeConnectors(ctx: BijouContext): {
  readonly middleConnector: string;
  readonly lastConnector: string;
  readonly middleGuide: string;
  readonly lastGuide: string;
} {
  const lines = stripAnsi(tree([
    { label: 'a', children: [{ label: 'b' }] },
    { label: 'c', children: [{ label: 'd' }] },
  ], { ctx })).split('\n');
  const middleConnector = (lines[0] ?? '').slice(0, -1);
  const lastConnector = (lines[2] ?? '').slice(0, -1);
  const middleGuide = (lines[1] ?? '').slice(0, -(lastConnector.length + 1));
  const lastGuide = (lines[3] ?? '').slice(0, -(lastConnector.length + 1));
  return { middleConnector, lastConnector, middleGuide, lastGuide };
}

/**
 * Draws `HierarchyBlock` as a one-level tree: the root, then each node with the
 * `tree()` connectors. A gutter marks exactly the entry that `selected` names
 * (the root or one node). Long entries wrap under their own guide line.
 * `parent`, `depth` and `expanded` follow as facts when present.
 */
export function drawHierarchy(input: StandardDrawInput): Surface {
  const { sections } = input;
  const width = input.bounds.width;
  const connectors = treeConnectors(interactiveComponentCtx());
  const root = sectionVisual(sections, 'root');
  const nodes = listEntries(input.slots, sections, 'nodes');
  const marked = selectedIndex([root, ...nodes], selectedText(sections));
  const gutter = (index: number) => (index === marked ? `${SELECTED_MARK} ` : '  ');

  const rows = [
    ...prefixedRows(gutter(0), root, width, '  '),
    ...nodes.flatMap((node, index) => {
      const last = index === nodes.length - 1;
      const connector = last ? connectors.lastConnector : connectors.middleConnector;
      const guide = last ? connectors.lastGuide : connectors.middleGuide;
      return prefixedRows(`${gutter(index + 1)}${connector}`, node, width, `  ${guide}`);
    }),
    ...factsRows(sections, ['parent', 'depth', 'expanded'], width),
    ...unmatchedSelectionRows(sections, marked, width),
  ];
  return stackRows(rows, width);
}
