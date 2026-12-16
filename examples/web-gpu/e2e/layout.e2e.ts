import { expect, test, type Page } from '@playwright/test';
import { collectErrors, open, waitFor } from './support.js';

// The showcase page's layout: one column on a phone; from lg the window, with no page scroll, the Surface
// filling it beside one panel of Controls, HUD and Keys (flyingrobots/bijou#1008).

interface Box { x: number; y: number; width: number; height: number }
/** The chrome's GSAP entrance has finished: no card still carries the timeline's transform. */
async function settled(page: Page): Promise<void> {
  await page.waitForFunction(() => [...document.querySelectorAll('[data-motion]')].every((card) => getComputedStyle(card).transform === 'none'));
}
async function region(page: Page, name: string): Promise<Box> {
  await settled(page);
  const box = await page.locator(`[data-region="${name}"]`).boundingBox();
  if (box === null) throw new Error(`the ${name} region has no box`);
  return box;
}
const noHorizontalScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);

test('at phone width the regions stack in one column with no horizontal scroll, and the grid fits the canvas', async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 390, height: 844 });
  const current = await open(page, 'app=counter&backend=canvas2d');
  expect(await noHorizontalScroll(page)).toBe(true);
  const surface = await region(page, 'surface');
  const panel = await region(page, 'panel');
  const controls = await region(page, 'controls');
  const hud = await region(page, 'hud');
  // The panel stacks under the Surface, its sections inside it.
  expect(panel.y).toBeGreaterThanOrEqual(surface.y + surface.height);
  expect(Math.abs(panel.x - surface.x)).toBeLessThan(1);
  expect(controls.y).toBeGreaterThanOrEqual(panel.y);
  expect(hud.y).toBeGreaterThanOrEqual(controls.y + controls.height);
  const box = await page.locator('#surface canvas').boundingBox();
  if (box === null || current.grid === null) throw new Error('nothing is mounted');
  expect(current.grid.cols).toBe(Math.floor(Math.round(box.width * current.dpr) / current.cellPx.width));
  expect(errors).toEqual([]);
});

for (const [width, height] of [[1440, 900], [1920, 1080], [2560, 1440]] as const) {
  test(`at ${String(width)} × ${String(height)} the page fits the window: the Surface fills it beside one panel of Controls, HUD and Keys, and nothing scrolls`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.setViewportSize({ width, height });
    const current = await open(page, 'app=counter&backend=canvas2d');
    await settled(page);
    expect(await page.evaluate(() => ({
      vertical: document.documentElement.scrollHeight <= window.innerHeight,
      horizontal: document.documentElement.scrollWidth <= window.innerWidth,
    }))).toEqual({ vertical: true, horizontal: true });
    const surface = await region(page, 'surface');
    const panel = await region(page, 'panel');
    expect(panel.x).toBeGreaterThanOrEqual(surface.x + surface.width);
    expect(Math.abs(panel.y - surface.y)).toBeLessThan(1);
    // Controls, HUD and Keys stack inside the panel, which holds them without scrolling.
    const [controls, hud, keys] = [await region(page, 'controls'), await region(page, 'hud'), await region(page, 'keys')];
    for (const section of [controls, hud, keys]) {
      expect(section.x).toBeGreaterThanOrEqual(panel.x - 1);
      expect(section.x + section.width).toBeLessThanOrEqual(panel.x + panel.width + 1);
    }
    expect(hud.y).toBeGreaterThanOrEqual(controls.y + controls.height);
    expect(keys.y).toBeGreaterThanOrEqual(hud.y + hud.height);
    expect(await page.locator('[data-region="panel"]').evaluate((element) => element.scrollHeight <= element.clientHeight)).toBe(true);
    // The canvas takes the Surface card's space, and the grid fills the canvas.
    const box = await page.locator('#surface canvas').boundingBox();
    if (box === null || current.grid === null) throw new Error('nothing is mounted');
    expect(box.height).toBeGreaterThan(height * 0.6);
    expect(current.grid.cols).toBe(Math.floor(Math.round(box.width * current.dpr) / current.cellPx.width));
    expect(current.grid.rows).toBe(Math.floor(Math.round(box.height * current.dpr) / current.cellPx.height));
    expect(errors).toEqual([]);
  });
}


test('at 1280 × 800 the Space leader badge appears without resizing the canvas or its grid', async ({ page }) => {
  const errors = collectErrors(page);
  await page.setViewportSize({ width: 1280, height: 800 });
  const before = await open(page, 'app=counter&backend=canvas2d');
  await settled(page);
  const box = await page.locator('#surface canvas').boundingBox();
  // Focus in the chrome, not the Surface, so Space arms the leader.
  await page.evaluate(() => { if (document.activeElement instanceof HTMLElement) document.activeElement.blur(); });
  await page.keyboard.press(' ');
  await expect(page.getByText('then a key')).toBeVisible();
  expect(await page.locator('#surface canvas').boundingBox()).toEqual(box);
  const during = await waitFor(page, (current) => current.presents >= before.presents);
  expect(during.grid).toEqual(before.grid);
  await page.keyboard.press('Escape');
  expect(errors).toEqual([]);
});
