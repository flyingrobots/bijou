# Guide — @flyingrobots/bijou-tui

This guide covers the normal path for building and shipping a Bijou TUI app.

[API.md](./API.md) lists every export with its signature and defaults.

For shell doctrine, bytes-only runtime expectations, programmable pipeline internals, motion choreography, shaders, advanced inspectors, and proving surfaces like DOGFOOD and PTY smoke, use [ADVANCED_GUIDE.md](./ADVANCED_GUIDE.md).

## Building a TEA App

Every bijou-tui app defines three functions:

```typescript
interface App<Model, M> {
  init(): [Model, Cmd<M>[]];                            // initial state + startup commands
  update(msg: KeyMsg | ResizeMsg | MouseMsg | PulseMsg | M, model: Model): [Model, Cmd<M>[]];  // state transition
  view(model: Model): Surface | LayoutNode;             // render to structured output
}
```

The runtime calls `init()` once, then loops: render → wait for event → `update()` → render.

## Minimal Example

```typescript
import { quit, type App } from '@flyingrobots/bijou-tui';
import { stringToSurface } from '@flyingrobots/bijou';
import { startApp } from '@flyingrobots/bijou-node';

const app: App<{ text: string }, never> = {
  init: () => [{ text: 'Hello!' }, []],
  update: (msg, model) => {
    if (msg.type === 'key' && msg.key === 'q') return [model, [quit()]];
    return [model, []];
  },
  view: (model) => stringToSurface(model.text, model.text.length, 1),
};

await startApp(app);
```

`startApp()` is the preferred Node-host bootstrap path. Use `run(app, { ctx })`
when your host owns context creation explicitly.

### Command Contract

`Cmd<M>` may return:
- a final message
- `QUIT`
- a cleanup handle or cleanup function for a long-lived effect
- `void`

## Fractal TEA (Sub-Apps)

Compose complex UIs by nesting smaller apps using `createSubAppAdapter()`, `mount()`, `initSubApp()`, and `updateSubApp()`.

```typescript
import { createSubAppAdapter, mount, initSubApp, updateSubApp, type App } from '@flyingrobots/bijou-tui';

const childToParent = createSubAppAdapter<ParentMsg, ChildMsg>({
  ready: (msg) => ({ type: 'child-ready', value: msg.value }),
  failed: (msg) => ({ type: 'child-failed', error: msg.error }),
});

// 1. Parent update
const [nextChildModel, childCmds] = updateSubApp(childApp, childMsg, model.child, {
  onMsg: childToParent,
});

// 2. Parent view
const [childView, childMountCmds] = mount(childApp, {
  model: model.child,
  onMsg: childToParent,
});
```

## Layout Primitives

Bijou-TUI uses declarative layout. Components return either a `Surface` (fixed-size) or a `LayoutNode` (flexible).

### Flexbox
- **`flex()`**: The primary layout engine. Use `basis` for fixed sizes and `flex` for proportional scaling.
- **`contentSurface()`**: Bridge raw text into surface-land at the composition edge.
- **`proseSurface()`**: Bridge paragraph-like text into surface-land after wrapping it at word boundaries for a known width.
- **`vstackSurface()` / `hstackSurface()`**: Quick vertical/horizontal stacking for surfaces, including mixed `string | Surface` inputs.

Keep `view()` strict: return a `Surface` or `LayoutNode`, not a raw string. If you are mixing string helpers with small surface-returning primitives, bridge first with `contentSurface()` or pass the string directly into `vstackSurface()` / `hstackSurface()`. Use `proseSurface()` for readable paragraphs; do not use it for preformatted terminal art.

### Viewport & Scrolling
Use `viewportSurface()` to mask and scroll content:
```typescript
viewportSurface({ width: 60, height: 20, content: largeSurface, scrollY: 10 });
```

### Overlays
- **`modal()`**: Centered dialog that blocks background interactions.
- **`toast()`**: Transient notification anchored to a screen edge.
- **`drawer()`**: Supplemental side-panel (left, right, top, bottom).
- **`debugOverlay()`**: Corner-anchored perf dashboard for development instrumentation.
- **`compositeSurface()`**: Painters-algorithm compositor for background and overlays.

