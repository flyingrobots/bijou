import {
  BIJOU_DARK,
  createSurface,
  renameRuleAuthoredTheme,
  type BijouContext,
  type OutputMode,
  type Surface,
} from '@flyingrobots/bijou';
import { initDefaultContext } from '@flyingrobots/bijou-node';
import {
  createFramedApp,
  createKeyMap,
  run,
  type FrameLayoutNode,
  type FramePage,
} from '@flyingrobots/bijou-tui';
import { DOGFOOD_LIGHT_THEME, DOGFOOD_SHELL_THEMES } from '../../../examples/docs/dogfood-shell-themes.js';
import { DEMOS_A } from './demo-samples-a.js';
import { DEMOS_B } from './demo-samples-b.js';
import { showcaseDiagram } from './showcase-diagram.js';
import { showcaseBookend, showcaseDissolve, showcaseProgress, SLIDE_TRANSITION_SECONDS, stepShowcaseSlide } from './showcase-deck.js';
import { SURVEY_SHELL_THEMES } from './survey-themes.js';
const DEMOS = [...DEMOS_A, ...DEMOS_B];
const totalSlides = DEMOS.length + 2;
const MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];
const reducedMotion = process.argv.includes('--reduced-motion');
const lightPreview = process.argv.includes('--dark-colors-on-light');
const previewTheme = renameRuleAuthoredTheme(DOGFOOD_LIGHT_THEME, 'mermaid-dark-on-light');
interface ShowcaseModel {
  index: number;
  modeIndex: number;
  showCode: boolean;
  scroll: number;
  elapsed?: number | undefined;
}
type ShowcaseMsg =
  | { type: 'step'; delta: number }
  | { type: 'mode'; index: number }
  | { type: 'jump'; index: number }
  | { type: 'continue' }
  | { type: 'toggle-code' }
  | { type: 'scroll'; delta: number };
