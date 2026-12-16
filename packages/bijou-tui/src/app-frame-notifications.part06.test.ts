import {
  afterAll,
  beforeAll,
  createAlternateShellTheme,
  createFramedApp,
  createTestContext,
  describe,
  expect,
  it,
  makePage,
  setDefaultContext,
  wrapFrameMsg,
  _resetDefaultContextForTesting,
} from './app-frame.test-support.js';

describe('createFramedApp', () => {
  const testCtx = createTestContext();

  beforeAll(() => { setDefaultContext(testCtx); });

  afterAll(() => { _resetDefaultContextForTesting(); });

  it('toggles shell theme mode through the frame action wrapper', () => {
    const explicitCtx = createTestContext({ mode: 'interactive' });
    const alternateTheme = createAlternateShellTheme(explicitCtx);

    _resetDefaultContextForTesting();
    try {
      const app = createFramedApp({
        ctx: explicitCtx,
        pages: [makePage('home', 'Home', 'main')],
        shellThemes: [{
          id: 'dogfood',
          label: 'DOGFOOD',
          modes: [
            { id: 'dark', label: 'Dark', theme: explicitCtx.theme.theme },
            { id: 'light', label: 'Light', theme: alternateTheme },
          ],
        }],
      });

      let [model] = app.init();
      [model] = app.update(wrapFrameMsg({ type: 'toggle-shell-theme-mode' }), model);

      expect(model.activeShellThemeId).toBe('dogfood:light');
      expect(model.runtimeNotifications.items[0]?.message).toBe('Shell theme set to DOGFOOD / Light.');
    } finally {
      setDefaultContext(testCtx);
    }
  });

  it('cycles paired shell themes with F3 and keeps their active mode', () => {
    const ctx = createTestContext({ mode: 'interactive' });
    const alternate = createAlternateShellTheme(ctx);
    const app = createFramedApp({
      ctx,
      pages: [makePage('home', 'Home', 'main')],
      enableShellThemeFamilyCycle: true,
      shellThemes: [
        { id: 'first', label: 'First', modes: [
          { id: 'dark', label: 'Dark', theme: ctx.theme.theme },
          { id: 'light', label: 'Light', theme: alternate },
        ] },
        { id: 'single', label: 'Single', theme: { ...alternate, name: 'single' } },
        { id: 'second', label: 'Second', modes: [
          { id: 'dark', label: 'Dark', theme: { ...alternate, name: 'second-dark' } },
          { id: 'light', label: 'Light', theme: { ...alternate, name: 'second-light' } },
        ] },
      ],
    });
    let [model] = app.init();
    [model] = app.update({ type: 'key', key: 't', ctrl: true, alt: false, shift: false }, model);
    expect(model.activeShellThemeId).toBe('first:light');
    const cycleKey = { type: 'key', key: 'f3', ctrl: false, alt: false, shift: false } as const;
    [model] = app.update(cycleKey, model);
    expect(model.activeShellThemeId).toBe('second:light');
    [model] = app.update(cycleKey, model);
    expect(model.activeShellThemeId).toBe('first:light');
  });
});
