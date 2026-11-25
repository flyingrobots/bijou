# @flyingrobots/bijou-tui

The high-fidelity TEA runtime for Bijou.

`@flyingrobots/bijou-tui` provides the application loop, layout primitives, and physics-powered orchestration needed to build complex interactive terminal apps.

## Role

- **The Elm Architecture (TEA)**: A deterministic state-update-view loop for industrial-strength terminal software.
- **Fractal TEA**: Compose nested sub-apps with `createSubAppAdapter()`, `initSubApp()`, `updateSubApp()`, and `mount()`.
- **Declarative Motion**: Interpolate layout changes smoothly with physics-based springs and tween animations.
- **Surface-First Pipeline**: Programmable rendering middleware for fragments, diffing, and shader-based transitions.

## Install

```bash
npm install @flyingrobots/bijou @flyingrobots/bijou-node @flyingrobots/bijou-tui
```

## Quick Start (Sub-App Composition)

```typescript
import { startApp } from '@flyingrobots/bijou-node';
import { createSubAppAdapter, mount, type App, type ViewOutput } from '@flyingrobots/bijou-tui';
import { createSurface, type Surface } from '@flyingrobots/bijou';

type ChildMsg = { type: 'tick' };
type ParentModel = {
  left: { count: number };
  right: { count: number };
};
type ParentMsg = { type: 'left'; msg: ChildMsg } | { type: 'right'; msg: ChildMsg };

const childApp: App<{ count: number }, ChildMsg> = {
  init: () => [{ count: 0 }, []],
  update: (msg, model) => [model, []],
  view: (model) => {
    const s = createSurface(20, 5);
    s.fill({ char: '.' });
    return s;
  }
};

const mapLeft = createSubAppAdapter<ParentMsg, ChildMsg>({
  tick: (msg) => ({ type: 'left', msg }),
});

const mapRight = createSubAppAdapter<ParentMsg, ChildMsg>({
  tick: (msg) => ({ type: 'right', msg }),
});

// mount() returns the child's view output, a Surface or a LayoutNode.
// This child always returns a Surface.
function asSurface(view: ViewOutput): Surface {
  if ('rect' in view) throw new Error('expected a Surface');
  return view;
}

const app: App<ParentModel, ParentMsg> = {
  init: () => [{ left: { count: 0 }, right: { count: 0 } }, []],
  update: (msg, model) => [model, []],
  view: (model) => {
    const [left] = mount(childApp, { model: model.left, onMsg: mapLeft });
    const [right] = mount(childApp, { model: model.right, onMsg: mapRight });

    const screen = createSurface(80, 24);
    screen.blit(asSurface(left), 0, 0);
    screen.blit(asSurface(right), 40, 0);
    return screen;
  }
};

await startApp(app);
```

`mount()` only renders: its command list is always empty. Use
`initSubApp()` and `updateSubApp()` in the parent's `init()` and `update()`
to run the child's commands with their messages mapped to the parent.

For Node hosts, prefer `startApp()` for the first-app path. Reach for
`run(app, { ctx })` when the host owns context creation explicitly.

When you need to mix small string fragments with surface-returning primitives,
keep composition on the surface side: use `contentSurface()` directly or pass
strings into `vstackSurface()` / `hstackSurface()`. Raw strings are still not a
valid `view()` return type.

Use `proseSurface(text, { width })` when paragraph-like text should wrap at
word boundaries before becoming a surface. Keep `contentSurface()` for
preformatted output, tables, boxes, and caller-managed line breaks.

## Strategy: Choosing Component Families

Select the family based on the interaction semantic.

### Overlays and Interruption
- **`drawer()`**: Supplemental detail while maintaining main context.
- **`modal()`**: Required decision that blocks background activity.
- **`toast()`**: Transient notification for a single event.
- **`tooltip()`**: Micro-explanation for a local target.
- **`debugOverlay()`**: Development-only perf HUD composited onto any app surface.
- **`layoutInspectorOverlay()`**: Development-only geometry HUD for region
  bounds, focus, and layers.