const keyMap = createKeyMap<ShowcaseMsg>()
  .bind('enter', 'Continue or restart', { type: 'continue' })
  .bind('right', 'Next slide', { type: 'step', delta: 1 })
  .bind('l', 'Next diagram', { type: 'step', delta: 1 })
  .bind('n', 'Next diagram', { type: 'step', delta: 1 })
  .bind(' ', 'Next diagram', { type: 'step', delta: 1 })
  .bind('left', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('h', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('p', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('t', 'Toggle TypeScript listing', { type: 'toggle-code' })
  .bind('down', 'Scroll down', { type: 'scroll', delta: 2 })
  .bind('j', 'Scroll down', { type: 'scroll', delta: 2 })
  .bind('up', 'Scroll up', { type: 'scroll', delta: -2 })
  .bind('k', 'Scroll up', { type: 'scroll', delta: -2 })
  .bind('1', 'Interactive mode', { type: 'mode', index: 0 })
  .bind('2', 'Static mode', { type: 'mode', index: 1 })
  .bind('3', 'Pipe mode', { type: 'mode', index: 2 })
  .bind('4', 'Accessible mode', { type: 'mode', index: 3 });
const baseCtx = initDefaultContext(lightPreview ? { theme: previewTheme, themeMode: 'light' } : {});
let activeCtx: BijouContext = baseCtx;

let lastBody: Surface | undefined;
let transitionFrom: Surface | undefined;
let transitionTo: Surface | undefined;

function goToSlide(model: ShowcaseModel, index: number): ShowcaseModel {
  if (index === model.index) return model;
  transitionFrom = lastBody;
  transitionTo = undefined;
  const animated = !reducedMotion && activeCtx.mode === 'interactive' && model.modeIndex === 0;
  return { ...model, index, scroll: 0, elapsed: animated ? 0 : undefined };
}

function renderSlide(model: ShowcaseModel, width: number, height: number, themedCtx: BijouContext) {
  if (model.index === 0 || model.index === totalSlides - 1) {
    return showcaseBookend(model.index !== 0, DEMOS.length, width, height, themedCtx);
  }
  const entry = DEMOS[model.index - 1];
  if (entry === undefined) throw new RangeError('Diagram index is outside the showcase.');
  return showcaseDiagram(entry, width, height, themedCtx, model, themedCtx.theme.theme === previewTheme);
}

function renderDeck(model: ShowcaseModel, width: number, height: number): Surface {
  const mode = activeCtx.mode === 'interactive' ? MODES[model.modeIndex] ?? 'interactive' : activeCtx.mode;
  const ctx = { ...activeCtx, mode };
  const screen = createSurface(width, height);
  if (height > 1) {
    if (model.elapsed !== undefined && transitionFrom?.width === width && transitionFrom.height === height - 1) {
      transitionTo ??= renderSlide(model, width, height - 1, ctx);
      lastBody = showcaseDissolve(transitionFrom, transitionTo, model.elapsed, ctx);
    } else {
      lastBody = renderSlide(model, width, height - 1, ctx);
      transitionFrom = undefined;
      transitionTo = undefined;
    }
    screen.blit(lastBody, 0, 1);
  }
  screen.blit(showcaseProgress(model.index, totalSlides, width, ctx), 0, 0);
  return screen;
}

const page: FramePage<ShowcaseModel, ShowcaseMsg> = {
  id: 'mermaid',
  title: 'Mermaid',
  init: () => [{ index: lightPreview ? DEMOS.findIndex((entry) => entry.name === 'pie') + 1 : 0, modeIndex: 0, showCode: true, scroll: 0 }, []],
  keyMap,
  searchTitle: 'Diagrams',
  searchItems: () =>
    DEMOS.map((d, i) => ({ id: d.name, label: `${String(i + 1)}. ${d.name}`, action: { type: 'jump', index: i + 1 } satisfies ShowcaseMsg })),
  update(msg, model) {
    if (!('type' in msg)) return [model, []];
    if (msg.type === 'step') return [goToSlide(model, stepShowcaseSlide(model.index, msg.delta, totalSlides)), []];
    if (msg.type === 'continue') return [goToSlide(model, (model.index + 1) % totalSlides), []];
    if (msg.type === 'mode') return [{ ...model, modeIndex: msg.index, elapsed: undefined }, []];
    if (msg.type === 'jump') return [goToSlide(model, msg.index), []];
    if (msg.type === 'toggle-code') return [{ ...model, showCode: !model.showCode, scroll: 0, elapsed: undefined }, []];
    if (msg.type === 'scroll') return [{ ...model, scroll: Math.max(0, model.scroll + msg.delta), elapsed: undefined }, []];
    if (msg.type === 'pulse' && model.elapsed !== undefined) {
      const elapsed = model.elapsed + msg.dt;
      return [{ ...model, elapsed: elapsed >= SLIDE_TRANSITION_SECONDS ? undefined : elapsed }, []];
    }
    return [model, []];
  },
  layout: (model) => ({ kind: 'pane', paneId: 'mermaid-slide', render: (w, h) => renderDeck(model, w, h) }) satisfies FrameLayoutNode,
};
const framed = createFramedApp<ShowcaseModel, ShowcaseMsg>({
  ctx: baseCtx,
  title: 'Bijou Mermaid Showcase',
  initialColumns: baseCtx.runtime.columns,
  initialRows: baseCtx.runtime.rows,
  bodyTopRows: 0,
  keyPriority: 'page-first',
  enableCommandPalette: true,
  helpLineSource: () => '←/→: slide • ↑/↓: scroll • t: code • 1–4: output • Ctrl+T: light/dark • F3: theme • F2: settings • q: quit',
  enableShellThemeFamilyCycle: true,
  shellThemes: [...DOGFOOD_SHELL_THEMES, {
    id: 'dark-on-light', label: 'Dark chart',
    modes: [
      { id: 'dark', label: 'on dark', theme: BIJOU_DARK },
      { id: 'light', label: 'on light', theme: previewTheme },
    ],
  }, ...SURVEY_SHELL_THEMES],
  onShellThemeChange: ({ ctx }) => { activeCtx = ctx; transitionFrom = undefined; },
  pages: [page],
});
await run(framed, { ctx: baseCtx });
