import type { BijouCanvasBackend, BijouCanvasBackendChoice } from '@flyingrobots/bijou-web';
import { createShowcaseAtlas } from './atlas.js';
import { cellFontById, loadCellFace, type CellFont } from './cell-fonts.js';
import { createShowcasePresenters } from './presenters.js';
import { installProbe } from './probe.js';
import { describeProblem } from './problems.js';
import { createShowcaseSession, type ShowcaseSession } from './session.js';
import type { ShowcaseStore } from './showcase-store.js';

export const BACKENDS: readonly BijouCanvasBackend[] = ['webgpu', 'webgl2', 'canvas2d'];
export const BACKEND_LABELS: Record<BijouCanvasBackend, string> = { webgpu: 'WebGPU', webgl2: 'WebGL2', canvas2d: 'Canvas 2D' };

/** `?app=counter&backend=webgl2&font=vt323` choose the first mount; app and backend default as shown, the font to JetBrains Mono. */
function initialChoice(): { readonly app: string; readonly backend: BijouCanvasBackendChoice; readonly font: CellFont } {
  const params = new URLSearchParams(window.location.search);
  const app = params.get('app') ?? 'counter';
  const requested = params.get('backend');
  const backend = BACKENDS.find((name) => name === requested) ?? 'auto';
  return { app, backend, font: cellFontById(params.get('font')) };
}

async function start(container: HTMLElement, store: ShowcaseStore): Promise<void> {
  const late: { session?: ShowcaseSession } = {};
  const choice = initialChoice();
  // A new device pixel ratio changes the cell size, which a mount fixes: mount again.
  const atlas = createShowcaseAtlas(() => { void late.session?.remount(); }, choice.font);
  const presenters = createShowcasePresenters(atlas.atlas);
  const session = createShowcaseSession(container, atlas, presenters);
  late.session = session;
  store.update({ session });
  installProbe(session);
  await loadCellFace(choice.font);
  await session.mountApp(choice.app, choice.backend);
  const refresh = async (): Promise<void> => {
    store.update({ hud: await session.state() });
  };
  // A failed refresh is shown, not left as an unhandled rejection; the next one clears it. The
  // first refresh goes through the same handler, so a failure there does not stop the polling.
  const tick = (): Promise<void> => refresh().then(() => {
    if (store.snapshot().error !== null) store.update({ error: null });
  }, (error: unknown) => { store.update({ error: `HUD refresh: ${describeProblem(error)}` }); });
  await tick();
  window.setInterval(() => { void tick(); }, 200);
}

/** Start the showcase on the Surface container the chrome rendered. */
export function bootShowcase(container: HTMLElement, store: ShowcaseStore): void {
  start(container, store).catch((error: unknown) => {
    window.__bijouWebGpuError = describeProblem(error);
    store.update({ error: window.__bijouWebGpuError });
  });
}