- **`inputRoutingInspectorText()`**: Development-only route trace for recent
  key and pointer events.
- **`focusMapText()`**: Development-only focus ownership and tab-order report.
- **`evaluateSurfaceBudget()`**: Deterministic warnings for surface and timing
  thresholds.
- **`surfaceDiffSurface()`**: Side-by-side or overlay inspection for two rendered surfaces.

### Collection Interaction
- **`navigableTable()`**: Keyboard-driven traversal and cell inspection.
- **`browsableList()`**: Description-led traversal in one dimension.
- **`commandPalette()`**: Action discovery and navigation.

### Shell and Workspace Layout
- **`createFramedApp()`**: Batteries-included workspace with tabs, panes,
  help, and a shell-owned perf HUD toggled with the backtick key.
- **`splitPane()`**: Dynamic primary/secondary context comparison.
- **`grid()`**: Stable regions with simultaneous visibility.
- **`viewport()`**: The canonical scroll mask for rich composition.
- **`findKeyBindingConflicts()`** / **`describeKeyBindingConflict()`**: Report
  key combos claimed more than once, within one key map or across a page and
  its frame, and name the binding that wins at runtime. Disabled bindings are
  still reported.

For framed shells, Node hosts can still prefer `startApp(app)`: the hosted
Node bootstrap delegates to self-running framed apps automatically. Use the
explicit runner path when you want to stay inside `@flyingrobots/bijou-tui`
or when the host owns `ctx` directly:

```typescript
import { createFramedApp, runFramedApp } from '@flyingrobots/bijou-tui';

const app = createFramedApp({ pages: [page] });

await app.run({ ctx });
// or: await runFramedApp({ pages: [page] }, { ctx });
```

This path keeps the shell batteries included: mouse input defaults to `true`,
the shared runtime loop still does the heavy lifting, and frame timing/budget
telemetry stays attached to the frame model for shell-owned UI. For Node-hosted
apps, `startApp(app)` remains the default bootstrap.

## Runtime Options

