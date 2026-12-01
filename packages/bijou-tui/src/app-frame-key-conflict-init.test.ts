import {
  afterAll,
  beforeAll,
  createFramedApp,
  createKeyMap,
  createTestContext,
  describe,
  expect,
  it,
  makePage,
  setDefaultContext,
  _resetDefaultContextForTesting,
  type Cmd,
  type FramedAppMsg,
  type FramePage,
  type Msg,
} from './app-frame.test-support.js';
import { isFrameScopedMsg } from './app-frame-messages.js';
import type { CreateFramedAppOptions } from './app-frame-options.js';

type Page = FramePage<{ count: number }, Msg>;

function collidingPage(): Page {
  const page = makePage('home', 'Home', 'main');
  return { ...page, keyMap: createKeyMap<Msg>().bind(']', 'Next color', { type: 'inc' }) };
}

type FrameOptions = CreateFramedAppOptions<{ count: number }, Msg>;

function conflictWarnings(commands: readonly Cmd<FramedAppMsg<Msg>>[]): Promise<string[]> {
  return Promise.all(commands.map((command) => Promise.resolve(command(() => undefined, {
    onPulse: () => ({ dispose: () => undefined }),
    sleep: () => Promise.resolve(),
    now: () => 0,
  }))))
    .then((messages) => messages.flatMap((msg) => {
      if (!isFrameScopedMsg(msg)) return [];
      return msg.action.type === 'runtime-issue' ? [msg.action.issue.message] : [];
    }));
}

function initWarnings(pages: readonly Page[], options: Partial<Omit<FrameOptions, 'pages'>> = {}): Promise<string[]> {
  const app = createFramedApp({ pages, ...options });
  const [, commands] = app.init();
  return conflictWarnings(commands);
}

describe('frame key conflicts at init', () => {
  const testCtx = createTestContext();
  beforeAll(() => { setDefaultContext(testCtx); });
  afterAll(() => { _resetDefaultContextForTesting(); });

  it('warns at init, with no key pressed, about a page binding that collides with the frame', async () => {
    const warnings = await initWarnings([collidingPage()]);

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('Key ]');
    expect(warnings[0]).toContain('"Next tab" (frame) is checked first');
    expect(warnings[0]).toContain('"Next color" (page "home") never fires');
  });

  it('keeps an explicit page-first override quiet at startup', async () => {
    const warnings = await initWarnings([collidingPage()], { keyPriority: 'page-first' });

    expect(warnings).toEqual([]);
  });

  it('still reports a key bound twice inside one page under page-first', async () => {
    const page = makePage('home', 'Home', 'main');
    const keyMap = createKeyMap<Msg>()
      .bind('x', 'First x', { type: 'inc' })
      .bind('x', 'Second x', { type: 'inc' });

    const warnings = await initWarnings([{ ...page, keyMap }], { keyPriority: 'page-first' });

    expect(warnings).toHaveLength(1);
    expect(warnings[0]).toContain('"First x" (page "home") is checked first');
    expect(warnings[0]).toContain('"Second x" (page "home") never fires');
  });

  it('keeps startup warnings quiet when runtime notifications are disabled', async () => {
    expect(await initWarnings([collidingPage()], { runtimeNotifications: false })).toEqual([]);
  });

  it('stays silent when no binding collides, and for the same key on two different pages', async () => {
    const other: Page = { ...makePage('other', 'Other', 'side'), keyMap: createKeyMap<Msg>().bind('x', 'Increment', { type: 'inc' }) };
    expect(await initWarnings([makePage('home', 'Home', 'main'), other])).toEqual([]);
  });

  it('warns once per start across resize and view updates', () => {
    const app = createFramedApp({ pages: [collidingPage()] });
    const [model, cmds] = app.init();
    expect(cmds).toHaveLength(1);
    const [afterUpdate, updateCmds] = app.update({ type: 'resize', columns: 90, rows: 30 }, model);
    app.view(afterUpdate);
    expect(updateCmds).toHaveLength(0);
  });

  it('keeps a reported startup conflict quiet at the first key press', async () => {
    const app = createFramedApp({ pages: [collidingPage()] });
    const [model, startupCommands] = app.init();
    expect(await conflictWarnings(startupCommands)).toHaveLength(1);

    const [, pressCommands] = app.update({ type: 'key', key: ']', ctrl: false, alt: false, shift: false }, model);
    expect(await conflictWarnings(pressCommands)).toEqual([]);
  });
});
