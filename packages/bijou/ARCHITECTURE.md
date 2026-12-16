# Architecture — @flyingrobots/bijou

## Overview

bijou's core is a zero-dependency TypeScript library that uses **hexagonal architecture** (Ports and Adapters) to decouple UI components from platform I/O.

Many core components are pure functions that take data and return strings. The package also exposes `Surface` primitives and a smaller set of surface-returning companions for runtime composition. None of that changes the port boundary: no `process`, `chalk`, or `readline` imports leak into the core.

## Ports

Three main port interfaces define the boundary between core and platform. An
optional `ClockPort` supplies time and scheduling.

```
┌─────────────────────────────────────────────┐
│  Core (pure TypeScript, zero deps)          │
│                                             │
│  Components ─── Theme Engine ─── Forms      │
│       │              │             │        │
│       └──────── BijouContext ──────┘        │
│                  │   │   │                  │
│           Runtime  IO  Style                │
│            Port   Port  Port                │
└──────────────┼─────┼─────┼──────────────────┘
               │     │     │
          Platform Adapters (bijou-node, test)
```

### RuntimePort

Reads environment state. No side effects.

```typescript
interface RuntimePort {
  env(key: string): string | undefined;
  stdoutIsTTY: boolean;
  stdinIsTTY: boolean;
  columns: number;
  rows: number;
  refreshRate: number;
}
```

### IOPort

All I/O operations — writing output, reading input, timers, file access, resize events.
`IOPort` is composed from narrower ports, so a function can ask for only the
capability it uses:

```typescript
interface WritePort {
  write(data: string): void;
  writeError(data: string): void;
  writeBytes?(buf: Uint8Array, len: number): void;
}

interface QueryPort extends WritePort {
  question(prompt: string): Promise<string>;
}

interface InteractivePort extends QueryPort {
  rawInput(onKey: (key: string) => void): RawInputHandle;
  keyInput?(onKey: (key: KeyInputMsg) => void): RawInputHandle;
  setInterval(callback: () => void, ms: number): TimerHandle;
}

interface FilePort {
  readFile(path: string): string;
  readDir(path: string): string[];
  joinPath(...segments: string[]): string;
}

interface IOPort extends InteractivePort, FilePort {
  onResize(callback: (cols: number, rows: number) => void): RawInputHandle;
  onData?(callback: (payload: unknown) => void): RawInputHandle;
}
```

`RawInputHandle` and `TimerHandle` each expose `dispose()`.

### ClockPort

```typescript
interface ClockPort {
  now(): number;
  date(ms?: number): Date;
  setTimeout(callback: () => void, ms: number): TimerHandle;
  setInterval(callback: () => void, ms: number): TimerHandle;
  queueMicrotask(callback: () => void): void;
}
```

`systemClock()` wraps the host timers. `mockClock()` from the test adapters
advances time only when a test asks it to.

### StylePort

Color and text formatting. Implementations can use chalk, ANSI escapes, or return plain text.

```typescript
interface StylePort {
  styled(token: TokenValue, text: string): string;
  rgb(r: number, g: number, b: number, text: string): string;
  hex(color: string, text: string): string;
  bgRgb(r: number, g: number, b: number, text: string): string;
  bgHex(color: string, text: string): string;
  bold(text: string): string;
}
```

## BijouContext

The context bundles ports + resolved state:

```typescript
interface BijouContext {
  readonly theme: ResolvedTheme;
  readonly mode: OutputMode;  // 'interactive' | 'static' | 'pipe' | 'accessible'
  readonly runtime: RuntimePort;
  readonly io: IOPort;
  readonly clock?: ClockPort;
  readonly style: StylePort;
  readonly tokenGraph: TokenGraph;
  readonly direction?: 'ltr' | 'rtl';

  resolveBCSS(identity: { type: string; id?: string; classes?: string[] }): Record<string, string>;
  semantic(key: keyof Theme['semantic']): TokenValue;
  border(key: keyof Theme['border']): TokenValue;
  surface(key: keyof Theme['surface']): TokenValue;
  status(key: string): TokenValue;
  ui(key: string): TokenValue;
  gradient(key: string): GradientStop[];
}
```

`createBijou({ runtime, io, style, ... })` assembles a context from adapter
ports. Every component accepts an optional `ctx?: BijouContext`. If omitted,
it calls `getDefaultContext()`, which returns the context registered with
`setDefaultContext()`, or builds one with the initializer registered through
`setDefaultContextInitializer()`. `initDefaultContext()` in
`@flyingrobots/bijou-node` sets the default context. With neither registered,
`getDefaultContext()` throws.

## Component Pattern

Many string-first components follow the same structure:

1. Accept content + options (including optional `ctx`)
2. Resolve the context (`ctx ?? getDefaultContext()`)
3. Branch on `ctx.mode` for graceful degradation
4. Return a string — never write to stdout directly

```typescript
export function box(content: string, options: BoxOptions = {}): string {
  const ctx = resolveCtx(options.ctx);
  if (ctx.mode === 'pipe' || ctx.mode === 'accessible') {
    return content;  // plain text fallback
  }
  // ... unicode box drawing with ctx.style
}
```

Surface primitives and `*Surface` companions follow the same purity rule, but they return structured render values instead of strings.

## Theme Engine

Themes are typed records mapping canonical token families to `TokenValue`
objects and gradient stops:

```
Theme<StatusKeys, UiKeys, GradientKeys>
  └─ semantic: { primary, muted, accent, success, error, warning, info }
  └─ surface: { primary, secondary, elevated, overlay, muted }
  └─ border: { primary, secondary, success, warning, error, muted }
  └─ status: Record<StatusKeys, TokenValue>
  └─ ui: Record<UiKeys, TokenValue>
  └─ gradient: Record<GradientKeys, GradientStop[]>
```

DTCG interop (`fromDTCG`/`toDTCG`) bridges external design token systems.
`createBijou()` reads the theme name from `BIJOU_THEME` (or the `envVar`
option). A value ending in `.json` is read through `io.readFile()` and parsed
as a DTCG document; any other value names a preset in `PRESETS` (or the
`presets` option). An unknown name or an unreadable file falls back to the
`theme` option, and without one to `CYAN_MAGENTA`. `NO_COLOR` produces a
no-color resolved theme; `COLORFGBG` selects the light or dark color scheme
unless `colorScheme` is passed.

The type system defines the token families; the intended first-party usage
rules are documented in the
[Theme Token Vocabulary](../../docs/book/bijou-designs.pdf#page=440).
Third-party code that needs reactivity should observe a context with
`observeTheme(ctx, handler)` rather than subscribing to `tokenGraph.on()`
directly.

## Buffered Facts, Not Behavior

When commands, queued actions, or cross-boundary messages need to move through
the core package, keep them as plain discriminated data and interpret them at
the owning boundary. Do not hide meaning inside buffered closures or objects
with embedded execution behavior.

See [The Buffer Holds Facts](../../docs/book/bijou-designs.pdf#page=163).

## Test Adapters

The `@flyingrobots/bijou/adapters/test` export provides:

- `mockRuntime()` — configurable env, TTY state, dimensions, refresh rate
- `mockIO()` — captures `write()` and `writeError()` calls, provides canned
  answers, keys, files, and directories
- `mockClock()` — deterministic time that advances only on request
- `plainStyle()` — returns text unchanged (no ANSI)
- `auditStyle()` — returns text unchanged and records every style call
- `createTestContext()` — bundles the above with an explicit `mode`
- `expectNoAnsi()`, `expectWritten()`, and related assertions, which import
  `vitest`

Tests can assert on returned strings or structured surfaces without process mocking or real TTY simulation.

## Directory Structure

```
src/
├── ports/              # Port interfaces (runtime, io, clock, style, context) and Surface
├── adapters/test/      # Test adapter implementations
├── core/
│   ├── components/     # Components (box, table, spinner, dag, etc.)
│   ├── forms/          # Prompt components
│   ├── theme/          # Theme engine, presets, DTCG, color math, doctor
│   ├── detect/         # Output mode and color scheme detection
│   ├── direction/      # Inline direction resolution and glyph mirroring
│   ├── layout/         # Flex, grid and split solvers, layout envelopes
│   ├── render/         # Surface diffing and the packed cell codec
│   ├── text/           # Grapheme width, wrapping, clipping, sanitizing
│   ├── viz/            # Scales, canvases, marks, plot, heatmap, force, flamegraph
│   ├── standard-blocks/ # First-party Block definitions and schema adapters
│   └── *.ts            # Blocks, bindings, selection, ui-scene-ir/1 and its lowerings
├── context.ts          # Default context singleton
├── context-theme.ts    # Theme cloning and observeTheme()
├── factory.ts          # createBijou() factory
└── index.ts            # Public API barrel (re-exports index.part*.ts)
```

## Optional Gantt entry point

The package build bundles the Gantt adapter from the private Mermaid workspace
and Pele into `dist/gantt.js`. The subpath imports the public core for rendering
and returns the same Surface type as the root. The root never imports the
parser. The bundle includes MIT notices for Bijou Mermaid and Pele. The adapter parses local
calendar times, so use explicit dates and a consistent time zone for replay.