`run(app, options)` accepts these options. [API.md](./API.md#running-an-app)
gives the full table.

| Option | Default | Use |
| --- | --- | --- |
| `ctx` | default context | The `BijouContext` for I/O, styling and mode. |
| `altScreen`, `hideCursor` | `true`, `true` | Alternate screen, hidden cursor and no wrap. The runtime applies all three when either option is `true`; set both to `false` to skip them. |
| `mouse` | `false` | SGR mouse input in `drag` mode. |
| `mouseMode` | none | `'press'`, `'drag'` or `'any'`; setting it enables mouse input. |
| `middlewares` | none | Event-bus middleware, `(msg, next) => void`. |
| `configurePipeline` | none | Add render-pipeline middleware. |
| `surfaceBudget` | none | Non-fatal surface and timing budget warnings. |
| `commandBackpressureThreshold` | `1000` | Pending-command warning threshold; `0` disables it. |
| `css` | none | A BCSS stylesheet string. |
| `presenter` | none | A `SurfacePresenter` for a host that is not a terminal. |

In `static`, `pipe` and `accessible` modes, `run()` writes the first `view()`
once and returns without running `init()` commands.

## Runtime Diagnostics

The EventBus exposes command queue facts through `getCommandDiagnostics()`.
`run(app, { commandBackpressureThreshold })` routes a warning when pending
commands cross the threshold, without hard-capping legitimate bursts. The
default threshold is 1000; use `0` to disable the warning.

Render pipeline middleware is synchronous by contract. If middleware returns a
Promise, Bijou reports a pipeline diagnostic, keeps the current frame moving,
and ignores any late `next()` continuation so stage ordering stays
deterministic.

## Semantic Scene Apps

A `SemanticSceneApp` is an `App` that also projects its model to a
`ui-scene-ir/1` scene with `viewScene()` and maps a declared action to a
message with `dispatchAction()`. `createSemanticSceneController()` runs such
an app without a terminal or a DOM: it validates each scene, dispatches only
action ids that the current scene declares, and sends each message through the
EventBus to `update()`. `run()` does not use this contract.

See the
[semantic scene app contract](../../docs/topics/semantic-scene-app/README.md).

## Hosts That Are Not Terminals

`SurfacePresenter` is a synchronous seam for a host that draws frames itself,
such as a browser canvas. Pass one to `run()` as `RunOptions.presenter`. In
`interactive` mode the runtime then calls `enter?()`,
`present(current, target, ctx)`, `onResize?(cols, rows)` and `exit?()`, and
writes no frame, screen, cursor or mouse bytes to `ctx.io`. `present()` must
read what it needs before it returns, because the runtime reuses both
Surfaces. A run without a presenter is unchanged, and `static`, `pipe` and
`accessible` output ignore it. The contract does not cover a hardware cursor
overlay, OSC 8 hyperlinks or a window title. The workspace package
`@flyingrobots/bijou-web` uses it in `mountBijouCanvas()`.

## Animation

### Spring Physics
```typescript
import { animate, SPRING_PRESETS } from '@flyingrobots/bijou-tui';

const cmd = animate({
  from: 0,
  to: 100,
  spring: 'wobbly',
  onFrame: (v) => ({ type: 'scroll', y: v }),
});
```

Spring commands integrate physics with bounded fixed timesteps by default, so a
slow terminal frame cannot feed a large raw pulse delta into the spring. Tune
`fixedStepSeconds` and `maxPulseSeconds` only when an app needs a custom
simulation cadence.

### Timeline Orchestration
```typescript
import { timeline } from '@flyingrobots/bijou-tui';

const tl = timeline()
  .add('slideIn', { type: 'tween', from: -100, to: 0, duration: 300 })
  .label('settled')
  .add('bounce', { from: 0, to: 10, spring: 'wobbly' }, 'settled')
  .build();
```

## Post-Process Shaders

`canvas()` can render procedural surfaces at cell, Quad, Braille, or glyph-fit
resolution. Use `resolution: 'glyph'` when a shader should sample a 2x4 grid but
collapse into geometry-aware Unicode or ASCII characters instead of Braille.

```typescript
import { canvas } from '@flyingrobots/bijou-tui';

const logo = canvas(24, 6, ({ u, v }) => {
  const lit = Math.abs(u - v) < 0.08;
  return lit ? { char: 'X', fg: '#ffffff' } : ' ';
}, { resolution: 'glyph' });
```

```typescript
import { run, surfaceShaderFilter, scanlines, vignette } from '@flyingrobots/bijou-tui';

await run(app, {
  configurePipeline(pipeline) {
    pipeline.use('PostProcess', surfaceShaderFilter(
      scanlines({ dimFactor: 0.82 }),
      vignette({ edgeFactor: 0.78 }),
    ));
  },
});
```

Use `surfaceShaderFilter(...)` to compose built-in post-process passes like
`scanlines()`, `flicker()`, `noise()`, and `vignette()` over the packed target
surface before diff/output.

## Testing

Use `testRuntime()` when you want an inspectable harness instead of a
one-shot script result:

```typescript
import { testRuntime } from '@flyingrobots/bijou-tui';

const harness = await testRuntime(app, { ctx });
await harness.press('q');

expect(harness.frame).toBeDefined();
expect(harness.messages).toHaveLength(1);
expect(harness.commands.every((record) => record.settled)).toBe(true);

await harness.teardown();
```

Keep `runScript()` for fixture-style interaction playback and GIF/demo
capture, and use `testRuntime()` when you need direct assertions on
snapshots, emitted messages, command outcomes, or cleanup disposal.

Mouse playback can use helper steps instead of hand-authored `MouseMsg`
objects. `sgrMouse()` parses raw SGR mouse sequences when a regression should
match terminal input bytes directly.

```typescript
import { mouseMove, mousePress, mouseRelease, mouseWheel, runScript, sgrMouse } from '@flyingrobots/bijou-tui';

await runScript(app, [
  mouseMove(12, 4),
  mousePress('left', 12, 4),
  mouseRelease('left', 12, 4),
  mouseWheel('down', 12, 8),
  sgrMouse('\x1b[<35;10;20M'),
]);
```

For framed-app integrations that need to wrap or route page-level commands,
import the page-scoped frame helpers from the package root:

```typescript
import { PAGE_MSG_TOKEN, emitMsgForPage, isPageScopedMsg, wrapCmdForPage, wrapPageMsg } from '@flyingrobots/bijou-tui';
```

Use `surfaceDiffText()` or `surfaceDiffSurface()` when a frame assertion fails
and you need cell-level truth instead of a raw string dump:

```typescript
import { surfaceDiffText } from '@flyingrobots/bijou-tui';

expect(surfaceDiffText(before, after)).toContain('surface diff: 2 changed');
```

Use `layoutInspectorOverlay()` when a layout assertion needs visual geometry
truth on top of the rendered frame:

```typescript
import {
  layoutInspectorOverlay,
  layoutInspectorText,
} from '@flyingrobots/bijou-tui';

const inspected = layoutInspectorOverlay(frame, [
  {
    id: 'editor',
    rect: { col: 2, row: 1, width: 40, height: 12 },
    focused: true,
  },
]);

expect(layoutInspectorText([
  { id: 'editor', rect: { x: 2, y: 1, width: 40, height: 12 } },
]))
  .toContain('focused=false');
```

Use `evaluateSurfaceBudget()` directly in tests or pass `surfaceBudget` to
`run()` when an interactive app should route non-fatal runtime warnings:

```typescript
import { evaluateSurfaceBudget, run } from '@flyingrobots/bijou-tui';

expect(evaluateSurfaceBudget({
  surface: frame,
  thresholds: { maxArea: 4000 },
})).toEqual([]);

await run(app, {
  ctx,
  surfaceBudget: { maxArea: 4000, maxStageDurationMs: { Paint: 8 } },
});
```

Use `appendInputRoutingRecord()` and `inputRoutingInspectorText()` when a shell
or app wants to keep the last few routing decisions visible:

```typescript
import {
  appendInputRoutingRecord,
  inputRoutingInspectorText,
} from '@flyingrobots/bijou-tui';

const history = appendInputRoutingRecord({ records: [] }, {
  event,
  result,
  commandLabels: ['save-file'],
});

console.log(inputRoutingInspectorText(history));
```

Use `createInputGestureRecognizer()` and `createInputActionMap()` when raw input
needs to become semantic gestures before routing. Bijou ships standard feature
event names such as `press`, `held`, `release`, `tap`, `double-tap`,
`long-press`, and lets apps provide their own event type strings.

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

const action = actions.handle(recognizer.observeKey(keyMsg, resolveClock(ctx).now()));
```

Use `focusMapText()` or `focusMapSurface()` when focus ownership and tab order
need the same deterministic treatment:

```typescript
import { focusMapText } from '@flyingrobots/bijou-tui';

const report = focusMapText([
  {
    id: 'editor',
    owner: 'workspace',
    role: 'textbox',
    rect: { x: 2, y: 1, width: 60, height: 20 },
    tabIndex: 1,
    focusable: true,
    focused: true,
  },
]);

expect(report).toContain('[1] *editor');
```

## Raster Fonts

`RasterFont` stores validated, immutable glyph coverage and advance metrics.
`layoutRasterText()` exposes positioned glyphs for effects such as DOGFOOD’s
cylinder. `rasterizeText()` returns a black-on-transparent RGBA frame, while
`rasterTextSurface()` sends that coverage through the existing Braille, quadrant
block or custom-character renderer.

```typescript
import { RasterFont, RasterFontGlyph, rasterTextSurface } from '@flyingrobots/bijou-tui';

// A tiny bitmap fixture; production atlases use coverage compiled from a font.
const glyph = new RasterFontGlyph({
  advance: 3, left: 0, top: 0, width: 2, height: 2, columns: 2, rows: 2,
}, new Uint8Array([0b1001]));
const font = new RasterFont({
  family: 'Demo', lineHeight: 3, glyphs: new Map([['A', glyph]]),
});
const title = rasterTextSurface('AAA', font, {
  columns: 30, rows: 6, renderer: { kind: 'braille' },
  fg: '#f7685f', bg: '#1c1716',
});
```

Coverage bits run row by row, least-significant bit first. Metrics share one
coordinate system: `left` and `top` are bearings relative to the glyph origin;
`advance` moves the next origin. Negative bearings and multiline text are
preserved. A font owns a copy of its lookup and each glyph owns its mask.
Unknown code points throw unless the font explicitly names a fallback glyph.
This first API performs code-point layout, without shaping, bidi or kerning.
Empty text produces a transparent 1 × 1 RGBA frame, so it can pass directly
through `rasterToGlyphSurface()`. Surface colors come from `fg` and `bg`;
coverage is monochrome and does not use the image renderer’s color sampling.

When reducing glyph coverage, the text rasterizer preserves every covered atlas
texel by marking the output pixels it overlaps. Thin stems and bars therefore
survive between output-pixel centers. At small sizes this can round a stroke
up to one pixel or close a gap smaller than one pixel. Enlargement retains
nearest-neighbor coverage. The work budget includes atlas visits and projected
pixel writes as well as output sampling.

Braille and quadrant text surfaces default to retaining any nonzero coverage
when fitting into the terminal grid. An explicit renderer `threshold` overrides
that default. Custom character sets retain the image renderer's density mapping.

Supply precompiled coverage; the renderer does not load TTF files, install fonts
or make network requests. DOGFOOD’s Jacquard 12 generator demonstrates offline
OpenType extraction and preserves the font’s license under `assets/fonts/`.
Keep a readable textual alternative for essential information in pipe and
accessible presentations: raster lettering is an illustration.

Rendering rejects more than 20,000 input code units, 1,048,576 allocated pixels,
or 16,777,216 glyph samples. Surface output is limited to 131,072 cells, 4,096
columns and 1,024 rows. Output pixel height must be an integer from 1 to 4,096.
The caller chooses its own caching policy; the library has no global font cache.

## Documentation

- **[GUIDE.md](./GUIDE.md)**: Productive-fast path for building apps, including framed-app keys and key routing.
- **[API.md](./API.md)**: Every export, grouped, with signatures and defaults.
- **[ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md)**: Runtime engine, render pipeline, Surface presenters, transitions, inspectors.
- **[ARCHITECTURE.md](./ARCHITECTURE.md)**: Event flow, module map, and subsystem internals.
- **[Framed app tutorial](../../docs/guides/framed-app-tutorial.md)**: Build a framed app step by step.
- **[Semantic scene app contract](../../docs/topics/semantic-scene-app/README.md)**: `SemanticSceneApp` and its controller.
- **[8.0.0 migration guide](../../docs/releases/8.0.0/migration-guide.md)**: Upgrade notes for this release.
- **[Render Pipeline Guide (R49, historical record)](../../docs/book/bijou-designs.pdf#page=332)**: Stage order, `RenderState`, and `configurePipeline()`.
- **[Bijou Design System (R50, historical record)](../../docs/book/bijou-designs.pdf#page=338)**: Semantic guidance and patterns.

---
Built with 💎 by [FLYING ROBOTS](https://github.com/flyingrobots)
