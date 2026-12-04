# Google Fonts Specimens

Run `npm run fonts:app` from the repository root to browse the live Google Fonts catalog, newest first. Each slide shows three labeled sizes. Specimens stay on one line at their selected size and clip at the right edge. The baseline and scale stay fixed as you edit. The app requests font files as you visit slides or change faces.

- **← / →** moves between families.
- **/** searches the catalog by name.
- **E** edits the specimen text live. **Ctrl+U** clears it, **Enter** applies it, and **Esc** cancels.
- **− / =** changes the specimen sizes.
- **Shift+↑ / Shift+↓** steps through available font weights. **B** toggles bold and **I** toggles italic when the family offers those faces.
- **C** edits the specimen color as a six-digit hex value. Clear the input and press **Enter** to use the theme color again.
- **Ctrl+T** switches light and dark.
- **F3** cycles theme families.
- **R** retries a font that could not be loaded.

Open a particular specimen with `npm run fonts:app -- --font "Bungee Hairline"`. Print the catalog with `npm run --silent fonts:app -- --list`.

Specimens use a 16-pixel minimum. The smallest sizes add letter spacing to keep neighboring Braille strokes apart.
