import type { BijouCanvasBackend, BijouCanvasBackendChoice, MountedBijouCanvas } from '@flyingrobots/bijou-web';
import type { CellFont } from './cell-fonts.js';
import type { ShowcaseHost } from './handoff.js';
import type { HudState } from './hud.js';

/** One mounted app at a time, and every operation the HUD controls run on it. */
export interface ShowcaseSession {
  state(): Promise<HudState>;
  mountApp(id: string, backend?: BijouCanvasBackendChoice): Promise<void>;
  switchBackend(next: BijouCanvasBackend): Promise<void>;
  /** Stop the mount and present the same app, with its model, on the other host. */
  switchHost(next: ShowcaseHost): Promise<void>;
  /** Switch to the other host; does nothing for an app with no scene projection. */
  toggleHost(): Promise<void>;
  /** Lose the WebGL2 context with `WEBGL_lose_context`, then restore it. */
  loseContext(): Promise<void>;
  resetAtlas(): Promise<void>;
  /** Draw with another cell font. A canvas mount restarts on its backend with its model, so every cell redraws. */
  setFont(font: CellFont): Promise<void>;
  /** Mount the current app again on the current backend, as after a cell size change. */
  remount(): Promise<void>;
  /** Stop the mounted app; the mount removes its canvas and textarea. */
  unmount(): Promise<void>;
  /** The latest model of the mounted app. */
  model(): unknown;
  /** Every operation that failed, oldest first; a later mount does not clear it. */
  failures(): readonly string[];
  /** The physical cell size the current mount was created with. */
  cellPx(): { readonly width: number; readonly height: number };
  readonly handle: () => MountedBijouCanvas<unknown, HTMLCanvasElement> | undefined;
}
