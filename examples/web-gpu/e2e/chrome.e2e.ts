import { expect, test, type Page } from '@playwright/test';
import { collectErrors, open, waitFor } from './support.js';

// The page chrome: a theme-book theme with a light, dark and system switch
// that persists, and a layout that uses the width from a phone to a wide screen.

const themeClass = (page: Page) => page.evaluate(() => {
  const list = document.documentElement.classList;
  return list.contains('dark') ? 'dark' : list.contains('light') ? 'light' : 'none';
});

async function chooseTheme(page: Page, name: 'Light' | 'Dark' | 'System'): Promise<void> {
  await page.getByRole('button', { name: 'Theme' }).click();
  await page.getByRole('menuitemradio', { name }).click();
  await expect(page.getByRole('menu')).toHaveCount(0);
}

test('the theme follows the system by default, switches to light or dark, and keeps the choice across a reload', async ({ page }) => {
  const errors = collectErrors(page);
  await page.emulateMedia({ colorScheme: 'dark' });
  await open(page, 'app=counter&backend=canvas2d');
  await expect.poll(() => themeClass(page)).toBe('dark');
  await page.emulateMedia({ colorScheme: 'light' });
  await expect.poll(() => themeClass(page)).toBe('light');
  const light = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await chooseTheme(page, 'Dark');
  await expect.poll(() => themeClass(page)).toBe('dark');
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(light);
  await page.reload();
  await waitFor(page, (current) => current.presents > 0);
  await expect.poll(() => themeClass(page)).toBe('dark');
  await page.getByRole('button', { name: 'Theme' }).click();
  await expect(page.getByRole('menuitemradio', { name: 'Dark' })).toHaveAttribute('aria-checked', 'true');
  await page.keyboard.press('Escape');

  await chooseTheme(page, 'System');
  await expect.poll(() => themeClass(page)).toBe('light');
  await page.reload();
  await expect.poll(() => themeClass(page)).toBe('light');
  expect(errors).toEqual([]);
});

test('with no WebGPU adapter and no WebGL2 context the fallback reasons are shown in an alert', async ({ page }) => {
  const errors = collectErrors(page);
  await page.addInitScript(() => {
    Reflect.deleteProperty(Navigator.prototype, 'gpu');
    const original: unknown = Object.getOwnPropertyDescriptor(HTMLCanvasElement.prototype, 'getContext')?.value;
    if (typeof original !== 'function') throw new Error('HTMLCanvasElement has no getContext');
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      configurable: true,
      value(this: HTMLCanvasElement, type: string, options?: unknown): unknown {
        return type === 'webgl2' ? null : Reflect.apply(original, this, [type, options]);
      },
    });
  });
  await open(page, 'app=counter&backend=auto');
  const alert = page.locator('[data-fallback]');
  await expect(alert).toHaveAttribute('data-slot', 'alert');
  await expect(alert.locator('[data-fallback-reason="webgpu"]')).toContainText('WebGPU: GEORDI_E_BIJOU_BACKEND_UNAVAILABLE');
  await expect(alert.locator('[data-fallback-reason="webgl2"]')).toContainText('WebGL2: GEORDI_E_BIJOU_BACKEND_UNAVAILABLE');
  expect(errors).toEqual([]);
});

test('the cells and the monospace chrome use the bundled JetBrains Mono, and the page fetches nothing from another origin', async ({ page }) => {
  const errors = collectErrors(page);
  const foreign: string[] = [];
  page.on('request', (request) => {
    const url = new URL(request.url());
    if (url.protocol.startsWith('http') && url.hostname !== '127.0.0.1') foreign.push(request.url());
  });
  await open(page, 'app=counter&backend=canvas2d');
  // The mount waits for the face, so it is loaded in both weights the cells draw before the first frame.
  // `document.fonts.check()` is also true when no such face is declared, so read the declared faces' status.
  const faces = await page.evaluate(() => [...document.fonts]
    .filter((face) => face.family.replaceAll('"', '') === 'JetBrains Mono Variable' && face.style === 'normal')
    .map((face) => face.status));
  expect(faces).toContain('loaded');
  const hudFamily = await page.locator('[data-hud="backend"]').evaluate((cell) => getComputedStyle(cell).fontFamily);
  expect(hudFamily).toMatch(/^"?JetBrains Mono Variable"?,/u);
  expect(foreign).toEqual([]);
  expect(errors).toEqual([]);
});
