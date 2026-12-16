// A framed app decides whether a quit request asks first from its own context,
// not from the process default context (flyingrobots/bijou#917). The default
// context is consulted only by an app that was given none.
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import {
  resolveSafeCtx,
  setDefaultContext,
  type BijouContext,
} from '@flyingrobots/bijou';
import {
  _resetDefaultContextForTesting,
  createTestContext,
} from '@flyingrobots/bijou/adapters/test';
import { createFramedApp } from './app-frame.js';
import { makePage } from './app-frame.test-support.part02.js';
import type { Msg, PageModel } from './app-frame.test-support.part01.js';
import type { FramedAppMsg } from './app-frame-types.js';
import { QUIT, type Cmd, type KeyMsg } from './types.js';

const QUIT_REQUESTS: readonly (readonly [string, KeyMsg])[] = [
  ['q', { type: 'key', key: 'q', ctrl: false, alt: false, shift: false }],
  ['ctrl+c', { type: 'key', key: 'c', ctrl: true, alt: false, shift: false }],
  ['escape', { type: 'key', key: 'escape', ctrl: false, alt: false, shift: false }],
];

const commandRuntime = {
  onPulse: (handler: (dt: number) => void) => ({ dispose: () => { void handler; } }),
};

function createApp(ctx?: BijouContext) {
  return createFramedApp<PageModel, Msg>({
    pages: [makePage('home', 'Home', 'main')],
    ...(ctx == null ? {} : { ctx }),
  });
}

function pressQuit(
  app: ReturnType<typeof createApp>,
  key: KeyMsg,
): { readonly quitConfirmOpen: boolean; readonly cmds: Cmd<FramedAppMsg<Msg>>[] } {
  const [initial] = app.init();
  const [model, cmds] = app.update(key, initial);
  return { quitConfirmOpen: model.quitConfirmOpen, cmds };
}

async function expectQuitAtOnce(
  result: ReturnType<typeof pressQuit>,
): Promise<void> {
  expect(result.quitConfirmOpen).toBe(false);
  expect(result.cmds).toHaveLength(1);
  const returned = await result.cmds[0]?.(() => undefined, commandRuntime);
  expect(returned).toBe(QUIT);
}

function expectQuitConfirm(result: ReturnType<typeof pressQuit>): void {
  expect(result.quitConfirmOpen).toBe(true);
  expect(result.cmds).toHaveLength(0);
}

describe('framed app quit policy follows the app context (#917)', () => {
  let savedDefault: BijouContext | undefined;
  beforeEach(() => {
    savedDefault = resolveSafeCtx();
    _resetDefaultContextForTesting();
  });
  afterEach(() => {
    _resetDefaultContextForTesting();
    if (savedDefault != null) setDefaultContext(savedDefault);
  });

  for (const [name, key] of QUIT_REQUESTS) {
    it(`${name}: an interactive app asks before quitting while the default context is pipe`, () => {
      setDefaultContext(createTestContext({ mode: 'pipe' }));
      const app = createApp(createTestContext({ mode: 'interactive' }));
      expectQuitConfirm(pressQuit(app, key));
    });

    it(`${name}: a pipe app quits at once while the default context is interactive`, async () => {
      setDefaultContext(createTestContext({ mode: 'interactive' }));
      const app = createApp(createTestContext({ mode: 'pipe' }));
      await expectQuitAtOnce(pressQuit(app, key));
    });

    it(`${name}: a default context set after the app is created does not change its policy`, async () => {
      const interactiveApp = createApp(createTestContext({ mode: 'interactive' }));
      const pipeApp = createApp(createTestContext({ mode: 'pipe' }));
      setDefaultContext(createTestContext({ mode: 'pipe' }));
      expectQuitConfirm(pressQuit(interactiveApp, key));
      setDefaultContext(createTestContext({ mode: 'interactive' }));
      await expectQuitAtOnce(pressQuit(pipeApp, key));
    });

    it(`${name}: the app context decides when there is no default context at all`, async () => {
      expectQuitConfirm(pressQuit(createApp(createTestContext({ mode: 'interactive' })), key));
      await expectQuitAtOnce(pressQuit(createApp(createTestContext({ mode: 'pipe' })), key));
    });

    it(`${name}: an app with no context still follows the default context`, async () => {
      expectQuitConfirm(pressQuit(createApp(), key));
      setDefaultContext(createTestContext({ mode: 'pipe' }));
      await expectQuitAtOnce(pressQuit(createApp(), key));
      setDefaultContext(createTestContext({ mode: 'interactive' }));
      expectQuitConfirm(pressQuit(createApp(), key));
    });
  }
});
