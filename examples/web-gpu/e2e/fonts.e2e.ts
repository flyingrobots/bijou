import { expect, test, type Page } from '@playwright/test';
import { cellPixels, choose, collectErrors, COUNTER_DIGIT, countModel, hud, ink, open, options, waitFor } from './support.js';

// The cell font select above the Surface: every font redraws the cells at once and
// keeps the app's model and backend; switching back to JetBrains Mono draws the first frame again.

/** Id, label and the face's CSS family. */
const FONTS = [
  ['sometype-mono', 'Sometype Mono', 'Sometype Mono Variable'],
  ['geist-mono', 'Geist Mono', 'Geist Mono Variable'],
  ['space-mono', 'Space Mono', 'Space Mono'],
  ['vt323', 'VT323', 'VT323'],
] as const;

/** The status of each declared roman face of `family`; `document.fonts.check()` is also true for an undeclared one. */
const faceStatus = (page: Page, family: string) => page.evaluate((name) => [...document.fonts]
  .filter((face) => face.family.replaceAll('"', '') === name && face.style === 'normal')
  .map((face) => face.status), family);

async function chooseFont(page: Page, id: string, label: string): Promise<void> {
  await choose(page, 'font', label);
  await expect(hud(page, 'font')).toHaveText(label);
  const drawn = await waitFor(page, (current) => current.font === id && current.presents > 0 && current.problem === null);
  expect(drawn.backend).toBe('canvas2d');
}

test('the cell font switch redraws the counter in each font, keeps its count and backend, and switching back to JetBrains Mono draws the first frame', async ({ page }) => {
  const errors = collectErrors(page);
  const foreign: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1') foreign.push(request.url());
  });
  const opened = await open(page, 'app=counter&backend=canvas2d');
  await expect(hud(page, 'font')).toHaveText('JetBrains Mono');
  const zero = await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row);
  await page.locator('#surface canvas').click();
  await page.keyboard.press('+');
  await expect.poll(() => countModel(page)).toBe(1);
  // Read the digit once the 1 is drawn, not the frame before it.
  await expect.poll(async () => (await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row)).join()).not.toBe(zero.join());
  const first = await waitFor(page, (current) => current.frameRgbaSha256 !== null && current.frameRgbaSha256 !== opened.frameRgbaSha256);
  const jetbrains = await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row);
  expect(ink(jetbrains)).toBeGreaterThan(0);

  for (const [id, label, family] of FONTS) {
    await chooseFont(page, id, label);
    await expect.poll(async () => (await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row)).join()).not.toBe(jetbrains.join());
    expect(ink(await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row))).toBeGreaterThan(0);
    expect(await countModel(page)).toBe(1);
    expect(await faceStatus(page, family)).toContain('loaded');
  }

  await chooseFont(page, 'jetbrains-mono', 'JetBrains Mono');
  await expect.poll(async () => (await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row)).join()).toBe(jetbrains.join());
  const back = await waitFor(page, (current) => current.font === 'jetbrains-mono' && current.frameRgbaSha256 !== null);
  expect(back.frameRgbaSha256).toBe(first.frameRgbaSha256);
  expect(await countModel(page)).toBe(1);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});

test('?font= picks the first cell font, the select and the command palette offer all five, and the page keys leave an open list alone', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'app=counter&backend=canvas2d&font=vt323');
  await expect(hud(page, 'font')).toHaveText('VT323');
  expect(await options(page, 'font')).toEqual(['JetBrains Mono', 'Sometype Mono', 'Geist Mono', 'Space Mono', 'VT323']);
  // With the list open, j is the list's typeahead (JetBrains Mono), not the page's "next control" key.
  await page.locator('[data-select="font"]').click();
  await expect(page.getByRole('listbox')).toBeVisible();
  await page.keyboard.press('j');
  await expect(page.getByRole('option', { name: 'JetBrains Mono', exact: true })).toHaveAttribute('data-highlighted', '');
  await page.keyboard.press('Enter');
  await expect(hud(page, 'font')).toHaveText('JetBrains Mono');
  await expect(page.locator('[data-select="font"]')).toBeFocused();
  // The palette runs the same operation.
  await page.keyboard.press('Escape');
  const palette = page.getByRole('dialog', { name: 'Commands' });
  await expect(palette).toBeVisible();
  for (const label of ['JetBrains Mono', 'Sometype Mono', 'Geist Mono', 'Space Mono', 'VT323']) {
    await expect(palette.getByRole('option', { name: label, exact: true })).toHaveCount(1);
  }
  await page.keyboard.type('Geist Mono');
  await page.keyboard.press('Enter');
  await expect(hud(page, 'font')).toHaveText('Geist Mono');
  expect(errors).toEqual([]);
});
