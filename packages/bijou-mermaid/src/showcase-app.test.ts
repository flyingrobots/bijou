import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { type Surface } from '@flyingrobots/bijou';
import { QUIT, type Cmd } from '@flyingrobots/bijou-tui';
import { describe, expect, it } from 'vitest';
import { createMermaidShowcaseApp, SHOWCASE_MODES } from '../examples/showcase-app.js';

function isSurfaceOutput(view: unknown): view is Surface {
  return typeof view === 'object' && view !== null && 'getRow' in view;
}

function surfaceText(surface: Surface): string {
  return Array.from({ length: surface.height }, (_, y) =>
    surface.getRow(y).map(({ char }) => char).join(''),
  ).join('\n');
}

async function drainUntilVisible<M>(
  initialCmds: readonly Cmd<M>[],
  onMsg: (msg: M) => readonly Cmd<M>[],
): Promise<void> {
  const queue = [...initialCmds];
  let nowMs = 0;
  while (queue.length > 0) {
    const cmd = queue.shift();
    if (cmd === undefined) continue;
    const prevNow = nowMs;
    const emitted: M[] = [];
    const result = await cmd((m) => { emitted.push(m); }, {
      onPulse: () => ({ dispose: () => undefined }),
      now: () => nowMs,
      sleep: (ms) => {
        nowMs += ms;
        return Promise.resolve();
      },
    });
    if (nowMs > prevNow && nowMs > 300) continue;
    for (const msg of emitted) {
      queue.push(...onMsg(msg));
    }
    if (result !== undefined && result !== QUIT && typeof result === 'object' && result !== null && !('dispose' in result)) {
      queue.push(...onMsg(result));
    }
  }
}

describe('Mermaid showcase app', () => {
  it.each(
    SHOWCASE_MODES.map((mode, index) => ({
      key: String(index + 1),
      index,
      mode,
    })),
  )('shows a notification naming $mode when pressing $key', async ({ key, index, mode }) => {
    const ctx = createTestContext({ mode: 'interactive' });
    const app = createMermaidShowcaseApp({ ctx, reducedMotion: true });
    const [initialModel] = app.init();
    const [afterKeyModel, pending] = app.update(
      { type: 'key', key, ctrl: false, alt: false, shift: false },
      initialModel,
    );
    let model = afterKeyModel;

    await drainUntilVisible(pending, (msg) => {
      const [nextModel, nextCmds] = app.update(msg, model);
      model = nextModel;
      return nextCmds;
    });

    expect(model.pageModels['mermaid']?.modeIndex).toBe(index);

    const notifications = model.runtimeNotifications.items;
    expect(notifications).toHaveLength(1);
    expect(notifications[0]?.message).toContain(mode);

    const view = app.view(model);
    expect(isSurfaceOutput(view)).toBe(true);
    if (isSurfaceOutput(view)) {
      expect(surfaceText(view)).toContain(mode);
      const progressRow = view.getRow(0).map(({ char }) => char).join('');
      if (mode === 'pipe' || mode === 'accessible') {
        expect(progressRow).toMatch(/^\s*1 of \d+/);
      } else {
        expect(progressRow).toMatch(/\s{10,}1 of \d+/);
      }
    }
  });
});
