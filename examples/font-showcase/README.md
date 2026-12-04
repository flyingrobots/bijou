# Google Fonts Specimens

Run `npm run fonts:app` from the repository root to browse the live Google Fonts catalog, newest first. Each slide starts with three labeled sizes. Specimens stay on one line at their selected size and clip at the right edge. The baseline and scale stay fixed as you edit. The app requests font files as you visit slides or change faces.

- **← / →** moves between families. **F** picks a random family.
- **X** picks a random specimen color.
- **A** adds a sample at any whole size from 16 to 96 px and scrolls to it. Use **↑ / ↓** or the mouse wheel to browse the samples.
- Click **Random font**, **Random color**, or **Add size** to run the same actions.
- **/** searches the catalog by name.
- **E** edits the specimen text live. **Ctrl+U** clears it, **Enter** applies it, and **Esc** cancels.
- **− / =** changes the specimen sizes.
- **Shift+↑ / Shift+↓** steps through available font weights. **B** toggles bold and **I** toggles italic when the family offers those faces.
- **C** edits the specimen color as a six-digit hex value. Clear the input and press **Enter** to use the theme color again.
- **Ctrl+T** switches light and dark.
- **F3** cycles theme families.
- **1** sweeps the theme's gradient across the visible Braille columns of each specimen. **2** shrinks and restores the specimens in a center-out grid stagger. The toolbar buttons replay either effect, and both return to the regular specimen when finished.
- **R** retries a font that could not be loaded.

Open a particular specimen with `npm run fonts:app -- --font "Bungee Hairline"`. Print the catalog with `npm run --silent fonts:app -- --list`.

Specimens use a 16-pixel minimum. The smallest sizes add letter spacing to keep neighboring Braille strokes apart.

## Text animation

Run `npm run fonts:animate` to try SplitText with the bundled Space Grotesk font. Press **1** for characters, **2** for words, **3** for lines, or **4** for a gradient sweep. The sample reflows when the terminal resizes. See the [Fonts guide](../../docs/guides/terminal-fonts.md#animate-with-splittext) for the API.
