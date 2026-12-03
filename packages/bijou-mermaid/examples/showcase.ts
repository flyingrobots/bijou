import {
  createSurface,
  graphemeWidth,
  kbd,
  parseAnsiToSurface,
  stripAnsi,
  type BijouContext,
  type OutputMode,
} from '@flyingrobots/bijou';
import { createNodeContext, startApp } from '@flyingrobots/bijou-node';
import { isKeyMsg, isResizeMsg, quit, type App } from '@flyingrobots/bijou-tui';
import { DEMOS_A } from './demo-samples-a.js';
import { DEMOS_B } from './demo-samples-b.js';

const DEMOS = [...DEMOS_A, ...DEMOS_B];
const MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];

interface Model {
  index: number;
  modeIndex: number;
  width: number;
  height: number;
}

type Msg = never;

const baseCtx = createNodeContext();

function withMode(ctx: BijouContext, mode: OutputMode): BijouContext {
  return { ...ctx, mode };
}

const app: App<Model, Msg> = {
  init: () => [
    {
      index: 0,
      modeIndex: 0,
      width: baseCtx.runtime.columns || 80,
      height: baseCtx.runtime.rows || 24,
    },
    [],
  ],

  update: (msg, model) => {
    if (isResizeMsg(msg)) {
      return [{ ...model, width: msg.columns, height: msg.rows }, []];
    }
    if (isKeyMsg(msg)) {
      if (msg.key === 'q' || (msg.ctrl && msg.key === 'c')) return [model, [quit()]];
      if (msg.key === 'right' || msg.key === 'l' || msg.key === 'n' || msg.key === ' ') {
        return [{ ...model, index: (model.index + 1) % DEMOS.length }, []];
      }
      if (msg.key === 'left' || msg.key === 'h' || msg.key === 'p') {
        return [{ ...model, index: (model.index - 1 + DEMOS.length) % DEMOS.length }, []];
      }
      if (msg.key >= '1' && msg.key <= '4') {
        return [{ ...model, modeIndex: Number(msg.key) - 1 }, []];
      }
    }
    return [model, []];
  },

  view: (model) => {
    const entry = DEMOS[model.index]!;
    const mode = MODES[model.modeIndex] ?? 'interactive';
    const ctx = withMode(baseCtx, mode);
    const rendered = entry.run(ctx);
    const lines = rendered.split('\n');
    const diagW = Math.max(1, ...lines.map((l) => graphemeWidth(stripAnsi(l))));
    const diagH = Math.max(1, lines.length);
    const diagSurface = parseAnsiToSurface(rendered, diagW, diagH);

    const w = Math.max(40, model.width);
    const h = Math.max(16, model.height);
    const screen = createSurface(w, h);

    const header = ` Bijou Mermaid Showcase  •  [${model.index + 1}/${DEMOS.length}] ${entry.name.toUpperCase()}  •  mode: ${mode} `;
    const headerSurf = parseAnsiToSurface(header, Math.min(w, graphemeWidth(header)), 1);
    screen.blit(headerSurf, 0, 0);

    const ox = Math.max(0, Math.floor((w - diagW) / 2));
    const oy = Math.max(2, Math.floor((h - 2 - diagH) / 2) + 1);
    screen.blit(diagSurface, ox, oy);

    const footer = ` ${kbd('←/→')} slide   ${kbd('1-4')} mode (${mode})   ${kbd('q')} quit `;
    const footerClean = stripAnsi(footer);
    const footerSurf = parseAnsiToSurface(footer, Math.min(w, graphemeWidth(footerClean)), 1);
    screen.blit(footerSurf, 0, h - 1);

    return screen;
  },
};

await startApp(app);
