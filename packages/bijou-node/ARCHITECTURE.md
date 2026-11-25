# Architecture — @flyingrobots/bijou-node

## Overview

bijou-node is the official Node.js adapter for `@flyingrobots/bijou`. It implements the three port interfaces using Node.js built-ins and chalk.

At the public API layer it also provides `startApp()` as the hosted fast path:
initialize a Node context when needed, then hand the app off to
`@flyingrobots/bijou-tui`'s `run()` loop.

## Port Mapping

```
┌──────────────────────────────────────────────┐
│  @flyingrobots/bijou (ports)                 │
│                                              │
│  RuntimePort    IOPort        StylePort      │
└──────┬───────────┬──────────────┬────────────┘
       │           │              │
┌──────▼───────────▼──────────────▼────────────┐
│  @flyingrobots/bijou-node (adapters)         │
│                                              │
│  nodeRuntime()   nodeIO()      chalkStyle()  │
│                   scopedNodeIO()             │
│  ├─ process.env  ├─ stdout     ├─ chalk.rgb  │
│  ├─ stdout.isTTY ├─ stdin      ├─ chalk.hex  │
│  ├─ stdin.isTTY  ├─ readline   └─ chalk.bold │
│  ├─ columns      ├─ rawMode                  │
│  └─ rows         ├─ resize                   │
│                   ├─ fs.read                  │
│                   └─ path.join               │
└──────────────────────────────────────────────┘
```

### nodeRuntime()

Maps `RuntimePort` to `process`:

| Port method | Node.js API |
|---|---|
| `env(key)` | `process.env[key]` |
| `stdoutIsTTY` | `process.stdout.isTTY` |
| `stdinIsTTY` | `process.stdin.isTTY` |
| `columns` | `process.stdout.columns` (live getter, defaults to 80) |
| `rows` | `process.stdout.rows` (live getter, defaults to 24) |
| `refreshRate` | `detectRefreshRate()`: `BIJOU_FPS` when it is a positive integer, else 60 |

### nodeIO()

Maps `IOPort` to Node.js I/O:

| Port method | Node.js API |
|---|---|
| `write(data)` | `process.stdout.write(data)`, or the `stdout` option |
| `writeBytes(buf, len)` | Writes the first `len` bytes to the same stream |
| `writeError(data)` | `process.stderr.write(data)`, or the `stderr` option |
| `question(prompt)` | `readline.createInterface` + `rl.question` |
| `rawInput(onKey)` | `stdin.setRawMode(true)` + `stdin.on('data')` |
| `onResize(cb)` | `stdout.on('resize')` → `cb(columns, rows)` |
| `setInterval(cb, ms)` | The `clock` option, or the system clock |
| `readFile(path)` | `fs.readFileSync(path, 'utf8')` |
| `readDir(path)` | `fs.readdirSync(path, { withFileTypes: true })`; directory names end in `/` |
| `joinPath(...segs)` | `path.join(...segs)` |

### scopedNodeIO()

Wraps `nodeIO()` with a rooted filesystem boundary:

| Port method | Behavior |
|---|---|
| `readFile(path)` | Resolves inside the declared root, then delegates to `nodeIO().readFile` |
| `readDir(path)` | Resolves inside the declared root, then delegates to `nodeIO().readDir` |
| `joinPath(...segs)` | Joins, resolves symlinks, and returns a realpath-normalized in-root path |
| `resolvePath(path)` | Returns a realpath-normalized in-root path or throws on escape |

This keeps app-level reads and traversal constrained without moving Node filesystem
policy into the pure packages. The guard does not trust lexical prefix checks:
if a path appears to start inside the root but follows a symlink escape outside
it, `scopedNodeIO()` rejects it before returning the path.

### chalkStyle()

Maps `StylePort` to chalk:

| Port method | chalk API |
|---|---|
| `styled(token, text)` | Token foreground, background and modifiers (`bold`, `italic`, etc.) |
| `rgb(r, g, b, text)` | `chalk.rgb(r, g, b)(text)` |
| `hex(color, text)` | `chalk.hex(color)(text)` |
| `bgRgb(r, g, b, text)` | `chalk.bgRgb(r, g, b)(text)` |
| `bgHex(color, text)` | `chalk.bgHex(color)(text)` |
| `bold(text)` | `chalk.bold(text)` |

`chalkStyle()` does not read the environment. With `noColor: true` or `level: 0`
every method returns its text unchanged.
`createNodeContext()` passes `noColor: true, level: 0` when `NO_COLOR` is set,
and `level: 3` otherwise. Without a `level`, `chalkStyle()` uses Chalk's own
detected level.

## Context Factory

`createNodeContext()` assembles the three adapters into a `BijouContext`:

1. Creates `nodeRuntime()`, then `options.io` or `nodeIO(options.nodeIO)`, and
   `chalkStyle()` with color off when `NO_COLOR` is set
2. Resolves the theme selection (`themeOverride`, `themes`, `themeMode`,
   `presets`, `envVar`, `theme`); see
   [How the theme is chosen](./GUIDE.md#how-the-theme-is-chosen)
3. Hands the ports and the selection to `createBijou()`, which detects the
   output mode from runtime state (`BIJOU_ACCESSIBLE`, `TERM`, TTY, `CI`) and
   reads the theme environment variable
4. Returns the `BijouContext` that `createBijou()` builds

`initDefaultContext()` first refuses a stdout that reports zero columns or
rows. On its first call it returns an already registered default context when
there is one and no options were passed; otherwise it calls
`createNodeContext()` and registers the result via `setDefaultContext()`.
Later calls return a fresh, unregistered context.

Module import also registers a lazy Node default-context initializer with the
core package. That keeps low-level `run(app)` and ambient component calls on the
common Node path from failing before an explicit `initDefaultContext()` call.

`startApp(app, options)` is the higher-level host helper:

1. Uses `options.ctx` when the host provides one
2. Otherwise, when any theme or I/O option is present, calls
   `createNodeContext()` with those options and registers the result as the
   default
3. Otherwise calls `initDefaultContext()` so ambient component calls still work
4. Calls `app.run({ ...runOptions, ctx })` when the app has its own `run()`
   method (a self-running framed shell), and `run(app, { ...runOptions, ctx })`
   otherwise

## Directory Structure

```
src/
├── index.ts                     # Public API
├── runtime.ts                   # nodeRuntime(), detectRefreshRate()
├── io.ts                        # Re-exports nodeIO(), scopedNodeIO() and their types
├── node-io.ts, node-input.ts    # nodeIO() output, input and file access
├── scoped-node-io.ts            # scopedNodeIO(), ScopedNodeIOError
├── style.ts                     # chalkStyle()
├── options.ts                   # Context and theme option types
├── node-context.ts              # createNodeContext()
├── node-context-selection.ts    # Theme selection
├── node-default-context.ts      # initDefaultContext()
├── start-app.ts                 # startApp()
├── bootstrap-error.ts           # BijouBootstrapError
├── recorder*.ts                 # recordDemoGif(), writeSurfaceGif(), rasterizeSurface()
└── worker/                      # runInWorker(), startWorkerApp(), sendToMain(), isBijouWorker()
```
