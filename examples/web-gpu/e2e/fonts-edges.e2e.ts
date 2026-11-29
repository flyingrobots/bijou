import { expect, test } from '@playwright/test';
import { expectCount, pressOnCanvas, switchHost } from './host-support.js';
import { cellPixels, collectErrors, COUNTER_DIGIT, hud, ink, open, waitFor } from './support.js';

// The cell font switch's edge cases from flyingrobots/bijou#1006's test plan.

test('a font switch on the DOM host changes only the atlas, and the canvas comes back in the new font with the model', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'app=dual&backend=canvas2d');
  await pressOnCanvas(page, 'k');
  await expectCount(page, 'canvas', 1);
  await switchHost(page, 'dom');
  await page.evaluate(() => window.__bijouWebGpu?.setFont('vt323'));
  await expect(hud(page, 'font')).toHaveText('VT323');
  await expect(hud(page, 'host')).toHaveText('DOM');
  await switchHost(page, 'canvas');
  await waitFor(page, (current) => current.host === 'canvas' && current.font === 'vt323' && current.presents > 0);
  await expectCount(page, 'canvas', 1);
  expect(await page.evaluate(() => window.__bijouWebGpu?.failures())).toEqual([]);
  expect(errors).toEqual([]);
});

test('two font switches queued at once end on the second, with no failure', async ({ page }) => {
  const errors = collectErrors(page);
  await open(page, 'app=counter&backend=canvas2d');
  await page.evaluate(() => Promise.all([window.__bijouWebGpu?.setFont('geist-mono'), window.__bijouWebGpu?.setFont('space-mono')]));
  const done = await waitFor(page, (current) => current.font === 'space-mono' && current.presents > 0);
  expect(done.problem).toBeNull();
  await expect(hud(page, 'font')).toHaveText('Space Mono');
  expect(await page.evaluate(() => window.__bijouWebGpu?.failures())).toEqual([]);
  expect(errors).toEqual([]);
});

test('a font whose files never load still switches: the HUD names it and the cells draw in the fallback fonts', async ({ page }) => {
  // Every request for VT323's files fails, so its face never loads; the switch waits at most three seconds.
  await page.route('**/*vt323*', (route) => route.abort());
  await open(page, 'app=counter&backend=canvas2d');
  await page.evaluate(() => window.__bijouWebGpu?.setFont('vt323'));
  const done = await waitFor(page, (current) => current.font === 'vt323' && current.presents > 0, 10_000);
  expect(done.problem).toBeNull();
  await expect(hud(page, 'font')).toHaveText('VT323');
  // The digit still has ink: the fallback fonts draw it.
  expect(ink(await cellPixels(page, COUNTER_DIGIT.col, COUNTER_DIGIT.row))).toBeGreaterThan(0);
  expect(await page.evaluate(() => [...document.fonts].filter((face) => face.family.replaceAll('"', '') === 'VT323').some((face) => face.status === 'loaded'))).toBe(false);
  expect(await page.evaluate(() => window.__bijouWebGpu?.failures())).toEqual([]);
});
