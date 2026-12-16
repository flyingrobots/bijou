# @flyingrobots/bijou-web

The browser host adapter for Bijou.

`@flyingrobots/bijou-web` implements Bijou's clock, runtime, style, and output
I/O ports for a browser window or worker, composes them into a
`BijouContext`, and mounts a TEA app on a `<canvas>` it owns. It has no
runtime dependencies, imports nothing from Node.js, and depends on
`@flyingrobots/bijou` and `@flyingrobots/bijou-tui` only as peers.

Install the browser adapter and its peers from npm. Use matching versions of
all Bijou packages in your app.

```sh
npm install @flyingrobots/bijou-web @flyingrobots/bijou @flyingrobots/bijou-tui
```

## What it provides

| Export | Port | Role |
| :--- | :--- | :--- |
| `createWebClock()` | `ClockPort` | Wall-clock time, timers, microtasks, and frame scheduling. |
| `createWebRuntime()` | `RuntimePort` | An in-memory environment and a mutable output size. |
| `createWebStyle()` | `StylePort` | 24-bit ANSI SGR styling that honors `NO_COLOR`. |
| `createWebOutputIO()` | `IOPort` | Output to your sinks or to in-memory buffers. |
| `createWebInteractiveIO()` | `IOPort` | Output plus keyboard, IME, paste, pointer, wheel, and resize input. |
| `createWebContext()` | `BijouContext` | The four output-side ports composed through `createBijou()`. |
| `createWebInteractiveContext()` | `BijouContext` | The same, with `createWebInteractiveIO()` as the I/O port. |
| `mountBijouCanvas()` | — | Runs a TEA app on an owned `<canvas>` through injected presenters. |
| `mountBijouDom()` | DOM host | Runs a semantic scene app as native DOM elements. |
| `createPassThrough(platform)` | — | The default browser-shortcut policy for `'mac'` or `'other'`, to wrap in your own `passThrough`. |
| `WebUnsupportedCapabilityError`, `WEB_UNSUPPORTED_CAPABILITY` | — | The refusal a browser port throws, and its `code`. |
| `BijouCanvasError`, `isGpuBackendUnavailable()`, `GPU_BACKEND_UNAVAILABLE_CODE`, `BIJOU_CANVAS_LADDER` | — | Canvas mount errors, the default unavailability test and its code, and the `'auto'` backend order. |

The package also exports the structural types these functions take and
return. `createWebContext()` only writes output.

## Mount on a canvas

`mountBijouCanvas()` adds a canvas and a hidden textarea to a container,
picks a presenter (`'auto'` tries `webgpu`, `webgl2`, then `canvas2d`, each
on a fresh canvas), and runs the app with frames drawn once per animation
frame. You inject the presenter factories, so the package depends on no GPU
library. The example is illustrative; `app`, `container`, the three factory
functions and `cellPxW`/`cellPxH` stand for your own values.

```ts
import { mountBijouCanvas } from '@flyingrobots/bijou-web';

const handle = await mountBijouCanvas(app, container, {
  createCanvas: () => document.createElement('canvas'),
  cellPx: { width: cellPxW, height: cellPxH },
  presenters: { webgpu: makeWebGpu, webgl2: makeWebGl2, canvas2d: makeCanvas2d },
});
console.log(handle.backend, handle.fallbackReasons);
await handle.switchBackend('canvas2d'); // keeps the model and input
await handle.stop(); // idempotent; removes everything it added
```

