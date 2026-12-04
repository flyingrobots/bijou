import {
  BIJOU_DARK,
  cloneContextWithTheme,
  parseAnsiToSurface,
  renameRuleAuthoredTheme,
  type BijouContext,
  type OutputMode,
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
import { showcaseHeading } from './showcase-heading.js';
import { showcaseCode } from './showcase-code.js';
import { showcaseLayout } from './showcase-layout.js';
import { SURVEY_SHELL_THEMES } from './survey-themes.js';
const DEMOS = [...DEMOS_A, ...DEMOS_B];
const MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];
const lightPreview = process.argv.includes('--dark-colors-on-light');
const previewTheme = renameRuleAuthoredTheme(DOGFOOD_LIGHT_THEME, 'mermaid-dark-on-light');
interface ShowcaseModel {
  index: number;
  modeIndex: number;
  showCode: boolean;
  scroll: number;
}
type ShowcaseMsg =
  | { type: 'step'; delta: number }
  | { type: 'mode'; index: number }
  | { type: 'jump'; index: number }
  | { type: 'toggle-code' }
  | { type: 'scroll'; delta: number };
const keyMap = createKeyMap<ShowcaseMsg>()
  .bind('right', 'Next diagram', { type: 'step', delta: 1 })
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

function renderSlide(model: ShowcaseModel, width: number, height: number) {
  const entry = DEMOS[model.index];
  if (entry === undefined) throw new RangeError('Diagram index is outside the showcase.');
  const mode = MODES[model.modeIndex] ?? 'interactive';
  const themedCtx: BijouContext = { ...activeCtx, mode };
  const previewPie = themedCtx.theme.theme === previewTheme && entry.name === 'pie' && !themedCtx.theme.noColor
    && (mode === 'interactive' || mode === 'static');
  const diagramCtx = previewPie ? cloneContextWithTheme(themedCtx, BIJOU_DARK) : themedCtx;
  const chart = entry.render(diagramCtx);
  const diagSurf = parseAnsiToSurface(chart.text, chart.surface.width, chart.surface.height);
  if (previewPie) {
    for (let y = 0; y < diagSurf.height; y++) {
      for (let x = 0; x < diagSurf.width; x++) {
        diagSurf.set(x, y, { ...diagSurf.get(x, y), bg: DOGFOOD_LIGHT_THEME.surface.primary.bg, empty: false });
      }
    }
  }
  const sections = [showcaseHeading(entry.name, width, height, themedCtx), diagSurf];
  if (model.showCode) sections.push(showcaseCode(entry.typescript, Math.max(1, width - 4), themedCtx));
  return showcaseLayout(sections, width, height, model.scroll);
}

const page: FramePage<ShowcaseModel, ShowcaseMsg> = {
  id: 'mermaid',
  title: 'Mermaid',
  init: () => [{ index: lightPreview ? DEMOS.findIndex((entry) => entry.name === 'pie') : 0, modeIndex: 0, showCode: true, scroll: 0 }, []],
  keyMap,
  searchTitle: 'Diagrams',
  searchItems: () =>
    DEMOS.map((d, i) => ({ id: d.name, label: `${String(i + 1)}. ${d.name}`, action: { type: 'jump', index: i } satisfies ShowcaseMsg })),
  update(msg, model) {
    if (!('type' in msg)) return [model, []];
    if (msg.type === 'step') return [{ ...model, index: (model.index + msg.delta + DEMOS.length) % DEMOS.length, scroll: 0 }, []];
    if (msg.type === 'mode') return [{ ...model, modeIndex: msg.index }, []];
    if (msg.type === 'jump') return [{ ...model, index: msg.index, scroll: 0 }, []];
    if (msg.type === 'toggle-code') return [{ ...model, showCode: !model.showCode, scroll: 0 }, []];
    if (msg.type === 'scroll') return [{ ...model, scroll: Math.max(0, model.scroll + msg.delta) }, []];
    return [model, []];
  },
  layout: (model) => ({ kind: 'pane', paneId: 'mermaid-slide', render: (w, h) => renderSlide(model, w, h) }) satisfies FrameLayoutNode,
};
const framed = createFramedApp<ShowcaseModel, ShowcaseMsg>({
  ctx: baseCtx,
  title: 'Bijou Mermaid Showcase',
  initialColumns: baseCtx.runtime.columns,
  initialRows: baseCtx.runtime.rows,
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
  onShellThemeChange: ({ ctx }) => { activeCtx = ctx; },
  pages: [page],
});
await run(framed, { ctx: baseCtx });
