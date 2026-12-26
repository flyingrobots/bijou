import { PACKED_BIJOU_CELL_STRIDE } from '@flyingrobots/bijou';
import { describe, expect, it } from 'vitest';
import { isResizeMsg, type App } from '@flyingrobots/bijou-tui';
import { mountBijouCanvas } from './index.js';
import { counterApp, createCanvasEnv } from './canvas-env.test-support.js';
import type { FakeCanvas } from './canvas-dom.test-support.js';
import type { BijouCanvasPresenterFactory, BijouCanvasPresenter } from './canvas-contract.js';

async function mountAtDoubleDensity(app: App<{ readonly count: number }>) {
  const env = createCanvasEnv();
  const titles: string[] = [];
  const record = (backend: 'webgpu' | 'canvas2d'): BijouCanvasPresenterFactory<FakeCanvas> => async (canvas, init) => {
    const factory = env.backends.presenters[backend];
    if (!factory) throw new Error('missing canvas factory');
    const presenter = await factory(canvas, init);
    const recording: BijouCanvasPresenter = {
      ...presenter,
      cellUnits: backend === 'webgpu' ? 'physical' : 'css',
      present(current, target, ctx) {
        const title = 'Bijou runtime crash';
        const glyphs = Array.from(title, (_, index) => target.buffer[index * PACKED_BIJOU_CELL_STRIDE] ?? 0);
        titles.push(String.fromCharCode(...glyphs));
        presenter.present(current, target, ctx);
      },
    };
    return recording;
  };
  env.host.changeDpr(2);
  const mounting = mountBijouCanvas(app, env.container, env.options({
    context: { runtime: { stdinIsTTY: true } },
    presenters: { webgpu: record('webgpu'), canvas2d: record('canvas2d') },
  }));
  env.host.box(800, 480);
  const handle = await mounting;
  const done = handle.done.catch((error: unknown) => error);
  await env.drive();
  return { env, handle, done, titles };
}

describe('grid-changing canvas switches', () => {
  for (const target of ['webgpu', 'canvas2d'] as const) {
    for (const state of ['pending', 'shown']) {
      it(`preserves a ${state} crash surface when switching to ${target}`, async () => {
        const { env, handle, done, titles } = await mountAtDoubleDensity({
          ...counterApp,
          update(msg, model) {
            if (isResizeMsg(msg) && (msg.columns === 70 || msg.columns === 140)) throw new Error('resize crashed');
            return [model, []];
          },
        });
        if (target === 'webgpu') {
          await handle.switchBackend('canvas2d');
          await env.drive();
        }
        env.host.box(700, 480);
        if (state === 'shown') await env.drive();
        expect(env.clockHost.liveFrames()).toBe(state === 'shown' ? 0 : 1);
        titles.length = 0;
        await handle.switchBackend(target);
        await env.drive();
        await env.stop(handle);
        expect(await done).toMatchObject({ message: 'resize crashed' });
        expect(titles).toEqual(['Bijou runtime crash']);
      });
    }
  }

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
