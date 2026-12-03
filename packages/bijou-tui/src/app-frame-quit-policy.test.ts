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
import { QUIT } from './types.js';

function trackQuits<M, Msg>(app: ReturnType<typeof createFramedApp<M, Msg>>) {
  let quits = 0;
  return {
    quits: () => quits,
    app: {
      ...app,
      update: (msg: Parameters<typeof app.update>[0], model: Parameters<typeof app.update>[1]) => {
        const [next, cmds] = app.update(msg, model);
        return [
          next,
          cmds.map((cmd) => async (emit: Parameters<typeof cmd>[0], caps: Parameters<typeof cmd>[1]) => {
            const out = await cmd(emit, caps);
            if (out === QUIT) quits += 1;
            return out;
          }),
        ] as ReturnType<typeof app.update>;
      },
    },
  };
}

describe('createFramedApp quit policy context resolution (flyingrobots/bijou#917)', () => {
  afterEach(() => {
    _resetDefaultContextForTesting();
  });

  it('opens quit confirm on q for an interactive app when the default context is pipe', async () => {
    setDefaultContext(createTestContext({ mode: 'pipe' }));
    const appCtx = createTestContext({ mode: 'interactive' });
    const tracked = trackQuits(createFramedApp({
      ctx: appCtx,
      pages: [makePage('home', 'Home', 'main')],
    }));

    const result = await runScript(tracked.app, [{ key: 'q' }], { ctx: appCtx });

    expect(result.model.quitConfirmOpen).toBe(true);
    expect(tracked.quits()).toBe(0);
  });

  it('quits immediately on q for a pipe app when the default context is interactive', async () => {
    setDefaultContext(createTestContext({ mode: 'interactive' }));
    const appCtx = createTestContext({ mode: 'pipe' });
    const tracked = trackQuits(createFramedApp({
      ctx: appCtx,
      pages: [makePage('home', 'Home', 'main')],
    }));

    const result = await runScript(tracked.app, [{ key: 'q' }], { ctx: appCtx });

    expect(result.model.quitConfirmOpen).toBe(false);
    expect(tracked.quits()).toBe(1);
  });

  it('falls back to the default context when the app has no context of its own', async () => {
    const pipeCtx = createTestContext({ mode: 'pipe' });
    setDefaultContext(pipeCtx);
    const tracked = trackQuits(createFramedApp({
      pages: [makePage('home', 'Home', 'main')],
    }));

    const result = await runScript(tracked.app, [{ key: 'q' }], { ctx: pipeCtx });

    expect(result.model.quitConfirmOpen).toBe(false);
    expect(tracked.quits()).toBe(1);
  });

  it('defaults to confirm when no app or default context is set and cancels on escape', async () => {
    _resetDefaultContextForTesting();
    const tracked1 = trackQuits(createFramedApp({
      pages: [makePage('home', 'Home', 'main')],
    }));

    const opened = await runScript(tracked1.app, [{ key: 'q' }], { ctx: createTestContext({ mode: 'interactive' }) });
    expect(opened.model.quitConfirmOpen).toBe(true);
    expect(tracked1.quits()).toBe(0);

    const tracked2 = trackQuits(createFramedApp({
      pages: [makePage('home', 'Home', 'main')],
    }));
    const cancelled = await runScript(tracked2.app, [{ key: 'q' }, { key: 'escape' }], {
      ctx: createTestContext({ mode: 'interactive' }),
    });
    expect(cancelled.model.quitConfirmOpen).toBe(false);
    expect(tracked2.quits()).toBe(0);
  });
});
