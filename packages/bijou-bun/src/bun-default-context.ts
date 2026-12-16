import type { BijouContext } from '@flyingrobots/bijou';
import { resolveSafeCtx, setDefaultContext, setDefaultContextInitializer } from '@flyingrobots/bijou';
import { createBunContext } from './bun-context.js';
import type { InitDefaultContextOptions } from './options.js';
import { BijouBootstrapError } from './bootstrap-error.js';

/** Test-only helper that restores the Bun ambient-context initializer after resets. */
export function _registerDefaultContextInitializerForTesting(): void {
  setDefaultContextInitializer(() => createBunContext());
}

let initialized = false;

/** Test-only reset for {@link initDefaultContext}'s once-only guard. */
export function _resetInitializedForTesting(): void {
  initialized = false;
}

/**
 * Initialize and register the global default {@link BijouContext} for Bun.
 *
 * Importing `@flyingrobots/bijou-bun` does not perform this registration.
 */
export function initDefaultContext(options: InitDefaultContextOptions = {}): BijouContext {
  const stdoutColumns = process.stdout.columns;
  const stdoutRows = process.stdout.rows;
  if (stdoutColumns === 0 || stdoutRows === 0) {
    throw new BijouBootstrapError(
      'stdout reported zero columns/rows',
      'stdout is not a TTY — use pipe mode or redirect to a file, or run in a real terminal.',
    );
  }

  try {
    const hasExplicitOptions =
      options.theme !== undefined
      || options.presets !== undefined
      || options.envVar !== undefined
      || options.themes !== undefined
      || options.themeMode !== undefined
      || options.themeOverride !== undefined
      || options.io !== undefined
      || options.nodeIO !== undefined;
    if (!initialized && !hasExplicitOptions) {
      const existing = resolveSafeCtx();
      if (existing != null) {
        throw new BijouBootstrapError(
          'ambient Bijou context is already configured',
          'pass an explicit ctx to startApp, or resolve host ownership before calling initDefaultContext()',
        );
      }
    }
    if (!initialized) {
      const ctx = createBunContext(options);
      registerInitializedBunContext(ctx);
      return ctx;
    }
    return createBunContext(options);
  } catch (error) {
    if (error instanceof BijouBootstrapError) {
      throw error;
    }

    const message = error instanceof Error ? error.message : String(error);
    const reason = `Could not initialize Bun host context: ${message}`;
    const hint =
      message.includes('setRawMode')
        ? 'raw mode unavailable — run in an interactive terminal rather than a non-TTY pipeline.'
        : 'check the active terminal environment and rerun, or start in a supported TTY context.';

    throw new BijouBootstrapError(reason, hint, error);
  }
}

/** Register a context and retain the Bun host's once-only initialization state. */
export function registerInitializedBunContext(ctx: BijouContext): void {
  setDefaultContext(ctx);
  initialized = true;
}
