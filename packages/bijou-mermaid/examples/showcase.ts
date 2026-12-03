import {
  boxSurface,
  createSurface,
  graphemeWidth,
  parseAnsiToSurface,
  stripAnsi,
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
import { DOGFOOD_SHELL_THEMES } from '../../../examples/docs/dogfood-shell-themes.js';
import { DEMOS_A } from './demo-samples-a.js';
import { DEMOS_B } from './demo-samples-b.js';

const DEMOS = [...DEMOS_A, ...DEMOS_B];
const MODES: readonly OutputMode[] = ['interactive', 'static', 'pipe', 'accessible'];

interface ShowcaseModel {
  index: number;
  modeIndex: number;
  showCode: boolean;
}

type ShowcaseMsg =
  | { type: 'step'; delta: number }
  | { type: 'mode'; index: number }
  | { type: 'jump'; index: number }
  | { type: 'toggle-code' };

const keyMap = createKeyMap<ShowcaseMsg>()
  .bind('right', 'Next diagram', { type: 'step', delta: 1 })
  .bind('l', 'Next diagram', { type: 'step', delta: 1 })
  .bind('n', 'Next diagram', { type: 'step', delta: 1 })
  .bind(' ', 'Next diagram', { type: 'step', delta: 1 })
  .bind('left', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('h', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('p', 'Previous diagram', { type: 'step', delta: -1 })
  .bind('c', 'Toggle code block', { type: 'toggle-code' })
  .bind('1', 'Interactive mode', { type: 'mode', index: 0 })
  .bind('2', 'Static mode', { type: 'mode', index: 1 })
  .bind('3', 'Pipe mode', { type: 'mode', index: 2 })
  .bind('4', 'Accessible mode', { type: 'mode', index: 3 });

const baseCtx = initDefaultContext();
let activeCtx: BijouContext = baseCtx;

function renderSlide(model: ShowcaseModel, width: number, height: number) {
  const entry = DEMOS[model.index]!;
  const mode = MODES[model.modeIndex] ?? 'interactive';
  const themedCtx: BijouContext = { ...activeCtx, mode };
  const rendered = entry.run(themedCtx);
  const lines = rendered.split('\n');
  const diagW = Math.max(1, ...lines.map((l) => graphemeWidth(stripAnsi(l))));
  const diagH = Math.max(1, lines.length);
  const diagSurface = parseAnsiToSurface(rendered, diagW, diagH);

  const screen = createSurface(Math.max(1, width), Math.max(1, height));
  const title = ` [${model.index + 1}/${DEMOS.length}] ${entry.name.toUpperCase()}  •  mode: ${mode} `;
  screen.blit(parseAnsiToSurface(title, Math.min(width, graphemeWidth(title)), 1), 0, 0);

  const ox = Math.max(0, Math.floor((width - diagW) / 2));
  const oy = Math.max(2, Math.floor((height - 2 - diagH) / 2) + 1);
  screen.blit(diagSurface, ox, oy);
  return screen;
}

function renderCodePane(model: ShowcaseModel, width: number, height: number) {
  const entry = DEMOS[model.index]!;
  const mode = MODES[model.modeIndex] ?? 'interactive';
  const themedCtx: BijouContext = { ...activeCtx, mode };
  const w = Math.max(20, width);
  const srcBox = boxSurface(`Mermaid Source (${entry.name})\n\n${entry.source}`, { width: w, ctx: themedCtx });
  const tsCode = [
    `import { ${entry.apiName} } from '@flyingrobots/bijou-mermaid';`,
    '',
    `const { surface, text } = ${entry.apiName}(source, { ctx });`,
  ].join('\n');
  const tsBox = boxSurface(`TypeScript (${entry.apiName})\n\n${tsCode}`, { width: w, ctx: themedCtx });
  const out = createSurface(w, Math.max(height, srcBox.height + tsBox.height + 1));
  out.blit(srcBox, 0, 0);
  out.blit(tsBox, 0, srcBox.height + 1);
  return out;
}

const page: FramePage<ShowcaseModel, ShowcaseMsg> = {
  id: 'mermaid',
  title: 'Mermaid',
  init: () => [{ index: 0, modeIndex: 0, showCode: true }, []],
  keyMap,
  searchTitle: 'Diagrams',
  searchItems: () =>
    DEMOS.map((d, i) => ({
      id: d.name,
      label: `${i + 1}. ${d.name}`,
      action: { type: 'jump', index: i } satisfies ShowcaseMsg,
    })),
  update(msg, model) {
    if (!('type' in msg)) return [model, []];
    if (msg.type === 'step') return [{ ...model, index: (model.index + msg.delta + DEMOS.length) % DEMOS.length }, []];
    if (msg.type === 'mode') return [{ ...model, modeIndex: msg.index }, []];
    if (msg.type === 'jump') return [{ ...model, index: msg.index }, []];
    if (msg.type === 'toggle-code') return [{ ...model, showCode: !model.showCode }, []];
    return [model, []];
  },
  layout(model): FrameLayoutNode {
    const diagramPane: FrameLayoutNode = { kind: 'pane', paneId: 'mermaid-slide', render: (w, h) => renderSlide(model, w, h) };
    if (!model.showCode) return diagramPane;
    return {
      kind: 'grid',
      gridId: 'mermaid-grid',
      columns: ['3fr', '2fr'],
      rows: ['1fr'],
      areas: ['diagram code'],
      gap: 1,
      cells: {
        diagram: diagramPane,
        code: { kind: 'pane', paneId: 'mermaid-code', render: (w, h) => renderCodePane(model, w, h) },
      },
    };
  },
};

const framed = createFramedApp<ShowcaseModel, ShowcaseMsg>({
  ctx: baseCtx,
  title: 'Bijou Mermaid Showcase',
  initialColumns: baseCtx.runtime.columns,
  initialRows: baseCtx.runtime.rows,
  keyPriority: 'page-first',
  enableCommandPalette: true,
  helpLineSource: () => '←/→: slide • c: toggle code • 1-4: mode • /: search • F2: settings/theme • q/Esc: quit',
  shellThemes: DOGFOOD_SHELL_THEMES,
  onShellThemeChange: ({ ctx }) => { activeCtx = ctx; },
  pages: [page],
});

await run(framed, { ctx: baseCtx });
