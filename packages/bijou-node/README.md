# @flyingrobots/bijou-node

Node.js adapters and runtime utilities for Bijou.

`@flyingrobots/bijou-node` bridges the pure core and the TUI runtime to the Node.js environment. It owns platform detection, terminal I/O, Chalk-backed styling, and worker-thread helpers.

## Role

- **Port Implementation**: Maps Node.js APIs to the Bijou port interfaces.
- **Worker Runtime**: Offloads heavy TEA logic to worker threads while maintaining main-thread responsiveness.
- **Bootstrapping**: One-call hosted app startup with `startApp()`.

## Install

```bash
npm install @flyingrobots/bijou @flyingrobots/bijou-node @flyingrobots/bijou-tui
```

`@flyingrobots/bijou` is a peer dependency. `@flyingrobots/bijou-tui` is a
dependency of this package; install it directly when your code imports from
it, as the quick start does.

## Quick Start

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

## Port Mapping

| Port | Node.js Implementation | Responsibility |
| :--- | :--- | :--- |
| **`RuntimePort`** | `nodeRuntime()` | `process.env`, TTY detection, dimensions, refresh rate |
| **`IOPort`** | `nodeIO()` | `stdout`/`stderr`/`stdin`, readline, resize events, file reads |
| **`StylePort`** | `chalkStyle()` | Token, RGB and hex styling; `noColor` and Chalk level options |

## API

- **`createNodeContext()`**: Returns a wired `BijouContext` without setting it as the global default.
- **`createNodeContext({ theme })`**: The explicit programmatic path for a custom theme on a Node-owned context.
- **`createNodeContext({ themes, themeMode, themeOverride })`**: Picks from a named theme set with automatic light/dark selection and optional app-owned override state.
- **`createNodeContext({ presets, envVar })`**: Replaces the preset map that the theme environment variable selects from, and the variable's name (default `BIJOU_THEME`).
- **`createNodeContext({ io, nodeIO })`**: Supplies a whole `IOPort`, or `NodeIOOptions` (`clock`, `stdout`, `stderr`) for the default `nodeIO()`.
- **`initDefaultContext(options?)`**: On the first call, creates a context and registers it as the global default. Later calls return a fresh, unregistered context. Takes the same options as `createNodeContext()`.
- **`startApp()`**: Initializes a default Node context when needed and runs a TUI app through the hosted runtime. Pass `startApp(app, { theme })` for the one-line programmatic custom-theme path, or `startApp(app, { themes, themeMode, themeOverride })` for automatic light/dark selection plus override support. When the app is a self-running framed shell, `startApp()` delegates to that hosted runner instead of bypassing it.
- **Ambient default initializer**: Importing `@flyingrobots/bijou-node` registers a lazy Node default-context initializer so low-level `run(app)` flows can still resolve `ctx` without a separate `initDefaultContext()` call.
- **`BijouBootstrapError`**: Typed startup failure with `reason`, `hint`, and optional `cause` fields for terminal/context initialization errors.
- **`scopedNodeIO()`**: Wraps the Node file adapter in a rooted filesystem boundary for app-level reads and guarded path resolution. An escaping path throws `ScopedNodeIOError`.
- **`nodeRuntime()`, `nodeIO()`, `chalkStyle()`**: The individual port adapters. `chalkStyle()` accepts `true` (no color) or `{ noColor, level }`, where `level` is the Chalk color level `0` to `3`.
- **`detectRefreshRate()`**: Returns `BIJOU_FPS` when it is a positive integer, else `60`. `nodeRuntime().refreshRate` reads it.
- **`runInWorker()`**: Starts a worker thread that runs the TEA app, while the main thread owns the terminal. Returns a handle with `send()`, `terminate()` and `onExit`.
- **`startWorkerApp()`**: Runs the app inside the worker entry file named by `runInWorker({ entry })`.
- **`sendToMain()`, `isBijouWorker()`**: Send a custom payload from the worker to the main thread's `onMessage`, and tell whether the code runs in a Bijou worker.
- **`recordDemoGif()`**: Runs a scripted app and writes its frames to a GIF.
- **`writeSurfaceGif()`, `rasterizeSurface()`**: Write a list of `Surface` frames to a GIF, or rasterize one `Surface` to RGBA bytes.

`_resetInitializedForTesting()` and
`_registerDefaultContextInitializerForTesting()` are exported for Bijou's own
tests. They are not part of the application API.

## Scoped File Access

Prefer `scopedNodeIO()` over raw `nodeIO()` when the app should only read assets from
one project directory.

```typescript
import { scopedNodeIO } from '@flyingrobots/bijou-node';

const io = scopedNodeIO({ root: process.cwd() });

const theme = io.readFile('themes/app.json');
const outputPath = io.resolvePath('captures/demo.gif');
```

`readFile()`, `readDir()`, and `joinPath()` stay inside the declared root and
throw `ScopedNodeIOError` for a path that escapes it.
`resolvePath()` gives hosts the same boundary check before they hand a path to
raw Node writes such as `fs.writeFileSync()`. Both `resolvePath()` and
`joinPath()` may return a realpath-normalized path rather than the lexical input
path, because the boundary check resolves symlinks before validating the final
location. A path with a valid lexical prefix is still rejected when it resolves
through a symlink escape outside the scoped root.

## Documentation

- **[GUIDE.md](./GUIDE.md)**: Productive-fast path for Node setups.
- **[ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md)**: Worker thread and recorder internals.
- **[ARCHITECTURE.md](./ARCHITECTURE.md)**: How each adapter maps a port to Node.js APIs.

---
Built with 💎 by [FLYING ROBOTS](https://github.com/flyingrobots)
