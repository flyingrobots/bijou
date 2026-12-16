# Bijou feature inventory

Use this page to find a capability, its package, and the example or contract that exercises it. It covers the packages in this checkout, the registered Component families and standard Blocks, the CLI and browser showcases, and the tools available to application authors. The [public entry-point index](#public-entry-point-index) lists the exported runtime names for looking up a particular function. The [framework comparison](../README.md#compare-terminal-ui-frameworks) covers alternatives.

## Packages and entry points

| Package | What you get |
| --- | --- |
| [`@flyingrobots/bijou`](../packages/bijou/) | Components, forms, Blocks, Surfaces, rendering, output detection, themes, Unicode layout, scene artifacts and replay. Subpaths expose visualization, packed-cell operations and test adapters. |
| [`@flyingrobots/bijou-tui`](../packages/bijou-tui/) | Typed application runtime, interactive Components, layout, frame, focus and input routing, shaders, motion, rasterization, inspection and testing |
| [`@flyingrobots/bijou-terminal-host`](../packages/bijou-terminal-host/) | Shared Node-compatible terminal implementation (implementation dependency for the Node and Bun hosts) |
| [`@flyingrobots/bijou-node`](../packages/bijou-node/) | Node host: process I/O, startup policy, rooted file access, workers, recording and file-backed replay |
| [`@flyingrobots/bijou-bun`](../packages/bijou-bun/) | Bun host: Bun-named startup and context APIs over the shared terminal implementation |
| [`@flyingrobots/bijou-web`](../packages/bijou-web/) | Browser I/O, clock and style adapters, interactive input, canvas mounting and DOM rendering |
| [`@flyingrobots/bijou-tui-app`](../packages/bijou-tui-app/) | Configurable app skeleton with tabs, standard shell behavior and a settings drawer |
| [`create-bijou-tui-app`](../packages/create-bijou-tui-app/) | npm initializer with starter source, package scripts, TypeScript config, install and skip-install options |
| [`@flyingrobots/bijou-i18n`](../packages/bijou-i18n/) | In-memory localization runtime, locale switching, lookups, references and fallback catalogs |
| [`@flyingrobots/bijou-i18n-tools`](../packages/bijou-i18n-tools/) | Catalog authoring, stale translation detection, exchange, validation, compilation and pseudo-localization |
| [`@flyingrobots/bijou-i18n-tools-node`](../packages/bijou-i18n-tools-node/) | File and directory adapters for reading, generating and loading translations |
| [`@flyingrobots/bijou-i18n-tools-xlsx`](../packages/bijou-i18n-tools-xlsx/) | Parse and serialize translation workbooks as XLSX |
| [`@flyingrobots/bijou-mcp`](../packages/bijou-mcp/) | Model Context Protocol server for rendering terminal content and querying Component documentation over standard input and output |
| [`@flyingrobots/bijou-mermaid`](../packages/bijou-mermaid/) | Private experimental workspace package for Mermaid text, layout and terminal rendering |

## Components and Blocks

A Component renders a piece of UI. A Block describes content, slots and behavior that the system can validate, inspect and render. The Components Library shows variants and output modes. BlockLab and Storybook exercise Block configurations and story states. Run `npm run components`, `npm run blocklab`, or `npm run storybook`. [Design vocabulary](topics/design-vocabulary.md)

### Component families

The library catalog groups Components by the job they do. The following table includes every registered family. The linked catalog records variants, content guidance, ownership, and the output in each mode. [Component family catalog](../examples/components/generated/component-families.json)

| Family | Components or behavior |
| --- | --- |
| Inline status | `badge()` |
| In-flow status block | `alert()` |
| Low-level transient overlay | `toast()` |
| Transient app notifications | notification system |
| Activity stream | `log()` |
| Loading placeholders | `skeleton()` |
| Inline shortcut cues | `kbd()` |
| Progress indicators | `progressBar()`, `createProgressBar()`, `createAnimatedProgressBar()`, `spinnerFrame()`, `createSpinner()` |
| Framed grouping | `box()` |
| Explainability walkthroughs | `explainability()` |
| Guided flows | `guidedFlow()` |
| Inspector panels | `inspector()` |
| Formatted documents and prose | `markdown()` |
| Linked destinations | `hyperlink()` |
| Dividers | `separator()` |
| Text entry | `input()`, `textarea()` |
| Single choice | `select()`, `filter()` |
| Multiple choice | `multiselect()` |
| Binary decision | `confirm()` |
| Multi-field and staged forms | `group()`, `wizard()` |
| Peer navigation | `tabs()` |
| Progressive disclosure | `accordion()`, `interactiveAccordion()` |
| Path and progress | `breadcrumb()`, `stepper()`, `paginator()` |
| Motion and shader effects | `canvas()`, transition shaders, `animate()`, `timeline()` |
| Expressive branding and decorative emphasis | `loadRandomLogo()`, `gradientText()` |
| Mode-aware custom primitives | `renderByMode()` |
| Dense comparison | `table()`, `tableSurface()`, `navigableTable()`, `navigableTableSurface()` |
| Hierarchy | `tree()`, `filePicker()`, `filePickerSurface()` |
| Lists for exploration | `enumeratedList()`, `browsableList()`, `browsableListSurface()` |
| Temporal or dependency views | `timeline()`, `dag()`, `dagSlice()`, `dagStats()`, `dagPane()` |
| Viewport masking and scrollable inspection panes | `viewport()`, `viewportSurface()`, `pager()`, `pagerSurface()`, `focusArea()`, `focusAreaSurface()` |
| Overlay primitives | `tooltip()`, `drawer()`, `modal()`, `toast()` |
| Notification system | `renderNotificationStack()`, `renderNotificationHistory()`, `pushNotification()`, `dismissNotification()`, `tickNotifications()`, framed runtime notification routing |
| App shell | `createFramedApp()`, `statusBar()`, `statusBarSurface()`, `commandPalette()`, `commandPaletteSurface()` |
| Keybinding help and shell hints | `createKeyMap()`, `helpView()`, `helpViewSurface()`, `helpShort()`, `helpShortSurface()`, `helpFor()`, `helpForSurface()` |
| Workspace layout | `splitPane()`, `splitPaneSurface()`, `grid()`, `gridSurface()`, `flex()`, `vstack()`, `hstack()`, `place()` |
| Data visualization | `sparkline()`, `brailleChartSurface()`, `statsPanelSurface()`, `perfOverlaySurface()` |

### Standard Blocks

| Use | Registered Blocks |
| --- | --- |
| Arrange a workspace | AppShell, ReaderSurface, InspectorPanel |
| Communicate state | InlineStatusBlock, InFlowStatusBlock, TransientOverlayBlock, ActivityStreamBlock, ShortcutCueBlock, ProgressIndicatorBlock |
| Structure a document | FramedGroupBlock, ExplainabilityWalkthroughBlock, FormattedDocumentBlock, LinkDestinationBlock, DividerBlock |
| Gather input | TextEntryBlock, SingleChoiceBlock, MultipleChoiceBlock, BinaryDecisionBlock |
| Navigate and disclose | PeerNavigationBlock, ProgressiveDisclosureBlock, PathProgressBlock |
| Brand or extend a view | BrandEmphasisBlock, ModeAwarePrimitiveBlock |
| Explore data | DenseComparisonBlock, HierarchyBlock, ExplorationListBlock, TemporalDependencyBlock |

The registry pairs Block definitions with stories. Application authors can define metadata and package manifests, validate slot schemas and adapters, render Block trees, capture a story across modes, and promote a capture into a fixture. Data requirements, providers and scopes connect a Block to its data. Binding snapshots and lifecycle operations support activation, invalidation, suspension and disposal. Selection ownership, ranges and regions support text extraction and clipboard effects. [Standard Block registry](../packages/bijou/src/core/standard-blocks/catalog.ts) · [Core API](../packages/bijou/src/index.ts)

## Rendering, styling and internationalization

| Capability | What an application can do |
| --- | --- |
| Output modes | Select `interactive`, `static`, `pipe`, or `accessible` through the context. Components choose an appropriate representation. A plot can draw axes in the terminal or emit values as text. Color preference is independent of mode. |
| Surfaces | Read, write, fill, clone, and blit styled cells. Compose text, ANSI segments, borders, and backgrounds. Compare cells and redraw differences. The packed representation supports glyph side tables, packed styles, typed validation, and adaptation back to a Surface. |
| Text layout | Segment graphemes, measure display cells, wrap and clip without splitting wide characters, sanitize terminal text, and resolve logical start/end positions for right-to-left layout. |
| Themes | Use semantic, status, surface, border, UI and gradient tokens. Load light/dark presets, select and override themes in context, observe changes, exchange DTCG tokens, and resolve rule-based token dependencies. |
| Color | Work with hex, RGB, OKLab and OKLCH, interpolate ramps, gamut-map colors, measure contrast, select candidates and downsample to ANSI-256 or ANSI-16. Theme diagnostics help locate unreadable token pairs. |
| Bijou CSS | Apply type, class and ID selectors, token variables, and media queries to styled views. |
| Locale runtime | Set direction, preload and activate locales, resolve strings, data and references, supply fallback catalogs, inspect missing keys and resolution status, and inject formatters. |
| Translation workflow | Hash source values, detect stale entries, validate references, compile per-locale catalogs, pseudo-localize, exchange CSV/TSV string tables, JSON bundles or XLSX workbooks, and connect a service through async adapter ports. |

[Text width](topics/text-width/README.md) · [Themes](../packages/bijou/README.md) · [BCSS example](../examples/v3-css/) · [Localization runtime](../packages/bijou-i18n/README.md) · [Translation workflows](../packages/bijou-i18n-tools/README.md)

## Application runtime and hosts

- **State and effects.** Initialize a typed model, receive messages, return commands, and render a view. Batch commands, schedule ticks, subscribe to the event bus, compose sub-apps, and run a worker with a main-thread data channel. Customize the render pipeline with middleware and post-processing.
- **Layout.** Arrange content in stacks, flex rows and columns, named grids, and resizable split panes. Measure content, assign rectangles, retain layouts for hit testing, inspect layout decisions, dock, maximize, minimize, and restore panes or serialized layout state.
- **Navigation and input.** Parse keyboard modifiers, mouse press, release, motion and wheel events. Bind actions to device features and gestures, including double taps. Route input through focus areas, pages and overlays. Inspect collisions, the active layer and the key log. Combine a command palette, tabs, contextual help, drawers, pagers and notification history in a framed app.
- **Node.** Detect TTY capabilities and size, read keys and lines, use the alternate screen, control the cursor, respond to resize, scope filesystem access to a root, and inject a clock, I/O or theme at startup.
- **Browser.** Mount a cell-based app with `mountBijouCanvas`. Choose Canvas2D or supply presenter factories for the WebGPU/WebGL2 fallback ladder. Switch presenters while preserving the model. Mount a compatible semantic scene with `mountBijouDom` for keyed elements, focus, actions and theme synchronization. Browser filesystem and process capabilities have explicit boundaries.
- **Inspectable scenes.** Compile supported GraphQL Block descriptions, lower Blocks and Profunctor Page artifacts, produce VISOR bundles, validate versioned scenes, and render to terminal cells or browser elements. Compare facts from both outputs, inspect source maps and receipts, dispatch semantic actions, and replay them.

[Runtime reference examples](../examples/README.md#runtime-feature-references) · [Framed app](guides/framed-app-tutorial.md) · [Web host](topics/bijou-web/README.md) · [DOM host](topics/bijou-web-dom/README.md) · [Scene parity and its limits](topics/ui-scene-parity/README.md)

## Data visualization, graphics and motion

| Feature | Available operations |
| --- | --- |
| Plot grammar | Layer lines, areas, bars, dots and rules. Infer domains, use linear, log, band and OKLCH scales, format ticks and draw axes and grids. Render to a Surface, plain pipe output or accessible text. |
| Specialized views | Sparklines, Braille charts, half-block heatmaps, force simulation and graph drawing, flamegraph layout and node lookup, HDR histogram binning, performance overlay and statistics panels |
| Graph exploration | Render, measure and slice a directed acyclic graph, calculate graph statistics, select a parent or child, and pan the graph pane |
| Raster graphics | Draw on Braille and half-block canvases, map RGBA rasters to Braille, quadrants or character ramps, fit glyphs, and use the exported camera, ray, sphere, plane, reflection and vector helpers |
| Typography | Lay out raster glyphs, measure and rasterize text, choose a letter spacing and line box, or use the Markdown example with local or Google Fonts. The specimen app supports search, random family/color, custom text and sizes, weight and italic selection. |
| Motion | Spring and easing presets, keyed motion, tweens, timeline labels, relative positioning, sequences and callbacks. SplitText targets graphemes, words and visual lines. Property tweens support repeat, repeat delay, yoyo and distance-based grid stagger. |
| Color and effects | Apply a gradient to the foreground of occupied Surface cells, fit it to the ink, change axis, wrap and animate its offset. Apply grayscale, scanlines, flicker, noise or vignette in the render pipeline. |
| Transitions | Wipe, dissolve, fade, grid, melt, matrix, scramble, radial, diamond, spiral, blinds, curtain, pixelate, typewriter, glitch and static. Reverse, chain or overlay shaders. Framed apps support an instant change outside interactive mode. |

[Plot guide](guides/declarative-data-viz.md) · [Font and motion recipes](guides/terminal-fonts.md) · [TUI runtime](../packages/bijou-tui/README.md)

**Mermaid preview.** The bundled examples cover flowchart, ER, Venn, radar, pie, quadrant, XY chart, treemap, Sankey, Wardley, Cynefin, sequence, Gantt, timeline, journey, Git graph, mind map, tree view, Kanban, packet, railroad, Ishikawa, info, state, class, block, architecture, C4, requirement, agent flow, use case, event modeling, and swimlane diagrams. The flowchart entry point accepts source text. The other examples show their corresponding typed renderers. The slide deck supports search, scrolling, themes, reduced motion, and numbered TypeScript listings with precomputed Graft syntax spans. [Mermaid guide](guides/mermaid.md)

## Tools, integration and examples

- **Application testing.** Create isolated contexts, control time and terminal dimensions, script keyboard and pointer events, capture frames, diff Surfaces, inspect focus maps and routing, and enforce a Surface budget. Record canonical replay events to memory or a Node file and hash frames. Capture GIFs with the Node adapter. [Runtime tests and diagnostics](../packages/bijou-tui/README.md) · [Replay events](topics/replay-events/README.md)
- **MCP.** The stdio server registers tools for tables, trees, DAGs, enumerated lists, boxes, header boxes, separators, content constraints, alerts, progress bars, steppers, timelines, logs, badges, tabs, breadcrumbs, paginators, explainability, inspectors, accordions, keyboard cues, links, and skeletons. A documentation tool describes the tools and Component families. [Tool names and examples](../packages/bijou-mcp/README.md)
- **Interactive references.** DOGFOOD is the documentation and Component explorer. The Components Library is a slide deck. BlockLab, Storybook, the app-frame demo, image viewer, font and Markdown readers, and standalone examples exercise narrower workflows. The plot showcase includes a system dashboard, scope, force graph and flamegraph. The fun gallery includes fluids, generative patterns, a raycaster and a raytracer. [Example inventory](../examples/README.md) · [Fun demos](topics/fun-demos/README.md) · [Browser gallery](https://flyingrobots.github.io/bijou/gallery.html)
- **Contributor tooling.** Frame regressions, interactive smoke runs, component contrast and backdrop audits, localization coverage, packed-package canaries, browser tests, perf benchmarks, a soak runner, release witnesses, and sealed validation each have a repository command. [Command manifest](../package.json) · [Development guide](development.md)

## Public entry-point index

Expand a package to find its named runtime exports in this checkout. TypeScript signatures and type-only contracts live in the linked source entry points. The MCP server and scaffolder expose commands. The Component and Block tables above group related names by what they let an application do.

<details>
<summary>@flyingrobots/bijou (468 exports)</summary>

[Source entry point](../packages/bijou/src/index.ts)

- `accordion`, `activateBinding`, `activeBindingCollection`, `ActiveBindingCollection`, `activeBindingEntry`, `activityStreamBlock`, `activityStreamSchemaAdapter`, `activityStreamSchemaBlock`, `adaptPackedBijouCellsToSurface`, `alert`, `alertSurface`, `ANSI_CONTROL_SEQUENCE_RE`
- `ANSI_SGR_RE`, `ansi256ToAnsi16`, `appShellBlock`, `AppShellComposition`, `areaY`, `arraySource`, `assignedLayoutRect`, `assignLayoutChild`, `badge`, `barY`, `bestContrastWith`, `BIJOU_BLOCK_ARTIFACT_VERSION`
- `BIJOU_DARK`, `BIJOU_LIGHT`, `binaryDecisionBlock`, `binaryDecisionSchemaAdapter`, `binaryDecisionSchemaBlock`, `bindingFrame`, `BindingFrame`, `bindingFrameFromSnapshots`, `bindingFrameUpdateFromSnapshots`, `bindingLifecycleRecord`, `bindingSnapshot`, `bindSchemaBlockInput`
- `blockMetadataReportText`, `blockMetadataSummary`, `blockPackageManifestReportText`, `blockPackageManifestSummary`, `blockRenderNode`, `box`, `boxSurface`, `BrailleCanvas`, `brailleChartSurface`, `brandEmphasisBlock`, `brandEmphasisSchemaAdapter`, `brandEmphasisSchemaBlock`
- `breadcrumb`, `calculateFlex`, `canonicalJson`, `captureStoryMatrix`, `CLEAR_LINE_RETURN`, `clipToWidth`, `cloneContextWithResolvedTheme`, `cloneContextWithTheme`, `closestColor`, `collectActiveBindings`, `collectTokenDependents`, `collectTransitiveTokenDependents`
- `color`, `colorCandidate`, `colorHex`, `colorRgb`, `commandIntent`, `compareCodePoints`, `compareUiSceneLowerings`, `compileGraphqlBijouBlock`, `complementary`, `componentMetadataReportText`, `componentMetadataSummary`, `computeHdrHistogram`
- `computePlotLayout`, `confirm`, `constrain`, `contentExtentFromBuffer`, `contentExtentFromSurface`, `coordinateSelection`, `createAnimatedProgressBar`, `createBijou`, `createFixturePromotionRecord`, `createGraphqlBijouBlockDebugSummary`, `createMemoryReplayOutbox`, `createProgressBar`
- `createReplayOutbox`, `createResolved`, `createSapphireReferencePalette`, `createSpinner`, `createStopwatch`, `createSurface`, `createThemeAccessors`, `createThemeResolver`, `createTimer`, `createTokenGraph`, `createUiSceneBrowserDom`, `createUiSceneBrowserReceipt`
- `createUiSceneReceipt`, `createUiSceneTerminalReceipt`, `createVisorArtifactBundle`, `createVisorArtifactBundleFromGraphql`, `cursorGuard`, `CYAN_MAGENTA`, `dag`, `dagLayout`, `dagSlice`, `dagStats`, `darken`, `decodeRawKeyInput`
- `decodeRawKeySequence`, `defer`, `defineAppShellComposition`, `defineBindingLifecycleOwner`, `defineBlock`, `defineBlockPackage`, `defineBlockSchemaAdapter`, `defineComponentMetadata`, `defineDataProvider`, `defineDataRequirement`, `defineLayoutEnvelope`, `defineSchemaBlock`
- `defineSelectionOwner`, `defineTheme`, `defineThemeSafePairs`, `defineViewData`, `deltaEOk`, `denseComparisonBlock`, `denseComparisonSchemaAdapter`, `denseComparisonSchemaBlock`, `desaturate`, `detectColorScheme`, `detectOutputMode`, `directionalSide`
- `disposeBinding`, `dividerBlock`, `dividerSchemaAdapter`, `dividerSchemaBlock`, `doctorTheme`, `dot`, `enumeratedList`, `explainability`, `explainabilityWalkthroughBlock`, `explainabilityWalkthroughSchemaAdapter`, `explainabilityWalkthroughSchemaBlock`, `explorationListBlock`
- `explorationListSchemaAdapter`, `explorationListSchemaBlock`, `extendTheme`, `extractSelectionText`, `filter`, `findFlameNode`, `fixturePromotionText`, `FLAG_BOLD`, `FLAG_DASHED`, `FLAG_DIM`, `FLAG_EMPTY`, `FLAG_INVERSE`
- `FLAG_STRIKETHROUGH`, `flamegraphSurface`, `forceGraphSurface`, `forceSimulation`, `forceTextPresentation`, `formattedDocumentBlock`, `formattedDocumentSchemaAdapter`, `formattedDocumentSchemaBlock`, `formatTickValue`, `framedGroupBlock`, `framedGroupSchemaAdapter`, `framedGroupSchemaBlock`
- `fromDTCG`, `FULL_MASK`, `gamutMapOklch`, `gamutRelativeOklch`, `getDefaultContext`, `gradientText`, `graphemeClusterWidth`, `graphemeWidth`, `GRAPHQL_BIJOU_BLOCK_DEBUG_SUMMARY_VERSION`, `group`, `guidedFlow`, `HalfBlockCanvas`
- `hashUiSceneValue`, `headerBox`, `headerBoxSurface`, `heatmapSurface`, `hexToRgb`, `HIDE_CURSOR`, `hierarchyBlock`, `hierarchySchemaAdapter`, `hierarchySchemaBlock`, `hyperlink`, `inferPlotDomains`, `inFlowStatusBlock`
- `inFlowStatusSchemaAdapter`, `inFlowStatusSchemaBlock`, `inlineStatusBlock`, `inlineStatusSchemaAdapter`, `inlineStatusSchemaBlock`, `input`, `inspector`, `inspectorPanelBlock`, `inspectorPanelSchemaAdapter`, `inspectorPanelSchemaBlock`, `installRuntimeViewportOverlay`, `interpolateHue`
- `invalidateBinding`, `isActiveBindingCollection`, `isActiveBindingEntry`, `isAppShellComposition`, `isBindingLifecycleOwner`, `isBindingLifecycleRecord`, `isBindingSnapshot`, `isBlockDefinition`, `isBlockRenderNode`, `isBlockSchemaAdapter`, `isCommandIntent`, `isDagSource`
- `isDataProvider`, `isDataRequirement`, `isNoColor`, `isOklchInSrgb`, `isPackedSurface`, `isProviderResolution`, `isProviderScope`, `isResolvedColor`, `isResolvedLayoutEnvelope`, `isSameCell`, `isSchemaBoundBlockDefinition`, `isSelectionOwner`
- `isSlicedDagSource`, `isThemeColorRuleDefinition`, `isTokenRef`, `isViewDataContract`, `isWideChar`, `kbd`, `layoutConstraints`, `layoutExplanationFacts`, `layoutExplanationText`, `layoutFlamegraph`, `layoutPreference`, `leastVivid`
- `lerp3`, `lighten`, `lineY`, `linkDestinationBlock`, `linkDestinationSchemaAdapter`, `linkDestinationSchemaBlock`, `lintModeLowering`, `loadRandomLogo`, `log`, `lowerBijouBlockToUiScene`, `lowerProfunctorPageArtifacts`, `lowerUiSceneToBrowser`
- `lowerUiSceneToBrowserProof`, `lowerUiSceneToSurface`, `lowerUiSceneToTerminalProof`, `makeBgFill`, `markdown`, `MAX_PACKED_BIJOU_CELLS`, `MAX_PACKED_BIJOU_DIMENSION`, `MAX_PACKED_BIJOU_GLYPH_CODE_UNITS`, `MAX_PACKED_BIJOU_GLYPH_UTF8_BYTES`, `MAX_PACKED_BIJOU_SIDE_TABLE_ENTRIES`, `maxSrgbChroma`, `measureTextContent`
- `minContrastWith`, `mirrorGlyph`, `mirrorGlyphs`, `mirrorsLayout`, `mix`, `modeAwarePrimitiveBlock`, `modeAwarePrimitiveSchemaAdapter`, `modeAwarePrimitiveSchemaBlock`, `modeLoweringReportText`, `mostVivid`, `multipleChoiceBlock`, `multipleChoiceSchemaAdapter`
- `multipleChoiceSchemaBlock`, `multiselect`, `nearestAnsi256`, `normalizeHue`, `normalizePoints`, `note`, `nthColor`, `observeTheme`, `oklabToOklch`, `oklabToRgb`, `oklchToOklab`, `oklchToRgb`
- `orderForDirection`, `PACKED_BIJOU_CELL_FORMAT`, `PACKED_BIJOU_CELL_STRIDE`, `PACKED_BIJOU_CELLS_VALIDATION_CODES`, `PACKED_BIJOU_CELLS_VERSION`, `PACKED_BIJOU_GLYPH_POLICY`, `PACKED_BIJOU_SCENE_VERSION`, `PackedBijouCellsValidationError`, `paginator`, `paintLayoutNode`, `parseAnsiToSurface`, `parseBlockSchema`
- `parsePackedBijouCellsReceipt`, `pathProgressBlock`, `pathProgressSchemaAdapter`, `pathProgressSchemaBlock`, `peerNavigationBlock`, `peerNavigationSchemaAdapter`, `peerNavigationSchemaBlock`, `perfOverlaySurface`, `placeInRect`, `plot`, `plotSurface`, `preferenceListSurface`
- `preferenceRowSurface`, `preparePreferenceRow`, `preparePreferenceSections`, `prepareWrappedText`, `PRESETS`, `ProfunctorPageTargetError`, `progressBar`, `progressIndicatorBlock`, `progressIndicatorSchemaAdapter`, `progressIndicatorSchemaBlock`, `progressiveDisclosureBlock`, `progressiveDisclosureSchemaAdapter`
- `progressiveDisclosureSchemaBlock`, `provide`, `providerScope`, `ProviderScope`, `RE035_LAYOUT_SCOPE`, `readerSurfaceBlock`, `readerSurfaceSchemaAdapter`, `readerSurfaceSchemaBlock`, `readRuntimeViewport`, `renameRuleAuthoredTheme`, `renderAccessiblePlot`, `renderBlockTree`
- `renderByMode`, `renderDiff`, `renderGridAndAxes`, `renderPipePlot`, `renderUiSceneBrowserMarkup`, `renderWithResolvedLayout`, `REPLAY_EVENT_KINDS`, `REPLAY_EVENT_SCHEMA`, `ReplayOutboxError`, `resolveClock`, `resolveColor`, `resolveCtx`
- `resolveDirection`, `resolveMarkRGB`, `resolvePreferenceRowLayout`, `resolveProviderRequirement`, `resolveProviderRequirements`, `resolveSafeCtx`, `resolveStackLayout`, `resolveThemeColorRef`, `reverseFixturePromotionRecord`, `rgbToAnsi16`, `rgbToAnsi256`, `rgbToHex`
- `rgbToOklab`, `rgbToOklch`, `ROTATION_CHAR_MAP`, `ruleAuthoredDefinitions`, `ruleX`, `ruleY`, `sanitizeNonNegativeInt`, `sanitizeOptionalNonNegativeInt`, `sanitizeOptionalPositiveInt`, `sanitizePlainTerminalText`, `sanitizePositiveInt`, `sanitizeRuntimeDimension`
- `sanitizeTerminalText`, `SAPPHIRE_HUE`, `saturate`, `scaleBand`, `scaleLinear`, `scaleLog`, `scaleOklch`, `scope`, `segmentGraphemes`, `select`, `selectionClipboardEffect`, `selectionRange`
- `selectionRegion`, `selectLogoSize`, `separator`, `separatorSurface`, `setDefaultContext`, `setDefaultContextInitializer`, `shortcutCueBlock`, `shortcutCueSchemaAdapter`, `shortcutCueSchemaBlock`, `shouldApplyBg`, `SHOW_CURSOR`, `singleChoiceBlock`
- `singleChoiceSchemaAdapter`, `singleChoiceSchemaBlock`, `skeleton`, `sleep`, `solveGridRects`, `solveSplitAxisSizes`, `solveSplitPaneRects`, `sparkline`, `spinnerFrame`, `stableUiSceneStringify`, `standardBlockPackageManifest`, `standardBlocks`
- `standardBlockStories`, `statsPanelSurface`, `stepper`, `storyCaptureMatrixText`, `stringToSurface`, `stripAnsi`, `styled`, `styledStatus`, `surfaceFrameHash`, `surfaceToPlainString`, `surfaceToString`, `suspendBinding`
- `systemClock`, `table`, `tableSurface`, `tabs`, `TEAL_ORANGE_PINK`, `temporalDependencyBlock`, `temporalDependencySchemaAdapter`, `temporalDependencySchemaBlock`, `TEXT_PRESENTATION_SELECTOR`, `textarea`, `textEntryBlock`, `textEntrySchemaAdapter`
- `textEntrySchemaBlock`, `themeContrastRatio`, `timeline`, `timer`, `toDTCG`, `tokenCandidate`, `tokenDefinitionPaths`, `tokenRef`, `transientOverlayBlock`, `transientOverlaySchemaAdapter`, `transientOverlaySchemaBlock`, `tree`
- `tryResolveColor`, `tv`, `UI_SCENE_BROWSER_ENDPOINT_VERSION`, `UI_SCENE_IR_VERSION`, `UI_SCENE_PARITY_VERSION`, `UI_SCENE_RECEIPT_VERSION`, `UNDERLINE_CURLY`, `UNDERLINE_DOTDASH`, `UNDERLINE_SOLID`, `updateRuntimeViewport`, `validateBlockMetadata`, `validateBlockPackageManifest`
- `validateComponentMetadata`, `validateUiSceneIr`, `ViewDataContract`, `VISOR_ARTIFACT_BUNDLE_VERSION`, `VISOR_REPLAY_METADATA_VERSION`, `VISOR_VISUAL_SCENE_FACTS_VERSION`, `withHiddenCursor`, `witnessUiSceneParity`, `wizard`, `wrapPreparedTextToWidth`, `wrapToWidth`, `writePlotText`

</details>

<details>
<summary>@flyingrobots/bijou/adapters/test (17 exports)</summary>

[Source entry point](../packages/bijou/src/adapters/test/index.ts)

- `_resetDefaultContextForTesting`, `auditStyle`, `COLOR_OPTIONS`, `createTestContext`, `expectContainsAnsi`, `expectHiddenCursor`, `expectNoAnsi`, `expectNoAnsiSgr`, `expectShownCursor`, `expectWritten`, `FRUIT_OPTIONS`, `MANY_OPTIONS`
- `mockClock`, `mockIO`, `mockRuntime`, `must`, `plainStyle`

</details>

<details>
<summary>@flyingrobots/bijou/perf (41 exports)</summary>

[Source entry point](../packages/bijou/src/core/render/packed-cell.ts)

- `CELL_STRIDE`, `CHAR_EMPTY`, `decodeChar`, `decodeModifiers`, `decodeOpacity`, `encodeChar`, `encodeModifiers`, `encodeOpacity`, `FLAG_BG_SET`, `FLAG_BOLD`, `FLAG_DASHED`, `FLAG_DIM`
- `FLAG_EMPTY`, `FLAG_FG_SET`, `FLAG_INVERSE`, `FLAG_STRIKETHROUGH`, `MAX_PACKED_CELL_UTF8_BYTES`, `OFF_ALPHA`, `OFF_BG_B`, `OFF_BG_G`, `OFF_BG_R`, `OFF_CHAR`, `OFF_FG_B`, `OFF_FG_G`
- `OFF_FG_R`, `OFF_FLAGS`, `OPACITY_MASK`, `packCell`, `packedCellsEqual`, `packedCellsEqualCross`, `packedStyleEqual`, `parseHex`, `parseHexInto`, `SIDE_TABLE_THRESHOLD`, `toHex`, `UNDERLINE_CURLY`
- `UNDERLINE_DOTDASH`, `UNDERLINE_MASK`, `UNDERLINE_NONE`, `UNDERLINE_SHIFT`, `UNDERLINE_SOLID`

</details>

<details>
<summary>@flyingrobots/bijou/viz (31 exports)</summary>

[Source entry point](../packages/bijou/src/core/viz/index.ts)

- `areaY`, `barY`, `BrailleCanvas`, `computeHdrHistogram`, `computePlotLayout`, `dot`, `findFlameNode`, `flamegraphSurface`, `forceGraphSurface`, `forceSimulation`, `formatTickValue`, `HalfBlockCanvas`
- `heatmapSurface`, `inferPlotDomains`, `layoutFlamegraph`, `lineY`, `normalizePoints`, `plot`, `plotSurface`, `renderAccessiblePlot`, `renderGridAndAxes`, `renderPipePlot`, `resolveMarkRGB`, `ruleX`
- `ruleY`, `scaleBand`, `scaleLinear`, `scaleLog`, `scaleOklch`, `surfaceToPlainString`, `writePlotText`

</details>

<details>
<summary>@flyingrobots/bijou-i18n (7 exports)</summary>

[Source entry point](../packages/bijou-i18n/src/index.ts)

- `createI18nRuntime`, `createI18nRuntimeAsync`, `createRuntimeLocalizationPort`, `freezeLocalizedObject`, `freezeLocalizedValue`, `isJsonShapedLocalizedValue`, `ref`

</details>

<details>
<summary>@flyingrobots/bijou-i18n-tools (30 exports)</summary>

[Source entry point](../packages/bijou-i18n-tools/src/index.ts)

- `authoringCatalogsFromStringTable`, `compileCatalogs`, `decodeExchangeValue`, `encodeExchangeValue`, `exportCatalogBundle`, `exportStringTable`, `exportTranslationRows`, `exportTranslationWorkbook`, `hashSourceValue`, `importCatalogBundle`, `importTranslationRows`, `importTranslationWorkbook`
- `markStaleTranslations`, `parseCatalogBundleJson`, `parseDelimitedSheet`, `parseExchangeSheet`, `parseStringTable`, `pseudoLocalize`, `pullCatalogBundleFromService`, `pullTranslationWorkbookFromService`, `pushCatalogBundleToService`, `pushTranslationWorkbookToService`, `ref`, `runtimeCatalogsByLocaleFromStringTable`
- `runtimeCatalogsForLocaleFromStringTable`, `serializeCatalogBundleJson`, `serializeDelimitedSheet`, `serializeExchangeSheet`, `serializeStringTable`, `stringTableFromDelimitedSheet`

</details>

<details>
<summary>@flyingrobots/bijou-i18n-tools-node (15 exports)</summary>

[Source entry point](../packages/bijou-i18n-tools-node/src/index.ts)

- `createCatalogBundleFileLoader`, `createRuntimeCatalogDirectoryLoader`, `readCatalogBundleFile`, `readExchangeSheetFile`, `readExchangeWorkbookDirectory`, `readRuntimeCatalogFilesForLocale`, `readRuntimeCatalogFilesForLocaleSync`, `readStringTableFile`, `readStringTableFileSync`, `writeCatalogBundleFile`, `writeExchangeSheetFile`, `writeExchangeWorkbookDirectory`
- `writeRuntimeCatalogFiles`, `writeRuntimeCatalogFilesSync`, `writeStringTableFile`

</details>

<details>
<summary>@flyingrobots/bijou-i18n-tools-xlsx (2 exports)</summary>

[Source entry point](../packages/bijou-i18n-tools-xlsx/src/index.ts)

- `parseExchangeWorkbookXlsx`, `serializeExchangeWorkbookXlsx`

</details>

<details>
<summary>@flyingrobots/bijou-mermaid (46 exports)</summary>

[Source entry point](../packages/bijou-mermaid/src/index.ts)

- `buildFlowGraph`, `cnode`, `compoundLayout`, `direction`, `FlowDb`, `formatSurfaceForOptions`, `renderAgentflowToSurface`, `renderArchitectureToSurface`, `renderBlockToSurface`, `renderC4ToSurface`, `renderClassToSurface`, `renderCynefinToSurface`
- `renderErToSurface`, `renderEventModelingToSurface`, `renderFlowDbToSurface`, `renderGanttToSurface`, `renderGenericGraphToSurface`, `renderGitGraphToSurface`, `renderInfoToSurface`, `renderIshikawaToSurface`, `renderJourneyToSurface`, `renderKanbanToSurface`, `renderMermaid`, `renderMermaidToSurface`
- `renderMindmapToSurface`, `renderPacketToSurface`, `renderPieToSurface`, `renderQuadrantToSurface`, `renderRadarToSurface`, `renderRailroadToSurface`, `renderRequirementToSurface`, `renderSankeyToSurface`, `renderSequenceToSurface`, `renderStateToSurface`, `renderSwimlaneToSurface`, `renderTimelineToSurface`
- `renderTreemapToSurface`, `renderTreeViewToSurface`, `renderUsecaseToSurface`, `renderVennToSurface`, `renderWardleyToSurface`, `renderXyChartToSurface`, `resolveMermaidPalette`, `shiftLayout`, `surfaceToString`, `terminalMeasurer`

</details>

<details>
<summary>@flyingrobots/bijou-terminal-host (implementation dependency)</summary>

[Source entry point](../packages/bijou-terminal-host/src/index.ts)

Shared process-compatible terminal adapters used by the Node and Bun hosts. Prefer `@flyingrobots/bijou-node` or `@flyingrobots/bijou-bun` in application code.

</details>

<details>
<summary>@flyingrobots/bijou-node (27 exports)</summary>

[Source entry point](../packages/bijou-node/src/index.ts)

- `_registerDefaultContextInitializerForTesting`, `_resetInitializedForTesting`, `BijouBootstrapError`, `canonicalJson`, `chalkStyle`, `createMemoryReplayOutbox`, `createNodeContext`, `createReplayFileOutbox`, `createReplayOutbox`, `detectRefreshRate`, `initDefaultContext`, `isBijouWorker`
- `nodeIO`, `nodeRuntime`, `rasterizeSurface`, `recordDemoGif`, `REPLAY_EVENT_KINDS`, `REPLAY_EVENT_SCHEMA`, `ReplayOutboxError`, `runInWorker`, `scopedNodeIO`, `ScopedNodeIOError`, `sendToMain`, `startApp`
- `startWorkerApp`, `surfaceFrameHash`, `writeSurfaceGif`

</details>

<details>
<summary>@flyingrobots/bijou-bun (27 exports)</summary>

[Source entry point](../packages/bijou-bun/src/index.ts)

- `_registerDefaultContextInitializerForTesting`, `_resetInitializedForTesting`, `BijouBootstrapError`, `bunIO`, `bunRuntime`, `canonicalJson`, `chalkStyle`, `createBunContext`, `createMemoryReplayOutbox`, `createReplayFileOutbox`, `createReplayOutbox`, `detectRefreshRate`
- `initDefaultContext`, `isBijouWorker`, `rasterizeSurface`, `recordDemoGif`, `REPLAY_EVENT_KINDS`, `REPLAY_EVENT_SCHEMA`, `ReplayOutboxError`, `runInWorker`, `scopedBunIO`, `ScopedBunIOError`, `sendToMain`, `startApp`
- `startWorkerApp`, `surfaceFrameHash`, `writeSurfaceGif`

</details>

<details>
<summary>@flyingrobots/bijou-tui (419 exports)</summary>

[Source entry point](../packages/bijou-tui/src/index.ts)

- `accordionKeyMap`, `activateFocusedNotification`, `activeFrameLayer`, `activeRuntimeView`, `animate`, `appendFrameKeyLog`, `appendInputRoutingRecord`, `appendRuntimeCommands`, `appendRuntimeEffects`, `applyRuntimeCommandBuffer`, `batch`, `blinds`
- `blindsShader`, `browsableList`, `browsableListKeyMap`, `browsableListSurface`, `bufferRuntimeRouteResult`, `canvas`, `CELL_GLYPH_ASCII_DENSITY_RAMP`, `CELL_GLYPH_UNICODE_CANDIDATES`, `chain`, `CLEAR_LINE`, `CLEAR_LINE_TO_END`, `CLEAR_SCREEN`
- `CLEAR_TO_END`, `clearAndHome`, `clearRuntimeViewsToRoot`, `clipToWidth`, `collapseAll`, `collectRuntimeViewBindings`, `ColorGradient`, `commandPalette`, `commandPaletteKeyMap`, `commandPaletteSurface`, `COMPACT_VIEWPORT_HEIGHT`, `COMPACT_VIEWPORT_WIDTH`
- `composite`, `compositeSurface`, `contentSurface`, `countNotificationHistory`, `cpFilter`, `cpFocusNext`, `cpFocusPrev`, `cpPageDown`, `cpPageUp`, `cpSelectedItem`, `createAccordionState`, `createBrowsableListState`
- `createCommandPaletteState`, `createDagPaneState`, `createEventBus`, `createFilePickerState`, `createFocusAreaState`, `createFocusAreaStateForSurface`, `createFramedApp`, `createGradient`, `createInputActionMap`, `createInputGestureRecognizer`, `createInputStack`, `createKeyMap`
- `createNavigableTableState`, `createNotificationState`, `createPagerState`, `createPagerStateForSurface`, `createPanelDockState`, `createPanelGroup`, `createPanelMaximizeState`, `createPanelVisibilityState`, `createPipeline`, `createRuntimeBuffers`, `createRuntimeCommandBuffer`, `createRuntimeComponentContract`
- `createRuntimeComponentNode`, `createRuntimeEffectBuffer`, `createRuntimeRetainedLayouts`, `createRuntimeStateMachine`, `createRuntimeViewStack`, `createScrollState`, `createScrollStateForContent`, `createSemanticSceneController`, `createSplitPaneState`, `createSpringState`, `createSubAppAdapter`, `createTweenState`
- `CURSOR_BAR`, `CURSOR_BLOCK`, `CURSOR_RESET`, `CURSOR_UNDERLINE`, `curtain`, `curtainShader`, `cycleNotificationFocus`, `dagPane`, `dagPaneClearSelection`, `dagPaneKeyMap`, `dagPanePageDown`, `dagPanePageUp`
- `dagPaneScrollBy`, `dagPaneScrollByX`, `dagPaneScrollToBottom`, `dagPaneScrollToTop`, `dagPaneSelectChild`, `dagPaneSelectLeft`, `dagPaneSelectNode`, `dagPaneSelectParent`, `dagPaneSelectRight`, `dagPaneSetSource`, `debugOverlay`, `DEFAULT_DOUBLE_TAP_MS`
- `defineInputDevice`, `defineInputFeature`, `describeFrameLayerStack`, `describeFrameRuntimeViewStack`, `describeKeyBindingConflict`, `diamond`, `diamondShader`, `diffSurfaces`, `dismissFocusedNotification`, `dismissNotification`, `dispatchRuntimeCommandIntent`, `dissolveShader`
- `drawer`, `dropInactiveRuntimeLayouts`, `EASINGS`, `emitFrameAction`, `emitMsg`, `emitMsgForPage`, `ENTER_ALT_SCREEN`, `enterScreen`, `evaluateSurfaceBudget`, `executeRuntimeEffectBuffer`, `EXIT_ALT_SCREEN`, `exitScreen`
- `expandAll`, `fadeShader`, `filePicker`, `filePickerKeyMap`, `filePickerSurface`, `findKeyBindingConflicts`, `findPaneContainer`, `fitCellGlyph`, `flex`, `flexSurface`, `flicker`, `focusArea`
- `focusAreaKeyMap`, `focusAreaPageDown`, `focusAreaPageUp`, `focusAreaScrollBy`, `focusAreaScrollByX`, `focusAreaScrollTo`, `focusAreaScrollToBottom`, `focusAreaScrollToTop`, `focusAreaScrollToX`, `focusAreaSetContent`, `focusAreaSurface`, `focusMapSurface`
- `focusMapText`, `focusNext`, `focusPrev`, `formatKeyCombo`, `fpBack`, `fpEnter`, `fpFocusNext`, `fpFocusPrev`, `FRAME_I18N_CATALOG`, `FRAME_MSG_TOKEN`, `FRAME_SHELL_THEME_MODE_SUPPORT`, `frameKeyInspectorLines`
- `frameKeyInspectorReport`, `getNodeId`, `getRenderStageTimings`, `getRuntimeComponentContract`, `getRuntimeRetainedLayout`, `glitch`, `glitchShader`, `gradientSurface`, `grayscaleFilter`, `grid`, `gridLayout`, `gridShader`
- `gridSurface`, `handleRuntimeComponentInput`, `hasNotifications`, `helpFor`, `helpForSurface`, `helpShort`, `helpShortSurface`, `helpView`, `helpViewSurface`, `HIDE_CURSOR`, `hitTestNotificationStack`, `hitTestRuntimeLayout`
- `HOME`, `hstack`, `hstackSurface`, `initSubApp`, `inputEventMatches`, `inputFeatureEvent`, `inputRoutingInspectorSurface`, `inputRoutingInspectorText`, `inspectFocusMap`, `inspectorDrawer`, `interactiveAccordion`, `invalidateRuntimeLayouts`
- `isCompactViewport`, `isFrameScopedMsg`, `isKeyMsg`, `isMinimized`, `isMouseMsg`, `isPageScopedMsg`, `isPulseMsg`, `isResizeMsg`, `isRuntimeCommandIntentEmission`, `isRuntimeCommandIntentRoute`, `isRuntimeViewBindingSource`, `isShellQuitConfirmAccept`
- `isShellQuitConfirmDismiss`, `isShellQuitRequest`, `KEYBOARD_INPUT_DEVICE_ID`, `keyboardFeature`, `keyboardModifierFeature`, `layoutInspectorOverlay`, `layoutInspectorText`, `layoutRasterText`, `listFocusNext`, `listFocusPrev`, `listPageDown`, `listPageUp`
- `listRuntimeRetainedLayouts`, `mapCmds`, `matrixShader`, `meltShader`, `minimizePane`, `modal`, `motion`, `motionMiddleware`, `mount`, `mouseMove`, `mousePress`, `mouseRelease`
- `mouseWheel`, `movePaneInContainer`, `navigableTable`, `navigableTableSurface`, `navTableFocusNext`, `navTableFocusPrev`, `navTableKeyMap`, `navTablePageDown`, `navTablePageUp`, `noise`, `notificationsNeedTick`, `notify`
- `overlay`, `PAGE_MSG_TOKEN`, `pageDown`, `pager`, `pagerKeyMap`, `pagerPageDown`, `pagerPageUp`, `pagerScrollBy`, `pagerScrollTo`, `pagerScrollToBottom`, `pagerScrollToTop`, `pagerSetContent`
- `pagerSurface`, `pageUp`, `parseKey`, `parseKeyCombo`, `parseMouse`, `parseUiSceneActionAttribute`, `pixelate`, `pixelateShader`, `place`, `placeSurface`, `popRuntimeView`, `presetFocused`
- `presetSideBySide`, `presetStacked`, `projectFrameControls`, `PropertyTween`, `proseSurface`, `pushNotification`, `pushRuntimeView`, `quit`, `QUIT`, `radial`, `radialShader`, `RASTER_GLYPH_CHARSETS`
- `RasterFont`, `RasterFontGlyph`, `rasterizeText`, `rasterTextSurface`, `rasterToGlyphSurface`, `raytraceAdd`, `raytraceCross`, `raytraceDot`, `raytraceLength`, `raytraceLookAtRay`, `raytraceNearestHit`, `raytraceNormalize`
- `raytraceOrbitCameraRay`, `raytracePlaneHit`, `raytraceReflect`, `raytraceScale`, `raytraceSphereHit`, `raytraceSub`, `relocateNotifications`, `RENDER_STAGE_TIMINGS_KEY`, `renderFrame`, `renderFrameKeyInspectorOverlay`, `renderFramePerfHudOverlay`, `renderNotificationHistory`
- `renderNotificationHistorySurface`, `renderNotificationStack`, `renderShellQuitOverlay`, `replaceRuntimeRootView`, `replaceTopRuntimeView`, `replaySemanticSceneActions`, `resetCursorStyle`, `resolveChildOrder`, `resolveNotificationGap`, `resolveOverlayMargin`, `resolveRuntimeInteractiveTarget`, `resolveShellQuitPolicy`
- `resolveSpringConfig`, `resolveTweenConfig`, `restoreLayoutState`, `restorePane`, `retainRuntimeLayout`, `reverse`, `routeRuntimeInput`, `run`, `runFramedApp`, `runScript`, `RUNTIME_COMPONENT_ALIGNMENTS`, `RUNTIME_COMPONENT_BLOCK_OVERFLOW_POLICIES`
- `RUNTIME_COMPONENT_INLINE_OVERFLOW_POLICIES`, `RUNTIME_COMPONENT_SIZE_MODES`, `RUNTIME_LAYOUT_INVALIDATION_CAUSES`, `RUNTIME_POINTER_ACTIONS`, `RUNTIME_POINTER_BUTTONS`, `runtimeActiveBindingLayers`, `runtimeCommandIntentEmission`, `runtimeCommandIntentRoute`, `runtimeComponentAcceptsInput`, `runtimeViewBindingSource`, `scanlines`, `scrambleShader`
- `scrollBy`, `scrollByX`, `scrollTo`, `scrollToBottom`, `scrollToTop`, `scrollToX`, `sequence`, `serializeLayoutState`, `setCursorStyle`, `sgrMouse`, `shouldUseShellQuitConfirm`, `SHOW_CURSOR`
- `sliceAnsi`, `spiral`, `spiralShader`, `splitPane`, `splitPaneFocusNext`, `splitPaneFocusPrev`, `splitPaneLayout`, `splitPaneResizeBy`, `splitPaneSetRatio`, `splitPaneSurface`, `SplitText`, `splitTextMotion`
- `SplitTextTween`, `SPRING_PRESETS`, `springStep`, `staticShader`, `statusBar`, `statusBarSurface`, `stripAnsi`, `summarizeFrameTimings`, `surfaceDiffSurface`, `surfaceDiffText`, `surfaceShaderFilter`, `testRuntime`
- `tick`, `tickNotifications`, `timeline`, `toast`, `toggleFocused`, `toggleMaximize`, `toggleMinimized`, `tooltip`, `TRANSITION_SHADERS`, `transitionRuntimeState`, `trimNotificationsToViewport`, `TUI_SPACING`
- `tvStatic`, `tween`, `tweenStep`, `typewriter`, `typewriterShader`, `UI_SCENE_ACTION_ATTRIBUTE`, `UI_SCENE_NODE_ID_ATTRIBUTE`, `underlyingFrameLayer`, `updateSubApp`, `validateRasterGlyphCharset`, `viewport`, `viewportSurface`
- `vignette`, `visibleLength`, `vstack`, `vstackSurface`, `wipe`, `wipeShader`, `WRAP_DISABLE`, `WRAP_ENABLE`, `wrapCmdForPage`, `wrapFrameMsg`, `wrapPageMsg`

</details>

<details>
<summary>@flyingrobots/bijou-tui-app (1 exports)</summary>

[Source entry point](../packages/bijou-tui-app/src/index.ts)

- `createTuiAppSkeleton`

</details>

<details>
<summary>@flyingrobots/bijou-web (17 exports)</summary>

[Source entry point](../packages/bijou-web/src/index.ts)

- `BIJOU_CANVAS_LADDER`, `BijouCanvasError`, `createCanvas2dPresenter`, `createPassThrough`, `createWebClock`, `createWebContext`, `createWebInteractiveContext`, `createWebInteractiveIO`, `createWebOutputIO`, `createWebRuntime`, `createWebStyle`, `GPU_BACKEND_UNAVAILABLE_CODE`
- `isGpuBackendUnavailable`, `mountBijouCanvas`, `mountBijouDom`, `WEB_UNSUPPORTED_CAPABILITY`, `WebUnsupportedCapabilityError`

</details>

The command entry points are [bijou-mcp](../packages/bijou-mcp/src/server.ts) and [create-bijou-tui-app](../packages/create-bijou-tui-app/src/cli.ts).
