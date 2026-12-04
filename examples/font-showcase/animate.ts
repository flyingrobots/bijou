import { readFileSync } from 'node:fs';
import { createSurface, parseAnsiToSurface } from '@flyingrobots/bijou';
import { initDefaultContext } from '@flyingrobots/bijou-node';
import {
  isKeyMsg, isPulseMsg, isResizeMsg, quit, run, type App,
} from '@flyingrobots/bijou-tui';
import {
  createGradient, gradientSurface, SplitText, splitTextMotion, tween as propertyTween,
  type SplitTextTween,
} from '../../packages/bijou-tui/src/index.js';
import { FontRasterizer } from '../markdown-font/font-rasterizer.js';

const text = 'Type in motion\nOne piece at a time';
const fixture = new URL('../../assets/fonts/space-grotesk/SpaceGrotesk.ttf', import.meta.url);
const rasterizer = new FontRasterizer(readFileSync(fixture), 'Space Grotesk');
function demoFont() {
  const font = rasterizer.forText(text.replaceAll('\n', ' '));
  if (font === undefined) throw new Error('Space Grotesk is missing the demo glyphs.');
  return font;
}
const font = demoFont();

const ctx = initDefaultContext();
const reducedMotion = process.argv.includes('--reduced-motion');
const help = '1 Characters   2 Words   3 Lines   4 Gradient   Esc Reset   Q Quit';
const brand = ctx.gradient('brand');
const gradient = brand.length === 0 ? undefined : createGradient(brand);
const sweep = propertyTween.to([{ offset: -1 }], {
  props: { offset: 1 }, duration: 1.5, ease: 'power1.inOut', repeat: 1, yoyo: true,
});

function setup(columns: number, rows: number) {
  return {
    columns: Math.max(1, columns), rows: Math.max(1, rows),
    split: SplitText.create(text, {
      font, size: Math.min(44, Math.max(8, Math.floor(columns / 3))),
      columns: Math.max(1, columns),
    }),
  };
}

interface Model {
  readonly columns: number;
  readonly rows: number;
  readonly split: SplitText;
  readonly elapsed: number;
  readonly paintGradient?: boolean;
  readonly tween?: SplitTextTween | undefined;
}

function entrance(key: string, split: SplitText): SplitTextTween | undefined {
  switch (key) {
    case '1': return splitTextMotion.from(split.chars, { x: 150, opacity: 0, duration: 0.7, ease: 'power4', stagger: 0.04 });
    case '2': return splitTextMotion.from(split.words, {
      y: -100, opacity: 0, rotation: 'random(-80, 80)', duration: 0.7, ease: 'back', stagger: 0.15,
      random: Math.random,
    });
    case '3': return splitTextMotion.from(split.lines, {
      rotationX: -100, transformOrigin: '50% 50% -32px', opacity: 0, duration: 0.8, ease: 'power3', stagger: 0.25,
    });
    default: return undefined;
  }
}

const app: App<Model> = {
  init: () => [{ ...setup(ctx.runtime.columns, ctx.runtime.rows), elapsed: 0 }, []],
  update(msg, model) {
    if (isResizeMsg(msg)) return [{ ...setup(msg.columns, msg.rows), elapsed: 0 }, []];
    if (isPulseMsg(msg) && !reducedMotion && model.paintGradient && model.elapsed < sweep.duration) {
      return [{ ...model, elapsed: Math.min(sweep.duration, model.elapsed + msg.dt) }, []];
    }
    if (isPulseMsg(msg) && model.tween !== undefined) {
      const elapsed = model.elapsed + msg.dt;
      return [elapsed >= model.tween.duration ? { ...model, tween: undefined } : { ...model, elapsed }, []];
    }
    if (!isKeyMsg(msg)) return [model, []];
    if (msg.key === 'q' || (msg.key === 'c' && msg.ctrl)) return [model, [quit()]];
    if (msg.key === 'escape') return [{ ...model, tween: undefined, paintGradient: false }, []];
    if (msg.key === '4' && gradient !== undefined && !ctx.theme.noColor) {
      return [{
        ...model, tween: undefined, paintGradient: true,
        elapsed: reducedMotion ? sweep.duration / 2 : 0,
      }, []];
    }
    if (reducedMotion) return [model, []];
    const tween = entrance(msg.key, model.split);
    return tween === undefined ? [model, []] : [{ ...model, tween, elapsed: 0, paintGradient: false }, []];
  },
  view(model) {
    const { split, columns, rows, elapsed, tween } = model;
    const surface = createSurface(columns, rows);
    const interactive = ctx.mode === 'interactive';
    const header = interactive && rows >= 2 ? 1 : 0;
    if (header > 0) surface.blit(parseAnsiToSurface(help, columns, 1), 0, 0);
    const fg = ctx.theme.noColor ? undefined : ctx.semantic('primary').hex;
    const frame = split.render({
      rows: rows - header, y: rows - header > 4 ? 4 : 0, time: elapsed, mode: ctx.mode,
      reducedMotion,
      ...(fg === undefined ? {} : { fg }),
      ...(tween === undefined ? {} : { tween }),
    });
    const painted = model.paintGradient && gradient !== undefined && interactive
      ? gradientSurface(frame, gradient, { offset: sweep.sample(elapsed, 0, 'offset'), wrap: true })
      : frame;
    surface.blit(painted, 0, header);
    return surface;
  },
};

await run(app, { ctx });
