# Guide — @flyingrobots/bijou-node

This guide covers the common Node bootstrap path and the bridge between the pure Bijou core and the terminal process.

For explicit context ownership, worker runtime flows, recorder/capture work, and deeper runtime-boundary concerns, use [ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md).

## Basic Setup

```typescript
import { stringToSurface } from '@flyingrobots/bijou';
import { startApp } from '@flyingrobots/bijou-node';
import { isKeyMsg, quit, type App } from '@flyingrobots/bijou-tui';

const app: App<{ count: number }> = {
  init: () => [{ count: 0 }, []],
  update: (msg, model) => {
    if (isKeyMsg(msg) && msg.key === 'q') return [model, [quit()]];
    return [model, []];
  },
  view: (model) => stringToSurface(`Count: ${model.count}\nPress q to quit`, 16, 2),
};

await startApp(app);
```

The context `startApp()` creates detects the output mode in this order; the
first match wins:

1. **`BIJOU_ACCESSIBLE=1`** → `accessible` mode (screen-reader friendly).
2. **`TERM=dumb`** → `pipe` mode (plain text).
3. **stdout is not a TTY** → `pipe` mode.
4. **`CI` set to any value** → `static` mode (single frame, no animation).
5. Otherwise → `interactive` mode.

**`NO_COLOR`** set to any value removes color but does not change the mode.

When you pass no `ctx` and no theme or I/O options, `startApp()` calls
`initDefaultContext()`, which registers the default context so lower-level
helpers that rely on ambient `ctx` resolution still work in the common path.
With theme or I/O options it creates the context with those options and
registers that one instead.

Importing `@flyingrobots/bijou-node` also registers a lazy Node default-context
initializer. That means low-level `run(app)` flows can still resolve ambient
`ctx` on first use, but `startApp()` remains the preferred first-app entrypoint
because it makes host ownership explicit in the call site.

## Bootstrap Failures

`initDefaultContext()` frames startup failures as `BijouBootstrapError` when
the Node host cannot create a usable terminal context. `startApp()` surfaces
the same error when it calls `initDefaultContext()`, that is, when you pass no
`ctx` and no theme or I/O options. The error message starts with
`initDefaultContext failed:`, and the error exposes:

- `reason`: the direct failure summary
- `hint`: the recovery action to show a user or log in CI
- `cause`: the original low-level error when one exists

Common cases:

| Symptom | Meaning | Recovery |
| :--- | :--- | :--- |
| `stdout reported zero columns/rows` | The host did not provide usable terminal dimensions. | Run in a real terminal, force pipe/static behavior, or provide a test context. |
| `raw mode unavailable` | Interactive key input is not available on stdin. | Run from an interactive terminal rather than a pipeline or non-TTY task runner. |
| `Could not initialize Node host context` | A lower-level Node adapter failed during context construction. | Inspect `cause`, then rerun with a supported terminal environment. |

For tests, prefer an explicit `ctx` created with `createTestContext(...)` over
ambient Node process state.

## Programmatic Theme Selection

If you already have a `Theme` object in code, the easiest path is:

```typescript
import { startApp } from '@flyingrobots/bijou-node';

await startApp(app, { theme: MY_THEME });
```

That creates the hosted Node context with your theme and uses it for the run.
If the app depends on ambient `ctx` resolution, the same themed host context is
also registered as the default.

For paired themes with automatic light/dark selection:

```typescript
await startApp(app, {
  themes: [
    { id: 'light', theme: LIGHT_THEME },
    { id: 'dark', theme: DARK_THEME },
  ],
  themeMode: 'auto',
});
```

If the app owns a persisted user preference, pass it as `themeOverride`:

```typescript
await startApp(app, {
  themes: [
    { id: 'light', theme: LIGHT_THEME },
    { id: 'dark', theme: DARK_THEME },
  ],
  themeMode: 'auto',
  themeOverride: savedThemeId,
});
```

## Custom Context

If you need more control, create the context without setting the global default:

```typescript
import { createNodeContext } from '@flyingrobots/bijou-node';
import { box } from '@flyingrobots/bijou';

const ctx = createNodeContext();

// Pass explicitly to components
console.log(box('hello', { ctx }));
```

