import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { createSurface, type BijouContext } from '@flyingrobots/bijou';
import type { App, Cmd, KeyMsg } from '@flyingrobots/bijou-tui';
import { describe, expect, it } from 'vitest';
import type { ShowcaseApp, ShowcaseBuild } from '../../examples/web-gpu/src/apps.js';
import { createFourModesApp, type FourModesModel } from '../../examples/web-gpu/src/four-modes/four-modes-app.js';
import { quadrants, write } from '../../examples/web-gpu/src/four-modes/four-modes-layout.js';

// A probe app: it writes the mode it was built in and how many keys and echoes it has had, and its
// init asks for one echo, so the test can see which pane a command's result returns to.
interface Probe { readonly keys: number; readonly echoes: number }
const echo: Cmd<{ readonly type: 'echo' }> = () => ({ type: 'echo' });
function probe(ctx: BijouContext): App<Probe, { readonly type: 'echo' }> {
  return {
    init: () => [{ keys: 0, echoes: 0 }, [echo]],
    update: (msg, model) => {
      if (msg.type === 'key') return [{ ...model, keys: model.keys + 1 }, []];
      if (msg.type === 'echo') return [{ ...model, echoes: model.echoes + 1 }, []];
      return [model, []];
    },
    view: (model) => {
      const surface = createSurface(ctx.runtime.columns, ctx.runtime.rows);
      write(surface, 0, 0, surface.width, `${ctx.mode} k${String(model.keys)} e${String(model.echoes)}`, [255, 255, 255], [0, 0, 0]);
      return surface;
    },
  };
}

const build: ShowcaseBuild = { build: (ctx) => probe(ctx) };
const targets: ShowcaseApp[] = [{ id: 'probe', title: 'Probe', load: () => Promise.resolve(build) }];
const KEY: KeyMsg = { type: 'key', key: 'x', ctrl: false, alt: false, shift: false };

function start(): { app: App<FourModesModel, unknown>; model: FourModesModel; cmds: Cmd<unknown>[] } {
  const ctx = createTestContext({ runtime: { columns: 80, rows: 24 } });
  const app = createFourModesApp(ctx, targets, 0, build) as App<FourModesModel, unknown>;
  const [model, cmds] = app.init();
  return { app, model, cmds };
}

const firstLine = (text: string | undefined): string => (text ?? '').split('\n')[0]?.trimEnd() ?? '';

describe('the Four Modes demo', () => {
  it('builds the target once per mode, each pane sized to its quadrant, all four the same size', () => {
    const { app, model } = start();
    app.view(model);
    expect(model.seen.texts.map(firstLine)).toEqual(['interactive k0 e0', 'static k0 e0', 'pipe k0 e0', 'accessible k0 e0']);
    const sizes = quadrants(80, 24).map(({ body }) => `${String(body.width)}x${String(body.height)}`);
    expect(new Set(sizes).size).toBe(1);
  });

  it('sends a key to all four panes, and a command\'s result back to the pane that asked for it only', async () => {
    const { app, model, cmds } = start();
    const [keyed] = app.update(KEY, model);
    const emitted: unknown[] = [];
    const results = await Promise.all(cmds.map((cmd) => cmd((msg) => { emitted.push(msg); }, { onPulse: () => ({ dispose: () => undefined }) })));
    let next = keyed;
    // Deliver only the first pane's echo: the other three must not see it.
    [next] = app.update(results[0], next);
    app.view(next);
    expect(next.seen.texts.map(firstLine)).toEqual(['interactive k1 e1', 'static k1 e0', 'pipe k1 e0', 'accessible k1 e0']);
    expect(emitted).toEqual([]);
  });

  it('drops a late message from a previous target\'s panes', async () => {
    const { app, model, cmds } = start();
    const late = await cmds[0]?.(() => undefined, { onPulse: () => ({ dispose: () => undefined }) });
    const [switched] = app.update({ type: 'four-modes:loaded', target: 0, build }, model);
    const [after] = app.update(late, switched);
    app.view(after);
    expect(after.generation).toBe(1);
    expect(after.seen.texts.map(firstLine)[0]).toBe('interactive k0 e0');
  });
});
