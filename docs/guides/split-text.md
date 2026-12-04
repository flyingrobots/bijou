# Animate terminal text with SplitText

Run `npm run fonts:animate` and press **1**, **2**, or **3** to try character, word, and line entrances. **Esc** restores the resting text. Resize the terminal to reflow the sample, or pass `-- --reduced-motion` to display it at rest.

## Animate a group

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

## Coordinates and effects

Translations and the font line size use Braille dots. A terminal cell contains two dots across and four dots down. `rotation` turns around the center of each target by default. It also accepts a `'random(-80, 80)'` expression with a caller-supplied `random` function. Each angle is drawn once when the tween is created. `rotationX` projects each target around its horizontal axis. A `transformOrigin` such as `'50% 50% -32px'` sets the pivot percentages and optional depth in dots. The projection is orthographic. Opacity changes visible dot coverage.

Character targets follow grapheme clusters. Glyph placement uses the advances supplied by `RasterFont`. Words are whitespace-separated, visual lines wrap before words at the given width, and an overlong word can clip at the viewport edge. Explicit line breaks remain in the layout. Each tween normally targets one group, such as `.words`.

The `static` output mode and `reducedMotion: true` render the final pose. The `pipe` and `accessible` modes render plain text.

## Sweep a gradient across the letters

Press **4** in `npm run fonts:animate` to sweep the active theme's brand gradient across the Braille text. `createGradient()` accepts RGB stops at normalized positions. `gradientSurface()` applies the sampled color to the visible glyphs on a copy of a Surface, retaining their dot patterns and backgrounds. Set `fit: 'ink'` to fit the gradient to the visible glyphs inside a padded Surface.

```ts
import { createGradient, gradientSurface, tween } from '@flyingrobots/bijou-tui';

const gradient = createGradient([
  { pos: 0, color: [64, 160, 255] },
  { pos: 1, color: [255, 80, 176] },
]);

const sweep = tween.to([{ offset: 0 }], {
  props: { offset: 1 },
  duration: 1,
  repeat: 1,
  yoyo: true,
  ease: 'power1.inOut',
});

const offset = sweep.sample(elapsedSeconds, 0, 'offset');
const colored = gradientSurface(frame, gradient, { offset, wrap: true });
```

_Listing 2. A gradient moves forward and then reverses using an offset tween._

`tween.to()` takes starting property values per target and destination values under `props`. Sample a property by elapsed seconds, target index, and name. Use a numeric `stagger` for a delay between targets, or `stagger: { grid: [5, 13], from: 'center', amount: 1 }` to spread start times outward across a row-major grid. `repeat` counts additional passes, and `-1` repeats indefinitely. `repeatDelay` adds a pause between passes. Call `revert()` to sample the starting values again.