## Animation

### Spring Physics
Natural, responsive motion without fixed durations.
```typescript
animate({ from: 0, to: 100, spring: 'wobbly', onFrame: (v) => ({ type: 'move', x: v }) });
```

Spring animation uses bounded fixed-step integration internally. Slow frames
can make motion progress conservatively, but they do not hand a one-second
runtime pulse directly to spring physics.

### Tween
Predictable, duration-based transitions.
```typescript
animate({ type: 'tween', from: 0, to: 1, duration: 500, onFrame: (v) => ({ type: 'fade', opacity: v }) });
```

### Timeline
Coordinated sequences and parallel choreography.
```typescript
timeline()
  .add('slide', { type: 'tween', from: -100, to: 0, duration: 300 })
  .add('fade', { type: 'tween', from: 0, to: 1, duration: 200 }, '<') // parallel with slide
  .build();
```

A track without `type: 'tween'` is a spring track and takes `spring` instead
of `duration`. `Timeline.step(state, dt)` takes seconds.

## Shell: App Frame

`createFramedApp()` provides a batteries-included shell:
- Tab and page switching.
- Pane focus and scroll isolation.
- Built-in help (`?`), and a command palette (`ctrl+p` or `:`) and search
  (`/`) when `enableCommandPalette` is `true`.
- Shell-owned performance HUD toggled with the backtick key.
- Notification review and shell-owned settings.

