import { expect, test, type Page } from '@playwright/test';
import { collectErrors, open, waitFor } from './support.js';

// The Four Modes demo: one app built four times, once per output mode, in a 2×2 grid driven by the same keys.

interface Seen { readonly target: string; readonly generation: number; readonly same: boolean | null; readonly texts: readonly string[] }

/** The demo's target and what its last frame saw, read in the page: the model also holds the apps and contexts. */
const seen = (page: Page): Promise<Seen | null> => page.evaluate(() => {
  const model: unknown = window.__bijouWebGpu?.model();
  const get = (value: unknown, key: string): unknown => (typeof value === 'object' && value !== null ? Reflect.get(value, key) : undefined);
  const view = get(model, 'seen');
  const target = get(model, 'target');
  const generation = get(model, 'generation');
  const same = get(view, 'same');
  const texts = get(view, 'texts');
  if (typeof target !== 'string' || typeof generation !== 'number' || !Array.isArray(texts)) return null;
  return { target, generation, same: typeof same === 'boolean' ? same : null, texts: texts.filter((text): text is string => typeof text === 'string') };
});

async function opened(page: Page, of: string): Promise<Seen> {
  await open(page, `app=four-modes&of=${of}&backend=canvas2d`);
  await waitFor(page, (current) => current.app === 'four-modes' && current.presents > 0);
  await expect.poll(async () => (await seen(page))?.texts.length ?? 0).toBe(4);
  const first = await seen(page);
  if (first === null) throw new Error('the Four Modes demo has no model');
  return first;
}

test('DOGFOOD in four modes: the static, pipe and accessible panes each differ from the interactive one', async ({ page }) => {
  const errors = collectErrors(page);
  const first = await opened(page, 'dogfood');
  expect(first.target).toBe('dogfood');
  expect(first.same).toBe(false);
  const [interactive, ...others] = first.texts;
  for (const other of others) expect(other).not.toBe(interactive);
  expect(errors).toEqual([]);
});

test('a key reaches all four counters, and F8 steps to the next app', async ({ page }) => {
  const errors = collectErrors(page);
  const first = await opened(page, 'counter');
  expect(first.target).toBe('counter');
  for (const text of first.texts) expect(text).toMatch(/\b0\b/u);
  await page.locator('#surface canvas').click();
  await page.keyboard.press('+');
  await expect.poll(async () => (await seen(page))?.texts.every((text) => /\b1\b/u.test(text)) ?? false).toBe(true);
  await page.keyboard.press('F8');
  await expect.poll(async () => (await seen(page))?.target).not.toBe('counter');
  expect((await seen(page))?.generation).toBe(1);
  expect(errors).toEqual([]);
});

test('an app whose drawing does not depend on the mode is reported as the same in every mode', async ({ page }) => {
  const errors = collectErrors(page);
  await opened(page, 'fun-lenia');
  await expect.poll(async () => (await seen(page))?.same).toBe(true);
  expect(errors).toEqual([]);
});

test('the components library lowers each component in its pane\'s mode: past the cover, all four panes differ', async ({ page }) => {
  const errors = collectErrors(page);
  const first = await opened(page, 'components');
  expect(first.target).toBe('components');
  await page.locator('#surface canvas').click();
  // The cover is the same in every mode; l moves on to the first component.
  await page.keyboard.press('l');
  await expect.poll(async () => {
    const now = await seen(page);
    const [interactive, ...others] = now?.texts ?? [];
    return now?.same === false && others.length === 3 && others.every((other) => other !== interactive);
  }, { timeout: 10_000 }).toBe(true);
  expect(errors).toEqual([]);
});

test('an unknown app, and Four Modes itself, fall back to the counter', async ({ page }) => {
  const errors = collectErrors(page);
  expect((await opened(page, 'nope')).target).toBe('counter');
  expect((await opened(page, 'four-modes')).target).toBe('counter');
  expect(errors).toEqual([]);
});
