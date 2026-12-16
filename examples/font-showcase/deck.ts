import type { FramePageUpdateResult } from '@flyingrobots/bijou-tui';
import { googleFont, type GoogleFontFamily } from '../markdown-font/google-fonts.js';
import { FontRasterizer } from '../markdown-font/font-rasterizer.js';
import { updateControls, type ControlMessage, type SpecimenControls } from './controls.js';
import { advanceSpecimenPlayback, type SpecimenEffect, type SpecimenPlayback } from './specimen-effects.js';
import { prepareSpecimen, type SpecimenState } from './specimen.js';

type SettledSpecimen = Exclude<SpecimenState, { kind: 'loading' }>;
export interface Deck {
  readonly index: number;
  readonly style: string;
  readonly pending?: string | undefined;
  readonly cache: ReadonlyMap<string, SettledSpecimen>;
  readonly controls: SpecimenControls;
  readonly playback?: SpecimenPlayback | undefined;
}

export type Message = ControlMessage
  | { readonly type: 'play-effect'; readonly effect: SpecimenEffect }
  | { readonly type: 'effect-pulse'; readonly dt: number }
  | { readonly type: 'step'; readonly delta: number }
  | { readonly type: 'select'; readonly index: number }
  | { readonly type: 'loaded'; readonly key: string; readonly state: SettledSpecimen }
  | { readonly type: 'style'; readonly change: 'lighter' | 'heavier' | 'bold' | 'italic' }
  | { readonly type: 'retry' | 'random-font' | 'random-color' };

export const specimenKey = (entry: GoogleFontFamily, style: string): string => `${entry.family}:${style}`;

async function fontBytes(entry: GoogleFontFamily, style: string): Promise<Uint8Array> {
  try {
    return await googleFont(entry.family, style);
  } catch (error) {
    if (!(error instanceof RangeError)) throw error;
    const sample = 'The quick brown fox. 天地山水花鳥風月春夏秋冬 いろはにほへと 한글타이포그래피 😀😃🌿✨';
    return googleFont(entry.family, style, sample);
  }
}

function loadCurrent(model: Deck, entry: GoogleFontFamily): FramePageUpdateResult<Deck, Message> {
  const { style } = model;
  const key = specimenKey(entry, style);
  if (model.pending !== undefined || model.cache.has(key)) return [model, []];
  return [{ ...model, pending: key }, [async () => {
    try {
      const rasterizer = new FontRasterizer(await fontBytes(entry, style), entry.family);
      const specimen = prepareSpecimen(rasterizer, entry.primaryScript);
      const state: SettledSpecimen = specimen === undefined
        ? { kind: 'error', message: 'No renderable outline glyphs in this font.' }
        : { kind: 'ready', specimen, rasterizer };
      return { type: 'loaded', key, state };
    } catch {
      return { type: 'loaded', key, state: { kind: 'error', message: 'Unable to load this font.' } };
    }
  }]];
}

function changeStyle(entry: GoogleFontFamily, current: string, change: Extract<Message, { type: 'style' }>['change']): string | undefined {
  const weight = Number.parseInt(current, 10);
  const italic = change === 'italic' ? !current.endsWith('i') : current.endsWith('i');
  const options = entry.styles.filter((style) => style.endsWith('i') === italic);
  const number = (style: string) => Number.parseInt(style, 10);
  if (change === 'lighter') return options.filter((style) => number(style) < weight).sort((a, b) => number(b) - number(a))[0];
  if (change === 'heavier') return options.filter((style) => number(style) > weight).sort((a, b) => number(a) - number(b))[0];
  const target = change === 'bold' ? (weight >= 600 ? 400 : 700) : weight;
  const candidates = change === 'bold' ? options.filter((style) => (number(style) >= 600) === (target >= 600)) : options;
  return candidates.sort((a, b) => Math.abs(number(a) - target) - Math.abs(number(b) - target))[0];
}

export function createDeck(catalog: readonly GoogleFontFamily[], first: number) {
  function activate(model: Deck, index: number): FramePageUpdateResult<Deck, Message> {
    const entry = catalog[index];
    return entry === undefined ? [model, []] : loadCurrent({
      ...model, index, playback: undefined, style: entry.style, controls: { ...model.controls, notice: undefined },
    }, entry);
  }
  return {
    init: () => activate({ index: first, style: '400', cache: new Map(), controls: { size: 7 } }, first),
    update(msg: Message, model: Deck): FramePageUpdateResult<Deck, Message> {
      const entry = catalog[model.index];
      if (entry === undefined) return [model, []];
      const key = specimenKey(entry, model.style);
      switch (msg.type) {
        case 'play-effect':
          return model.cache.get(key)?.kind === 'ready' && model.controls.editor === undefined
            ? [{ ...model, playback: { effect: msg.effect, elapsed: 0 } }, []]
            : [model, []];
        case 'effect-pulse':
          if (model.playback === undefined) return [model, []];
          return [{ ...model, playback: advanceSpecimenPlayback(model.playback, msg.dt) }, []];
        case 'step':
          return activate(model, (model.index + msg.delta + catalog.length) % catalog.length);
        case 'select':
          return activate(model, msg.index);
        case 'random-font':
          return catalog.length < 2 ? [model, []] : [model, [() => ({
            type: 'step', delta: 1 + Math.floor(Math.random() * (catalog.length - 1)),
          })]];
        case 'random-color':
          return [model, [() => ({
            type: 'set-color',
            color: '#' + Math.floor(Math.random() * 0x1000000).toString(16).padStart(6, '0'),
          })]];
        case 'retry': {
          if (model.cache.get(key)?.kind !== 'error') return [model, []];
          const cache = new Map(model.cache);
          cache.delete(key);
          return loadCurrent({ ...model, cache }, entry);
        }
        case 'loaded': {
          if (msg.key !== model.pending) return [model, []];
          const cache = new Map(model.cache);
          const oldest = cache.keys().next();
          if (cache.size >= 12 && !oldest.done) cache.delete(oldest.value);
          cache.set(msg.key, msg.state);
          return loadCurrent({ ...model, pending: undefined, cache }, entry);
        }
        case 'style': {
          const style = changeStyle(entry, model.style, msg.change);
          if (style === undefined) return [{ ...model, controls: { ...model.controls, notice: 'This face is unavailable for the current family.' } }, []];
          return loadCurrent({ ...model, style, playback: undefined, controls: { ...model.controls, notice: undefined } }, entry);
        }
        case 'edit':
        case 'edit-key':
        case 'set-color':
        case 'scroll-samples':
        case 'size': {
          const current = model.cache.get(key);
          const sample = current?.kind === 'ready' ? current.specimen.sample : '';
          const controls = updateControls(model.controls, msg, sample);
          return [controls === model.controls ? model : { ...model, controls, playback: undefined }, []];
        }
      }
    },
  };
}
