import {
  afterEach,
  createFramedApp,
  createTestContext,
  describe,
  expect,
  it,
  makePage,
  runScript,
  setDefaultContext,
  _resetDefaultContextForTesting,
} from './app-frame.test-support.js';

describe('createFramedApp quit policy context resolution (flyingrobots/bijou#917)', () => {
  afterEach(() => {
    _resetDefaultContextForTesting();
  });

  it('opens quit confirm on q for an interactive app when the default context is pipe', async () => {
    setDefaultContext(createTestContext({ mode: 'pipe' }));
    const appCtx = createTestContext({ mode: 'interactive' });
    const app = createFramedApp({
      ctx: appCtx,
      pages: [makePage('home', 'Home', 'main')],
    });

    const result = await runScript(app, [{ key: 'q' }], { ctx: appCtx });

    expect(result.model.quitConfirmOpen).toBe(true);
    expect(result.quitCount).toBe(0);
  });

  it('quits immediately on q for a pipe app when the default context is interactive', async () => {
    setDefaultContext(createTestContext({ mode: 'interactive' }));
    const appCtx = createTestContext({ mode: 'pipe' });
    const app = createFramedApp({
      ctx: appCtx,
      pages: [makePage('home', 'Home', 'main')],
    });

    const result = await runScript(app, [{ key: 'q' }], { ctx: appCtx });

    expect(result.model.quitConfirmOpen).toBe(false);
    expect(result.quitCount).toBe(1);
  });

  it('falls back to the default context when the app has no context of its own', async () => {
    const pipeCtx = createTestContext({ mode: 'pipe' });
    setDefaultContext(pipeCtx);
    const app = createFramedApp({
      pages: [makePage('home', 'Home', 'main')],
    });

    const result = await runScript(app, [{ key: 'q' }], { ctx: pipeCtx });

    expect(result.model.quitConfirmOpen).toBe(false);
    expect(result.quitCount).toBe(1);
  });

  it('defaults to confirm when no app or default context is set and cancels on escape', async () => {
    _resetDefaultContextForTesting();
    const app = createFramedApp({
      pages: [makePage('home', 'Home', 'main')],
    });

    const opened = await runScript(app, [{ key: 'q' }], { ctx: createTestContext({ mode: 'interactive' }) });
    expect(opened.model.quitConfirmOpen).toBe(true);
    expect(opened.quitCount).toBe(0);

    const cancelled = await runScript(app, [{ key: 'q' }, { key: 'escape' }], {
      ctx: createTestContext({ mode: 'interactive' }),
    });
    expect(cancelled.model.quitConfirmOpen).toBe(false);
    expect(cancelled.quitCount).toBe(0);
  });
});
