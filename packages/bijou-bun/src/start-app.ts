import { run, type App, type RunOptions } from '@flyingrobots/bijou-tui';
import { createBunContext } from './bun-context.js';
import type { CreateBunContextOptions } from './options.js';
import { initDefaultContext, registerInitializedBunContext } from './bun-default-context.js';

/** Options for {@link startApp}. */
export type StartAppOptions<M = unknown> = RunOptions<M> & CreateBunContextOptions;

interface SelfRunningApp<M = unknown> {
  run(options?: RunOptions<M>): Promise<void>;
}

function isSelfRunningApp<M>(app: App<unknown, M>): app is App<unknown, M> & SelfRunningApp<M> {
  return 'run' in app && typeof app.run === 'function';
}

/**
 * Start a Bijou TUI app on the current Bun host.
 *
 * When no context is provided, initializes and registers the default Bun
 * context. An explicit `options.ctx` is respected without replacing ambient
 * state.
 */
export async function startApp<Model, M>(
  app: App<Model, M>,
  options?: StartAppOptions<M>,
): Promise<void> {
  const {
    ctx: explicitCtx,
    theme,
    presets,
    envVar,
    themes,
    themeMode,
    themeOverride,
    io: ioOverride,
    nodeIO: nodeIOOptions,
    ...runOptions
  } = options ?? {};
  let ctx = explicitCtx;
  if (!ctx) {
    if (
      theme !== undefined
      || presets !== undefined
      || envVar !== undefined
      || themes !== undefined
      || themeMode !== undefined
      || themeOverride !== undefined
      || ioOverride !== undefined
      || nodeIOOptions !== undefined
    ) {
      ctx = createBunContext({
        theme,
        presets,
        envVar,
        themes,
        themeMode,
        themeOverride,
        io: ioOverride,
        nodeIO: nodeIOOptions,
      });
      registerInitializedBunContext(ctx);
    } else {
      ctx = initDefaultContext();
    }
  }
  if (isSelfRunningApp(app)) {
    await app.run({ ...runOptions, ctx });
    return;
  }
  await run(app, { ...runOptions, ctx });
}
