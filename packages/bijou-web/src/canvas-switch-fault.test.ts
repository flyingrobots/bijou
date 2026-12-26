import { describe, expect, it } from 'vitest';
import { isResizeMsg, type App } from '@flyingrobots/bijou-tui';
import { mountBijouCanvas } from './index.js';
import { counterApp, createCanvasEnv } from './canvas-env.test-support.js';
import type { FakeCanvas } from './canvas-dom.test-support.js';
import type { BijouCanvasPresenterFactory } from './canvas-contract.js';

async function mountAtDoubleDensity(app: App<{ readonly count: number }>) {
  const env = createCanvasEnv();
  const factory = env.backends.presenters.canvas2d;
  if (!factory) throw new Error('missing Canvas2D factory');
  const canvas2d: BijouCanvasPresenterFactory<FakeCanvas> = async (canvas, init) => ({
    ...await factory(canvas, init), cellUnits: 'css',
  });
  env.host.changeDpr(2);
  const mounting = mountBijouCanvas(app, env.container, env.options({
    context: { runtime: { stdinIsTTY: true } },
    presenters: { ...env.backends.presenters, canvas2d },
  }));
  env.host.box(800, 480);
  const handle = await mounting;
  const done = handle.done.catch((error: unknown) => error);
  await env.drive();
  return { env, handle, done };
}

describe('grid-changing canvas switches', () => {
  it('presents the crash surface when the app rejects its new grid', async () => {
    const { env, handle, done } = await mountAtDoubleDensity({
      ...counterApp,
      update(msg, model) {
        if (isResizeMsg(msg) && msg.columns === 80) throw new Error('app resize failed');
        return [model, []];
      },
    });
    await handle.switchBackend('canvas2d');
    await env.drive();
    const firstFrame = env.backends.created[1]?.presents[0];
    await env.stop(handle);
    expect(await done).toMatchObject({ message: 'app resize failed' });
    expect(firstFrame).toMatchObject({ force: true, width: 80, height: 24 });
  });

  it('faults and releases both presenters if a resize observer throws', async () => {
    const { env, handle, done } = await mountAtDoubleDensity(counterApp);
    const fault = new Error('observer failed');
    handle.ctx.runtime.onResize(() => { throw fault; });
    await expect(handle.switchBackend('canvas2d')).rejects.toBe(fault);
    await env.drive();
    expect(env.backends.live()).toBe(0);
    expect(env.container.children).toEqual([]);
    expect(env.listeners()).toBe(0);
    expect(await done).toBe(fault);
  });
});
