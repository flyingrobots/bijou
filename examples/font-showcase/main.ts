import { initDefaultContext } from '@flyingrobots/bijou-node';
import { createFramedApp, createKeyMap, run, type FramePage } from '@flyingrobots/bijou-tui';
import { DOGFOOD_SHELL_THEMES } from '../docs/dogfood-shell-themes.js';
import { googleFontCatalog } from '../markdown-font/google-fonts.js';
import { EDITOR_KEYS } from './controls.js';
import { createDeck, specimenKey, type Deck, type Message } from './deck.js';
import { SPECIMEN_BUTTONS, specimenMargin, specimenSlide } from './specimen.js';

const randomFont = { type: 'random-font' } satisfies Message;
const randomColor = { type: 'random-color' } satisfies Message;
const addSize = { type: 'edit', field: 'sample-size' } satisfies Message;
const gradient = { type: 'play-effect', effect: 'gradient' } satisfies Message;
const grid = { type: 'play-effect', effect: 'grid' } satisfies Message;
const buttonActions = [randomFont, randomColor, addSize, gradient, grid];

const keys = createKeyMap<Message>()
  .bind('right', 'Next font', { type: 'step', delta: 1 })
  .bind('left', 'Previous font', { type: 'step', delta: -1 })
  .bind('f', 'Random font', randomFont)
  .bind('x', 'Random color', randomColor)
  .bind('a', 'Add sample size', addSize)
  .bind('1', 'Play gradient sweep', gradient)
  .bind('2', 'Play grid stagger', grid)
  .bind('up', 'Previous sample size', { type: 'scroll-samples', delta: -1 })
  .bind('down', 'Next sample size', { type: 'scroll-samples', delta: 1 })
  .bind('e', 'Edit specimen text', { type: 'edit', field: 'text' })
  .bind('c', 'Edit specimen color', { type: 'edit', field: 'color' })
  .bind('=', 'Increase font size', { type: 'size', delta: 1 })
  .bind('-', 'Decrease font size', { type: 'size', delta: -1 })
  .bind('shift+up', 'Increase font weight', { type: 'style', change: 'heavier' })
  .bind('shift+down', 'Decrease font weight', { type: 'style', change: 'lighter' })
  .bind('b', 'Toggle bold', { type: 'style', change: 'bold' })
  .bind('i', 'Toggle italic', { type: 'style', change: 'italic' })
  .bind('r', 'Retry font', { type: 'retry' });

async function main(args: readonly string[]): Promise<void> {
  if (args.includes('--help')) {
    console.log('Usage: npm run fonts:app -- [--font "Family name" | --list]');
    return;
  }
  const catalog = await googleFontCatalog('date');
  if (args.includes('--list')) {
    console.log(catalog.map(({ family }) => family).join('\n'));
    return;
  }
  const requested = args[0] === '--font' ? args[1] : catalog[0]?.family;
  const first = catalog.findIndex(({ family }) => family.toLowerCase() === requested?.toLowerCase());
  if (first < 0) throw new Error('Choose a Google Fonts family with --font or inspect the catalog with --list.');
  const baseCtx = initDefaultContext();
  let activeCtx = baseCtx;
  const deck = createDeck(catalog, first);
  const searchItems = catalog.map(({ family }, index) => ({
    id: family, label: family, action: { type: 'select', index } satisfies Message,
  }));
  const page: FramePage<Deck, Message> = {
    id: 'specimens',
    title: 'Specimens',
    init: deck.init,
    keyMap: keys,
    modalKeyMap: (model) => model.controls.editor === undefined ? undefined : EDITOR_KEYS,
    inputAreas: () => [{
      paneId: 'specimen',
      mouse: ({ msg, model, rect }) => {
        if (model.controls.editor !== undefined) return undefined;
        if (msg.action === 'scroll-up') return { type: 'scroll-samples', delta: -1 };
        if (msg.action === 'scroll-down') return { type: 'scroll-samples', delta: 1 };
        if (msg.action !== 'press' || msg.button !== 'left' || msg.row !== rect.row + 1) return undefined;
        const column = msg.col - rect.col - specimenMargin(rect.width);
        let start = 0;
        for (const [index, label] of SPECIMEN_BUTTONS.entries()) {
          if (column >= start && column < start + label.length) return buttonActions[index];
          start += label.length + 2;
        }
        return undefined;
      },
    }],
    searchTitle: 'Find a font',
    searchItems: () => searchItems,
    update(msg, model) {
      if (!('type' in msg) || msg.type === 'mouse') return [model, []];
      if (msg.type === 'pulse') return deck.update({ type: 'effect-pulse', dt: msg.dt }, model);
      return deck.update(msg, model);
    },
    layout: (model) => ({
      kind: 'pane',
      paneId: 'specimen',
      render: (width, height) => {
        const entry = catalog[model.index];
        if (entry === undefined) throw new Error('Font selection is outside the catalog.');
        return specimenSlide(
          entry.family, `${String(model.index + 1)} / ${String(catalog.length)}`, model.style,
          model.cache.get(specimenKey(entry, model.style)) ?? { kind: 'loading' },
          model.controls, width, height, activeCtx, model.playback,
        );
      },
    }),
  };

  await run(createFramedApp({
    ctx: baseCtx,
    title: 'Google Fonts Specimens',
    initialColumns: baseCtx.runtime.columns,
    initialRows: baseCtx.runtime.rows,
    enableCommandPalette: true,
    shellThemes: DOGFOOD_SHELL_THEMES,
    enableShellThemeFamilyCycle: true,
    onShellThemeChange: ({ ctx }) => { activeCtx = ctx; },
    observeKey: (key, route): Message | undefined => route === 'page' ? { type: 'edit-key', key } : undefined,
    helpLineSource: ({ model }) => model.pageModels['specimens']?.controls.editor === undefined
      ? '←/→ font • ↑/↓ samples • / search • E text • C color • −/= size • ⇧↑/↓ weight • B bold • I italic • q quit'
      : 'Ctrl+U clear • Enter apply • Esc cancel',
    pages: [page],
  }), { ctx: baseCtx });
}

main(process.argv.slice(2)).catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
