# Mermaid and font showcase captures

These images come from live interactive runs of the demo commands. The running apps emitted terminal frames into a 154 × 43 pseudoterminal. The captures rasterize those frames using Menlo and the Braille dot patterns, so they show the terminal content without desktop chrome. The Mermaid and specimen frames use the dark DOGFOOD palette. The gradient animation uses the animation example’s default palette.

## Mermaid

![Mermaid Showcase title slide with an empty progress bar](mermaid-title.png)

_Figure 1. Opening slide at 1 of 35._

![Mermaid pie chart with colored Braille slices and a legend](mermaid-pie.png)

_Figure 2. Browser Share in the Mermaid showcase. The TypeScript listing is hidden._

![Mermaid XY chart with bars and a line for monthly throughput](mermaid-xy.png)

_Figure 3. Monthly Throughput combines bars and a line in the same terminal chart._

![Mermaid closing slide with a full progress bar and restart instructions](mermaid-end.png)

_Figure 4. Closing slide at 35 of 35._

Run `npm run mermaid:app`. Use **t** to toggle the TypeScript listing and **Enter** to start or restart.

## Font specimens and motion

![Bungee Hairline rendering GLYPH in a large Braille specimen](font-hairline.png)

_Figure 5. Bungee Hairline at 72 px._

![Risque specimen in four sizes with text and font controls](font-risque.png)

_Figure 6. Risque with a custom 26 px sample._

![Colored Braille lettering partway through a gradient sweep](font-gradient.png)

_Figure 7. A still during the gradient sweep in `npm run fonts:animate`._

Run `npm run fonts:app` to browse the catalog or see the [showcase guide](../../../docs/guides/mermaid-and-fonts.md) for controls.
