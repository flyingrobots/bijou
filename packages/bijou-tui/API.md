# API Reference — @flyingrobots/bijou-tui

This page lists every export of `@flyingrobots/bijou-tui` 8.0.0, grouped by
purpose. The package has one entry point, the package root. Each group gives
the signatures and defaults that the source sets. For the full shape of an
options type, read its TypeScript declaration.

Start with [GUIDE.md](./GUIDE.md) for the first app. The
[Advanced Guide](./ADVANCED_GUIDE.md) explains the runtime engine, the render
pipeline, presenters and inspectors in more depth.

## Contents

- [Core types and messages](#core-types-and-messages)
- [Running an app](#running-an-app)
- [Commands](#commands)
- [Event bus](#event-bus)
- [Key and mouse parsing](#key-and-mouse-parsing)
- [Screen control](#screen-control)
- [Render pipeline and post-process shaders](#render-pipeline-and-post-process-shaders)
- [Sub-app composition](#sub-app-composition)
- [Layout](#layout)
- [Framed apps](#framed-apps)
- [Panel state, docking and layout presets](#panel-state-docking-and-layout-presets)
- [Page transitions](#page-transitions)
- [Key maps, key-binding conflicts and help](#key-maps-key-binding-conflicts-and-help)
- [Input stacks, panel groups and input action maps](#input-stacks-panel-groups-and-input-action-maps)
- [Overlays](#overlays)
- [Notifications](#notifications)
- [Stateful interactive components](#stateful-interactive-components)
- [Animation and motion](#animation-and-motion)
- [Canvas, raytracing and glyph fitting](#canvas-raytracing-and-glyph-fitting)
- [Raster fonts and raster text](#raster-fonts-and-raster-text)
- [Inspectors and diagnostics](#inspectors-and-diagnostics)
- [Scripted driver and test runtime](#scripted-driver-and-test-runtime)
- [Semantic scene apps](#semantic-scene-apps)
- [Runtime engine](#runtime-engine)
- [Design-language constants](#design-language-constants)

## Core types and messages

| Export | Meaning |
| --- | --- |
| `App<Model, M = never>` | `init(): [Model, Cmd<M>[]]`, `update(msg, model): [Model, Cmd<M>[]]`, `view(model): ViewOutput`, and an optional `routeRuntimeIssue?(issue): M \| undefined`. |
| `ViewOutput` | `Surface \| LayoutNode`. A raw string is not a valid view. |
| `Cmd<M>` | `(emit, capabilities) => CmdResult \| Promise<CmdResult>`. The result is a message, `QUIT`, a cleanup (`{ dispose() }` or a function), or `undefined`. `capabilities` has `onPulse(handler)`, and the event bus also supplies `sleep(ms)`, `defer()` and `now()` (optional in the type). |
| `KeyMsg` | `{ type: 'key', key, ctrl, alt, shift }`. |
| `ResizeMsg` | `{ type: 'resize', columns, rows }`. |
| `MouseMsg` | `{ type: 'mouse', button, action, col, row, shift, alt, ctrl }`. |
| `MouseButton` | `'left' \| 'middle' \| 'right' \| 'none'`. |
| `MouseAction` | `'press' \| 'release' \| 'move' \| 'scroll-up' \| 'scroll-down'`. |
| `MouseTrackingMode` | `'press' \| 'drag' \| 'any'`. |
| `PulseMsg` | `{ type: 'pulse', dt }`, the shared animation pulse. |
| `QUIT`, `QuitSignal` | The sentinel a command returns to stop the runtime, and its type. |
| `isKeyMsg`, `isResizeMsg`, `isMouseMsg`, `isPulseMsg` | Type guards on `unknown`. |
| `RuntimeIssue`, `RuntimeIssueLevel`, `RuntimeIssueSource` | `{ level: 'warning' \| 'error', source: 'command' \| 'eventbus' \| 'runtime', message, atMs, error? }`. |
| `BijouContext`, `Cell`, `Surface` | Re-exported from `@flyingrobots/bijou`. |

## Running an app

`run(app, options?): Promise<void>` runs an `App`. In `interactive` mode it
starts the event loop and resolves after the app quits. In `static`, `pipe`
and `accessible` modes it renders the first `view()` once, writes it through
`ctx.io.write()`, and returns. It does not run the commands from `init()` in
those modes.

`RunOptions<M>`:

| Option | Default | Behaviour |
| --- | --- | --- |
| `ctx` | `getDefaultContext()` | The context. Node hosts get one from `@flyingrobots/bijou-node`. |
| `altScreen` | `true` | With `hideCursor`, controls the screen setup. The runtime enters the alternate screen, hides the cursor and disables wrap when either option is `true`. Set both to `false` to skip all three. |
| `hideCursor` | `true` | See `altScreen`. |
| `mouse` | `false` | `true` enables SGR mouse input in `drag` mode. |
| `mouseMode` | none | `'press'`, `'drag'` or `'any'` (hover). When set, it enables mouse input whatever `mouse` says. |
| `middlewares` | none | Event-bus middleware, `(msg, next) => void`, installed before input starts. |
| `configurePipeline` | none | `(pipeline: RenderPipeline) => void`, called after the built-in stages are installed. |
| `surfaceBudget` | none | `SurfaceBudgetThresholds`. Each violation is routed once as a `warning` runtime issue. |
| `commandBackpressureThreshold` | `1000` | Pending command count that triggers a warning. `0` disables it. |
| `css` | none | A BCSS stylesheet string, applied in the `Layout` stage. |
| `presenter` | none | A `SurfacePresenter`. See [Surface presenters](./ADVANCED_GUIDE.md#surface-presenters). |

`SurfacePresenter` has `present(current, target, ctx)` and optional `enter()`,
`exit()` and `onResize(cols, rows)`.

## Commands

| Export | Signature | Behaviour |
| --- | --- | --- |
| `quit` | `quit<M>(): Cmd<M>` | Returns `QUIT`. |
| `tick` | `tick<M>(ms, msg): Cmd<M>` | Waits `ms` milliseconds, then delivers `msg`. |
| `batch` | `batch<M>(...cmds): Cmd<M>[]` | Returns the commands as an array. |

## Event bus

`createEventBus<M>(options?): EventBus<M>` creates the bus that the runtime
uses internally. Hosts and tests can create their own.

`EventBus<M>` members: `on(handler)`, `emit(msg)`, `connectIO(io, { mouse? })`,
`runCmd(cmd)`, `onQuit(handler)`, `startPulse(fps?)`, `stopPulse()`,
`onPulse(handler)`, `use(middleware)`, `drain()`, `getCommandDiagnostics()`
and `dispose()`. The subscription methods return a handle with `dispose()`.

`CreateEventBusOptions` (not exported by name): `onCommandRejected`,
`onCommandBackpressure`, `onError`, `commandBackpressureThreshold` and
`clock`.

Types: `BusMsg<M>` (`KeyMsg | ResizeMsg | MouseMsg | PulseMsg | M`),
`CommandQueueDiagnostics`, `CommandBackpressureInfo`.

## Key and mouse parsing

- `parseKey(raw: string): KeyMsg` turns raw terminal input into a key message.
- `parseMouse(raw: string): MouseMsg | null` parses one SGR mouse sequence.

## Screen control

Functions that write escape sequences to an `IOPort`:

- `enterScreen(io)`: alternate screen, hidden cursor, wrap off, clear, home.
- `exitScreen(io)`: cursor shown, wrap on, alternate screen left.
- `clearAndHome(io)`, `renderFrame(io, content: string)`.
- `setCursorStyle(io, shape: CursorShape, { blink? })` and
  `resetCursorStyle(io)`. `CursorShape` is `'block' | 'underline' | 'bar'`.

Constants: `ENTER_ALT_SCREEN`, `EXIT_ALT_SCREEN`, `HIDE_CURSOR`,
`SHOW_CURSOR`, `WRAP_DISABLE`, `WRAP_ENABLE`, `CLEAR_SCREEN`, `CLEAR_TO_END`,
`CLEAR_LINE_TO_END`, `CLEAR_LINE`, `HOME`, `CURSOR_BLOCK`,
`CURSOR_UNDERLINE`, `CURSOR_BAR`, `CURSOR_RESET`.

## Render pipeline and post-process shaders

`createPipeline(options?): RenderPipeline` builds a pipeline with the five
stages `RenderStage`: `'Layout'`, `'Paint'`, `'PostProcess'`, `'Diff'` and
`'Output'`. `RenderPipeline.use(stage, middleware)` adds middleware, and
`onStageComplete(handler)` observes stage timings. Middleware is synchronous:
`(state: RenderState, next) => void`.

- `getRenderStageTimings(state)` and `RENDER_STAGE_TIMINGS_KEY` read the
  timings recorded for the current frame.
- `grayscaleFilter(): RenderMiddleware` converts the target Surface to
  grayscale.
- `motionMiddleware(): RenderMiddleware` drives `motion()` nodes. `run()`
  installs it in the `Layout` stage.
- `surfaceShaderFilter(...shaders: SurfaceShader[]): RenderMiddleware` runs
  post-process shaders over the target Surface.

| Shader | Options and defaults |
| --- | --- |
| `scanlines(options?)` | `dimFactor` 0.78, `startBright` `true`. |
| `flicker(options?)` | `minFactor` 0.94, `maxFactor` 1.04. |
| `noise(options?)` | `intensity` 0.12. |
| `vignette(options?)` | `edgeFactor` 0.72, `exponent` 1.6. |

Types: `RenderState`, `RenderMiddleware`, `RenderStage`, `RenderPipeline`,
`RenderStageTiming`, `RenderStageCompleteHandler`, `RenderStageObserver`,
`CreatePipelineOptions` (`now`, `onPlanRebuild`), `SurfaceShader`,
`SurfaceShaderContext`, `ScanlinesShaderOptions`, `FlickerShaderOptions`,
`NoiseShaderOptions`, `VignetteShaderOptions`.

## Sub-app composition

| Export | Signature | Behaviour |
| --- | --- | --- |
| `mount` | `mount(app, { model, onMsg, mapCmd? }): [ViewOutput, Cmd<ParentMsg>[]]` | Calls `app.view(model)`. The command list is always empty. |
| `initSubApp` | `initSubApp(app, { onMsg, mapCmd? }): [SubModel, Cmd<ParentMsg>[]]` | Calls `app.init()` and maps its commands. |
| `updateSubApp` | `updateSubApp(app, msg, model, { onMsg, mapCmd? })` | Calls `app.update()` and maps its commands. |
| `mapCmds` | `mapCmds(cmds, mapper)` | Wraps each command so that emitted and returned messages pass through `mapper`. |
| `createSubAppAdapter` | `createSubAppAdapter<ParentMsg, SubMsg>(cases)` | Builds `(msg: SubMsg) => ParentMsg` from one handler per `type`. TypeScript requires every case. An unknown `type` throws. |

Types: `MountOptions`, `MountedApp`, `SubAppAdapterCases`.

## Layout

String layout: `vstack(...blocks)`, `hstack(gap, ...blocks)` and
`place(content, { width, height, hAlign?, vAlign? })`. `HAlign` is
`'left' | 'center' | 'right'`; `VAlign` is `'top' | 'middle' | 'bottom'`.

Surface layout:

- `contentSurface(content: string): Surface` and
  `proseSurface(content, { width })`, which wraps at word boundaries.
- `vstackSurface(...content: SurfaceContent[])`,
  `hstackSurface(gap, ...content)` and
  `placeSurface(content, PlaceOptions)`. `SurfaceContent` is
  `string | Surface`.

Flexbox: `flex(options, ...children): string` and
`flexSurface(options, ...children): Surface`. `FlexOptions` has `direction`
(`'row' | 'column'`), `width`, `height`, `gap`, `bgToken` and `ctx`. Each child
has `content`, `flex`, `basis`, `minSize`, `maxSize`, `align` and `bgToken`.

Split panes: `createSplitPaneState({ ratio?, focused? })`,
`splitPaneSetRatio`, `splitPaneResizeBy`, `splitPaneFocusNext`,
`splitPaneFocusPrev`, `splitPaneLayout(state, options)`,
`splitPane(state, options): string` and
`splitPaneSurface(state, options): Surface`. Options: `direction`, `width`,
`height`, `minA`, `minB`, `dividerSize`, `dividerChar`, `paneA` and `paneB`
(`(width, height) => string` or `Surface`).

Grids: `gridLayout(options): ReadonlyMap<string, LayoutRect>`,
`grid(options): string` and `gridSurface(options): Surface`. Options:
`width`, `height`, `columns` and `rows` (`GridTrack[]`, a number of cells or
`` `${number}fr` ``), `areas` (named-area rows), `gap` and `cells` (one
renderer per area name).

Viewport: `viewport(options): string` and `viewportSurface(options): Surface`
show a scrolled window of `content` with a scrollbar (default `true`, mode
`'gutter'`). Scroll state: `createScrollState(content, height, width?)`,
`createScrollStateForContent`, `scrollBy`, `scrollTo`, `scrollByX`,
`scrollToX`, `scrollToTop`, `scrollToBottom`, `pageDown` and `pageUp`.
ANSI string helpers: `stripAnsi`, `visibleLength`, `clipToWidth` and
`sliceAnsi`.

Status bar: `statusBar({ left?, center?, right?, width, fillChar? }): string`
and `statusBarSurface(options): Surface`.

Types: `HAlign`, `VAlign`, `PlaceOptions`, `ProseSurfaceOptions`,
`SurfaceContent`, `LayoutRect`, `FlexOptions`, `FlexChild`,
`SurfaceFlexChild`, `SplitPaneDirection`, `SplitPaneFocus`, `SplitPaneState`,
`SplitPaneLayout`, `SplitPaneOptions`, `SplitPaneSurfaceOptions`, `GridTrack`,
`GridOptions`, `GridSurfaceOptions`, `GridLayoutResult`, `ViewportContent`,
`ViewportOptions`, `ViewportSurfaceOptions`, `ScrollState`,
`StatusBarOptions`.

## Framed apps

`createFramedApp(options): FramedApp<PageModel, Msg>` builds a shell with
tabs, panes, help, an optional command palette, notifications, settings and a
perf HUD. A `FramedApp` is an `App`, and `app.run(options?)` runs it with
mouse input on by default. `runFramedApp(options, runOptions?)` does both in
one call. `FramedAppRunOptions` adds `frameBudgetMs`, which defaults to
`1000 / ctx.runtime.refreshRate`.

`CreateFramedAppOptions`:

| Option | Default | Behaviour |
| --- | --- | --- |
| `pages` | required | `FramePage[]`. |
| `defaultPageId` | first page | Initial page. |
| `title` | none | Frame title. |
| `headerStyle` | none | Returns a `FrameHeaderStyle` for the active tab. |
| `initialColumns`, `initialRows` | 80, 24 | Size before the first resize. |
| `bodyTopRows`, `bodyBottomRows` | 1, 1 | Rows reserved for chrome above and below the page. |
| `globalKeys` | none | `KeyMap<Msg>` checked for every page. |
| `keyPriority` | `'frame-first'` | See [Key routing](./GUIDE.md#key-routing). |
| `enableCommandPalette` | off | Enables `ctrl+p`, `:` and `/`. |
| `helpLineSource` | none | Overrides the footer hint. |
| `observeKey` | none | Sees every key and its route: `palette`, `help`, `frame`, `global`, `page` or `unhandled`. |
| `settings` | none | Returns `FrameSettings` for the settings drawer. Enables `ctrl+,` and `F2`, as do two or more shell theme choices. |
| `shellThemes`, `onShellThemeChange` | none | Stock shell themes in the settings drawer. A theme with more than one mode enables `ctrl+t`. |
| `notificationCenter` | none | Returns `FrameNotificationCenter` content. |
| `runtimeNotifications` | on | `false`, `true` or `FrameRuntimeNotificationOptions` (`placement` `'LOWER_RIGHT'`, `durationMs` 6000, `margin` 1, `gap` 1, `overflow` `'wrap'`). Shows runtime issues as notifications. |
| `overlayFactory` | none | `(ctx: FrameOverlayContext) => Overlay[]`, with pane rectangles. |
| `transition`, `transitionDuration` | `'none'`, 300 | Page transition and its length in milliseconds. |
| `transitionOverride` | none | `(pageModel) => PageTransition`. |
| `transitionTimeline` | none | A `Timeline` with a `'progress'` track from 0 to 1. |
| `initialLayout` | none | A `SerializedLayoutState` to restore. |
| `i18n`, `ctx` | none | Localization runtime and context for shell copy. |

`FramePage<PageModel, Msg>` has `id`, `title` (string or
`(model) => string`), `init()`, `update(msg, model)` and `layout(model)`, plus
optional `keyMap`, `inputAreas`, `modalKeyMap`, `layers`, `helpSource`,
`commandItems`, `searchItems` and `searchTitle`. `update()` receives
`Msg | MouseMsg | PulseMsg`. Keys reach a page only through its key maps.

`FrameLayoutNode` is one of:

- `{ kind: 'pane', paneId, render(width, height): ViewOutput, overflowX?, focusedGutterToken?, unfocusedGutterToken? }`
- `{ kind: 'split', splitId, direction?, state: SplitPaneState, minA?, minB?, paneA, paneB, dividerChar? }`
- `{ kind: 'grid', gridId, columns, rows, areas, gap?, cells }`

Message helpers for pages and integrations:

| Export | Behaviour |
| --- | --- |
| `notify(spec)` | Command that pushes a frame notification. `spec` is a `NotificationSpec` without `action`. |
| `emitFrameAction(action)` | Command that sends a `FrameAction` to the shell. |
| `emitMsg(msg)` | Command that returns `msg`. |
| `emitMsgForPage(pageId, msg)` | Command that returns a page-scoped message. |
| `wrapCmdForPage(pageId, cmd)` | Tags each message of `cmd` with the page id. |
| `wrapPageMsg`, `isPageScopedMsg`, `PAGE_MSG_TOKEN` | Build and detect page-scoped messages. |
| `wrapFrameMsg`, `isFrameScopedMsg`, `FRAME_MSG_TOKEN` | Build and detect frame-scoped messages. |

Layer and control introspection:

- `describeFrameLayerStack(model, options?)`, `activeFrameLayer(model, options?)`
  and `underlyingFrameLayer(model, options?)` return `FrameLayerDescriptor`
  values for the open shell layers.
- `describeFrameRuntimeViewStack(model, options?)` returns the same stack as a
  `FrameRuntimeViewStack`.
- `projectFrameControls(model, options?)` returns the active layer, the layer
  under it, and the footer hint and help sources.

Performance HUD: `summarizeFrameTimings(timings, frameBudgetMs)` and
`renderFramePerfHudOverlay(telemetry, options?): Overlay`.

Shell quit: `resolveShellQuitPolicy(ctx?)` returns `'immediate'` in `pipe`
mode and `'confirm'` otherwise. `shouldUseShellQuitConfirm(ctx?)`,
`isShellQuitRequest(msg)` (`q`, `escape`, `ctrl+c`),
`isShellQuitConfirmAccept(msg)` (`y`, `Y`, `enter`),
`isShellQuitConfirmDismiss(msg)` (`n`, `N`, `escape`, `q`) and
`renderShellQuitOverlay(...)` implement the quit confirmation.

`FRAME_I18N_CATALOG` is the catalog of shell copy for `@flyingrobots/bijou-i18n`.
`FRAME_SHELL_THEME_MODE_SUPPORT` is `{ single, paired }`.

Types: `CreateFramedAppOptions`, `FramedApp`, `FramedAppRunOptions`,
`FramedAppMsg`, `FramedAppUpdateResult`, `FramePage`, `FramePageMsg`,
`FramePageUpdateResult`, `FrameLayoutNode`, `FrameOverlayContext`,
`FrameModel`, `FrameAction`, `FramePaneScroll`, `FrameCommandItem`,
`FrameInputArea`, `FrameNotificationSpec`, `FrameRuntimeNotificationOptions`,
`FrameScopedMsg`, `PageScopedMsg`, `PageTransition`, `FrameHeaderStyle`,
`FrameShellTheme`, `FrameShellThemeFamily`, `FrameShellThemeMode`,
`FrameShellThemeModeSupport`, `FrameShellThemeSpec`, `FrameShellThemeChange`,
`FrameLayerKind`, `FrameLayerOwner`, `FrameLayerMetadata`,
`FrameLayerDescriptor`, `FrameLayerHintSource`, `FramePageLayerKind`,
`FramePageLayerRegistry`, `FrameContextDrawerLayerMetadata`,
`FrameControlProjection`, `FrameRuntimeLayer`, `FrameRuntimeViewStack`,
`DescribeFrameLayerStackOptions`, `FrameTimingSnapshot`,
`FramePerfHudTelemetry`, `FramePerfHudOverlayOptions`, `ShellQuitPolicy`.

## Panel state, docking and layout presets

The framed shell uses these reducers. They are pure and usable on their own.

- Minimize and maximize: `createPanelVisibilityState()`,
  `createPanelMaximizeState()`, `toggleMinimized(state, paneId, allPaneIds)`,
  `minimizePane(state, paneId, allPaneIds)`, `restorePane(state, paneId)`,
  `isMinimized(state, paneId)` and `toggleMaximize(state, paneId)`.
- Docking: `createPanelDockState()`,
  `movePaneInContainer(state, containerId, paneId, direction, childIds)`,
  `resolveChildOrder(state, containerId, defaultChildIds)`,
  `findPaneContainer(node, paneId)` and `getNodeId(node)`. `DockDirection`
  is `'up' | 'down' | 'left' | 'right'`.
- Layout state: `serializeLayoutState(model, pages, perPage?)` returns a
  `SerializedLayoutState` (`version: 1`, `activePageId`, `pages`), and
  `restoreLayoutState(state)` reads one back. `presetSideBySide(splitId)`,
  `presetStacked(splitId)` and `presetFocused(paneId)` return a
  `SerializedPageLayout`.

Types: `PanelVisibilityState`, `PanelMaximizeState`, `DockDirection`,
`PanelDockState`, `SerializedPageLayout`, `SerializedLayoutState`,
`LayoutPreset`.

## Page transitions

A `PageTransition` is a `BuiltinTransition` name or a `TransitionShaderFn`.
The shader receives a `TransitionCell` (`x`, `y`, `width`, `height`,
`progress`, `rand`, `frame`, `ctx`) and returns a `TransitionResult`
(`showNext`, and optionally `overrideChar`, `overrideCell` and
`overrideRole`, which is `'decoration'` or `'marker'`).

| Built-in name | Instance | Factory and defaults |
| --- | --- | --- |
| `'none'` | none | none |
| `'wipe'` | `wipeShader` | `wipe(direction = 'right')`; `WipeDirection` is `'left' \| 'right' \| 'up' \| 'down'` |
| `'dissolve'` | `dissolveShader` | none |
| `'grid'` | `gridShader` | none |
| `'fade'` | `fadeShader` | none |
| `'melt'` | `meltShader` | none |
| `'matrix'` | `matrixShader` | none |
| `'scramble'` | `scrambleShader` | none |
| `'radial'` | `radialShader` | `radial(originX = 0.5, originY = 0.5)` |
| `'diamond'` | `diamondShader` | `diamond(originX = 0.5, originY = 0.5)` |
| `'spiral'` | `spiralShader` | `spiral(turns = 3, originX = 0.5, originY = 0.5)` |
| `'blinds'` | `blindsShader` | `blinds(count = 8, direction = 'horizontal')` |
| `'curtain'` | `curtainShader` | `curtain(direction = 'vertical')` |
| `'pixelate'` | `pixelateShader` | `pixelate(maxBlockSize = 16)` |
| `'typewriter'` | `typewriterShader` | `typewriter(cursor = '▌')` |
| `'glitch'` | `glitchShader` | `glitch(intensity = 0.5)` |
| `'static'` | `staticShader` | `tvStatic(density = 0.7)` |

Combinators:

- `reverse(shader)` runs `shader` with `1 - progress` and inverts
  `showNext`. It drops `'marker'` overrides.
- `chain(a, b)` runs `a` for the first half of the progress and `b` for the
  second.
- `overlay(base, top)` uses `top`'s override when it has one. Otherwise it
  shows the next page where either shader does.

`TRANSITION_SHADERS` maps each built-in name to its shader (`'none'` maps to
`undefined`).

Types: `TransitionCell`, `TransitionResult`, `TransitionShaderFn`,
`TransitionOverrideRole`, `WipeDirection`, `BuiltinTransition`.

## Key maps, key-binding conflicts and help

`createKeyMap<A>(): KeyMap<A>` maps key descriptors such as `'q'`,
`'ctrl+c'` and `'shift+tab'` to action values.

`KeyMap<A>` methods: `bind(key, description, action)`,
`group(name, (g) => g.bind(...))`, `handle(msg)`, `enable(predicate)`,
`disable(predicate)`, `enableGroup(name)`, `disableGroup(name)` and
`bindings()`. A predicate is a description string or
`(binding: BindingInfo) => boolean`. `handle()` returns the action of the
first enabled binding that matches.

`parseKeyCombo(descriptor): KeyCombo` parses a descriptor and throws on an
unknown or repeated modifier. `formatKeyCombo(combo)` formats one for display.

Key-binding conflicts:

- `findKeyBindingConflicts(sources: KeyBindingSource[])` returns every combo
  that more than one binding claims, in first-claim order. A source is
  `{ source: string, bindings: BindingInfo[] }`. Pass one source to check one
  key map, or several to check a page against its frame. Disabled bindings
  are reported.
- `describeKeyBindingConflict(conflict)` returns one line that names the
  first enabled claim as the binding that is checked first.

This example is runnable:

```ts
import {
  createKeyMap,
  describeKeyBindingConflict,
  findKeyBindingConflicts,
} from '@flyingrobots/bijou-tui';

const keys = createKeyMap<string>()
  .bind('ctrl+p', 'Print', 'print')
  .bind('ctrl+p', 'Palette', 'palette');

for (const conflict of findKeyBindingConflicts([
  { source: 'page', bindings: keys.bindings() },
])) {
  console.warn(describeKeyBindingConflict(conflict));
}
```

Help text from any `BindingSource` (an object with `bindings()`):

- `helpView(source, options?)` and `helpViewSurface(source, options?)`:
  grouped, multi-line help.
- `helpShort(source, options?)` and `helpShortSurface(source, options?)`:
  one line.
- `helpFor(source, groupPrefix, options?)` and
  `helpForSurface(source, groupPrefix, options?)`: groups whose name starts
  with `groupPrefix`.

`HelpOptions`: `enabledOnly`, `groupFilter`, `separator`, `title`,
`defaultGroupName`.

Types: `KeyCombo`, `BindingInfo`, `KeyMap`, `KeyMapGroup`,
`KeyBindingClaim`, `KeyBindingConflict`, `KeyBindingSource`, `BindingSource`,
`HelpOptions`, `HelpSurfaceOptions`.

## Input stacks, panel groups and input action maps

`createInputStack<Msg, A>(): InputStack<Msg, A>` dispatches a message through
layers from the top down. `push(handler, { passthrough?, name? })` returns a
layer id; `pop()`, `remove(id)` and `dispatch(msg)` complete the API. A layer
blocks unhandled messages unless it is `passthrough`. Any
`InputHandler` (an object with `handle(msg)`), including a `KeyMap`, can be a
layer.

`createPanelGroup({ panels, defaultFocus, inputStack? }): PanelGroup` keeps
focus among panels. Each `PanelDef` has `id`, `hotkey`, `label` and `keyMap`.
A `PanelGroup` has `focused`, `focus(id)`, `handle(msg)`,
`formatLabel(id, ctx?)` and `dispose()`.

Input feature events and action maps:

- `createInputGestureRecognizer({ doubleTapMs?, device? })` returns a
  recognizer whose `observeKey(msg, atMs)` returns an `InputEvent`. For each
  key it emits `held` for each modifier, then `press` and `tap` for the key,
  and `double-tap` when the same key repeats within `doubleTapMs` (default
  `DEFAULT_DOUBLE_TAP_MS`, 300). `reset()` clears that state.
- `createInputActionMap<A>()` returns a map with
  `bind(id, description, featureEvents, action)`, `handle(event)` and
  `bindings()`. A binding matches when the event holds every pattern.
- `keyboardFeature(key)` has the id `key.<key>`.
  `keyboardModifierFeature('ctrl' | 'alt' | 'shift')` has the id
  `modifier.<name>`. Both use the device `KEYBOARD_INPUT_DEVICE_ID`
  (`'keyboard'`).
- `defineInputDevice`, `defineInputFeature`, `inputFeatureEvent` and
  `inputEventMatches` build and test custom devices and events.

Types: `InputHandler`, `LayerOptions`, `LayerInfo`, `InputStack`, `PanelDef`,
`PanelGroupOptions`, `PanelGroup`, `InputActionBinding`, `InputActionMap`,
`InputDevice`, `InputEvent`, `InputFeature`, `InputFeatureEvent`,
`InputFeatureEventPattern`, `InputFeatureEventType`,
`StandardInputFeatureEventType` (`press`, `held`, `long-press`, `release`,
`tap`, `double-tap`), `InputGestureRecognizer`,
`InputGestureRecognizerOptions`.

## Overlays

An `Overlay` is `{ content: string, surface?: Surface, row, col }`.

- `composite(background: string, overlays, { dim? }): string` and
  `compositeSurface(background: Surface, overlays, { dim? }): Surface` paint
  overlays in order; the last one wins.
- `modal(options)`: a centered, bordered dialog with `title`, `body` and
  `hint`.
- `toast(options)`: a one-line box with an icon per `ToastVariant`
  (`'success'`, `'error'`, `'info'`, default `'info'`) at a `ToastAnchor`
  corner (default `'bottom-right'`).
- `drawer(options)`: a panel at a `DrawerAnchor` edge (`'left'`, `'right'`,
  `'top'`, `'bottom'`), on the whole screen or inside `region`.
- `tooltip(options)`: a small box next to a target cell, in a
  `TooltipDirection` (default `'top'`), kept inside the screen.
- `inspectorDrawer(options): Overlay`: a drawer for inspector content.

Types: `Overlay`, `CompositeOptions`, `ModalOptions`, `ToastVariant`,
`ToastAnchor`, `ToastOptions`, `DrawerAnchor`, `DrawerOptions`,
`TooltipDirection`, `TooltipOptions`, `InspectorDrawerOptions`.

## Notifications

A notification stack is immutable state. Each function takes the current
time in milliseconds where timing matters.

- `createNotificationState<Msg>()`,
  `pushNotification(state, spec, nowMs)`,
  `dismissNotification(state, id, nowMs)`,
  `dismissFocusedNotification(state, nowMs)`,
  `tickNotifications(state, nowMs)`, `hasNotifications(state)` and
  `notificationsNeedTick(state)`.
- `cycleNotificationFocus(state, delta)`,
  `activateFocusedNotification(state, nowMs)` and
  `relocateNotifications(state, placement, nowMs?)`.
- `renderNotificationStack(state, options): Overlay[]`,
  `trimNotificationsToViewport(state, options, nowMs?)` and
  `hitTestNotificationStack(state, options, col, row)`.
- History: `renderNotificationHistory(state, options): string`,
  `renderNotificationHistorySurface(state, options)` and
  `countNotificationHistory(state, filter = 'ALL')`.

`NotificationSpec` has `title` and optional `message`, `variant`
(`'ACTIONABLE' | 'INLINE' | 'TOAST'`), `tone`
(`'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR'`), `width`, `durationMs`,
`placement`, `action`, `bgToken`, `accentToken` and `overflow`.

Types: `NotificationHistoryFilter`, `NotificationVariant`,
`NotificationTone`, `NotificationPlacement`, `NotificationAction`,
`NotificationSpec`, `NotificationPhase`, `NotificationRecord`,
`NotificationState`, `NotificationMouseTargetKind`,
`NotificationMouseTarget`, `RenderNotificationHistoryOptions`,
`RenderNotificationStackOptions`.

## Stateful interactive components

Each component below has a state value, pure reducers, renderers, and a
key-map factory. Most have a string renderer and a Surface renderer; the
interactive accordion and the DAG pane render strings only. The key-map factory takes one message per
action and binds the keys below.

| Component | State and reducers | Renderers | Key map |
| --- | --- | --- | --- |
| Pager | `createPagerState({ content, width, height })`, `createPagerStateForSurface`, `pagerScrollBy`, `pagerScrollTo`, `pagerScrollToTop`, `pagerScrollToBottom`, `pagerPageDown`, `pagerPageUp`, `pagerSetContent` | `pager`, `pagerSurface` | `pagerKeyMap`: `j`/`down`, `k`/`up`, `d`/`pagedown`, `u`/`pageup`, `g`, `shift+g`, `q`, `ctrl+c` |
| Focus area | `createFocusAreaState({ content, width, height, overflowX?, scrollbarMode? })`, `createFocusAreaStateForSurface`, `focusAreaScrollBy`, `focusAreaScrollTo`, `focusAreaScrollToTop`, `focusAreaScrollToBottom`, `focusAreaPageDown`, `focusAreaPageUp`, `focusAreaScrollByX`, `focusAreaScrollToX`, `focusAreaSetContent` | `focusArea`, `focusAreaSurface` | `focusAreaKeyMap`: `j`, `k`, `d`, `u`, `g`, `shift+g`, `h`, `l` |
| Interactive accordion | `createAccordionState(sections)`, `focusNext`, `focusPrev`, `toggleFocused`, `expandAll`, `collapseAll` | `interactiveAccordion` | `accordionKeyMap`: `j`/`down`, `k`/`up`, `enter`/`space`, `q`, `ctrl+c` |
| Navigable table | `createNavigableTableState({ columns, rows, height? })` or `(columns, rows, height?)`, `navTableFocusNext`, `navTableFocusPrev`, `navTablePageDown`, `navTablePageUp` | `navigableTable`, `navigableTableSurface` | `navTableKeyMap`: `j`/`down`, `k`/`up`, `d`/`pagedown`, `u`/`pageup`, `q`, `ctrl+c` |
| Browsable list | `createBrowsableListState({ items, height? })`, `listFocusNext`, `listFocusPrev`, `listPageDown`, `listPageUp` | `browsableList`, `browsableListSurface` | `browsableListKeyMap`: `j`/`down`, `k`/`up`, `d`/`pagedown`, `u`/`pageup`, `enter`, `q`, `ctrl+c` |
| File picker | `createFilePickerState({ cwd, io, height?, filter? })`, `fpFocusNext`, `fpFocusPrev`, `fpEnter(state, io)`, `fpBack(state, io)` | `filePicker`, `filePickerSurface` | `filePickerKeyMap`: `j`/`down`, `k`/`up`, `enter`, `backspace`/`left`, `q`, `ctrl+c` |
| Command palette | `createCommandPaletteState(items, height = 10)`, `cpFilter(state, query)`, `cpFocusNext`, `cpFocusPrev`, `cpPageDown`, `cpPageUp`, `cpSelectedItem` | `commandPalette`, `commandPaletteSurface` | `commandPaletteKeyMap`: `ctrl+n`/`down`, `ctrl+p`/`up`, `ctrl+d`/`pagedown`, `ctrl+u`/`pageup`, `enter`, `escape` |
| DAG pane | `createDagPaneState({ source, width, height, selectedId?, overflowX?, dagOptions?, ctx? })`, `dagPaneSelectChild`, `dagPaneSelectParent`, `dagPaneSelectLeft`, `dagPaneSelectRight`, `dagPaneSelectNode`, `dagPaneClearSelection`, `dagPaneScrollBy`, `dagPaneScrollToTop`, `dagPaneScrollToBottom`, `dagPanePageDown`, `dagPanePageUp`, `dagPaneScrollByX`, `dagPaneSetSource` | `dagPane` | `dagPaneKeyMap`: arrows select, `j`, `k`, `h`, `l`, `d`, `u`, `g`, `shift+g`, `enter`, `q`, `ctrl+c` |

A `CommandPaletteItem` has `id`, `label` and optional `description`,
`category`, `shortcut` and `searchText`. A `BrowsableListItem<T>` has
`label`, `value` and an optional `description`.

Types: `PagerState`, `PagerOptions`, `PagerRenderOptions`, `OverflowX`,
`FocusAreaState`, `FocusAreaOptions`, `FocusAreaRenderOptions`,
`AccordionState`, `InteractiveAccordionOptions`, `NavigableTableState`,
`NavigableTableInput`, `NavigableTableOptions`, `NavTableRenderOptions`,
`NavTableSurfaceOptions`, `BrowsableListItem`, `BrowsableListState`,
`BrowsableListOptions`, `BrowsableListRenderOptions`,
`BrowsableListSurfaceOptions`, `FileEntry`, `FilePickerState`,
`FilePickerOptions`, `FilePickerRenderOptions`, `FilePickerSurfaceOptions`,
`CommandPaletteItem`, `CommandPaletteState`, `CommandPaletteOptions`,
`CommandPaletteSurfaceOptions`, `DagPaneDagOptions`, `DagPaneState`,
`DagPaneOptions`, `DagPaneRenderOptions`.

## Animation and motion

Springs and tweens are pure step functions:

- `createSpringState(value)`, `springStep(state, target, config, dt)` and
  `resolveSpringConfig(config)`. `SPRING_PRESETS` has `default`, `gentle`,
  `wobbly`, `stiff`, `slow` and `molasses`.
- `createTweenState(from)`, `tweenStep(state, config, dtMs)` and
  `resolveTweenConfig({ duration, from?, to?, ease? })`. `from` defaults to
  0, `to` to 1, and the easing to `easeOutCubic`.
- `EASINGS` has `linear`, `easeIn`, `easeOut`, `easeInOut`, `easeInCubic`,
  `easeOutCubic`, `easeInOutCubic`, `easeInQuart`, `easeOutQuart` and
  `easeInOutQuart`.

Commands:

- `animate(options): Cmd<M>` runs a spring (the default) or a tween
  (`type: 'tween'`, `duration` in milliseconds, optional `ease`) on the
  runtime pulse and emits `onFrame(value)` each frame. Shared options:
  `from`, `to`, `onFrame`, `onComplete`, `immediate`. Spring options:
  `spring` (a preset name or partial config), `fixedStepSeconds` (default
  1/120) and `maxPulseSeconds` (default 1/20).
- `sequence(...cmds): Cmd<M>` runs commands one after another.

`timeline()` returns a builder with `add(name, track, position?)`,
`label(name)`, `call(name, position?)` and `build()`. A `Position` is a number,
`'<'`, `'<+=N'`, `'+=N'`, `'-=N'`, `'>N'` or a label. The built `Timeline` has
`init()`, `step(state, dtSeconds)`, `values(state)`, `done(state)`,
`firedCallbacks(prev, next)`, `estimatedDurationMs` and `trackNames`.

`motion({ key, transition?, initial? }, content): LayoutNode` animates a
node's rectangle between frames. `key` must stay stable across renders.

Types: `SpringConfig`, `SpringPreset`, `SpringState`, `EasingFn`,
`TweenConfig`, `TweenState`, `SpringAnimateOptions`, `TweenAnimateOptions`,
`AnimateOptions`, `Position`, `SpringTrackDef`, `TweenTrackDef`, `TrackDef`,
`TimelineState`, `TimelineBuilder`, `Timeline`, `MotionOptions`.

## Canvas, raytracing and glyph fitting

`canvas(cols, rows, shader: ShaderFn, options?): Surface` calls `shader` with
`{ u, v, time, uniforms }` and accepts a `ShaderCell` or a string. Options:
`time` (default 0), `resolution` (`'cell'` default, `'quad'`, `'braille'`,
`'glyph'`), `uniforms` and `glyphFit`.

`fitCellGlyph(samples, options?)` reduces eight 2x4 coverage samples to one
character. `CellGlyphFitOptions`: `mode` (`'unicode'` or `'ascii'`),
`candidates` and `fallback` (default a space).
`CELL_GLYPH_ASCII_DENSITY_RAMP` and `CELL_GLYPH_UNICODE_CANDIDATES` are the
built-in candidate sets.

Raytrace helpers: `raytraceLookAtRay({ origin, target, screen, focalLength?, up? })`,
`raytraceOrbitCameraRay(options)`, `raytraceNearestHit(ray, shapes)`,
`raytraceSphereHit`, `raytracePlaneHit`, and the vector helpers
`raytraceReflect`, `raytraceNormalize`, `raytraceLength`, `raytraceDot`,
`raytraceCross`, `raytraceAdd`, `raytraceSub` and `raytraceScale`. A shape is
`{ kind: 'sphere', center, radius }` or `{ kind: 'plane', point, normal }`.

Types: `ShaderFn`, `CanvasOptions`, `CellGlyphFitMode`, `CellGlyphCandidate`,
`CellGlyphFitOptions`, `RaytraceVector3`, `RaytraceVector3Mutable`,
`RaytraceScreenPoint`, `RaytraceRay`, `RaytraceSphere`, `RaytracePlane`,
`RaytraceShape`, `RaytraceHit`, `RaytraceLookAtRayOptions`,
`RaytraceOrbitCameraRayOptions`.

## Raster fonts and raster text

- `new RasterFontGlyph(geometry, mask)` and
  `new RasterFont({ family, lineHeight, glyphs, fallback? })` hold validated
  glyph coverage. See [Raster Fonts](./README.md#raster-fonts).
- `layoutRasterText(text, font): RasterTextLayout` positions glyphs.
- `rasterizeText(text, font, { height }): RgbaFrame` and
  `rasterTextSurface(text, font, options): Surface` render text.
- `rasterToGlyphSurface(frame, options): Surface` turns any RGBA frame into
  terminal cells. Options: `columns`, `rows`, `fit` (`'stretch'` default,
  `'contain'`, `'fit'`), `cellAspectRatio`, `zoom`, `panX`, `panY`,
  `colorMode` (`'none'` default, `'fg'`, `'fg-bg'`), `contrast`, `dither`
  (`'none'`, `'ordered'`) and `renderer`. A renderer is
  `{ kind: 'charset', chars?, order? }` (the default, with the `ascii` set
  and `'light-to-dark'`), `{ kind: 'braille', threshold? }` or
  `{ kind: 'quad', threshold? }`.
- `RASTER_GLYPH_CHARSETS` has `ascii`, `blocks` and `launch`.
  `validateRasterGlyphCharset(chars)` checks a custom set.

Types: `RasterFontGlyphGeometry`, `RasterFontOptions`,
`PositionedRasterGlyph`, `RasterTextLayout`, `RasterizeTextOptions`,
`RasterTextSurfaceOptions`, `RasterGlyphCharsetOrder`, `RasterGlyphRenderer`,
`RasterGlyphCharsetRenderer`, `RasterGlyphBrailleRenderer`,
`RasterGlyphQuadRenderer`, `RasterGlyphFit`, `RasterGlyphColorMode`,
`RasterGlyphDitherMode`, `RasterToGlyphSurfaceOptions`, `RgbaFrame`.

## Inspectors and diagnostics

| Export | Purpose |
| --- | --- |
| `debugOverlay(background, stats, options?)` | Composites a perf panel. `anchor` (default `'top-right'`), `margin` (default 1), `dimBackground` (default `false`). |
| `layoutInspectorOverlay(surface, regions, options?)`, `layoutInspectorText(regions)` | Region bounds, clips, scroll, focus and layers. |
| `appendInputRoutingRecord(history, record, { maxEvents? })`, `inputRoutingInspectorText(history)`, `inputRoutingInspectorSurface(history, options?)` | A bounded history of routing decisions. `maxEvents` defaults to 20. |
| `inspectFocusMap(nodes)`, `focusMapText(nodes, options?)`, `focusMapSurface(nodes, options?)` | Tab order, focused nodes and focus issues. |
| `diffSurfaces(before, after)`, `surfaceDiffText(before, after)`, `surfaceDiffSurface(before, after, options?)` | Cell-level comparison that separates character and style changes. |
| `evaluateSurfaceBudget({ surface, thresholds, timings?, label? })` | Warnings for `maxWidth`, `maxHeight`, `maxArea`, `maxStyledCells`, `maxFrameDurationMs` and `maxStageDurationMs`. |

Types: `DebugOverlayAnchor`, `DebugOverlayOptions`, `LayoutInspectorOptions`,
`LayoutInspectorRect`, `LayoutInspectorRegion`, `LayoutInspectorScroll`,
`LayoutInspectorXYRect`, `InputRoutingInspectorHistory`,
`InputRoutingInspectorHistoryOptions`, `InputRoutingInspectorRecord`,
`InputRoutingInspectorSurfaceOptions`, `FocusMapIssue`, `FocusMapIssueKind`,
`FocusMapNode`, `FocusMapRect`, `FocusMapReport`, `FocusMapSurfaceOptions`,
`FocusMapTextOptions`, `SurfaceDiff`, `SurfaceDiffBounds`, `SurfaceDiffCell`,
`SurfaceDiffCellKind`, `SurfaceDiffRenderMode`, `SurfaceDiffRenderOptions`,
`EvaluateSurfaceBudgetOptions`, `SurfaceBudgetMetric`,
`SurfaceBudgetThresholds`, `SurfaceBudgetWarning`.

## Scripted driver and test runtime

`runScript(app, steps, options?): Promise<RunScriptResult>` feeds steps to an
app without a terminal and returns `{ model, frames, elapsed }`. A
`ScriptStep` is `{ key }`, `{ resize: { columns, rows } }`, `{ pulse: { dt } }`,
`{ mouse }` or `{ msg }`, each with an optional `delay` in milliseconds.
`RunScriptOptions` extends `RunOptions` with `onFrame(frame, index)` and
`pulseFps` (default `ctx.runtime.refreshRate`, else 60; `false` disables the
pulse).

`testRuntime(app, options?): Promise<TestHarness>` returns a live harness:

- State: `model`, `frame`, `frames`, `snapshots`, `messages`,
  `emittedMessages`, `commands`, `elapsed`, `running`.
- Steps: `step(step)`, `run(steps)`, `press(key, delay?)`,
  `resize(columns, rows, delay?)`, `pulse(dt, delay?)`,
  `mouse(msg, delay?)`, `emit(msg, delay?)`. Each returns the new snapshot.
- `snapshot()`, `settle()` and `teardown()`.

Each `TestRuntimeCommandRecord` has `id`, `source` (`'init'` or `'update'`),
`triggerIndex`, `emitted`, `resolution` (`'pending'`, `'message'`, `'quit'`,
`'cleanup'`, `'void'` or `'rejected'`), `result`, `cleanedUp` and `settled`.

Mouse step helpers: `mouseMove(col, row, options?)`,
`mousePress(button, col, row, options?)`,
`mouseRelease(button, col, row, options?)`,
`mouseWheel('up' | 'down', col, row, options?)` and `sgrMouse(raw, delay?)`,
which throws on an invalid sequence. Options: `delay`, `shift`, `alt`,
`ctrl`, and `button` for moves.

Types: `ScriptStep`, `MouseScriptStep`, `RunScriptOptions`,
`RunScriptResult`, `MouseMoveStepOptions`, `MouseScriptStepOptions`,
`MouseWheelDirection`, `TestRuntimeOptions`, `TestRuntimeCommandResolution`,
`TestRuntimeCommandRecord`, `TestRuntimeSnapshot`, `TestHarness`.

## Semantic scene apps

`createSemanticSceneController(app, options)`,
`replaySemanticSceneActions(controller, requests)`,
`parseUiSceneActionAttribute(value)`, `UI_SCENE_ACTION_ATTRIBUTE` and
`UI_SCENE_NODE_ID_ATTRIBUTE` are described in the
[semantic scene app contract](../../docs/topics/semantic-scene-app/README.md).

Types: `SceneProjection`, `SemanticSceneApp`, `SemanticSceneCheckpoint`,
`SemanticSceneController`, `SemanticSceneControllerOptions`,
`SemanticSceneCrash`, `SemanticSceneCrashPhase`, `SemanticSceneDiagnostic`,
`SemanticSceneDiagnosticCode`, `SemanticSceneFrame`,
`SemanticSceneInvocationResult`, `SemanticSceneStatus`, `UiActionInvocation`,
`UiActionRequest`, `UiActionValue`.

## Runtime engine

These are the low-level parts that `createFramedApp()` is built from. Use them
for a custom shell. The [Advanced Guide](./ADVANCED_GUIDE.md#runtime-engine)
gives an overview; read the declarations for details.

- View stacks: `createRuntimeViewStack`, `activeRuntimeView`,
  `pushRuntimeView`, `popRuntimeView`, `replaceTopRuntimeView`,
  `replaceRuntimeRootView` and `clearRuntimeViewsToRoot`.
- Retained layouts: `createRuntimeRetainedLayouts`, `retainRuntimeLayout`,
  `getRuntimeRetainedLayout`, `listRuntimeRetainedLayouts`,
  `invalidateRuntimeLayouts`, `dropInactiveRuntimeLayouts` and
  `hitTestRuntimeLayout`. `RUNTIME_LAYOUT_INVALIDATION_CAUSES` lists the
  invalidation causes.
- Input routing: `routeRuntimeInput` and `resolveRuntimeInteractiveTarget`.
  `RUNTIME_POINTER_ACTIONS` and `RUNTIME_POINTER_BUTTONS` list pointer values.
- Command and effect buffers: `createRuntimeBuffers`,
  `createRuntimeCommandBuffer`, `createRuntimeEffectBuffer`,
  `appendRuntimeCommands`, `appendRuntimeEffects`,
  `bufferRuntimeRouteResult`, `applyRuntimeCommandBuffer` and
  `executeRuntimeEffectBuffer`.
- State machines: `createRuntimeStateMachine` and `transitionRuntimeState`.
- Component contracts: `createRuntimeComponentContract`,
  `createRuntimeComponentNode`, `getRuntimeComponentContract`,
  `runtimeComponentAcceptsInput` and `handleRuntimeComponentInput`, with the
  value lists `RUNTIME_COMPONENT_ALIGNMENTS`,
  `RUNTIME_COMPONENT_BLOCK_OVERFLOW_POLICIES`,
  `RUNTIME_COMPONENT_INLINE_OVERFLOW_POLICIES` and
  `RUNTIME_COMPONENT_SIZE_MODES`.
- View data bindings and command intents: `runtimeViewBindingSource`,
  `isRuntimeViewBindingSource`, `collectRuntimeViewBindings`,
  `runtimeActiveBindingLayers`, `runtimeCommandIntentEmission`,
  `isRuntimeCommandIntentEmission`, `runtimeCommandIntentRoute`,
  `isRuntimeCommandIntentRoute` and `dispatchRuntimeCommandIntent`.

Types: `ApplyRuntimeCommandBufferResult`, `ExecuteRuntimeEffectBufferResult`,
`CreateRuntimeComponentContractOptions`, `CreateRuntimeComponentNodeOptions`,
`RuntimeBuffers`, `RuntimeComponentAlignment`,
`RuntimeComponentBlockOverflowPolicy`, `RuntimeComponentContract`,
`RuntimeComponentInputContext`, `RuntimeComponentInlineOverflowPolicy`,
`RuntimeComponentInteractionContract`, `RuntimeComponentKeyBindings`,
`RuntimeComponentLayoutNode`, `RuntimeComponentLayoutRules`,
`RuntimeComponentOverflowRules`, `RuntimeComponentPointerBindings`,
`RuntimeComponentSizeMode`, `RuntimeCommandBuffer`, `RuntimeEffectBuffer`,
`RetainRuntimeLayoutOptions`, `RuntimeInputEvent`, `RuntimeInputHandler`,
`RuntimeInputRouteContext`, `RuntimeInputRouteOutcome`,
`RuntimeInputRouteResult`, `RuntimeKeyInputEvent`, `RuntimeLayoutHit`,
`RuntimeLayoutInvalidationCause`, `RuntimePointerAction`,
`RuntimePointerButton`, `RuntimePointerInputEvent`, `RuntimeStateLike`,
`RuntimeStateMachine`, `RuntimeRetainedLayout`, `RuntimeRetainedLayouts`,
`RuntimeViewLayer`, `RuntimeStackLayer`, `RuntimeViewStack`,
`PopRuntimeViewResult`, `DispatchRuntimeCommandIntentInput`,
`DispatchRuntimeCommandIntentResult`, `RuntimeBindingLayerModel`,
`RuntimeCommandIntentEmission`, `RuntimeCommandIntentEmissionOptions`,
`RuntimeCommandIntentRoute`, `RuntimeCommandIntentRouteInput`,
`RuntimeViewBindingSource`, `RuntimeViewBindingSourceInput`.

## Design-language constants

- `TUI_SPACING`: `cell` 1, `rhythm` 2, `inlineGap` 1, `overlayMargin` 2,
  `compactOverlayMargin` 1, `notificationGap` 1.
- `COMPACT_VIEWPORT_WIDTH` (52) and `COMPACT_VIEWPORT_HEIGHT` (16).
  `isCompactViewport(width, height)` is `true` when either size is below its
  limit.
- `resolveOverlayMargin(width, height, margin?)` and
  `resolveNotificationGap(gap?)` apply those defaults.
