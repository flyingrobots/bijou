import { describe, expect, it } from 'vitest';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { createSurface, type OutputMode, type Surface } from '../packages/bijou/src/index.js';
import { surfaceToString } from '../packages/bijou/src/core/render/differ.js';
import { COMPONENT_STORIES } from '../examples/docs/stories.js';
import { createLibraryApp } from '../examples/components/library.js';
import { introBody } from '../examples/components/library-intro.js';
import { initialModel, INTRO_IN, INTRO_OUT, SLIDE_SEC } from '../examples/components/library-model.js';
import { carousel } from '../examples/components/library-view.js';

// The Components Library's transitions, the variant carousel's slide and the family slide's dissolve,
// play only in interactive mode; in static, pipe and accessible they show their end state at once
// (flyingrobots/bijou#1011).

const context = (mode: OutputMode) => createTestContext({ mode, runtime: { columns: 100, rows: 30 } });
const text = (surface: Surface, mode: OutputMode): string => surfaceToString(surface, context(mode).style);
const index = COMPONENT_STORIES.findIndex((story) => story.variants.length >= 2);
const story = COMPONENT_STORIES[index];
const settled = { ...initialModel({}), index, variantIndex: 1, stage: 'component' as const, time: 10 };
// Halfway through a Tab from variant 0 to variant 1.
const sliding = { ...settled, slide: { from: 0, at: 10 - SLIDE_SEC / 2, dir: 1 as const } };

describe('the Components Library transitions by output mode', () => {
  it('has a story with two variants to slide between', () => {
    expect(story).toBeDefined();
  });

  it('slides the carousel in interactive mode', () => {
    if (story === undefined) return;
    const ctx = context('interactive');
    expect(text(carousel(story, sliding, ctx, 90, 20), 'interactive')).not.toBe(text(carousel(story, settled, ctx, 90, 20), 'interactive'));
  });

  for (const mode of ['static', 'pipe', 'accessible'] as const) {
    it(`draws the carousel's final frame at once in ${mode} mode`, () => {
      if (story === undefined) return;
      const ctx = context(mode);
      expect(text(carousel(story, sliding, ctx, 90, 20), mode)).toBe(text(carousel(story, settled, ctx, 90, 20), mode));
    });

    it(`shows the family slide with no dissolve in, and the component with no dissolve out, in ${mode} mode`, () => {
      const ctx = context(mode);
      const component = (): Surface => createSurface(90, 20, { char: 'C' });
      const from = createSurface(90, 20, { char: 'F' });
      const entering = { ...settled, stage: 'intro' as const, introAt: 10 - INTRO_IN / 2, introExitAt: undefined };
      const shown = { ...entering, introAt: 10 - INTRO_IN * 2 };
      expect(text(introBody(entering, 90, 20, ctx, from, component), mode)).toBe(text(introBody(shown, 90, 20, ctx, from, component), mode));
      const leaving = { ...shown, introExitAt: 10 - INTRO_OUT / 2 };
      expect(text(introBody(leaving, 90, 20, ctx, from, component), mode)).toBe(text(component(), mode));
    });
  }

  it('dissolves into the family slide in interactive mode', () => {
    const ctx = context('interactive');
    const component = (): Surface => createSurface(90, 20, { char: 'C' });
    const from = createSurface(90, 20, { char: 'F' });
    const entering = { ...settled, stage: 'intro' as const, introAt: 10 - INTRO_IN / 2, introExitAt: undefined };
    const shown = { ...entering, introAt: 10 - INTRO_IN * 2 };
    expect(text(introBody(entering, 90, 20, ctx, from, component), 'interactive')).not.toBe(text(introBody(shown, 90, 20, ctx, from, component), 'interactive'));
  });
});

// The same rule in the library's state: outside interactive mode, Tab starts no slide and leaving a family
// slide does not wait for a dissolve, so nothing hangs on an animation timer.
const key = (name: string) => ({ type: 'key' as const, key: name, ctrl: false, alt: false, shift: false });

type Library = ReturnType<typeof createLibraryApp>;
type FrameModel = ReturnType<Library['init']>[0];
const CAPS = { onPulse: () => ({ dispose: () => undefined }) };

/** Press a key as the runtime would: the frame turns it into a command, whose message comes back to update. */
async function press(app: Library, model: FrameModel, name: string): Promise<FrameModel> {
  let [next, cmds] = app.update(key(name), model);
  while (cmds.length > 0) {
    const queued: Parameters<Library['update']>[0][] = [];
    for (const cmd of cmds) {
      const result = await cmd((msg) => { queued.push(msg); }, CAPS);
      // A page-scoped message ({ pageId, msg }) or any other message; a cleanup handle is not one.
      if (typeof result === 'object' && !('dispose' in result)) queued.push(result);
    }
    cmds = [];
    for (const msg of queued) {
      const [after, more] = app.update(msg, next);
      next = after;
      cmds.push(...more);
    }
  }
  return next;
}

/** The library page's own model inside the framed app's model. */
function page(model: unknown): { stage?: unknown; slide?: unknown; introExitAt?: unknown } {
  const models: unknown = typeof model === 'object' && model !== null ? Reflect.get(model, 'pageModels') : undefined;
  const active: unknown = typeof model === 'object' && model !== null ? Reflect.get(model, 'activePageId') : undefined;
  const found: unknown = typeof models === 'object' && models !== null && typeof active === 'string' ? Reflect.get(models, active) : undefined;
  if (typeof found !== 'object' || found === null) throw new Error('the library page has no model');
  return { stage: Reflect.get(found, 'stage'), slide: Reflect.get(found, 'slide'), introExitAt: Reflect.get(found, 'introExitAt') };
}

describe('the Components Library state by output mode', () => {
  const component = story?.id ?? 'alert';
  for (const mode of ['interactive', 'static', 'pipe', 'accessible'] as const) {
    const animates = mode === 'interactive';
    it(`${animates ? 'starts' : 'starts no'} carousel slide on Tab in ${mode} mode`, async () => {
      const app = createLibraryApp(context(mode), { component });
      const [model] = app.init();
      const next = await press(app, model, 'tab');
      expect(page(next).slide === undefined).toBe(!animates);
    });

    it(`${animates ? 'waits for the dissolve' : 'moves on at once'} when leaving a family slide in ${mode} mode`, async () => {
      const app = createLibraryApp(context(mode), { component, slide: 'family' });
      const [model] = app.init();
      expect(page(model).stage).toBe('intro');
      const next = await press(app, model, 'l');
      expect(page(next).stage).toBe(animates ? 'intro' : 'component');
      expect(page(next).introExitAt === undefined).toBe(!animates);
    });
  }
});
