import { readFileSync } from 'node:fs';
import { createTestContext } from '@flyingrobots/bijou/adapters/test';
import { describe, expect, it } from 'vitest';
import { FontRasterizer } from '../examples/markdown-font/font-rasterizer.js';
import { previewColor, updateControls, type SpecimenControls } from '../examples/font-showcase/controls.js';
import { createDeck } from '../examples/font-showcase/deck.js';
import { prepareSpecimen, specimenSlide } from '../examples/font-showcase/specimen.js';

const key = (value: string, ctrl = false) => ({ type: 'edit-key' as const, key: {
  type: 'key' as const, key: value, ctrl, alt: false, shift: false,
} });

describe('Google Fonts specimen deck', () => {
  it('keeps the leading letter in place when a descender is appended', () => {
    const ctx = createTestContext();
    const path = new URL('../assets/fonts/space-grotesk/SpaceGrotesk.ttf', import.meta.url);
    const rasterizer = new FontRasterizer(readFileSync(path), 'Space Grotesk');
    const specimen = prepareSpecimen(rasterizer);
    if (specimen === undefined) throw new Error('Fixture has no specimen');
    const render = (text: string) => specimenSlide(
      'Space Grotesk', '1 / 1', '400', { kind: 'ready', rasterizer, specimen },
      { size: 7, text }, 90, 32, ctx,
    );
    const first = render('H');
    const extended = render('Hg');
    const rows = Array.from({ length: 7 }, (_, index) => index + 4);
    const inkColumns = Array.from({ length: first.width }, (_, x) => x)
      .filter((x) => rows.some((y) => /[\u2801-\u28ff]/u.test(first.get(x, y).char)));
    expect(inkColumns.length).toBeGreaterThan(0);
    const right = Math.max(...inkColumns);
    const region = (surface: typeof first) => rows.flatMap((y) =>
      Array.from({ length: right + 1 }, (_, x) => surface.get(x, y).char),
    );
    expect(region(first)).toEqual(region(extended));
  });

  it('keeps the requested size and clips a specimen without wrapping or shrinking', () => {
    const ctx = createTestContext();
    const path = new URL('../assets/fonts/bungee-hairline/BungeeHairline-Regular.ttf', import.meta.url);
    const rasterizer = new FontRasterizer(readFileSync(path), 'Bungee Hairline');
    const specimen = prepareSpecimen(rasterizer);
    if (specimen === undefined) throw new Error('Fixture has no specimen');
    const render = (width: number) => specimenSlide(
      'Bungee Hairline', '1 / 1', '400', { kind: 'ready', rasterizer, specimen },
      { size: 7, text: 'Hello world Hello world', color: '#ff3300' }, width, 32, ctx,
    );
    const narrow = render(40);
    const wide = render(120);
    const row = (y: number) => Array.from({ length: 40 }, (_, x) => narrow.get(x, y).char).join('');
    expect(row(3)).toContain('28 px');
    expect(row(12)).toContain('20 px');
    expect(row(19)).toContain('16 px');
    for (let y = 4; y < 11; y++) {
      for (let x = 2; x < 38; x++) expect(narrow.get(x, y)).toEqual(wide.get(x, y));
    }
    const cells = Array.from({ length: 36 * 7 }, (_, i) => narrow.get(2 + i % 36, 4 + Math.floor(i / 36)));
    expect(cells.some((cell) => /[\u2801-\u28ff]/u.test(cell.char) && cell.fg === '#ff3300')).toBe(true);
  });

  it('supports live text and hex drafts, committing or cancelling explicitly', () => {
    let controls: SpecimenControls = { size: 7 };
    controls = updateControls(controls, { type: 'edit', field: 'text' }, 'Sample');
    controls = updateControls(controls, key('u', true), 'Sample');
    controls = updateControls(controls, key('X'), 'Sample');
    expect(controls.editor?.draft).toBe('X');
    controls = updateControls(controls, key('enter'), 'Sample');
    expect(controls.text).toBe('X');
    controls = updateControls(controls, { type: 'edit', field: 'color' }, 'Sample');
    for (const char of 'e630ac') controls = updateControls(controls, key(char), 'Sample');
    expect(previewColor(controls)).toBe('#e630ac');
    expect(updateControls(controls, key('escape'), 'Sample').color).toBeUndefined();
    expect(updateControls(controls, key('enter'), 'Sample').color).toBe('#e630ac');
  });

  it('opens a custom sample at its exact size and scrolls back to the presets', () => {
    const ctx = createTestContext();
    let controls: SpecimenControls = { size: 7 };
    controls = updateControls(controls, { type: 'edit', field: 'sample-size' }, 'Sample');
    for (const char of '37') controls = updateControls(controls, key(char), 'Sample');
    controls = updateControls(controls, key('enter'), 'Sample');
    expect(controls.extraSizes).toEqual([37]);

    const path = new URL('../assets/fonts/space-grotesk/SpaceGrotesk.ttf', import.meta.url);
    const rasterizer = new FontRasterizer(readFileSync(path), 'Space Grotesk');
    const specimen = prepareSpecimen(rasterizer);
    if (specimen === undefined) throw new Error('Expected a specimen from Space Grotesk.');
    const render = (settings: SpecimenControls) => {
      const surface = specimenSlide(
        'Space Grotesk', '1 / 1', '400', { kind: 'ready', specimen, rasterizer },
        settings, 80, 32, ctx,
      );
      return Array.from({ length: 12 }, (_, col) => surface.get(col, 3).char).join('');
    };
    expect(render(controls)).toContain('37 px');
    controls = updateControls(controls, { type: 'scroll-samples', delta: -1 }, 'Sample');
    expect(render(controls)).toContain('16 px');
  });

  it('plays both effects on the current specimen and restores it when playback ends', () => {
    const ctx = createTestContext({ mode: 'interactive' });
    const path = new URL('../assets/fonts/space-grotesk/SpaceGrotesk.ttf', import.meta.url);
    const rasterizer = new FontRasterizer(readFileSync(path), 'Space Grotesk');
    const specimen = prepareSpecimen(rasterizer);
    if (specimen === undefined) throw new Error('Fixture has no specimen');
    const deck = createDeck([{
      family: 'Space Grotesk', dateAdded: '', primaryScript: '', style: '400', styles: ['400'],
    }], 0);
    const state = { kind: 'ready', specimen, rasterizer } as const;
    let [model] = deck.init();
    [model] = deck.update({ type: 'loaded', key: 'Space Grotesk:400', state }, model);
    const render = () => specimenSlide('Space Grotesk', '1 / 1', model.style, state, model.controls, 80, 32, ctx, model.playback);
    const cells = () => {
      const frame = render();
      return Array.from({ length: 76 * 7 }, (_, i) => frame.get(2 + i % 76, 4 + Math.floor(i / 76)));
    };
    const original = cells();
    [model] = deck.update({ type: 'play-effect', effect: 'gradient' }, model);
    [model] = deck.update({ type: 'effect-pulse', dt: 0.75 }, model);
    expect(cells().map(({ char }) => char)).toEqual(original.map(({ char }) => char));
    expect(cells().map(({ fg }) => fg)).not.toEqual(original.map(({ fg }) => fg));

    [model] = deck.update({ type: 'play-effect', effect: 'grid' }, model);
    [model] = deck.update({ type: 'effect-pulse', dt: 1.25 }, model);
    expect(cells().map(({ char }) => char)).not.toEqual(original.map(({ char }) => char));
    [model] = deck.update({ type: 'effect-pulse', dt: 2 }, model);
    expect(cells()).toEqual(original);
  });

  it('chooses real weight and italic variants and reports unavailable faces', () => {
    const deck = createDeck([{
      family: 'Example', dateAdded: '', primaryScript: '', style: '400', styles: ['400', '500', '700', '700i'],
    }], 0);
    let [model] = deck.init();
    [model] = deck.update({ type: 'style', change: 'heavier' }, model);
    expect(model.style).toBe('500');
    [model] = deck.update({ type: 'style', change: 'bold' }, model);
    expect(model.style).toBe('700');
    [model] = deck.update({ type: 'style', change: 'italic' }, model);
    expect(model.style).toBe('700i');
    [model] = deck.update({ type: 'style', change: 'lighter' }, model);
    expect(model.controls.notice).toContain('unavailable');
  });
});
