# Explore Mermaid diagrams and terminal fonts

The Mermaid and Google Fonts showcases let you inspect diagrams, font specimens, and motion in the terminal. From the repository root, run `npm ci` and `npm run build` before launching the examples.

## Mermaid showcase

Run `npm run mermaid:app`. Press **Enter** to start, **← / →** to browse, or **/** to find a diagram by name. The top bar counts the entire deck, including the opening and closing slides. At the closing slide, **Enter** returns to the title.

![Mermaid pie chart with colored Braille slices, a Risque title, and a progress bar](../../assets/screenshots/mermaid-fonts/mermaid-pie.png)

_Figure 1. Browser Share in the Mermaid showcase with the TypeScript listing hidden._

Press **t** to hide or show the TypeScript listing. It includes the displayed diagram's Mermaid source and the renderer options used by that slide. The diagram, accent-colored Risque heading, and visible listing center together when they fit. If the slide is taller than the window, scroll with **↑ / ↓**.

Press **F3** to cycle theme families, **Ctrl+T** to switch light and dark, or **F2** to open Settings. To skip the dissolve transitions, run `npm run mermaid:app -- --reduced-motion`.

## Google Fonts specimens

Run `npm run fonts:app` to browse the Google Fonts catalog, or run `npm run fonts:app -- --font "Risque"` to start at a specific family. Font files load as you browse. Use **/** to search and **F** to pick a random family.

![Risque specimen with the same phrase rendered at four sizes](../../assets/screenshots/mermaid-fonts/font-risque.png)

_Figure 2. Risque with custom specimen text and an added 26 px sample._

Press **E** to edit the text live. **A** adds an exact sample size from 16 to 96 px, measured in raster dots. **↑ / ↓** scrolls through the samples. Use **B**, **I**, and **Shift+↑ / Shift+↓** to try weights and styles the family provides. **C** sets a hex color, and **X** picks a random color. The text stays on one line and clips at the viewport edge.

Press **1** to sweep the theme gradient across the occupied Braille columns or **2** to play the center-out grid stagger. For per-character, word, and line entrances, run `npm run fonts:animate`. See the [SplitText, gradients, and tween guide](split-text.md) for the APIs and [the showcase gallery](../../assets/screenshots/mermaid-fonts/README.md) for more captures.

## Refresh the TypeScript highlighting

Graft generates syntax spans for the Mermaid examples. The showcase reads the checked-in spans and applies the current theme at render time. After editing a displayed snippet, regenerate the spans with the pinned Graft tool outside the offline test lane.

```sh
npm exec --yes --package=@flyingrobots/graft@0.14.0 -c \
  'node --import tsx packages/bijou-mermaid/examples/generate-showcase-syntax.mjs "$(command -v graft)"'
```

_Listing 1. Regenerate the showcase’s TypeScript syntax spans._