A page declares `id`, `title`, `init()`, `update()` and `layout()`. `layout()`
returns a `FrameLayoutNode`: a `pane` with a `render(width, height)` function,
a `split`, or a `grid`. A page's `update()` receives its own messages, mouse
messages and pulses. Keys reach a page only through its `keyMap`, the
`inputAreas` of its focused pane, or its `modalKeyMap`. The full option list
is in [API.md](./API.md#framed-apps), and the
[framed app tutorial](../../docs/guides/framed-app-tutorial.md) builds one
step by step.

### Frame keys

| Key | Action | Available |
| --- | --- | --- |
| `?` | Toggle help | Always |
| `` ` `` | Toggle the perf HUD | Always |
| `[` / `]` | Previous / next tab | Always |
| `tab` / `shift+tab` | Next / previous pane | Always |
| `ctrl+m` | Fold or unfold the focused pane | Always |
| `ctrl+f` | Show the focused pane full screen | Always |
| `ctrl+shift+up`, `down`, `left`, `right` | Move the focused pane | Always |
| `j` / `k` | Scroll down / up | Always |
| `d` / `u` | Page down / up | Always |
| `g` / `shift+g` | Top / bottom | Always |
| `h` / `l` | Scroll left / right | Always |
| `ctrl+p` or `:` | Command palette | `enableCommandPalette` |
| `/` | Search the page's `searchItems` | `enableCommandPalette` |
| `ctrl+,` or `F2` | Settings | `settings`, or more than one shell theme choice |
| `ctrl+t` | Toggle the shell theme mode | A shell theme with more than one mode |
| `shift+n` | Notifications | `notificationCenter`, or runtime notifications (on by default) |
| `q`, `escape`, `ctrl+c` | Open the quit confirmation | Always; `pipe` mode quits at once |

In the quit confirmation, `y` or `enter` quits, and `n`, `escape` or `q`
stays. While help is open, the arrow keys also scroll it.

On terminals that send xterm-style modified arrow sequences, use
`ctrl+shift+arrow` to move the focused pane. Bijou decodes the modifiers from
sequences such as `ESC [1;6D` for Ctrl+Shift+Left.

When a terminal sends carriage return for `ctrl+m` or a plain comma for
`ctrl+,`, Bijou receives Enter or comma. A host that supplies those modifiers
in a `KeyMsg` can invoke either binding. Use `F2` for settings in a terminal.

### Key routing

Open layers stack in this order, top first: the quit confirmation, the
command palette or search, notifications, help, settings, and a page modal
from `modalKeyMap`. The topmost open layer receives each key. When only the workspace is open, the shell checks quit keys
first. With `keyPriority: 'frame-first'` (the default) it then checks frame keys, the focused pane's `inputAreas` key map,
`globalKeys`, and the page `keyMap`, in that order. When a frame key also
matches a page binding, the frame wins and the shell reports one runtime
warning per page. With `keyPriority: 'page-first'` the order is pane, page,
`globalKeys`, then frame. Use
[`findKeyBindingConflicts()`](./API.md#key-maps-key-binding-conflicts-and-help)
to find these collisions in a test.

For framed shells, Node hosts can keep using `startApp(app)`: the hosted
bootstrap now delegates to self-running framed apps automatically. Use the
explicit framed runner when you want to stay at the `@flyingrobots/bijou-tui`
layer or when the host owns `ctx` directly:

```typescript
import { createFramedApp, runFramedApp } from '@flyingrobots/bijou-tui';

const app = createFramedApp({
  pages: [page],
});

await app.run({ ctx });
// or: await runFramedApp({ pages: [page] }, { ctx });
```

`app.run()` delegates to the shared runtime, enables mouse input by default for
the shell, and keeps frame timing/budget telemetry on the frame model. Keep
raw `run(app, { ctx })` for lower-level TEA ownership or custom host control,
and keep `startApp(app)` as the preferred Node-host bootstrap.

Pages can surface transient shell notifications without owning frame state:

```typescript
import { createFramedApp, notify } from '@flyingrobots/bijou-tui';

update(msg, model) {
  if (msg.type === 'save-complete') {
    return [model, [notify({ title: 'Saved', tone: 'SUCCESS' })]];
  }
  return [model, []];
}
```

## Interaction

- **`KeyMap`**: Declarative keyboard bindings with group-aware help generation.
- **`findKeyBindingConflicts()`**: Reports a key combo that two bindings claim.
- **`InputStack`**: Layered input routing for modals and overlays.
- **`MouseMsg`**: SGR mouse reporting (press, release, move, wheel). Enable it
  with `run(app, { mouse: true })`, or pick `mouseMode: 'press' | 'drag' | 'any'`.
  `drag` is the default mode; `any` also reports movement with no button held.

This example is abridged: it builds a key map and its footer line.

```typescript
import { createKeyMap, helpShort } from '@flyingrobots/bijou-tui';

type Msg = { type: 'up' } | { type: 'down' } | { type: 'quit' };

const keys = createKeyMap<Msg>()
  .group('Navigation', (g) => g
    .bind('k', 'Up', { type: 'up' })
    .bind('j', 'Down', { type: 'down' }))
  .bind('q', 'Quit', { type: 'quit' });

// In update(): const action = msg.type === 'key' ? keys.handle(msg) : undefined;
const footer = helpShort(keys);
```

## Testing with `testRuntime()`

Use `testRuntime()` when you want to assert against the live runtime
without wiring an `EventBus` by hand.

```typescript
import { testRuntime } from '@flyingrobots/bijou-tui';

const harness = await testRuntime(app, { ctx });

await harness.press('q');
expect(harness.snapshot().frame).toBeDefined();
expect(harness.messages).toHaveLength(1);
expect(harness.commands.every((record) => record.settled)).toBe(true);

await harness.teardown();
```

`TestHarness` exposes:
- `snapshots` for render/model checkpoints
- `messages` for handled runtime messages
- `emittedMessages` for messages produced by commands
- `commands` for final command outcomes and cleanup disposal

Keep `runScript()` for fixture playback, demo capture, and tests where you
only need final frames plus model state.

Every recorded frame is a snapshot of the screen at that update: each entry of
`runScript()`'s `frames`, the frame passed to `onFrame`, and each
`TestHarness` snapshot's `frame`. A view that repaints one Surface it reuses,
as a framed app does, does not change frames already recorded, so a test can
read any frame, not only the last. A Surface view is copied once per recorded
frame; a LayoutNode view is painted into a new Surface and is not copied again.

---
**The runtime view contract requires either a `Surface` or a `LayoutNode`. Raw strings must be converted explicitly.**
