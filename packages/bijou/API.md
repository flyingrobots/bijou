# API Reference — @flyingrobots/bijou

This page lists the public exports of `@flyingrobots/bijou` by area, with
their signatures. Related exports are grouped, and each `*Options` type is
named rather than repeated. For guidance on choosing a Component, read
[README.md](./README.md) and [GUIDE.md](./GUIDE.md); for rendering doctrine,
themes, and testing contracts, read [ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md).

Every Component that takes `options` accepts `ctx?: BijouContext`. Without
it, the Component uses `getDefaultContext()`. Options that extend
`BijouNodeOptions` also accept `id`, `class`, `overflow` (`'wrap'` or
`'truncate'`), and `direction` (`'ltr'` or `'rtl'`).

## Entry points

| Import path | Contents |
| :--- | :--- |
| `@flyingrobots/bijou` | Everything on this page except the `/perf` codec and the test adapters. |
| `@flyingrobots/bijou/viz` | The [data visualization](#data-visualization) exports alone. |
| `@flyingrobots/bijou/perf` | The [packed cell codec](#packed-cell-codec-perf). |
| `@flyingrobots/bijou/adapters/test` | The [test adapters](#test-adapters-adapterstest). |

## Context and ports

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `createBijou` | `(options: CreateBijouOptions) => BijouContext` | Builds a context from `runtime`, `io`, and `style` ports. Optional: `clock`, `theme`, `presets`, `envVar`, `colorScheme`, `direction`. See [ARCHITECTURE.md](./ARCHITECTURE.md#theme-engine) for theme selection. |
| `getDefaultContext` | `() => BijouContext` | Returns the default context. Throws when none is set and no initializer is registered. |
| `setDefaultContext` | `(ctx: BijouContext) => void` | Sets the default context. |
| `setDefaultContextInitializer` | `(init: (() => BijouContext) \| null) => void` | Registers a function that builds the default context on first use. |
| `resolveCtx` / `resolveSafeCtx` | `(ctx?: BijouContext) => BijouContext` / `BijouContext \| undefined` | Returns `ctx`, or the default context. The safe form returns `undefined` instead of throwing. |
| `cloneContextWithTheme` / `cloneContextWithResolvedTheme` | `(ctx, theme: Theme \| ResolvedTheme) => BijouContext` | Returns a new context with a different theme; the original is unchanged. |
| `observeTheme` | `(ctx, handler: (change: ThemeChange) => void) => ThemeObservation` | Calls `handler` when the context's token graph changes. `ThemeChange` has `ctx`, `path`, and `fullReload`. Call `dispose()` to stop. |
| `systemClock` | `() => ClockPort` | The host clock: `Date.now()` and the global timers. |
| `resolveClock` | `(value?: ClockPort \| { clock?: ClockPort }) => ClockPort` | Returns the given clock, the context's clock, or `systemClock()`. |
| `sleep` / `defer` | `(clock, ms) => Promise<void>` / `(clock) => Promise<void>` | Waits `ms` milliseconds, or one microtask, on the given clock. |
| `decodeRawKeyInput` | `(raw: string) => KeyInputMsg \| null` | Decodes one raw terminal key sequence into `{ key, ctrl, alt, shift, text? }`. |
| `decodeRawKeySequence` | `(raw: string) => KeyInputMsg[]` | Decodes a chunk that may hold several key sequences. |
| `readRuntimeViewport` | `(runtime: RuntimePort) => RuntimeViewport` | Reads sanitized `columns` and `rows`. |
| `installRuntimeViewportOverlay` | `(host: { runtime: RuntimePort }) => RuntimePort` | Wraps the host's runtime so its viewport can be updated in place. |
| `updateRuntimeViewport` | `(runtime, columns, rows) => RuntimeViewport` | Writes a new viewport size to an overlaid runtime. |
| `sanitizeRuntimeDimension` | `(value: number) => number` | Normalizes one runtime dimension. |
| `sanitizePositiveInt`, `sanitizeNonNegativeInt`, `sanitizeOptionalPositiveInt`, `sanitizeOptionalNonNegativeInt` | `(value: number \| undefined, fallback?) => number` | Floors and clamps a numeric option. The required forms default to `1` and `0`; the optional forms return `undefined` for invalid input. |

Port types: `RuntimePort`, `WritePort`, `QueryPort`, `InteractivePort`,
`FilePort`, `IOPort`, `ClockPort`, `StylePort`, `RawInputHandle`,
`TimerHandle`, `KeyInputMsg`, and `BijouContext`. Their members are listed in
[ARCHITECTURE.md](./ARCHITECTURE.md#ports).

## Output modes and detection

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `detectOutputMode` | `(runtime: RuntimePort) => OutputMode` | `accessible` when `BIJOU_ACCESSIBLE=1`; `pipe` when `TERM=dumb` or stdout is not a TTY; `static` when `CI` is set; otherwise `interactive`. Checked in that order. |
| `detectColorScheme` | `(runtime: RuntimePort) => 'light' \| 'dark'` | Reads the background index from `COLORFGBG`: `7` or higher is light. Missing or unparsable values are dark. |
| `isNoColor` | `(runtime: RuntimePort) => boolean` | True when `NO_COLOR` is set to any value. |
| `renderByMode` | `<I, O>(mode, map: ModeMap<I, O>, options: I) => O` | Calls the handler for `mode`. A missing `interactive` or `static` handler falls back to the other visual mode, then `pipe`, then `accessible`; a missing `pipe` or `accessible` handler falls back to the other, then to the visual modes. |

## Components

String-first Components return a themed string. `*Surface` companions, and
Components marked Surface, return a `Surface` for composition. See
[GUIDE.md](./GUIDE.md#components-string-vs-surface) for the naming rule.

### Containment, dividers, and status

| Export | Signature | Notes |
| :--- | :--- | :--- |
| `box` / `boxSurface` | `(content, options?: BoxOptions) => string` / `Surface` | Options: `title`, `padding`, `width`, `borderToken`, `bgToken`, `fillChar`. `pipe` and `accessible` return the content unboxed. `boxSurface` also accepts a `Surface` as content. |
| `headerBox` / `headerBoxSurface` | `(label, options?: HeaderBoxOptions) => string` / `Surface` | A box with a label and an optional muted `detail`. |
| `separator` / `separatorSurface` | `(options?: SeparatorOptions) => string` / `Surface` | Options: `label`, `width`, `borderToken`. |
| `badge` | `(text, options?: BadgeOptions) => Surface` | Surface. `variant` is a status key, `'accent'`, or `'primary'`; it defaults to `'info'`. `pipe` renders `[text]`. |
| `alert` / `alertSurface` | `(message, options?: AlertOptions) => string` / `Surface` | `variant`: `'success'`, `'error'`, `'warning'`, or `'info'`. |
| `kbd` | `(key, options?: KbdOptions) => string` | A key cap. |
| `skeleton` | `(options?: SkeletonOptions) => string` | A loading placeholder. Options: `width`, `lines`. |
| `log` | `(level, message, options?: LogOptions) => string` | `level`: `'debug'`, `'info'`, `'warn'`, `'error'`, or `'fatal'`. Options: `timestamp`, `prefix`. |
| `hyperlink` | `(text, url, options?: HyperlinkOptions) => string` | An OSC 8 terminal link. Where links are unavailable, `fallback` selects `'url'`, `'text'`, or `'both'` (default). |
| `constrain` | `(content, options?: ConstrainOptions) => string` | Clips to `maxWidth` and `maxHeight` with `ellipsis` (default `…`) in `interactive` and `static`; passes content through in `pipe` and `accessible`. `maxWidth` is a maximum and lines are not padded. |
| `markdown` | `(source, options?: MarkdownOptions) => string` | Renders Markdown with mode-aware fallbacks. Option: `width`. |

### Data and hierarchy

| Export | Signature | Notes |
| :--- | :--- | :--- |
| `table` / `tableSurface` | `(options: TableOptions) => string` / `Surface`, or `(columns, rows, ctx?)` | Options: `columns`, `rows`, `layout` (`'auto'` or `'intrinsic'`), `variant`, `pipeFormat`, `width`, `maxWidth`, `columnGap`, `wrap`, and token overrides. `tableSurface` cells may be strings or Surfaces. |
| `tree` | `(nodes: TreeNode[], options?) => string` | `TreeNode` is `{ label, children? }`. |
| `timeline` | `(events: TimelineEvent[], options?) => string` | `TimelineEvent` is `{ label, description?, status? }`. |
| `accordion` | `(sections: AccordionSection[], options?) => string` | `AccordionSection` is `{ title, content, expanded? }`. |
| `enumeratedList` | `(items: readonly string[], options?) => string` | `style`: `'arabic'`, `'alpha'`, `'roman'`, `'bullet'`, `'dash'`, or `'none'`. Options: `indent`, `start`. |
| `dag` | `(input: DagNode[] \| SlicedDagSource, options?: DagOptions) => string` | A directed graph. `DagOptions.direction` is `'down'` or `'right'`; `edgeStyle` is `'single'`, `'heavy'`, `'double'`, or `'dashed'`; `nodeStyle` is `'box'` or `'compact'`. Other options: `highlightPath`, `selectedId`, `nodeWidth`, `maxWidth`, tokens. |
| `dagLayout` | `(input, options?) => DagLayout` | The node positions `dag()` would draw, without rendering. |
| `dagSlice` | `(source: DagSource, focus: string, opts?: DagSliceOptions) => SlicedDagSource` | A bounded neighborhood of `focus`. `opts.direction`: `'ancestors'`, `'descendants'`, or `'both'`. |
| `arraySource`, `isDagSource`, `isSlicedDagSource` | `(nodes: DagNode[]) => SlicedDagSource`, guards | Wraps an array as a DAG source, and checks values. |
| `dagStats` | `(input: DagNode[] \| SlicedDagSource) => DagStats` | Graph statistics. |
| `inspector` | `(options: InspectorOptions) => string` | A side-panel summary: `title`, `currentValue`, `supportingText`, `sections`, `chrome` (`'boxed'` or `'none'`). |
| `explainability` | `(options: ExplainabilityOptions) => string` | A recommendation with `source`, `rationale`, `evidence`, `confidence`, `governance`, and `nextAction`. |
| `guidedFlow` | `(options: GuidedFlowOptions) => string` | Multi-step assistance with `steps`, `sections`, and one `nextAction`. |
| `preferenceListSurface` / `preferenceRowSurface` | `(sections \| row, options: { width, selectedRowId? \| selected?, theme? }) => Surface` | Surface. A settings list. A `PreferenceRow` has `id`, `label`, `description?`, `valueLabel?`, `kind?` (`'toggle'`, `'choice'`, `'info'`, `'action'`), `checked?`, and `enabled?`. |
| `preparePreferenceRow`, `preparePreferenceSections`, `resolvePreferenceRowLayout` | `(row) => PreparedPreferenceRow`, `(sections) => …`, `(row, width) => PreferenceRowLayout` | Precompute row text once, and measure a row's layout at a width. |

### Navigation and progress

| Export | Signature | Notes |
| :--- | :--- | :--- |
| `tabs` | `(items: TabItem[], options: TabsOptions) => string` | `options.active` is the active index. `TabItem` is `{ label, badge? }`. |
| `breadcrumb` | `(items: string[], options?) => string` | Option: `separator`. |
| `paginator` | `(options: PaginatorOptions) => string` | `current`, `total`, and `style` (`'dots'` or `'text'`). |
| `stepper` | `(steps: StepperStep[], options: StepperOptions) => string` | `options.current` is the current step index. |
| `progressBar` | `(percent, options?: ProgressBarOptions) => string` | Options: `width`, `filled`, `empty`, `gradient`, `filledToken`, `filledEndToken`. |
| `createProgressBar` / `createAnimatedProgressBar` | `(options?) => ProgressBarController` | A live bar written through the context's IO port. The controller has `start()`, `update(pct)`, and `stop(finalMessage?)`. The animated form interpolates between values. |
| `spinnerFrame` | `(tick, options?: SpinnerOptions) => string` | One spinner frame. Options: `frames`, `label`, `interval`. |
| `createSpinner` | `(options?) => SpinnerController` | A live spinner with `start()`, `update(label)`, and `stop(finalMessage?)`. |
| `timer` | `(ms, options?: TimerOptions) => string` | A static elapsed-time string. Options: `showHours`, `showMs`, `label`. |
| `createTimer` / `createStopwatch` | `(options) => TimerController` | A live countdown, or a stopwatch counting up from zero. |
| `sparkline` | `(values: readonly number[], options?) => string` | Options: `width`, `min`, `max`. |
| `brailleChartSurface` | `(values, options: BrailleChartOptions) => Surface` | Surface. A filled area chart in Braille cells. |
| `statsPanelSurface` | `(entries: StatsPanelEntry[], options) => Surface` | Surface. A bordered panel of aligned key-value rows. |
| `perfOverlaySurface` | `(stats: PerfOverlayStats, options?) => Surface` | Surface. A prebuilt performance overlay. |

### Logos and cursor

| Export | Signature | Notes |
| :--- | :--- | :--- |
| `selectLogoSize` | `(cols, rows) => 'small' \| 'medium' \| 'large'` | Picks a logo tier for the terminal size. |
| `loadRandomLogo` | `(logosDir, family, size, constraints?, options?) => LogoResult` | Reads a random `.txt` logo through the IO port of `options.ctx` (or the default context), falling back through smaller tiers and then to `fallbackText` (default `BIJOU`). `options.random` makes the choice deterministic. |
| `cursorGuard` | `(io: WritePort) => CursorGuard` | The shared cursor-visibility guard for an IO port. |
| `withHiddenCursor` | `(io, fn) => T \| Promise<T>` | Runs `fn` with the cursor hidden and restores it in a `finally`. |
| `HIDE_CURSOR`, `SHOW_CURSOR`, `CLEAR_LINE_RETURN` | `string` | ANSI control sequences. |

## Prompts

Prompts write through `ctx.io`. In `interactive` mode with TTY stdin and
stdout they use keyboard navigation; otherwise they fall back to line-based
questions through `io.question()` (for example, a numbered list for `select`).
Each field takes `title`, and optionally `defaultValue`, `required`, and
`validate`.

| Export | Signature |
| :--- | :--- |
| `input` | `(options: InputOptions) => Promise<string>` |
| `textarea` | `(options: TextareaOptions) => Promise<string>` |
| `select` | `<T>(options: SelectFieldOptions<T> & { ctx? }) => Promise<T>` — throws when `options` is empty |
| `filter` | `<T>(options: FilterOptions<T>) => Promise<T>` |
| `multiselect` | `<T>(options: SelectFieldOptions<T> & { ctx?, defaultValues? }) => Promise<T[]>` |
| `confirm` | `(options: ConfirmFieldOptions & { ctx? }) => Promise<boolean>` |
| `note` | `(options: { message, title?, ctx? }) => Promise<void>` |
| `group` | `<T>(fields: { [K in keyof T]: () => Promise<T[K]> }) => Promise<{ values: T; cancelled: boolean }>` |
| `wizard` | `<T>(options: WizardOptions<T>) => Promise<{ values: T; cancelled: boolean }>` — runs steps in order, passing the values collected so far |

Illustrative:

```ts
import { confirm, select } from '@flyingrobots/bijou';

const env = await select({
  title: 'Deploy target',
  options: [
    { label: 'Staging', value: 'staging' },
    { label: 'Production', value: 'production' },
  ],
});
const ok = await confirm({ title: `Deploy to ${env}?`, defaultValue: false });
```

## Text

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `graphemeWidth` | `(str: string) => number` | Display width of a string in terminal cells. |
| `graphemeClusterWidth` | `(grapheme: string) => number` | Width of one grapheme cluster. |
| `segmentGraphemes` | `(str: string) => string[]` | Splits a string into grapheme clusters. |
| `isWideChar` | `(cp: number) => boolean` | True when a code point takes two cells. |
| `wrapToWidth` | `(str, maxWidth) => string[]` | Wraps to a width, keeping ANSI styling. |
| `prepareWrappedText` / `wrapPreparedTextToWidth` | `(text) => PreparedWrappedText` / `(prepared, maxWidth) => string[]` | Measures text once, then wraps it at several widths. |
| `clipToWidth` | `(str, maxWidth) => string` | Clips to a width, keeping ANSI escapes. |
| `stripAnsi` | `(str) => string` | Removes ANSI SGR sequences. `ANSI_SGR_RE` and `ANSI_CONTROL_SEQUENCE_RE` are the patterns. |
| `sanitizeTerminalText` | `(str, options?) => string` | Removes control sequences from raw terminal text before it becomes cells. |
| `sanitizePlainTerminalText` | `(str, options?) => string` | The default boundary for untrusted plain text. |
| `forceTextPresentation` | `(icon: string) => string` | Appends `TEXT_PRESENTATION_SELECTOR` (U+FE0E) so an icon draws as text. |

The cell-width policy for East Asian text is in
[East Asian text width](../../docs/topics/text-width/README.md).

## Surfaces and rendering

`Surface` is a grid of `Cell` values (`char`, `fg`, `bg`, `fgRGB`, `bgRGB`,
`modifiers`, `empty`, `opacity`). Its methods are `get`, `set`, `setRGB`,
`fill`, `blit`, `transform`, `getRow`, `setRow`, `clear`, and `clone`; most
take an optional `CellMask` that selects which channels to read or write.
`PackedSurface` adds a byte `buffer`, a `sideTable` for multi-unit glyphs, and
dirty tracking.

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `createSurface` | `(width, height, fill?: Cell) => PackedSurface` | A new Surface. |
| `isPackedSurface` | `(surface) => surface is PackedSurface` | Checks for a byte buffer. |
| `stringToSurface` | `(text, width, height) => Surface` | Plain text into cells. |
| `parseAnsiToSurface` | `(text, width, height) => Surface` | Text with SGR and OSC 8 styling into cells. |
| `surfaceToString` | `(surface, style: StylePort) => string` | Cells back to a styled string, at an output boundary. |
| `renderDiff` | `(current, target, io: WritePort, style, outBuf?) => void` | Writes the minimal changes that turn `current` into `target`. |
| `isSameCell` | `(a: Cell, b: Cell) => boolean` | Cell equality. |
| `paintLayoutNode` | `(target: Surface, node: LayoutNode) => void` | Blits a layout tree's Surfaces into a target. |
| `makeBgFill` / `shouldApplyBg` | `(token, ctx) => ((text) => string) \| undefined` / `(ctx) => boolean` | Background fill through the style port, skipped where backgrounds do not apply. |
| `FULL_MASK` | `CellMask` | Selects every channel. |
| `ROTATION_CHAR_MAP` | `Record<string, string>` | Line-art substitutions for a quarter-turn rotation, passed to `Surface.transform()` as `options.charMap`. |
| `FLAG_BOLD`, `FLAG_DIM`, `FLAG_STRIKETHROUGH`, `FLAG_INVERSE`, `FLAG_DASHED`, `FLAG_EMPTY`, `UNDERLINE_SOLID`, `UNDERLINE_CURLY`, `UNDERLINE_DOTDASH` | `number` | Packed modifier bits, for `setRGB()`. The full codec is in [`/perf`](#packed-cell-codec-perf). |

## Layout

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `calculateFlex` | `(options: FlexOptions, children: FlexChildProps[], bounds: LayoutRect) => LayoutNode` | Flex geometry for a row or column of children. |
| `solveSplitAxisSizes` | `(options: SplitAxisOptions) => SplitAxisSizes` | Sizes the two sides of a split along one axis. |
| `solveSplitPaneRects` | `(options: SplitPaneRectOptions) => SplitPaneRects` | Rectangles for a two-pane split. |
| `solveGridRects` | `(options: GridRectOptions) => ReadonlyMap<string, LayoutRect>` | Rectangles for named grid areas. |

`LayoutRect` is `{ x, y, width, height }`. A `LayoutNode` has a `rect`, an
optional `surface`, and `children`. `LayoutEngine<Options, Child>` is the
interface of a solver with `calculate(options, children, bounds)`.

### Layout envelopes

Layout envelopes negotiate size with logical axes (`inline` and `block`)
instead of x and y. `RE035_LAYOUT_SCOPE` records what this layer covers and
what is deferred.

| Export | What it does |
| :--- | :--- |
| `layoutConstraints(input?)`, `layoutPreference(input?)` | Normalize min, preferred, and max sizes per axis. A max may be `'unbounded'`. |
| `defineLayoutEnvelope({ id, role, constraints, preference, direction?, fit? })` | Declares a node's size contract. |
| `assignedLayoutRect(input)`, `assignLayoutChild(envelope, assigned, reason)` | Assign a rectangle to an envelope, with a recorded reason. |
| `isResolvedLayoutEnvelope(envelope)` | True once a rectangle is assigned. |
| `resolveStackLayout({ id, role, axis, rect, gap?, children })` | Lays children along one axis with fixed and weighted flex tracks, rounding by largest remainder in source order. |
| `placeInRect({ envelope, parent, size, inlineAlign, blockAlign })` | Aligns a sized child inside a parent rectangle. |
| `measureTextContent({ text, availableInline, adapter, wrap?, direction? })` | Measures text through a caller-supplied adapter. |
| `contentExtentFromSurface(surface, facts?)`, `contentExtentFromBuffer(input)` | Content size from a Surface or explicit numbers. |
| `renderWithResolvedLayout(envelope, renderer)` | Calls `renderer` with the assigned rectangle; throws when none is assigned. |
| `layoutExplanationFacts(envelope)`, `layoutExplanationText(envelope)` | Explain a resolved envelope as facts or text. |

### Layout direction

`resolveDirection`, `mirrorsLayout`, `directionalSide`, `orderForDirection`,
`mirrorGlyph`, and `mirrorGlyphs` are described in
[README.md](./README.md#layout-direction).

## Themes and color

Theme authoring, presets, the theme doctor, perceptual color math, and
rule-authored provenance are described in
[README.md](./README.md#theme-authoring) and
[ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md#theme-engine-and-token-graph). The
exports below are not covered there.

### Presets and resolution

| Export | What it does |
| :--- | :--- |
| `CYAN_MAGENTA`, `TEAL_ORANGE_PINK`, `BIJOU_DARK`, `BIJOU_LIGHT` | Preset themes. `CYAN_MAGENTA` is the fallback when no theme is selected. |
| `PRESETS` | The preset registry by name: `cyan-magenta`, `teal-orange-pink`, `bijou-dark`, `bijou-light`, `nord`, and `catppuccin`. |
| `createResolved(theme, noColor, colorScheme = 'dark')` | Builds a `ResolvedTheme`. |
| `createThemeResolver({ runtime, envVar?, presets?, fallback? })` | Returns a resolver with `getTheme()` and `resolveTheme(name?)`. `envVar` defaults to `BIJOU_THEME`. |
| `createThemeAccessors(theme)` | The `semantic`, `border`, `surface`, `status`, `ui`, and `gradient` accessors a context spreads. |
| `fromDTCG(doc)` / `toDTCG(theme)` | Convert between a DTCG document and a `Theme`. |
| `tv(hex, modifiers?)` | Shorthand for a `TokenValue`. |
| `styled(token, text)` / `styledStatus(status, text?)` | Style text through the default context. An unknown status uses `semantic.muted`. |
| `gradientText(text, stops, options)` / `lerp3(stops, t)` | Color each character along gradient stops / interpolate one color. |

### Token-first themes

`defineTheme()` builds an immutable token theme with required `dark` and
`light` modes. Every mode must define every declared token.

Runnable:

```ts
import { defineTheme, resolveThemeColorRef, tokenRef } from '@flyingrobots/bijou';

const theme = defineTheme()
  .id('acme')
  .mode('dark', (mode) => mode.token('color.brand').color('#4d7cff'))
  .mode('light', (mode) => mode.token('color.brand').color('#1d4ed8'))
  .build();

resolveThemeColorRef(tokenRef('color.brand'), { theme, mode: 'light' }).hex; // '#1d4ed8'
```

`resolveThemeColorRef()` also accepts raw colors (a hex string, an RGB tuple,
or `{ r, g, b }`). An unknown token throws unless `unresolved: 'fallback'` and
a `fallback` color are passed. `isTokenRef()` checks a value.

### Token graph and rule selectors

`createTokenGraph(definitions?)` holds token definitions that may reference
each other. The graph has `get(path, mode?)`, `getColor()`,
`dependencies()`, `inspect()`, `set()`, `import()`, `on(handler)`, and
`dispose()`. A definition may be a rule that picks one color from candidates:

| Export | Picks |
| :--- | :--- |
| `bestContrastWith(target, candidates)` | The candidate with the highest contrast against `target`. |
| `minContrastWith(target, candidates, { ratio })` | The first candidate that reaches `ratio`. |
| `closestColor(target, candidates)` | The candidate nearest to `target`. |
| `mostVivid(candidates, options?)` / `leastVivid(candidates, options?)` | The most or least chromatic candidate. |
| `nthColor(candidates, index)` | The candidate at `index`. |
| `scope(path, { not? })`, `tokenCandidate(path)`, `colorCandidate(value, label?)` | Build candidate sources. |
| `isThemeColorRuleDefinition(value)` | Checks for a rule. |

Runnable:

```ts
import { bestContrastWith, createTokenGraph, scope } from '@flyingrobots/bijou';

const graph = createTokenGraph({
  palette: { black: '#000000', gray: '#777777', white: '#ffffff' },
  surface: { canvas: { fg: '#ffffff', bg: '#000000' } },
  semantic: { primary: bestContrastWith({ ref: 'surface.canvas.bg' }, scope('palette')) },
});

graph.get('semantic.primary').hex; // '#ffffff'
```

### Color values

| Export | What it does |
| :--- | :--- |
| `color(hex)`, `colorHex(ref)`, `colorRgb(ref)` | Build a `ColorRef` and read its hex or RGB. |
| `resolveColor(ref)`, `tryResolveColor(ref)`, `isResolvedColor(value)` | Resolve a `ColorRef`; the `try` form returns `undefined` instead of throwing. |
| `hexToRgb(hex)`, `rgbToHex(rgb)` | Convert between hex and RGB tuples. |
| `lighten`, `darken`, `saturate`, `desaturate` | `(token, amount) => TokenValue`. |
| `mix(a, b, ratio = 0.5)`, `complementary(token)` | Blend two tokens, or rotate one to its complement. |
| `rgbToAnsi256`, `nearestAnsi256`, `rgbToAnsi16`, `ansi256ToAnsi16` | Downsample colors for 256- and 16-color terminals. |
| `oklabToOklch`, `oklchToOklab`, `normalizeHue`, `isOklchInSrgb`, `maxSrgbChroma(lightness, hue)` | OKLAB and OKLCH helpers alongside those listed in the README. |

## Blocks

`defineBlock()`, `defineBlockPackage()`, schema-bound Blocks,
`defineAppShellComposition()`, and `renderBlockTree()` are described in
[GUIDE.md](./GUIDE.md#block-authoring).

| Export | What it does |
| :--- | :--- |
| `validateBlockMetadata(metadata)`, `validateBlockPackageManifest(manifest)` | Return a report with `issues` and `passed`. |
| `blockMetadataReportText(report)`, `blockPackageManifestReportText(report)` | Render a report as text. |
| `blockMetadataSummary(metadata)`, `blockPackageManifestSummary(manifest)` | Compact text summaries. |
| `parseBlockSchema(schema, input)` | Runs a schema adapter: `{ ok: true, data }` or `{ ok: false, issues }`. |
| `isBlockDefinition`, `isBlockRenderNode`, `isBlockSchemaAdapter`, `isSchemaBoundBlockDefinition`, `isAppShellComposition` | Guards. `AppShellComposition` is the class `defineAppShellComposition()` returns. |

### Standard Blocks

Each standard Block exports a definition (`*Block`). Most also export a schema
adapter (`*SchemaAdapter`) that validates boundary data typed as
`*SchemaData`, and a schema-bound Block (`*SchemaBlock`) that joins the two.
`appShellBlock` has neither. `standardBlocks` lists the definitions,
`standardBlockStories` their stories, and `standardBlockPackageManifest` the
package manifest.

| Exports | Block | Summary |
| :--- | :--- | :--- |
| `appShellBlock` | AppShell | Logical app regions: navigation, content, inspector, status, overlays. |
| `readerSurfaceBlock`, `…SchemaAdapter`, `…SchemaBlock` | ReaderSurface | Readable content with optional navigation and outline. |
| `inspectorPanelBlock`, … | InspectorPanel | The current selection with facts and source actions. |
| `inlineStatusBlock`, … | InlineStatusBlock | Concise status attached to labels, rows, and command hints. |
| `inFlowStatusBlock`, … | InFlowStatusBlock | Durable in-flow status with severity, source, and action. |
| `transientOverlayBlock`, … | TransientOverlayBlock | Short-lived state with priority and dismissal. |
| `activityStreamBlock`, … | ActivityStreamBlock | Chronological events with a selected event. |
| `shortcutCueBlock`, … | ShortcutCueBlock | Inline shortcut hints: key, action, scope. |
| `progressIndicatorBlock`, … | ProgressIndicatorBlock | Progress label, value, total, and percent. |
| `framedGroupBlock`, … | FramedGroupBlock | Related content in a framed region. |
| `explainabilityWalkthroughBlock`, … | ExplainabilityWalkthroughBlock | Why a state changed: steps, evidence, decision, next action. |
| `formattedDocumentBlock`, … | FormattedDocumentBlock | Prose with heading, body, callout, and code. |
| `linkDestinationBlock`, … | LinkDestinationBlock | A navigable destination: label, target, kind, status. |
| `dividerBlock`, … | DividerBlock | A labeled structural rule between sections. |
| `textEntryBlock`, … | TextEntryBlock | Text input state: value, placeholder, validation. |
| `singleChoiceBlock`, … | SingleChoiceBlock | A single-choice control with options and selection. |
| `multipleChoiceBlock`, … | MultipleChoiceBlock | A checklist with checked and unchecked items. |
| `binaryDecisionBlock`, … | BinaryDecisionBlock | A yes or no decision with its consequence. |
| `peerNavigationBlock`, … | PeerNavigationBlock | Previous, current, and next among siblings. |
| `progressiveDisclosureBlock`, … | ProgressiveDisclosureBlock | Expandable content with a hidden count and summary. |
| `pathProgressBlock`, … | PathProgressBlock | Breadcrumb and step position. |
| `brandEmphasisBlock`, … | BrandEmphasisBlock | Decorative emphasis marked as nonessential. |
| `modeAwarePrimitiveBlock`, … | ModeAwarePrimitiveBlock | Custom primitive output with explicit mode contracts. |
| `denseComparisonBlock`, … | DenseComparisonBlock | Comparison rows: metric, left, right, delta. |
| `hierarchyBlock`, … | HierarchyBlock | Tree state: nodes, selection, depth, expansion. |
| `explorationListBlock`, … | ExplorationListBlock | Browsing: facet, items, selection, preview. |
| `temporalDependencyBlock`, … | TemporalDependencyBlock | Timeline and dependency facts. |

## Data bindings

Requirements, providers, provider scopes, snapshots, and binding frames are
described in [GUIDE.md](./GUIDE.md#binding-frames). The lifecycle and
collection layers below build on them. Each returns frozen values and never
fetches or subscribes.

| Export | What it does |
| :--- | :--- |
| `resolveProviderRequirements(requirements, scope)` | Resolves several requirements against one scope. |
| `defineBindingLifecycleOwner({ id, kind, label? })` | Declares an owner; `kind` is `'view'`, `'block'`, `'app-shell'`, or `'runtime'`. |
| `bindingLifecycleRecord({ owner, requirementId, providerId?, state?, ... })` | A record whose `state` is `'active'` (default), `'suspended'`, or `'disposed'`. |
| `activateBinding`, `suspendBinding`, `disposeBinding` | `(record) => record`. Return a new record with the transition appended. They throw on a repeated transition, and only `disposeBinding` accepts a disposed record. |
| `invalidateBinding(record, { reason, providerId?, snapshotVersion? })` | Appends an invalidation. `reason`: `'provider-update'`, `'owner-suspended'`, `'owner-disposed'`, `'scope-changed'`, or `'manual'`. |
| `activeBindingEntry({ owner, requirement, providerId? })` | One owner's use of one requirement. |
| `activeBindingCollection(entries)` | An `ActiveBindingCollection` with `entries()`, `requirements()`, `owners()`, `lifecycleRecords()`, `get()`, `has()`, `byOwner()`, `byRequirement()`, and `with()`. |
| `collectActiveBindings({ entries?, contracts? })` | Builds a collection from entries and view data contracts. |
| `bindingFrameUpdateFromSnapshots({ collection, scope, snapshots, records? })` | Returns `{ frame, records, resolutions, issues, facts }` for one provider update. |
| `isBindingSnapshot`, `isDataProvider`, `isDataRequirement`, `isProviderScope`, `isProviderResolution`, `isCommandIntent`, `isViewDataContract`, `isBindingLifecycleOwner`, `isBindingLifecycleRecord`, `isActiveBindingEntry`, `isActiveBindingCollection` | Guards. |

## Selection

Selection helpers turn a pointer drag into selected text without a terminal.

| Export | What it does |
| :--- | :--- |
| `defineSelectionOwner({ id, layoutNodeId, rect, content, viewport?, policy?, zIndex? })` | A selectable region. `content` is a `prose`, `surface`, `table`, or `mixed` model. |
| `coordinateSelection({ owners, anchor, focus, blockers?, dragSource? })` | Returns `{ status: 'selected', owner, range, text, effect }`, `{ status: 'blocked', reason, blockerId }`, or `{ status: 'fallback', reason: 'terminal-native' }`. |
| `selectionRange(owner, input)`, `selectionRegion(owner)` | Build a range, or read an owner's region. |
| `extractSelectionText(content, range)` | The text inside a range. |
| `selectionClipboardEffect(range, text)` | A `clipboard.write` effect for the host to perform. |
| `isSelectionOwner` | Guard. |

## Semantic scenes and artifacts

### `ui-scene-ir/1`

| Export | What it does |
| :--- | :--- |
| `validateUiSceneIr(scene)` | Returns `{ ok, issues }`. |
| `lowerUiSceneToSurface(scene, options?)` | Draws the scene's text nodes on its `bijou-terminal` target profile. Returns `{ surface, targetProfile, cellSourceMap, sceneHash, surfaceHash }`. Options: `lowerMode` (`'normal'`, `'node-ids'`, `'i18n-keys'`, `'token-refs'`), `tokenColors`, `supportedRequirements`. |
| `lowerUiSceneToTerminalProof(scene, options?)` | The lowering and its receipt. |
| `createUiSceneReceipt(scene, outputs?)`, `createUiSceneTerminalReceipt(scene, lowering)` | Build a `ui-scene-receipt/1`. The terminal form throws when the lowering came from a different scene. |
| `hashUiSceneValue(value)`, `stableUiSceneStringify(value)` | Canonical JSON and its hash. |
| `UI_SCENE_IR_VERSION`, `UI_SCENE_RECEIPT_VERSION` | `'ui-scene-ir/1'`, `'ui-scene-receipt/1'`. |

The browser lowering and the terminal and browser parity witness have their
own references: [browser renderer seam](../../docs/topics/ui-scene-browser/README.md)
and [parity witness](../../docs/topics/ui-scene-parity/README.md).

### GraphQL Bijou Blocks

`compileGraphqlBijouBlock(source, { sourceName? })` compiles a GraphQL SDL type
annotated with `@bijouBlock`, `@bijouTarget`, `@bijouGroup`, `@bijouText`,
`@bijouI18n`, `@bijouToken`, `@bijouAction`, and `@bijouBind` directives into
a `bijou-block/1` artifact. `lowerBijouBlockToUiScene(artifact)` turns the
artifact into a `ui-scene-ir/1` scene, and
`createGraphqlBijouBlockDebugSummary(artifact, options?)` reports its groups,
fields, source map, i18n keys, and token references with their hashes.
`BIJOU_BLOCK_ARTIFACT_VERSION` and `GRAPHQL_BIJOU_BLOCK_DEBUG_SUMMARY_VERSION`
name the versions.

Illustrative, abridged from the package tests:

```graphql
type ReleaseTitle
  @bijouBlock(id: "release.title", component: "ReleaseTitleBlock")
  @bijouTarget(kind: "bijou-terminal", cols: 40, rows: 5) {
  heading: String!
    @bijouText(id: "heading", x: 2, y: 1)
    @bijouI18n(key: "release.title.heading", fallback: "Bijou")
    @bijouToken(fg: "semantic.title.fg")
}
```

### Visor artifact bundles

`createVisorArtifactBundleFromGraphql(source, { fixtureId, sourceName, scenarioId?, deterministicSeed?, ...loweringOptions })`
compiles GraphQL source and packages the source, the `bijou-block/1`
artifact, the scene, the debug summary, replay metadata, visual scene facts,
hashes, and receipts into one `visor-artifact-bundle/1`.
`createVisorArtifactBundle(input)` does the same from artifacts you already
have. `VISOR_ARTIFACT_BUNDLE_VERSION`, `VISOR_REPLAY_METADATA_VERSION`, and
`VISOR_VISUAL_SCENE_FACTS_VERSION` name the versions.

### Packed Bijou cells

`parsePackedBijouCellsReceipt(input)` validates an unknown value as a
`packed-bijou-cells/1` receipt: cell bytes in the
`bijou-packed-cell-u8x10-le/1` format, a glyph side table, scene node ids,
focus, and chroma facts. `adaptPackedBijouCellsToSurface(input)` validates
and returns a `PackedSurface`. Invalid input throws
`PackedBijouCellsValidationError` with `code` (one of
`PACKED_BIJOU_CELLS_VALIDATION_CODES`), `path`, and `detail`. The
`MAX_PACKED_BIJOU_*` constants are the size limits, and
`PACKED_BIJOU_CELLS_VERSION`, `PACKED_BIJOU_CELL_FORMAT`,
`PACKED_BIJOU_CELL_STRIDE`, `PACKED_BIJOU_GLYPH_POLICY`, and
`PACKED_BIJOU_SCENE_VERSION` the format identifiers.

### Profunctor pages

`lowerProfunctorPageArtifacts()` and `ProfunctorPageTargetError` are described
in [README.md](./README.md#profunctor-page-inspection).

## Authoring and review tools

`lintModeLowering()`, `defineComponentMetadata()`, `captureStoryMatrix()`, and
`createFixturePromotionRecord()` are described in
[ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md#custom-components-and-mode-aware-authoring).
Their companions are `modeLoweringReportText()`,
`validateComponentMetadata()`, `componentMetadataReportText()`,
`componentMetadataSummary()`, `storyCaptureMatrixText()`,
`fixturePromotionText()`, and `reverseFixturePromotionRecord()`.

## Data visualization

Also available from `@flyingrobots/bijou/viz`.

| Export | Signature | What it does |
| :--- | :--- | :--- |
| `plot` | `(options: PlotOptions) => string` | Draws marks on Braille axes. `pipe` returns a TSV summary per series (count, x and y ranges, last y) and `accessible` a prose description; without a context or with no color, the chart has no ANSI styling. |
| `plotSurface` | `(options: PlotOptions) => Surface` | The chart as a Surface. Options: `width`, `height`, `marks`, `x`, `y`, `title`, `grid`, `legend`, `axes`. |
| `lineY`, `areaY`, `barY`, `dot` | `(data, options?) => mark` | Marks. Numbers plot by index; objects use `x` and `y` fields or accessor options. `areaY` and `barY` take a `y0` baseline. |
| `ruleX`, `ruleY` | `(value, options?) => mark` | Vertical or horizontal reference lines. |
| `scaleLinear`, `scaleLog`, `scaleBand` | `(domain?, range?, ...) => scale` | Scales. `scaleLog` takes a `base` (default `10`); `scaleBand` takes `padding` (default `0.1`). |
| `scaleOklch` | `(domain?, stops?) => OklchScale` | Maps numbers to colors along an OKLCH ramp. |
| `heatmapSurface` | `(options: { width, height, data, domain?, colorScale? }) => Surface` | A half-block heatmap of a number grid. |
| `forceSimulation` | `(nodes, links, options?) => ForceSimulation` | A force layout with `tick()`, `reheat()`, `nudgeNode()`, `nodes()`, `links()`, and `alpha()`. |
| `forceGraphSurface` | `(sim, options) => Surface` | Draws a simulation. |
| `layoutFlamegraph` | `(root: FlameNode, maxDepth = 8) => FlameFrame[]` | Lays out a call tree of `{ id, name, value?, children? }`. |
| `flamegraphSurface` | `(root, { width, height, selectedId?, colorScale? }) => Surface` | Draws a flamegraph. |
| `findFlameNode` | `(root, id) => FlameNode \| undefined` | Finds a node by id. |
| `computeHdrHistogram` | `(values, binCount = 24) => HdrHistogramResult` | Log-spaced bins with `p50`, `p90`, `p99`, `p999`, `min`, and `max`. |
| `BrailleCanvas`, `HalfBlockCanvas` | `new (cellWidth, cellHeight)` | Sub-cell drawing canvases, written to a Surface with `flushToSurface()`. |

Lower-level plot helpers, used by `plot()` and available for custom charts:
`inferPlotDomains`, `computePlotLayout`, `renderGridAndAxes`,
`writePlotText`, `formatTickValue`, `normalizePoints`, `resolveMarkRGB`,
`renderPipePlot`, `renderAccessiblePlot`, and `surfaceToPlainString`.

Runnable. Without a default context, `plot()` returns the chart without ANSI
styling.

```ts
import { lineY, plot, ruleY } from '@flyingrobots/bijou';

console.log(plot({
  width: 40,
  height: 10,
  title: 'Latency',
  marks: [lineY([12, 18, 9, 22, 15]), ruleY(15)],
}));
```

## Packed cell codec (`/perf`)

`@flyingrobots/bijou/perf` exposes the byte layout of `PackedSurface.buffer`.
Each cell is `CELL_STRIDE` (10) bytes:

| Offset | Constant | Contents |
| :--- | :--- | :--- |
| 0–1 | `OFF_CHAR` | Glyph code, little-endian `uint16`. Codes at or above `SIDE_TABLE_THRESHOLD` index the side table; `CHAR_EMPTY` (0) is an empty cell. |
| 2–4 | `OFF_FG_R`, `OFF_FG_G`, `OFF_FG_B` | Foreground RGB. |
| 5–7 | `OFF_BG_R`, `OFF_BG_G`, `OFF_BG_B` | Background RGB. |
| 8 | `OFF_FLAGS` | Modifier bits: `FLAG_BOLD`, `FLAG_DIM`, `FLAG_STRIKETHROUGH`, `FLAG_INVERSE`, the underline field (`UNDERLINE_MASK`, `UNDERLINE_SHIFT`, `UNDERLINE_NONE`, `UNDERLINE_SOLID`, `UNDERLINE_CURLY`, `UNDERLINE_DOTDASH`), `FLAG_DASHED`, `FLAG_EMPTY`. |
| 9 | `OFF_ALPHA` | Opacity in the low six bits (`OPACITY_MASK`), with `FLAG_FG_SET` and `FLAG_BG_SET` in the top two. |

Helpers: `packCell(buf, index, charCode, fgR, fgG, fgB, fgSet, bgR, bgG, bgB, bgSet, flags, opacity)`,
`encodeChar(char, sideTable)` / `decodeChar(code, sideTable)`,
`encodeModifiers(modifiers)` / `decodeModifiers(flags)`,
`encodeOpacity(opacity)` / `decodeOpacity(quantized)`, `parseHex`,
`parseHexInto`, `toHex`, `packedCellsEqual`, `packedCellsEqualCross`, and
`packedStyleEqual`. `MAX_PACKED_CELL_UTF8_BYTES` limits one glyph.

## Test adapters (`/adapters/test`)

This entry point imports `vitest`; load it only from test files.

| Export | What it does |
| :--- | :--- |
| `createTestContext(options?)` | A `TestContext` whose `io` is a `MockIO`. Options: `mode` (default `'interactive'`), `theme` (default `CYAN_MAGENTA`), `noColor`, `colorScheme` (default `'dark'`), `style` (default `plainStyle()`), `direction`, `runtime`, `io`, `clock`. |
| `mockRuntime(options?)` | Options: `env`, `stdoutIsTTY` and `stdinIsTTY` (default `true`), `columns` (default 80), `rows` (default 24), `refreshRate` (default 60). |
| `mockIO(options?)` | Records `written` and `writtenErr`. Options: `answers`, `keys`, `keyMsgs`, `files`, `dirs`, `clock`. |
| `mockClock(options?)` | A clock that starts at `nowMs` and moves only through `advanceBy()`, `advanceByAsync()`, `flushMicrotasks()`, and `runAll()`. |
| `plainStyle()` | A style port that returns text unchanged. |
| `auditStyle()` | A style port that returns text unchanged and records `calls`, with `wasStyled(token, substring)` and `reset()`. |
| `expectNoAnsi`, `expectNoAnsiSgr`, `expectContainsAnsi`, `expectHiddenCursor`, `expectShownCursor` | `(output: string) => void` assertions. |
| `expectWritten(ctx, substring)` | Asserts that the context's written output contains `substring`. |
| `must(value, label?)` | Returns a non-null value or throws. |
| `COLOR_OPTIONS`, `FRUIT_OPTIONS`, `MANY_OPTIONS` | `SelectOption` fixtures for prompt tests. |
| `_resetDefaultContextForTesting()` | Clears the default context and its initializer. Test-only. |