To own the context explicitly while still selecting a custom theme:

```typescript
const ctx = createNodeContext({ theme: MY_THEME });
await startApp(app, { ctx });
```

The same context constructor also accepts `themes`, `themeMode`, and
`themeOverride` when you want the host to choose from a named theme set before
the run starts.

### How the theme is chosen

`createNodeContext()`, `initDefaultContext()` and `startApp()` resolve the
theme in this order:

1. `themeOverride`, when it matches the `id` of an entry in `themes`.
2. The theme environment variable (`BIJOU_THEME`, or the name in `envVar`),
   when it is set. A value that matches a `themes` entry id selects that entry.
   Otherwise a value ending in `.json` is read as a DTCG theme file, and any
   other value is looked up in the preset map. If neither works, the context
   uses `theme`, or the automatic entry described next.
3. The automatic entry from `themes`: the first entry whose `scheme` matches
   the requested scheme (an entry with id `light` or `dark` and no `scheme`
   counts as that scheme), else the first entry.
4. `theme`, then the built-in default theme.

`themeMode` sets the requested scheme. `'light'` and `'dark'` force it.
`'auto'` (the default) reads `COLORFGBG`: a background color index of 7 or
higher means light, and anything else, including an unset variable, means
dark.

The preset map is the built-in presets unless you pass `presets` or `themes`.
When you pass `themes`, the map is `presets` (or empty) plus one entry per
theme id, so the built-in preset names are no longer available to the
environment variable.

## Individual Adapters

For advanced use cases, construct adapters individually:

```typescript
import { nodeRuntime, nodeIO, chalkStyle } from '@flyingrobots/bijou-node';

const runtime = nodeRuntime();
const io = nodeIO();
const style = chalkStyle({ noColor: false });

// Use runtime for environment checks
if (runtime.stdoutIsTTY) {
  io.write('Interactive terminal detected\n');
}

// Use style for coloring
io.write(style.hex('#ff6600', 'Orange text\n'));
```

## Scoped File Access

Use `scopedNodeIO()` when app-level file reads should stay inside one rooted project
directory instead of inheriting unrestricted host filesystem access.

```typescript
import { scopedNodeIO } from '@flyingrobots/bijou-node';

const io = scopedNodeIO({ root: process.cwd() });

const themeJson = io.readFile('themes/app.json');
const capturePath = io.resolvePath('captures/demo.gif');
```

`readFile()`, `readDir()`, and `joinPath()` reject any path that escapes the
declared root. `resolvePath()` is the companion escape hatch for host-owned
writes that still need the same boundary before calling `fs.writeFileSync()` or
similar Node APIs. `resolvePath()` and `joinPath()` can return
realpath-normalized paths, not the caller's lexical path string, because
`scopedNodeIO()` resolves symlinks before checking the root boundary. A lexical
prefix such as `root/link/../file` is not trusted if a symlink escape would land
outside the scoped root.

## Worker Runtime

If your app's `update()` logic is heavy (e.g., complex graph calculations), you can offload the TEA loop to a worker thread while keeping the main thread dedicated to rendering and I/O.

```typescript
import { runInWorker } from '@flyingrobots/bijou-node';
import { fileURLToPath } from 'node:url';

const entry = fileURLToPath(new URL('./my-app-worker.js', import.meta.url));

runInWorker({
  entry,
  mouse: true,
});
```

`RunWorkerOptions.entry` is resolved with `path.resolve()`, so a relative path
is taken from the current working directory. Deriving an absolute path from
`import.meta.url` keeps the example copyable in ESM projects.

The worker entry file runs the app with `startWorkerApp()`:

```typescript
// my-app-worker.ts
import { startWorkerApp } from '@flyingrobots/bijou-node';

await startWorkerApp(app);
```

Code in the worker can call `sendToMain(payload)` to reach the main thread's
`onMessage` callback.

`startWorkerApp()` throws when it is called on the main thread, and
`runInWorker()` throws when it is called inside a worker. Inside the worker,
`isBijouWorker()` returns `true`.

