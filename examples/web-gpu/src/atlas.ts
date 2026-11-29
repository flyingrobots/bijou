import {
  createCanvasGlyphRasterizer, createGlyphAtlas, resolveCanvasGlyphEnvironment, watchGlyphAtlasEnvironment,
  type GlyphAtlas, type GlyphAtlasCssFont, type GlyphAtlasEnvironmentEvent, type GlyphAtlasEnvironmentWatcher,
} from '@flyingrobots/geordi-bijou-gpu';
import { cellCssFont, DEFAULT_CELL_FONT, loadCellFace, type CellFont } from './cell-fonts.js';

/** The default cell font, for the pages that offer no choice. */
export const SHOWCASE_FONT: GlyphAtlasCssFont = cellCssFont(DEFAULT_CELL_FONT);

/** Load the default cell face; see {@link loadCellFace}. */
export function loadShowcaseFace(): Promise<void> {
  return loadCellFace(DEFAULT_CELL_FONT);
}

/** One glyph atlas shared by every presenter the page creates. */
export interface ShowcaseAtlas {
  readonly atlas: GlyphAtlas;
  /** Physical pixels per cell, the `cellPx` a mount needs. */
  cellPx(): { readonly width: number; readonly height: number };
  /** The device pixel ratio the atlas was last resolved at. */
  dpr(): number;
  /** Invalidations from font arrival, DPR change or a manual reset, newest last. */
  readonly events: readonly GlyphAtlasEnvironmentEvent[];
  /** Start a new atlas generation, as the hostile-event control does. */
  reset(): void;
  /** The cell font the atlas draws with. */
  font(): CellFont;
  /**
   * Draw with another cell font from now on: the rasterizer takes it, the atlas
   * starts a new generation, and a later DPR change resolves it. The cell size is
   * unchanged. Glyphs already on screen stay until the next frame.
   */
  setFont(next: CellFont): void;
  dispose(): void;
}

/**
 * Build the atlas with Geordi's browser rasterizer and its font and DPR
 * watcher, drawing `initial`. `onMetricsChange` runs when a DPR change gives the
 * atlas a new cell size: a mount's `cellPx` is fixed, so the page mounts again.
 */
export function createShowcaseAtlas(onMetricsChange: () => void, initial: CellFont = DEFAULT_CELL_FONT): ShowcaseAtlas {
  let font = initial;
  const environment = resolveCanvasGlyphEnvironment(cellCssFont(font), window.devicePixelRatio);
  const rasterizer = createCanvasGlyphRasterizer({ font: environment.font });
  const atlas = createGlyphAtlas({ rasterizer, atlasCols: 64, atlasRows: 32, metrics: environment.metrics });
  const events: GlyphAtlasEnvironmentEvent[] = [];
  let dpr = environment.dpr;
  // The watcher resolves its font at each new DPR, so a font switch arms a new one.
  const watch = (): GlyphAtlasEnvironmentWatcher => watchGlyphAtlasEnvironment({
    atlas, rasterizer, font: cellCssFont(font),
    onInvalidate: (event) => {
      events.push(event);
      if (event.reason === 'dpr-change') {
        dpr = event.dpr;
        onMetricsChange();
      }
    },
  });
  let watcher = watch();
  return {
    atlas,
    cellPx: () => ({ width: atlas.metrics.cellPxW, height: atlas.metrics.cellPxH }),
    dpr: () => dpr,
    events,
    reset: () => { atlas.invalidate(undefined, 'manual'); },
    font: () => font,
    setFont: (next) => {
      font = next;
      const resolved = resolveCanvasGlyphEnvironment(cellCssFont(next), dpr);
      rasterizer.setFont(resolved.font);
      atlas.invalidate(resolved.metrics);
      watcher.dispose();
      watcher = watch();
    },
    dispose: () => { watcher.dispose(); },
  };
}
