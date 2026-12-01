import type { BijouContext, InlineDirection } from '@flyingrobots/bijou';
import {
  _resetDefaultContextForTesting,
  afterEach,
  createPanelDockState,
  createPanelVisibilityState,
  createTestContext,
  describe,
  expect,
  frameModel,
  it,
  parseAnsiToSurface,
  renderFrameNode,
  setDefaultContext,
} from './app-frame-render.test-support.js';
import type { EmptyModel, FrameLayoutNode } from './app-frame-render.test-support.js';

afterEach(() => { _resetDefaultContextForTesting(); });

const W = 21;
const H = 9;
const pane = (paneId: string): FrameLayoutNode => ({
  kind: 'pane', paneId, render: (width, height) => parseAnsiToSurface(paneId, width, height),
});
const row = (splitId: string, a: FrameLayoutNode, b: FrameLayoutNode): FrameLayoutNode => ({
  kind: 'split', splitId, state: { ratio: 0.5, focused: 'a' }, paneA: a, paneB: b,
});
function render(node: FrameLayoutNode, direction: InlineDirection | undefined, ctx: BijouContext) {
  setDefaultContext(ctx);
  return renderFrameNode(node, { row: 0, col: 0, width: W, height: H }, {
    model: frameModel<EmptyModel>({ activePageId: 'p', pageOrder: ['p'], pageModels: { p: {} } }),
    pageId: 'p', focusedPaneId: undefined, scrollByPane: {}, visibility: createPanelVisibilityState(),
    dockState: createPanelDockState(), frameBackgroundToken: undefined, ctx, direction,
  });
}
const interactive = () => createTestContext({ mode: 'interactive' });

describe('frame grids and inline direction overrides', () => {
  it('mirrors every grid area across the grid width and never moves rows', () => {
    const node: FrameLayoutNode = {
      kind: 'grid', gridId: 'g', columns: [4, '1fr', 5], rows: [3, '1fr'], gap: 1,
      areas: ['head head tail', 'left mid tail'],
      cells: { head: pane('head'), tail: pane('tail'), left: pane('left'), mid: pane('mid') },
    };
    const ltr = render(node, 'ltr', interactive());
    const rtl = render(node, 'rtl', interactive());
    for (const [id, rect] of ltr.paneRects) {
      expect(rtl.paneRects.get(id)).toEqual({ ...rect, col: W - rect.col - rect.width });
    }
    expect(rtl.paneRects.get('tail')?.col).toBe(0);
    expect(rtl.paneRects.get('left')?.row).toBe(ltr.paneRects.get('left')?.row);
    expect(rtl.paneOrder).toEqual(ltr.paneOrder);
  });

  it('passes an explicit inline direction to nested splits and grids, and grids never mirror in pipe mode', () => {
    const followsFrame: FrameLayoutNode = {
      kind: 'grid', gridId: 'g', columns: [8, '1fr'], rows: ['1fr'], areas: ['side body'],
      cells: { side: pane('side'), body: row('body', pane('start'), pane('end')) },
    };
    const nested: FrameLayoutNode = { ...followsFrame, inlineDirection: 'ltr' };
    const physical = render(nested, 'rtl', interactive());
    expect(physical.paneRects).toEqual(render(nested, 'ltr', interactive()).paneRects);
    expect(physical.paneRects.get('start')?.col).toBeLessThan(physical.paneRects.get('end')?.col ?? 0);
    expect(render(followsFrame, 'rtl', createTestContext({ mode: 'pipe' })).paneRects)
      .toEqual(render(followsFrame, 'ltr', interactive()).paneRects);
  });
});