Only an unavailable backend falls back; a renderer fault rejects. The
[reference](../../docs/topics/bijou-web/README.md#mountbijoucanvasapp-container-options)
has the presenter interface and an example that wires Geordi's factories. The
package's own tests use in-memory fakes; the
[web GPU showcase](../../examples/web-gpu/README.md) mounts apps with it on
Geordi's presenters, and its browser suite drives that page in Google Chrome.

## Read input

`createWebInteractiveIO()` reads input from a hidden `<textarea>` and a
surface element that you pass in. The example is illustrative; `textarea` and
`canvasHost` are elements your page owns, and `handle` stands for your code.

```ts
import { createWebInteractiveIO, createWebRuntime } from '@flyingrobots/bijou-web';

const runtime = createWebRuntime({ columns: 100, rows: 30 });
const io = createWebInteractiveIO({
  textarea,
  surface: canvasHost,
  runtime,
  platform: navigator.userAgent.includes('Mac') ? 'mac' : 'other',
});

const keys = io.keyInput((key) => handle(key));
const mouse = io.mouseInput((msg) => handle(msg)); // 0-based col and row
keys.dispose();
mouse.dispose();
io.dispose(); // idempotent
```

IME composition arrives once as committed text. Single-line paste arrives as
text; multi-line paste is rejected rather than turned into Enter keys. Browser
shortcuts such as reload and DevTools pass through. `cellFromPoint()` and
`mouseInput()` use 0-based cells; only the SGR packets on `rawInput()` are
1-based. The package's own tests use in-memory event targets; the showcase's
browser suite sends real keys and pointer input through a canvas mount in
Google Chrome. The [reference](../../docs/topics/bijou-web/README.md) has the
full contract.

## Create a context

The example is illustrative. `append` stands for whatever your page does with
text.

```ts
import { alert } from '@flyingrobots/bijou';
import { createWebContext } from '@flyingrobots/bijou-web';

const ctx = createWebContext({
  mode: 'static',
  runtime: { columns: 100, rows: 30, env: { NO_COLOR: '1' } },
  output: { write: (text) => append(text) },
});

ctx.io.write(alert('Deploy complete', { variant: 'success', ctx }));
```

Without `output` sinks, text is kept in memory. Read it with
`ctx.io.output()` and `ctx.io.errorOutput()`, and empty it with
`ctx.io.clear()`. Each buffer retains the most recent 1,048,576 characters
unless you set `bufferLimit` on `createWebOutputIO()`.

## Output modes

Pass `mode` to choose one of `interactive`, `static`, `pipe`, or `accessible`.
Without `mode`, the context detects it from the runtime in the same order as
every other Bijou host: `BIJOU_ACCESSIBLE=1`, `TERM=dumb`, `stdoutIsTTY`, then
`CI`.

Components lower gracefully in every mode. In `static`, `pipe`, and
`accessible` modes the lowered text reaches the output sink as plain strings.

## Runtime

A browser has no environment variables and no terminal, so you own both.

- `env` is an in-memory map. Change it with `runtime.setEnv(key, value)`.
- `columns` and `rows` are mutable. Zero and negative values clamp to `1`;
  a value that is not finite uses the default of `80` or `24`.
- `runtime.resize(columns, rows)` sets both and notifies `io.onResize()`
  listeners once.
- `refreshRate` defaults to `60`. `stdoutIsTTY` defaults to `true` and
  `stdinIsTTY` to `false`.

## Clock

`createWebClock()` uses the host globals, and works where `window` is
undefined. Pass `host` to inject any of `now`, `monotonicNow`, `setTimeout`,
`setInterval`, `queueMicrotask`, and `requestFrame`. Each scheduler returns its
own cancel function.

`clock.requestFrame(callback)` uses `requestAnimationFrame` when the host has
it, and a timer of `frameIntervalMs` (default 16 ms) when it does not.
`clock.pendingHandles()` counts the timeouts, intervals, and frames that are
still scheduled.

## Style

`createWebStyle()` writes 24-bit SGR sequences for `styled`, `rgb`, `hex`,
`bgRgb`, `bgHex`, and `bold`. An invalid hex color leaves the text unstyled.
Pass `runtime` to read `NO_COLOR` on every call, or `noColor` to decide
explicitly.

## Mount an app in the DOM

`mountBijouDom(app, container, options?)` runs a `SemanticSceneApp` from
`@flyingrobots/bijou-tui` in a container element. It lowers each scene with
`lowerUiSceneToBrowser()` and patches it in place, keyed by
`data-bijou-node-id`, so an `<input>` keeps its element, value, and selection
across re-renders. Clicks, keys, text input, and IME composition become action
requests. Theme tokens are custom properties on the mount root, such as
`--bijou-semantic-primary`.

The example is illustrative. `app` stands for any `SemanticSceneApp`.

```ts
import { mountBijouDom } from '@flyingrobots/bijou-web';

const handle = mountBijouDom(app, document.getElementById('app')!, {
  direction: (model) => model.direction,
});

// Later:
handle.stop();
```

The package needs `@flyingrobots/bijou-tui` as a peer for this function. The
seam lowers `group` and `text` nodes only. A `switch` node that declares
`state.checked` gets `role="switch"` and `aria-checked`. The package's own tests
run against an in-memory document. The showcase's browser suite checks
`examples/web-gpu/dom.html` in Google Chrome: one dispatch per click, Enter and
Space on a `<button>`, an `<input>` that keeps its element, focus, and
selection through typing and an IME commit, and keys that stay inside a
mounted input or button. It also round-trips the dual-host counter between
the canvas and the DOM host. Read the [DOM host reference](../../docs/topics/bijou-web-dom/README.md)
for the element mapping, events, focus fallback, and limits.

## Unsupported capabilities

A browser has no filesystem, and `createWebOutputIO()` attaches no input.
These calls refuse with a `WebUnsupportedCapabilityError` instead of returning an empty
value:

| Call | `capability` |
| :--- | :--- |
| `io.readFile(path)` | `FilePort.readFile` |
| `io.readDir(path)` | `FilePort.readDir` |
| `io.question(prompt)` (rejects) | `QueryPort.question` |
| `io.rawInput(onKey)` (only on `createWebOutputIO()`; `createWebInteractiveIO()` supplies it) | `InteractivePort.rawInput` |

Every such error has `code` equal to `BIJOU_WEB_UNSUPPORTED_CAPABILITY`.

`io.joinPath()` is supported: it joins segments with `/` and keeps a URL
scheme intact. `io.onResize()` follows the context runtime. On a port made
directly with `createWebOutputIO()` and no `resize` source, its callbacks
never run.

When `BIJOU_THEME` names a `.json` file, `createBijou()` cannot read it in a
browser and uses the fallback theme. Pass `theme` or `presets` instead.

## Exported types

Every type the package exports, by the function it belongs to. The package
uses structural interfaces instead of the DOM library's types, so any object
with the right members works, including a test fake.

| Area | Types |
|---|---|
| Context | `CreateWebContextOptions`, `CreateWebInteractiveContextOptions` |
| Runtime, clock and style | `WebRuntimeOptions`, `WebClockOptions`, `WebClockHost` (the time and scheduling functions the clock runs on), `WebCancel` (`() => void`, which cancels one scheduled callback), `WebStyleOptions` |
| Output and input | `WebOutputIOOptions`, `WebInteractiveIOOptions` |
| Pointer cells | `WebCell`, `WebGridSize` |
| Shortcut pass-through | `WebPassThrough` (the predicate), `WebShortcutEvent` (the chord it sees), `WebPlatform` (`'mac'` or `'other'`) |
| Structural DOM | `WebEventTarget`, `WebListenerOptions`, `WebPointerEvent`, `WebTextEvent`, `WebClipboardData`, `WebRect` |
| Canvas mount | `MountBijouCanvasOptions`, `BijouCanvasBackendChoice` (`'auto'` or a backend), `BijouCanvasPresenters`, `BijouCanvasPresenterInit`, `BijouCanvasPresentContext`, `BijouCanvasFallbackReason`, `BijouCanvasErrorCode` |
| Canvas structural DOM | `BijouCanvasDocument`, `BijouCanvasContainer`, `BijouCanvasElement`, `BijouCanvasNode`, `BijouCanvasTextarea`, `BijouCanvasBox`, `BijouCanvasAbortSignal`, `BijouCanvasAbortToken` |
| DOM mount | `BijouDomNode`, `BijouDomText`, `BijouDomEvent`, `BijouDomStyle`, `BijouDomDirection` (`'ltr'`, `'rtl'` or `'auto'`) |

The remaining exported types are named in the sections above. Field-level
detail is in the TypeScript declarations and the
[reference](../../docs/topics/bijou-web/README.md).

## License

Apache-2.0
