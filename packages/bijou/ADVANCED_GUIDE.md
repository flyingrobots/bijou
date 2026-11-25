# Advanced Guide — @flyingrobots/bijou

Use [GUIDE.md](./GUIDE.md) for the common path.

Use this guide when you are working on core rendering doctrine, theme/token
machinery, custom components, advanced component-family selection, or test and
performance contracts that should stay in the pure core package.

## Core Doctrine

The core package is intentionally mixed-mode:

- strings remain first-class at explicit CLI boundaries
- `Surface` values are the structured path for runtime composition
- crossing between the two should be explicit, not accidental

Rule of thumb:

- if the endpoint is still a prompt-driven CLI or document render, string-first
  helpers like `box()` and `table()` are honest
- if the surrounding app is already rendering structured output, stay on the
  surface path with `boxSurface()`, `tableSurface()`, `alertSurface()`, and
  friends
- only lower a `Surface` back to text with
  `surfaceToString(surface, ctx.style)` when you are truly at a boundary

For the deeper rendering posture, also read:

- [Root Advanced Guide](../../docs/book/bijou-designs.pdf#page=304)
- [Byte-Pipeline Recovery](../../docs/book/bijou-designs.pdf#page=1843)

## Terminal Text Sanitization Boundary

Raw terminal text should be sanitized when it crosses into the surface model,
not after it has already become cells.

Rule of thumb:

- use `stringToSurface()` for plain text boundaries
- use `parseAnsiToSurface()` only when you are intentionally accepting SGR or
  OSC 8 styling input
- use `sanitizeTerminalText()` first when untrusted or user-provided terminal
  text is being inspected outside those helpers
- do not let arbitrary cursor movement, clear-screen, bell, or other control
  sequences survive into a `Surface`

This keeps the string boundary explicit and prevents accidental terminal
injection when a surface later flows back out through `surfaceToString()` or
the runtime diff writer.

## Byte-Packed Surface Expectations

`Surface` is a byte-backed render structure, not a themed string blob.

That matters because:

- backgrounds and semantic color should survive composition honestly
- performance-sensitive code should resolve color to bytes once, not by
  reparsing strings in hot loops
- component authors should think in terms of cells, spans, and render modes,
  not just formatted text snippets

If you are touching the render bedrock, read:

- [README](./README.md)
- [surface primitives tests](./src/core/components/surface-primitives.part01.test.ts)
- [Byte-Pipeline Recovery](../../docs/book/bijou-designs.pdf#page=1843)

## Theme Engine And Token Graph

The beginner guide covers presets and basic extension. The advanced lane is:

- token accessors like `semantic()`, `surface()`, `border()`, `status()`,
  `ui()`, and `gradient()`
- token graph references and transforms
- DTCG import/export
- custom theme extension without coupling app code to raw theme object shape

Read:

- [GUIDE theme section](./GUIDE.md#themes)
- [Theme Token Vocabulary](../../docs/book/bijou-designs.pdf#page=440)
- [Theme Authoring Guide](../../docs/book/bijou-designs.pdf#page=429)
- [token graph spec](../../docs/specs/token-graph.spec.json)
- [theme graph implementation](./src/core/theme/graph.ts)
- [theme graph types](./src/core/theme/graph-types.ts)
- [DTCG tests](./src/core/theme/dtcg.part01.test.ts)

### Theme Doctor

Use `doctorTheme()` when a theme change needs structured feedback before visual
review. The doctor is pure: it returns invalid-color errors, low-contrast
warnings, and optional color-reuse warnings without mutating the theme or
opening a terminal UI.

```typescript
import { doctorTheme } from '@flyingrobots/bijou';

const report = doctorTheme(theme, {
  contrastPairs: [
    {
      foreground: 'semantic.primary',
      background: 'surface.primary',
      minRatio: 4.5,
    },
  ],
  maxColorReuse: 8,
});

if (!report.passed) {
  for (const issue of report.issues) {
    console.error(issue.message);
  }
}
```

The doctor also checks every token that declares its own `bg` against its
foreground. `minContrastRatio` sets the threshold for those checks and for
pairs without their own `minRatio`; it defaults to `4.5`. `report.passed` is
true only when the report has no issues of either severity.

Use explicit `contrastPairs` for house-rule checks. Use `maxColorReuse` when a
theme should avoid too many semantic tokens collapsing to the same color. Use
`themeContrastRatio()` directly in tests that only need a numeric contrast
assertion.

### Observing Theme Changes

Third-party component authors should use `observeTheme(ctx, handler)` as the
supported reactivity seam.

Use it when a component caches theme-derived work such as:

- prebuilt surfaces
- measured widths or wrapped text that depend on token modifiers
- resolved token choices or theme-conditioned component variants

Pattern:

```typescript
import { observeTheme } from '@flyingrobots/bijou';

const subscription = observeTheme(ctx, () => {
  cachedSurface = undefined;
});
```

Rules:

- invalidate cached theme-derived work in the handler
- reread tokens through `ctx.semantic()`, `ctx.surface()`, and friends
- do not subscribe to `ctx.tokenGraph.on()` directly unless you are working on
  theme-engine internals
- if the host replaces the entire `ctx` object, dispose the old subscription
  and resubscribe to the new context

The public context keeps the accessor layer and `tokenGraph` in sync, so
third-party code can observe theme changes without mutating the context object
or reaching into private internals.

## Custom Components And Mode-Aware Authoring

Use `renderByMode()` when you are building a component that must stay truthful
across:

- `interactive`
- `static`
- `pipe`
- `accessible`

That usually means:

- define the meaning first
- decide what honest lowering looks like in each mode
- keep styling lookups on the resolved context
- avoid leaking Node or TUI runtime concerns into the pure package

Good companion docs:

- [GUIDE custom components](./GUIDE.md#custom-components)
- [Design System Overview](../../docs/book/bijou-designs.pdf#page=338)
- [Content Guide](../../docs/book/bijou-designs.pdf#page=175)
- [Accessibility and Assistive Modes](../../docs/book/bijou-designs.pdf#page=153)

### Mode-Lowering Linter

Use `lintModeLowering()` when a component needs proof that lower modes preserve
meaning rather than visual shape. The helper compares explicit semantic facts
from each mode and reports missing facts, changed values, duplicates, and custom
assertion failures.

```typescript
import {
  lintModeLowering,
  modeLoweringReportText,
} from '@flyingrobots/bijou';

const report = lintModeLowering({
  modes: [
    {
      mode: 'interactive',
      facts: [
        { kind: 'entity', key: 'save-button' },
        { kind: 'count', key: 'rows', value: 3 },
      ],
    },
    {
      mode: 'accessible',
      facts: [
        { kind: 'entity', key: 'save-button' },
        { kind: 'count', key: 'rows', value: 3 },
      ],
    },
  ],
});

console.log(modeLoweringReportText(report));
```

Do not use it for pixel or snapshot equivalence. It is a semantic contract:
entities, labels, states, counts, edges, and component-specific facts should
survive lowering even when the visible rendering changes completely.

### Component Metadata

Use `defineComponentMetadata()` when a component's package, family, modes,
arguments, variants, invariants, examples, docs, and source path need to be
shared by docs, DOGFOOD, MCP payloads, or agents.

```typescript
import {
  componentMetadataSummary,
  defineComponentMetadata,
} from '@flyingrobots/bijou';

const metadata = defineComponentMetadata({
  packageName: '@flyingrobots/bijou',
  componentName: 'alert',
  family: 'status-feedback',
  modes: ['interactive', 'static', 'pipe', 'accessible'],
  docs: {
    summary: 'Persistent in-flow message with severity.',
  },
  variants: [
    {
      id: 'warning',
      label: 'Warning',
      facts: [{ kind: 'state', key: 'severity', value: 'warning' }],
    },
  ],
});

console.log(componentMetadataSummary(metadata));
```

`validateComponentMetadata()` returns deterministic issue paths when metadata
drifts, and `componentMetadataReportText()` renders those issues for review.
This is intentionally not a complete story schema; it is the shared contract
that story surfaces can build on.

### Story Capture Matrix

Use `captureStoryMatrix()` when one story renderer needs to prove multiple
profiles and variants together. The helper records string outputs for every
profile/variant pair and can report required output modes that are missing from
the profile set.

```typescript
import {
  captureStoryMatrix,
  storyCaptureMatrixText,
} from '@flyingrobots/bijou';

const matrix = captureStoryMatrix({
  storyId: 'alert',
  profiles: [
    { id: 'rich', label: 'Rich', mode: 'interactive', width: 80 },
    { id: 'pipe', label: 'Pipe', mode: 'pipe', width: 80 },
  ],
  variants: [
    { id: 'warning', label: 'Warning' },
  ],
  requiredModes: ['interactive', 'static', 'pipe', 'accessible'],
  render({ profile, variant }) {
    return `${variant.label} rendered for ${profile.mode}`;
  },
});

console.log(storyCaptureMatrixText(matrix));
```

This slice keeps rendering caller-owned. Surface-specific capture, test-context
construction, and baseline file writing can wrap the matrix without changing
the shared report format.

### Fixture-To-Docs Promotion

Use `createFixturePromotionRecord()` when an executable fixture, docs section,
story, example, or MCP payload should point back to the surface it came from.
The record is pure provenance; a later CLI can decide how to write files.

```typescript
import {
  createFixturePromotionRecord,
  fixturePromotionText,
} from '@flyingrobots/bijou';

const promotion = createFixturePromotionRecord({
  id: 'alert-basic-docs',
  from: { kind: 'fixture', path: 'packages/bijou/src/core/components/alert.test.ts' },
  to: { kind: 'docs', path: 'packages/bijou/README.md#status-and-feedback' },
  tags: ['docs', 'regression'],
});

console.log(fixturePromotionText(promotion));
```

`reverseFixturePromotionRecord()` swaps source and target while keeping metadata,
story matrix, tags, and notes intact, which covers the docs-to-fixture direction
without a second record type.

## Component Families Beyond The Fast Path

The quick guide covers the most common choices. The families below are still
core territory and deserve deliberate use:

- `accordion()` when progressive disclosure inside document flow matters more
  than shell routing
- `tabs()` when the user is switching among peer sections inside one bounded
  component, not across a shell workspace
- `timeline()` when chronology is the reading path
- `tree()` when parent/child structure is the actual story
- `dag()`, `dagSlice()`, and `dagStats()` when dependency, causal flow, or
  graph health are the real jobs
- `markdown()` when the content is intentionally prose-first and should lower
  honestly across modes
- `perfOverlaySurface()` when you need a prebuilt performance view that can be
  blitted into an existing runtime surface

For design intent rather than just signatures, read:

- [Component Families](../../docs/book/bijou-designs.pdf#page=347)
- [Patterns](../../docs/book/bijou-designs.pdf#page=401)
- [Data Visualization Policy](../../docs/book/bijou-designs.pdf#page=384)

## Testing Contracts

The beginner rule still holds: use test adapters, not process mocking.

The advanced layer adds stricter expectations:

- test multiple output modes when the component meaning changes by mode
- assert on rendered truth, not internal helper implementation
- prefer deterministic surfaces and direct strings over snapshot sprawl
- when a component exists in both string and surface form, verify the path you
  actually intend to ship

Useful anchors:

- [GUIDE testing](./GUIDE.md#testing)
- [test adapters](./src/adapters/test/index.ts)
- [surface primitives tests](./src/core/components/surface-primitives.part01.test.ts)
- [bg fill tests](./src/core/bg-fill.test.ts)

## Stay In Core Or Move Up?

Stay in `@flyingrobots/bijou` when the work is:

- pure rendering or prompt logic
- mode-aware but not fullscreen-runtime-owned
- portable across Node, MCP, static output, and TUI surfaces

Move to `@flyingrobots/bijou-tui` when the work becomes:

- fullscreen runtime behavior
- shell-owned interaction
- viewport, motion, overlays, or page-to-page transitions
- event-loop or input-routing ownership
