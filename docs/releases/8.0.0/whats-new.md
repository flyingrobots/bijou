# What's New in Bijou 8.0.0

Status: prepared on `main`, not yet tagged or published. The
[stable acceptance packet](./stable-acceptance.md) records which release gates
remain. `8.0.0-rc.1` is the latest published version.

All workspace packages move to `8.0.0` together. Read the
[migration guide](./migration-guide.md) before upgrading from `7.2.0` or from the
release candidate.

## Two behaviour changes

### `NO_COLOR` is not a capability

`detectOutputMode()` no longer looks at `NO_COLOR`. The variable asks for no
colour; it never asked for no user interface. Before, a developer with
`NO_COLOR=1` in a shell profile lost the TUI: every Component lowered to its
single-frame form, and the quit confirmation stopped asking. Now they get a
monochrome TUI. Colour handling is unchanged: `NO_COLOR` still yields
`theme.noColor === true` and unstyled output.

### An unknown status key no longer looks cancelled

`ctx.status('typo')` used to fall back to `status.muted`, which carries
`strikethrough` in every shipped preset, so a mistyped key drew a line through
its text. It now falls back to `semantic.muted`, which is dim and nothing else.

## `extendTheme()` reaches every token group

`border` and `semantic` join `status`, `ui`, `gradient` and `surface`. The shipped
presets alias one colour across groups, so overriding only `status` used to leave
that colour on headings, cursors and borders.

## Themes and colour

- **Sapphire Noir.** `BIJOU_DARK` and `BIJOU_LIGHT` compile from one
  hue-anchored reference system. Graphite and ice lead dark mode; warm porcelain
  and sapphire ink lead light mode. Focus, warning, information, success and
  error stay distinct in truecolor, ANSI-256 and ANSI-16. Legacy vivid presets
  are unchanged.
- **Perceptual colour.** `@flyingrobots/bijou` exports sRGB, OKLAB and OKLCH
  conversion, gamut helpers, OKLAB distance, hue interpolation and
  `createSapphireReferencePalette()`.
- **Theme provenance.** Rule-authored presets keep their definitions when
  renamed, and token graphs report direct and transitive dependents. Theme Lab
  explains a token's rule, winner, rejected candidates and contrast.
- **Key-binding conflicts.** `findKeyBindingConflicts()` and
  `describeKeyBindingConflict()` in `@flyingrobots/bijou-tui` report which
  bindings claim the same key.

## Right-to-left layout

`BijouContext` and `createBijou()` accept `direction: 'ltr' | 'rtl'`.
`resolveDirection()`, `mirrorsLayout()` and the glyph helpers map logical edges
and directional glyphs. These Components mirror in `interactive` and `static`
output: `breadcrumb()`, `progressBar()`, `stepper()`, `paginator()`, `tree()`,
`enumeratedList()`, `accordion()`, and the border titles of `box()` and
`headerBox()`. `pipe` and `accessible` output keep logical order, and
left-to-right output is unchanged.

## Hosts that are not terminals

- `SurfacePresenter` in `@flyingrobots/bijou-tui` lets `run()` hand frames to a
  host instead of writing terminal bytes (`RunOptions.presenter`).
- `SemanticSceneApp` projects an app's model to a `ui-scene-ir/1` scene and maps
  declared actions back to messages.
- `@flyingrobots/bijou` lowers `ui-scene-ir/1` scenes to a browser element tree
  (`lowerUiSceneToBrowser()`) and compares the terminal and browser lowerings
  (`witnessUiSceneParity()`).
- `@flyingrobots/bijou-web` provides `createWebContext()`, `mountBijouCanvas()`
  (WebGPU, WebGL2 or canvas 2D), `mountBijouDom()` and
  `createWebInteractiveIO()`. It is a workspace package and **is not published to
  npm** in 8.0.0.
- `examples/web-gpu` is a showcase page and gallery that mounts DOGFOOD, the
  Components Library, the hero app, the soak bench and the fun demos. A browser
  suite drives it in Chrome.

## Text and fonts

`@flyingrobots/bijou-tui` exports immutable raster fonts, code-point text layout
and font-to-Surface rendering. `npm run markdown-font` renders Markdown headings
in real fonts, and the typography demo sets fonts and sizes per element.

## DOGFOOD and the Components Library

- DOGFOOD opens on a V8 title that rolls Jacquard 12 glyphs around a cylinder,
  with readable release facts in every lower mode.
- DOGFOOD defaults to a book-matched theme pair with dark and light shell modes.
- DOGFOOD is translated into French, Spanish and German. The translations are
  agent-drafted and awaiting review by native speakers.
- Docs pages have a contextual drawer (`i`) with variant and guide metadata.
- The Components Library (`npm run components`) is a slide deck: one section
  slide followed by its components, each with variant tabs, output-mode tabs and
  family guidance.
- `npm run audit:components` checks every variant for fit and contrast in every
  output mode and shell theme.
- The Guided flows family documents `guidedFlow()`.

## Packages and dependencies

- MCP validation moved to Zod 4. Tool names, input fields and output modes are
  unchanged; validation error wording may differ.
- The MCP SDK, `@hono/node-server` and other runtime floors were raised. The
  runtime dependency audit reports zero findings at every severity.
- Published option types state `| undefined` where callers pass it, so code
  compiled with `exactOptionalPropertyTypes` type-checks.

## Platform support

Bijou is developed on macOS and Linux and verified on Linux, on Node.js 20 and 22;
local tests also run in Linux containers, so macOS is not verified separately.
Windows is not supported at present: its CI lane is switched off
([#788](https://github.com/flyingrobots/bijou/issues/788)).

## Full list

[`docs/CHANGELOG.md`](../../CHANGELOG.md) lists every change, including the
`8.0.0-rc.1` entry.
