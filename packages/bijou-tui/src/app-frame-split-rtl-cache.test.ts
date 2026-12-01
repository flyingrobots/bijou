import { afterEach, describe, expect, it } from 'vitest';
import type { OutputMode } from '@flyingrobots/bijou';
import {
  createFramedApp,
  createTestContext,
  setDefaultContext,
  _resetDefaultContextForTesting,
} from './app-frame.test-support.js';
import { textView, type Msg, type PageModel } from './app-frame.test-support.part01.js';
import type { FramePage } from './app-frame-page-contract.js';
import type { MouseMsg } from './types.js';

afterEach(() => { _resetDefaultContextForTesting(); });

const COLUMNS = 41;
const page: FramePage<PageModel, Msg> = {
  id: 'home',
  title: 'Home',
  init: () => [{ count: 0 }, []],
  update: (_msg, model) => [model, []],
  layout: () => ({
    kind: 'split', splitId: 's', state: { ratio: 0.5, focused: 'a' },
    paneA: { kind: 'pane', paneId: 'start', render: () => textView('START') },
    paneB: { kind: 'pane', paneId: 'end', render: () => textView('END') },
  }),
};
const click = (col: number): MouseMsg => ({
  type: 'mouse', action: 'press', button: 'left', col, row: 3, shift: false, alt: false, ctrl: false,
});
const context = (direction: 'ltr' | 'rtl', mode: OutputMode = 'interactive') =>
  createTestContext({ mode, direction, runtime: { columns: COLUMNS, rows: 8 } });

// With no explicit i18n direction, placement follows the resolved context. A mouse
// event that arrives before the next view must hit-test against the current placement.
describe('framed app hit-test cache follows the resolved placement', () => {
  it('re-hit-tests when the default context changes from ltr to rtl before the next view', () => {
    setDefaultContext(context('ltr'));
    const app = createFramedApp<PageModel, Msg>({ pages: [page], initialColumns: COLUMNS, initialRows: 8 });
    const [model] = app.init();
    app.view(model);
    expect(app.update(click(5), model)[0].focusedPaneByPage['home']).toBe('start');
    setDefaultContext(context('rtl'));
    expect(app.update(click(5), model)[0].focusedPaneByPage['home']).toBe('end');
  });

  it('re-hit-tests when the output mode stops mirroring an rtl layout', () => {
    setDefaultContext(context('rtl'));
    const app = createFramedApp<PageModel, Msg>({ pages: [page], initialColumns: COLUMNS, initialRows: 8 });
    const [model] = app.init();
    app.view(model);
    expect(app.update(click(5), model)[0].focusedPaneByPage['home']).toBe('end');
    setDefaultContext(context('rtl', 'static'));
    expect(app.update(click(5), model)[0].focusedPaneByPage['home']).toBe('end');
    setDefaultContext(context('rtl', 'pipe'));
    expect(app.update(click(5), model)[0].focusedPaneByPage['home']).toBe('start');
  });
});
