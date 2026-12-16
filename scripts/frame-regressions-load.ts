import { setDefaultContext } from '@flyingrobots/bijou';
import {
  createTestContext,
  _resetDefaultContextForTesting,
  type TestContext,
} from '@flyingrobots/bijou/adapters/test';
import type { App } from '@flyingrobots/bijou-tui';
import { vi } from 'vitest';

export interface ExampleModule<Model, M = never> {
  readonly app: App<Model, M>;
  readonly css?: string;
}

export function isExampleModule<Model, M>(
  value: unknown,
): value is ExampleModule<Model, M> {
  return typeof value === 'object' && value !== null && 'app' in value
    && (value as { readonly app?: unknown }).app !== undefined;
}

export async function loadExample<Model, M = never>(
  modulePath: string,
  runtime: { columns: number; rows: number },
  options: { style?: TestContext['style'] } = {},
): Promise<{ module: ExampleModule<Model, M>; ctx: TestContext }> {
  vi.resetModules();
  vi.doUnmock('@flyingrobots/bijou-node');
  _resetDefaultContextForTesting();
  const ctx = createTestContext({
    mode: 'interactive',
    runtime,
    ...(options.style === undefined ? {} : { style: options.style }),
  });
  // Real initDefaultContext registers ambient context; keep the mock honest so
  // components that omit ctx (e.g. badge) still resolve the test context.
  setDefaultContext(ctx);

  vi.doMock('@flyingrobots/bijou-node', async () => {
    const actual = await vi.importActual<typeof import('@flyingrobots/bijou-node')>(
      '@flyingrobots/bijou-node',
    );
    return {
      ...actual,
      initDefaultContext: () => {
        setDefaultContext(ctx);
        return ctx;
      },
    };
  });

  const loaded: unknown = await import(modulePath);
  if (!isExampleModule<Model, M>(loaded)) {
    throw new Error(`Example module ${modulePath} did not export an app`);
  }
  return { module: loaded, ctx };
}
