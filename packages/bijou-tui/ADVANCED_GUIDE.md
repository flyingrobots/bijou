# Advanced Guide — @flyingrobots/bijou-tui

Use [GUIDE.md](./GUIDE.md) for the first app, common layout, and normal shell usage.

Use this guide when you are working on runtime engine internals, programmable pipeline behavior, or advanced input and view orchestration.

## Runtime Engine

The `@flyingrobots/bijou-tui` runtime engine provides low-level primitives for high-fidelity TUI ownership. These are used by `createFramedApp()` but are available for custom shell implementations.

### View Stacks
Manage a stack of views (root + overlays) with explicit push/pop/replace transitions:
```typescript
import { createRuntimeViewStack, pushRuntimeView, popRuntimeView } from '@flyingrobots/bijou-tui';
```

### Retained Layouts
Bijou caches layout trees and rect calculations to optimize input routing and rendering:
```typescript
import { createRuntimeRetainedLayouts, retainRuntimeLayout, invalidateRuntimeLayouts } from '@flyingrobots/bijou-tui';
```

Read the historical record [Layout Localization Pipeline (R24)](../../docs/book/bijou-designs.pdf#page=218)
alongside this section so retained-layout work does not get confused with the
runtime's separate localization handoff from author coordinates into a local
paint root.

### Input Routing
Deterministic event routing (keyboard and mouse) through the view stack and layout hierarchy:
```typescript
import { routeRuntimeInput, hitTestRuntimeLayout } from '@flyingrobots/bijou-tui';
```

## Programmable Pipeline

The render path is composed of five stages:
1. **Layout** (`'Layout'`): Call `view()`, resolve node dimensions and
   positions, run `motion()` and, when `css` is set, BCSS.
2. **Paint** (`'Paint'`): Rasterize components into the target Surface.
3. **Post-Process** (`'PostProcess'`): Apply global effects (e.g., shaders,
   grayscale). The runtime installs nothing here by default.
4. **Diff** (`'Diff'`): Compute the minimal ANSI delta between the current
   and target Surfaces and write it to `ctx.io`, or hand both Surfaces to a
   [Surface presenter](#surface-presenters).
5. **Output** (`'Output'`): Adopt the target Surface as the current frame.

Middleware that `configurePipeline` adds to a stage runs after the built-in
middleware of that stage.

For the specific `LayoutNode` handoff between localization and paint, use the
dedicated [layout localization pipeline note](../../docs/book/bijou-designs.pdf#page=218).

### Custom Middleware
Extend the pipeline via `options.configurePipeline` in `run()`:
```typescript
import { grayscaleFilter, run } from '@flyingrobots/bijou-tui';

await run(app, {
  configurePipeline: (p) => {
    p.use('PostProcess', grayscaleFilter());
  },
});
```

If you need frame breakdown data instead of another mutating middleware, hook
the built-in stage observer:

```typescript
import { getRenderStageTimings, run } from '@flyingrobots/bijou-tui';

run(app, {
  configurePipeline: (p) => {
    p.onStageComplete((stage, durationMs, state) => {
      console.log(stage, durationMs, getRenderStageTimings(state));
    });
  },
});
```

For the exact stage order, default runtime wiring, and `RenderState` contract,
use the dedicated [render pipeline guide](../../docs/book/bijou-designs.pdf#page=332).

### Surface Presenters

A Surface presenter is a host that shows `interactive` frames from Surfaces
instead of from terminal bytes. Use one when the host is not a terminal, such
as a canvas or a native window. Pass it to `run()` as `presenter`.

This example is illustrative: `app` and `ctx` come from your application.

```typescript
import { run, type SurfacePresenter } from '@flyingrobots/bijou-tui';

const sizes: string[] = [];
const presenter: SurfacePresenter = {
  present(_current, target) {
    // Copy what you need before you return.
    sizes.push(`${target.width}x${target.height}`);
  },
  onResize(cols, rows) {
    sizes.push(`resize ${cols}x${rows}`);
  },
};

await run(app, { ctx, presenter });
```

While a presenter is set, the runtime calls it in place of each terminal write:

| Runtime event | Presenter call | Terminal bytes it replaces |
| --- | --- | --- |
| Startup | `enter?()` | Alternate screen, cursor, and mouse mode |
| Each frame | `present(current, target, ctx)` | The ANSI diff from the **Diff** stage |
| Viewport resize | `onResize?(cols, rows)` | Clear screen and cursor home |
| Shutdown | `exit?()` | Mouse mode off and screen restore |

The runtime writes zero bytes to `ctx.io.write()` and `ctx.io.writeBytes()`.
Runtime diagnostics still go to the context error port. The runtime still reads
key, mouse, and resize input from `ctx.io`.

`present()` is synchronous:

- `current` is the frame that the host shows now. `target` is the next frame.
- Both are live framebuffers. The **Output** stage swaps and reuses them when
  `present()` returns, so copy or upload every cell that you need first. Do not
  keep either Surface and do not mutate them.
- For packed Surfaces, the union of `current.renderDirtyWords` and
  `target.renderDirtyWords` marks every cell that can differ. This includes a
  cell that `current` painted and `target` leaves empty.
- After a resize, `current` is an invalidated frame at the new size, so every
  cell is marked.

Errors:

- If `present()` throws, the runtime enters crash mode and presents the crash
  Surface through `present()`. If that call also throws, `run()` rejects with
  the first error.
- If `onResize()` throws, the runtime reports a runtime issue, does not send
  that resize message to the app, and continues at the new size.
- If `enter()` or `exit()` throws, `run()` rejects with that error.

The `static`, `pipe`, and `accessible` output modes ignore the presenter. They
write lowered text through `ctx.io.write()`.

The contract does not cover a hardware cursor overlay, OSC 8 hyperlinks, or a
window title. The runtime sends none of these to a presenter.

## Transition Shaders

A framed app animates page changes with `transition`. Pass a built-in name,
such as `'wipe'`, `'dissolve'` or `'melt'`, or a `TransitionShaderFn`. The
shader runs once per cell per frame and returns whether that cell shows the
next page:
This example is illustrative: `pages` comes from your application.

```typescript
import { chain, createFramedApp, wipe, type TransitionShaderFn } from '@flyingrobots/bijou-tui';

// Reveal the next page from the center column outward.
const fromCenter: TransitionShaderFn = ({ x, width, progress }) => ({
  showNext: Math.abs(x - width / 2) / (width / 2) < progress,
});

const app = createFramedApp({
  pages,
  transition: chain(wipe('left'), fromCenter),
  transitionDuration: 400,
});
```

A shader can also return `overrideChar` or `overrideCell` to draw a cell of
its own, with `overrideRole: 'marker'` for positional marks such as a cursor.
The built-in names, the parameterized factories, and the `reverse`, `chain`
and `overlay` combinators are listed in
[API.md](./API.md#page-transitions).

For canvas-style shader authoring, `@flyingrobots/bijou-tui` now re-exports the
core types that usually travel with the API:
```typescript
import { canvas, type ShaderFn, type Surface, type BijouContext } from '@flyingrobots/bijou-tui';

const wave: ShaderFn = ({ u, v, time }) => ({
  char: u + v + time > 1 ? 'X' : ' ',
});

function renderWave(_ctx: BijouContext): Surface {
  return canvas(24, 8, wave);
}
```

When `canvas()` runs in `quad`, `braille`, or `glyph` resolution, each terminal
cell samples multiple shader results for coverage. Non-space samples choose the
quadrant, Braille dots, or fitted cell glyph, while available foreground and
background RGB values are averaged across the sampled subpixels. That lets
shader code return the real material or image color per sample instead of
fixing collapsed cells with post-render color passes.

For tiny raytraced title screens or previews, use the raytrace shader kernel
for geometry and keep lighting local to the app:
```typescript
import { canvas, raytraceLookAtRay, raytraceNearestHit, type RaytraceShape } from '@flyingrobots/bijou-tui';

const shapes: readonly RaytraceShape[] = [
  { kind: 'sphere', center: [0, 0, 0], radius: 1 },
];

const preview = canvas(32, 12, ({ u, v }) => {
  const ray = raytraceLookAtRay({
    origin: [0, 0, 4],
    target: [0, 0, 0],
    screen: [(u * 2) - 1, (v * -2) + 1],
  });
  const hit = raytraceNearestHit(ray, shapes);
  return hit ? { char: '*', fg: '#ffffff' } : ' ';
});
```

In CPU-bound shader or raytrace loops, the vector helpers (`raytraceAdd`,
`raytraceSub`, `raytraceScale`, `raytraceCross`, `raytraceNormalize`,
`raytraceReflect`) accept an optional last `target` argument. The result is
written into it and the same array is returned, so the loop allocates nothing
per call. Without a target they return a fresh tuple, exactly as before.
```typescript
import { raytraceAdd, raytraceScale, type RaytraceVector3Mutable } from '@flyingrobots/bijou-tui';

const scratch: RaytraceVector3Mutable = [0, 0, 0];
raytraceScale(direction, distance, scratch);
raytraceAdd(origin, scratch, scratch); // the target may alias any input
```
Every helper reads all of its inputs before writing the target, so the target
may be the same array as any input. A zero-length vector still normalizes to
`[0, 0, 0]`. Results are bit-for-bit equal to the allocating form.

When Braille is too textured for a logo or icon, fit sampled 2x4 coverage to a
regular glyph directly from `canvas()`:
```typescript
const logo = canvas(24, 6, shader, { resolution: 'glyph' });
const asciiLogo = canvas(24, 6, shader, { resolution: 'glyph', glyphFit: { mode: 'ascii' } });
```

The standalone helper remains available for custom reducers:
```typescript
import { fitCellGlyph } from '@flyingrobots/bijou-tui';

const glyph = fitCellGlyph([1, 1, 1, 1, 0, 0, 0, 0]); // "▀"
const asciiGlyph = fitCellGlyph([1, 1, 1, 1, 0, 0, 0, 0], { mode: 'ascii' });
```

## Advanced Logic

- **Event bus middleware**: `run(app, { middlewares })` installs
  `(msg, next) => void` functions that see every message before `update()`.
  A middleware can pass a changed message to `next`, or drop it by not
  calling `next`.
- **Command capabilities**: a `Cmd` receives `emit` and a capabilities object
  with `onPulse(handler)`, `sleep(ms)`, `defer()` and
  `now()`.

## Motion Keys

`motion({ key }, ...)` only works when `key` is stable across renders for the
same conceptual thing. Do not use shifting list indices or other ephemeral
values here.

The runtime now emits a development warning when one set of motion keys appears
on the same frame that a different set disappears. Treat that as a strong signal
that your component identity is unstable and the reconciler is being forced to
start new animations instead of continuing existing ones.

## Layout Inspector Overlay

`layoutInspectorOverlay()` composites development-only geometry over an existing
surface. It accepts either Bijou's native `{ row, col, width, height }` rects or
debug-friendly `{ x, y, width, height }` rects, clips borders to the target
surface, and prefixes focused region labels with `*`.

```typescript
import {
  layoutInspectorOverlay,
  layoutInspectorText,
} from '@flyingrobots/bijou-tui';

const overlay = layoutInspectorOverlay(frame, [
  {
    id: 'editor',
    role: 'pane',
    rect: { row: 1, col: 2, width: 40, height: 12 },
    clip: { row: 2, col: 2, width: 40, height: 10 },
    scroll: { x: 0, y: 12 },
    focused: true,
    layer: 3,
  },
]);

const report = layoutInspectorText([
  { id: 'editor', rect: { x: 2, y: 1, width: 40, height: 12 }, focused: true },
]);
```

Use the overlay when pane bounds, clipping, focus ownership, or z-layering need
visual inspection. Use the text report in tests and logs where screenshot
inspection would hide the actual geometry facts.

## Input Routing Inspector

`appendInputRoutingRecord()` keeps a bounded history of existing
`RuntimeInputEvent` and `RuntimeInputRouteResult` facts. It does not route input
itself; it makes router output readable.

```typescript
import {
  appendInputRoutingRecord,
  inputRoutingInspectorSurface,
  inputRoutingInspectorText,
} from '@flyingrobots/bijou-tui';

let history = { records: [] };

history = appendInputRoutingRecord(history, {
  rawInput: '\\x1b[A',
  event,
  result,
  commandLabels: ['select-previous'],
}, { maxEvents: 20 });

const report = inputRoutingInspectorText(history);
const surface = inputRoutingInspectorSurface(history, { width: 80 });
```

The report includes event kind, raw input when supplied, visited views,
handled/stopped owners, hit targets, command/effect labels or counts, swallowed
input, and no-op handlers. Use it alongside `layoutInspectorOverlay()` when a
bug could be either geometry ownership or input priority.

## Input Feature Action Maps

`createInputGestureRecognizer()` turns raw key messages into inspectable input
feature events. `createInputActionMap()` then maps one or more feature events to
an app or shell action.

```typescript
import { resolveClock } from '@flyingrobots/bijou';
import {
  createInputActionMap,
  createInputGestureRecognizer,
} from '@flyingrobots/bijou-tui';

const recognizer = createInputGestureRecognizer({ doubleTapMs: 300 });
const actions = createInputActionMap<{ type: 'open-jump-list' }>()
  .bind('nav.doubleG', 'Open jump list', [
    { deviceId: 'keyboard', featureId: 'key.g', type: 'double-tap' },
  ], { type: 'open-jump-list' });

const inputEvent = recognizer.observeKey(keyMsg, resolveClock(ctx).now());
const action = actions.handle(inputEvent);
```

Feature-event patterns are arrays so compound inputs can stay declarative:

```typescript
actions.bind('ctrlDoubleG', 'Ctrl double-tap G', [
  { deviceId: 'keyboard', featureId: 'modifier.ctrl', type: 'held' },
  { deviceId: 'keyboard', featureId: 'key.g', type: 'double-tap' },
], { type: 'open-jump-list' });
```

The recognizer uses caller-provided timestamps instead of owning a timer. That
keeps gesture recognition deterministic in tests and lets hosts decide which
clock is authoritative.

## Focus Map Surface

`inspectFocusMap()` keeps focus diagnostics separate from the focus system
itself. Apps provide current node facts, and the helper reports deterministic
tab order, focused node ids, and basic focus-health issues.

```typescript
import {
  focusMapSurface,
  focusMapText,
  inspectFocusMap,
} from '@flyingrobots/bijou-tui';

const nodes = [
  {
    id: 'editor',
    owner: 'workspace',
    role: 'textbox',
    rect: { x: 2, y: 1, width: 60, height: 20 },
    tabIndex: 1,
    focusable: true,
    focused: true,
  },
];

const report = inspectFocusMap(nodes);
const text = focusMapText(nodes);
const surface = focusMapSurface(nodes, { width: 80, height: 8 });
```

Issue detection covers missing focus, multiple focused nodes,
focused-disabled nodes, and duplicate tab indexes. Use the text form in tests
and logs; use the surface form inside debug panes or docs previews.

## Surface Budget Warnings

`evaluateSurfaceBudget()` checks a rendered `Surface` and optional pipeline
timings against explicit thresholds. It is pure and returns stable warning
objects, so tests can assert budget behavior without starting the runtime.

```typescript
import { evaluateSurfaceBudget, run } from '@flyingrobots/bijou-tui';

const warnings = evaluateSurfaceBudget({
  label: 'preview',
  surface,
  timings,
  thresholds: {
    maxArea: 4000,
    maxStyledCells: 1200,
    maxFrameDurationMs: 16,
    maxStageDurationMs: { Paint: 8, Diff: 4 },
  },
});
```

Interactive apps can also opt into runtime warnings:

```typescript
await run(app, {
  ctx,
  surfaceBudget: { maxArea: 4000, maxFrameDurationMs: 16 },
});
```

Runtime warnings are non-fatal and deduplicated by message. Apps that implement
`routeRuntimeIssue()` receive budget violations as `level: 'warning'` and
`source: 'runtime'`; apps that do not opt in stay silent.

## Surface Diff Viewer

`diffSurfaces()` compares two `Surface` objects cell by cell and keeps character
changes separate from style-only changes. That matters for terminal regressions
where text snapshots look correct but color, modifiers, or opacity changed.

```typescript
import { diffSurfaces, surfaceDiffSurface, surfaceDiffText } from '@flyingrobots/bijou-tui';

const diff = diffSurfaces(before, after);
const report = surfaceDiffText(before, after);
const overlay = surfaceDiffSurface(before, after, { mode: 'overlay' });
```

Use `surfaceDiffText()` in failing tests and logs. Use
`surfaceDiffSurface(..., { mode: 'side-by-side' })` when you want a compact
viewer surface, or `mode: 'overlay'` when you want changed cells marked on the
after frame.

## Crash Surfaces

Interactive `run(app, { ctx })` now keeps fatal `update()` and `view()` errors
on-screen inside the alt screen long enough to inspect them.

The runtime crash surface shows:

- the failing phase (`update`, `render`, or startup resize)
- the error and stack
- the last stable model snapshot when it can be serialized
- an explicit `Press Enter to exit.` prompt

When stdin is not a TTY, the surface says
`Stdin is not interactive; exiting automatically.` and the runtime shuts down
without waiting. The runtime also writes the error to the context error port.

This is a developer-facing post-mortem path, not a recovery system. `run()`
rejects with the original failure after the user dismisses the surface.

With a [Surface presenter](#surface-presenters), the runtime passes the crash
Surface to `present()` instead of writing it to the terminal.

## Framed Shell Layer Projection

`createFramedApp()` now has a stable seam for page-owned layer metadata and
agent-facing control introspection.

Use `FramePage.layers(model)` when a page needs to publish workspace or
page-modal metadata to the shell:

```typescript
import { createFramedApp, createKeyMap, type FramePage } from '@flyingrobots/bijou-tui';

const page: FramePage<Model, Msg> = {
  id: 'home',
  title: 'Home',
  init: () => [initialModel, []],
  update: (msg, model) => [model, []],
  layout: (model) => model.layout,
  layers: (model) => ({
    workspace: {
      hintSource: 'Workspace custom hint',
    },
    'page-modal': model.modalOpen
      ? {
          title: 'Inspector',
          hintSource: 'Modal custom hint',
          helpSource: createKeyMap<Msg>().bind('enter', 'Apply modal action', { type: 'apply' }),
        }
      : undefined,
  }),
};
```

Use `projectFrameControls()` when tooling or custom shell code needs the same
control ownership that footer/help surfaces use:

```typescript
import { projectFrameControls } from '@flyingrobots/bijou-tui';

const projection = projectFrameControls(frameModel, {
  pageModalOpen: true,
  layers: resolvedLayerMetadata,
});

projection.activeLayer;       // topmost visible layer object
projection.underlyingLayer;   // layer beneath help/search/etc when present
projection.footerHintSource;  // what the footer should promise right now
projection.helpSource;        // what the help overlay should explain right now
```

Keep this boundary narrow:
- pages own `workspace`, `context-drawer` and `page-modal` metadata; a `context-drawer` entry names a `paneId` and is active only while that pane has focus
- pages may emit transient shell notifications via `notify(...)`, but the frame still owns notification state/history
- the frame still owns shell layers like settings, help, notifications, and quit confirm
- agents should inspect `projectFrameControls()` instead of reverse-engineering rendered chrome

---
**The runtime engine's primary goal is deterministic, high-fidelity TUI ownership with minimal allocation overhead.**
