# Render and animate terminal fonts

Run `npm ci` and `npm run build` from the repository root. Use the specimens app to explore Google Fonts, or build your own character entrances and gradient sweeps with the motion APIs in `@flyingrobots/bijou-tui`.

- [Browse and customize a font specimen](#browse-and-customize-a-font-specimen)
- [Animate characters, words, or lines with SplitText](#animate-with-splittext)
- [Tween properties and sweep a gradient](#tween-properties-and-sweep-a-gradient)
- [Stagger a grid from the center](#stagger-a-grid-from-the-center)

## Browse and customize a font specimen

Run `npm run fonts:app -- --font "Risque"` to open Risque. The specimens app downloads faces as you browse. Use **/** to search, **← / →** to browse, or **F** to pick a random family. Use `npm run --silent fonts:app -- --list` to list family names.

![Risque specimen with the same phrase rendered at four sizes](../../assets/screenshots/mermaid-fonts/font-risque.png)

_Figure 1. Risque with custom specimen text and an added 26 px sample._

To recreate the specimen, press **E**, clear the existing text with **Ctrl+U**, type `Bijou in motion`, and press **Enter**. Press **A**, enter `26`, and press **Enter** again. Use **↑ / ↓** to scroll through the sizes. Custom sizes accept whole numbers from 16 to 96. The size label measures raster dots vertically, with four dot rows per terminal row. Specimens stay on one line. Widen the terminal or choose a smaller size if the right edge clips.

Press **B** for bold, **I** for italic, or **Shift+↑ / Shift+↓** to change weight. The available faces depend on the family. Press **C** to set a hex color or submit an empty value to restore the theme color. Press **X** for a random color. **1** plays the gradient sweep and **2** plays the center-out grid stagger.

## Animate with SplitText

Run `npm run fonts:animate` and press **1**, **2**, or **3** to try character, word, and line entrances. **Esc** restores the resting text. Resize the terminal to reflow the sample, or pass `-- --reduced-motion` to display it at rest.

### Lay out the text and animate a group

Use `SplitText.create()` with a string and a `RasterFont` that covers its characters. The result exposes `.chars`, `.words`, and `.lines`. Each target carries its text and resting bounds. The [font showcase adapter](../../examples/markdown-font/font-rasterizer.ts) prepares raster fonts from TrueType or OpenType files.

```ts
import { SplitText, splitTextMotion, type RasterFont } from '@flyingrobots/bijou-tui';

export function characterEntrance(font: RasterFont, columns: number) {
  const split = SplitText.create('Type in motion', {
    font,
    columns,
    size: 32,
    type: 'chars,words,lines',
  });

  const tween = splitTextMotion.from(split.chars, {
    x: 150,
    opacity: 0,
    duration: 0.7,
    ease: 'power4',
    stagger: 0.04,
  });

  return { split, tween };
}
```

_Listing 1. A staggered entrance from the right with a fixed resting layout._

Pass `{ rows, tween, time, mode: ctx.mode }` to `split.render()` to get a Surface. Accumulate elapsed seconds from Bijou pulse messages. Rendering at or after `tween.duration` produces the resting text. Use `tween.revert()` to release the targets and restore the resting frame immediately. On resize, recreate the split with the new column count. Calling `split.revert()` clears its exposed targets and leaves it renderable at rest.

### Coordinates and effects

Translations and the font line size use Braille dots. A terminal cell contains two dots across and four dots down. `rotation` turns around the center of each target by default. It also accepts a `'random(-80, 80)'` expression with a caller-supplied `random` function. Each angle is drawn once when the tween is created. `rotationX` projects each target around its horizontal axis. A `transformOrigin` such as `'50% 50% -32px'` sets the pivot percentages and optional depth in dots. The projection is orthographic. Opacity changes visible dot coverage.

Character targets follow grapheme clusters. Glyph placement uses the advances supplied by `RasterFont`. Words are whitespace-separated, visual lines wrap before words at the given width, and an overlong word can clip at the viewport edge. Explicit line breaks remain in the layout. Each tween normally targets one group, such as `.words`.

The `static` output mode and `reducedMotion: true` render the final pose. The `pipe` and `accessible` modes render plain text.

## Tween properties and sweep a gradient

Press **4** in `npm run fonts:animate` to sweep the active theme's brand gradient across the Braille text. `createGradient()` accepts RGB stops at normalized positions. `gradientSurface()` applies the sampled color to the visible glyphs on a copy of a Surface, retaining their dot patterns and backgrounds. Set `fit: 'ink'` to fit the gradient to the visible glyphs inside a padded Surface.

```ts
import type { Surface } from '@flyingrobots/bijou';
import { createGradient, gradientSurface, tween } from '@flyingrobots/bijou-tui';

const gradient = createGradient([
  { pos: 0, color: [64, 160, 255] },
  { pos: 0.5, color: [255, 80, 176] },
  { pos: 1, color: [64, 160, 255] },
]);

const sweep = tween.to([{ offset: 0 }], {
  props: { offset: 1 },
  duration: 1,
  repeat: 1,
  yoyo: true,
  ease: 'power1.inOut',
});

export function paintSweep(frame: Surface, elapsedSeconds: number) {
  const offset = sweep.sample(elapsedSeconds, 0, 'offset');
  return gradientSurface(frame, gradient, { axis: 'x', fit: 'ink', offset, wrap: true });
}
```

_Listing 2. A gradient moves forward and then reverses using an offset tween._

`tween.to()` takes one starting object per target and destination values under `props`. On each pulse, pass the accumulated seconds to `sample(time, index, key)` and apply the returned value. `duration` is the length of each pass per target. `repeat` counts additional passes, with `-1` for indefinite playback. `repeatDelay` adds a pause between passes. `yoyo` reverses every other pass. Use an easing such as `linear` or `power1.inOut`, or supply an easing function. Call `revert()` to sample starting values again.

The gradient samples each occupied terminal cell. A large letter such as a 96 px `q` spans many cells, so the color changes across the letter. The dots within one Braille cell share its foreground color. Matching the first and last color stops keeps a wrapped sweep continuous. Pass `noColor: ctx.theme.noColor` in an app that honors the current color settings.

## Stagger a grid from the center

Give each grid item a starting value and sample it by its row-major index. A grid of `[5, 13]` has five rows and thirteen columns. `from: 'center'` orders starts by distance from the grid center, and `amount` is the time in seconds between the first and last starts. A numeric stagger sets the delay in seconds between consecutive targets.

```ts
import { tween } from '@flyingrobots/bijou-tui';

const shrink = tween.to(Array.from({ length: 65 }, () => ({ scale: 1 })), {
  props: { scale: 0.1 },
  duration: 1,
  repeat: 1,
  yoyo: true,
  ease: 'power1.inOut',
  stagger: { grid: [5, 13], from: 'center', amount: 1 },
});

export function scaleAt(elapsedSeconds: number, row: number, column: number) {
  return shrink.sample(elapsedSeconds, row * 13 + column, 'scale');
}
```

_Listing 3. Sample a center-out scale tween for a single grid item._

See how the apps schedule and draw each frame in the [SplitText demo](../../examples/font-showcase/animate.ts) and [specimen effects](../../examples/font-showcase/specimen-effects.ts). The [screenshot gallery](../../assets/screenshots/mermaid-fonts/README.md) shows the sweep on a large specimen.