`RunWorkerOptions`:

| Option | Meaning |
| :--- | :--- |
| `entry` | Path to the worker entry file. Required. |
| `ctx` | Context for the main thread. Defaults to `createNodeContext()`. |
| `altScreen` | Enter the alternate screen on start. Default `true`. |
| `hideCursor` | Hide the cursor on start. Default `true`. |
| `mouse`, `mouseMode` | Enable mouse input. `mouseMode` is `'press'`, `'drag'` or `'any'` and implies `mouse: true`. |
| `css` | A BCSS stylesheet passed to the worker's run. |
| `onMessage` | Receives each payload the worker sends with `sendToMain(payload)`. |
| `execArgv` | Arguments for the worker's Node.js process. |

`runInWorker()` returns a handle. `handle.send(payload)` delivers the payload
to the app's `update()` as a message; `handle.terminate()` stops the worker;
`handle.onExit` resolves when it exits.

## Recorder

`recordDemoGif()` runs an app through a script with `runScript()` from
`@flyingrobots/bijou-tui`, then writes every rendered `Surface` frame to a GIF.
Use it for documentation captures.

```typescript
import { recordDemoGif } from '@flyingrobots/bijou-node';
import { stringToSurface } from '@flyingrobots/bijou';
import { type App } from '@flyingrobots/bijou-tui';

type Model = { count: number };
type Msg = { type: 'increment' };

const app: App<Model, Msg> = {
  init: () => [{ count: 0 }, []],
  update: (msg, model) =>
    'type' in msg && msg.type === 'increment' ? [{ count: model.count + 1 }, []] : [model, []],
  view: (model) => stringToSurface(`Count: ${model.count}`, 10, 1),
};

const result = await recordDemoGif<Model, Msg>({
  name: 'counter-demo',
  app,
  outputPath: 'demo.gif',
  steps: [
    { msg: { type: 'increment' }, delay: 300 },
    { msg: { type: 'increment' }, delay: 300 },
  ],
  frameDelayMs: 90,
});

console.log(result.outputPath, result.frames, result.width, result.height);
```

Each step is one of `{ key }`, `{ resize: { columns, rows } }`,
`{ pulse: { dt } }`, `{ mouse }` or `{ msg }`, each with an optional `delay`
in milliseconds. The spec also takes `ctx`, `css`, `cellWidth` (default 8
pixels), `cellHeight` (default 10 pixels), `foreground` (default `#f5f7ff`)
and `background` (default `#0b1020`). `frameDelayMs` defaults to 90 and is
rounded to whole centiseconds, at least 20 ms. The GIF's parent directory is
created when it does not exist.

`writeSurfaceGif({ outputPath, frames, ... })` takes the same raster options
and writes frames you already have; it throws when `frames` is empty. Frames
of different sizes are padded to the largest. `rasterizeSurface(surface,
options?)` returns the RGBA bytes of one frame.

## Environment Variables

| Variable | Effect |
| :--- | :--- |
| `NO_COLOR` | Any value disables color output. The output mode is unchanged. |
| `CI` | Any value switches a TTY run to `static` output mode. |
| `TERM=dumb` | Switches to `pipe` output mode. |
| `BIJOU_ACCESSIBLE=1` | Switches to `accessible` output mode. |
| `BIJOU_THEME` | Selects a theme: a `themes` entry id, a path ending in `.json` (a DTCG theme file), or a preset name. |
| `COLORFGBG` | Read by `themeMode: 'auto'` to choose light or dark. |
| `BIJOU_FPS=60` | Sets the refresh rate that `nodeRuntime()` reports. Must be a positive integer; the default is 60. |

Bijou does not read `FORCE_COLOR`. `createNodeContext()` sets Chalk to
truecolor whenever `NO_COLOR` is unset, whether or not stdout is a TTY.

For the full custom-theme contract, starter JSON, and token-family guidance,
read [Theme Authoring Guide](../../docs/book/bijou-designs.pdf#page=429).

---
**The Node package bridges the pure TypeScript foundation to the physical terminal and the host OS.**
