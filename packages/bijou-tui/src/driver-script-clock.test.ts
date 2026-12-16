import { createSurface } from '@flyingrobots/bijou';
import { createTestContext, mockClock } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import {
  createFramedApp,
  createKeyMap,
  notify,
  runScript,
  type FramePage,
} from './index.js';

interface PageModel {
  readonly count: number;
}

interface Msg { readonly type: 'ping' }

function surfaceText(surface: { height: number; getRow: (y: number) => readonly { char: string }[] }): string {
  return Array.from({ length: surface.height }, (_, y) =>
    surface.getRow(y).map(({ char }) => char).join(''),
  ).join('\n');
}

describe('runScript with mockClock and drainTimers: false', () => {
  it('advances a notify() toast to visible via { waitMs } without blocking or expiring', async () => {
    const clock = mockClock({ nowMs: 1_000 });
    const ctx = createTestContext({ mode: 'interactive', clock });

    const page: FramePage<PageModel, Msg> = {
      id: 'home',
      title: 'Home',
      init: () => [{ count: 0 }, []],
      keyMap: createKeyMap<Msg>().bind('x', 'Ping', { type: 'ping' }),
      update(msg, model) {
        if (msg.type === 'ping') {
          return [
            { count: model.count + 1 },
            [notify<Msg>({ title: 'Notice', message: 'Mode switched', variant: 'TOAST', tone: 'INFO' })],
          ];
        }
        return [model, []];
      },
      layout: () => ({
        kind: 'pane',
        paneId: 'main',
        render: () => createSurface(10, 1),
      }),
    };

    const app = createFramedApp({ pages: [page], ctx });
    const result = await runScript(
      app,
      [{ key: 'x' }, { waitMs: 250 }],
      { ctx, pulseFps: false, drainTimers: false },
    );

    expect(result.elapsed).toBe(250);
    expect(result.model.runtimeNotifications.items).toHaveLength(1);
    expect(result.model.runtimeNotifications.items[0]?.phase).toBe('visible');
    const lastFrame = result.frames.at(-1);
    expect(lastFrame).toBeDefined();
    if (lastFrame !== undefined) {
      expect(surfaceText(lastFrame)).toContain('Mode switched');
    }
  });
});
