---
id: DL-048
title: "DL-048: Expose Bijou Mermaid Rendering through the MCP Server"
summary: "Proposes adding a `bijou_mermaid` tool to `@flyingrobots/bijou-mcp` backed by `@flyingrobots/bijou-mermaid`, with build-time bundling to resolve the private `pele` tarball dependency."
type: decision
visibility: public
status: draft
stage: draft
authors:
  - James Ross
  - Gemini 2.5 Pro
created: 2026-12-07T04:45:00-08:00
related:
  - flyingrobots/bijou#1224
  - flyingrobots/bijou#1229
  - flyingrobots/bijou#1054
  - flyingrobots/bijou#1215
---

# DL-048: Expose Bijou Mermaid Rendering through the MCP Server

## Contents

The table of contents below links to each section of this decision record so reviewers can jump directly to the proposal, requirements, alternatives, or open questions.

- [Summary](#summary)
- [Motivation](#motivation)
- [Goals](#goals)
- [Non-goals](#non-goals)
- [Proposed design](#proposed-design)
- [Alternatives and trade-offs](#alternatives-and-trade-offs)
- [Impact and risks](#impact-and-risks)
- [Validation strategy](#validation-strategy)
- [Rollout and reversibility](#rollout-and-reversibility)
- [Open questions](#open-questions)
- [Prior art and references](#prior-art-and-references)
- [Appendices](#appendices)

Use the links above to navigate directly to the section you need.

## Summary

This RFC proposes adding a `bijou_mermaid` tool to `@flyingrobots/bijou-mcp` (`packages/bijou-mcp/src/tools/mermaid.ts`) that renders Mermaid diagrams using `@flyingrobots/bijou-mermaid` across all four Bijou output modes (`interactive`, `static`, `pipe`, and `accessible`). Agents and MCP clients gain direct diagram rendering alongside the 23 existing Bijou component tools without configuring a second MCP server or invoking shell workarounds, while `@flyingrobots/bijou-mermaid` stays `"private": true` and is bundled into `@flyingrobots/bijou-mcp` until upstream `pele` publishes to npm. Reviewers are asked to ratify Option A (single `bijou_mermaid` tool with bundled `bijou-mermaid` runtime), the tool schema, mode lowering, and input limits before implementation begins.

## Motivation

Agents connected to `@flyingrobots/bijou-mcp` can already render 23 Bijou components—including `bijou_dag`, `bijou_tree`, and `bijou_timeline`—over stdio (`packages/bijou-mcp/src/server.ts`), but cannot render Mermaid syntax even though `@flyingrobots/bijou-mermaid` already exists in the monorepo (`packages/bijou-mermaid/src/index.ts`, merged in PR #1054). Furthermore, PR #1215 added plain-text `accessible` lowering across all 33 supported Mermaid diagram and chart types, making `@flyingrobots/bijou-mermaid` useful both for Unicode terminal `Surface` output and for screen-reader or LLM-friendly semantic text. Today, exposing that capability is blocked by a packaging mismatch: `@flyingrobots/bijou-mcp` is a public npm package (`packages/bijou-mcp/package.json`), whereas `@flyingrobots/bijou-mermaid` is marked `"private": true` and declares a GitHub tarball dependency on `pele` (`packages/bijou-mermaid/package.json`), which npm rejects in a public package's `dependencies`. Without an explicit design decision on the packaging boundary, tool schema, diagram-type dispatch, and resource limits, Mermaid rendering remains unreachable from Bijou's MCP surface.

## Goals

The goals below define the concrete outcomes required for a clean, publishable `bijou_mermaid` integration.

- Expose Mermaid diagram rendering through a single `bijou_mermaid` tool in `@flyingrobots/bijou-mcp` using the same `withStructuredToolOutput` contract as the existing 23 tools (`packages/bijou-mcp/src/output.ts`).
- Support all 33 diagram and chart types exported by `@flyingrobots/bijou-mermaid` (`packages/bijou-mermaid/src/index.ts`) through automatic header detection (`kind: 'auto'`) with an optional explicit `kind` override.
- Honor all four Bijou output modes (`interactive`, `static`, `pipe`, and `accessible`) so callers can request either Unicode `Surface` renderings or plain-text semantic summaries.
- Keep `@flyingrobots/bijou-mcp` publishable to npm with zero `"private": true` workspace dependencies or unversioned git-tarball dependencies in its published `package.json`.
- Enforce deterministic input-size, edge-count, and width bounds that return structured MCP tool errors (`isError: true`) rather than crashing the stdio server process.

Achieving these goals resolves the packaging blocker while keeping the MCP server configuration simple for downstream callers.

## Non-goals

The boundaries below keep this decision focused on the MCP tool contract and packaging boundary rather than unrelated refactors.

- Publishing `@flyingrobots/bijou-mermaid` as a standalone public npm package before upstream `pele` ships a versioned npm release (tracked separately from this RFC).
- Implementing `packages/bijou-mcp/src/tools/mermaid.ts` or its test suite in this PR (tracked in follow-up Taskalisk feature issue `flyingrobots/bijou#1229`, marked `blocked_by: [flyingrobots/bijou#1224]`).
- Adding ANSI color-escape output to `@flyingrobots/bijou-mcp`, which intentionally uses `plainStyle()` via `createTestContext` (`packages/bijou-mcp/src/context.ts`).
- Redesigning `@flyingrobots/bijou-mermaid`'s internal layout algorithms or adding new Mermaid diagram types beyond the 33 already exported.

Excluding these items lets reviewers decide the MCP boundary cleanly without blocking on upstream `pele` release schedules.

## Proposed design

The proposed design adds a `bijou_mermaid` tool to `@flyingrobots/bijou-mcp` that normalizes and validates Mermaid source text, dispatches to the matching `@flyingrobots/bijou-mermaid` renderer, lowers the result according to the requested Bijou output mode, and wraps the output with `withStructuredToolOutput`. Figure 1 illustrates the end-to-end request flow from MCP client input to structured tool output.

```mermaid
flowchart LR
  In["MCP call: source, kind, mode, terminalWidth, output"] --> Guard["Validate limits: <=50,000 UTF-16 code units, width 20..240"]
  Guard -->|exceeds bounds| Err["Return isError: true"]
  Guard -->|valid| Detect{"kind === 'auto'?"}
  Detect -->|yes| Header["Detect diagram header from source"]
  Detect -->|no| Explicit["Use explicit kind"]
  Header --> Dispatch["Select one of 33 bijou-mermaid renderers"]
  Explicit --> Dispatch
  Dispatch --> Mode{"Bijou mode"}
  Mode -->|interactive or static| Surface["Render Surface via plainStyle"]
  Mode -->|pipe| Pipe["Render unstyled Surface cells"]
  Mode -->|accessible| Acc["Lower via accessible* plain text"]
  Surface --> Wrap["withStructuredToolOutput (text, data, both)"]
  Pipe --> Wrap
  Acc --> Wrap
```

_Figure 1. End-to-end request pipeline for the proposed `bijou_mermaid` MCP tool. Validation and mode selection happen before and around the `@flyingrobots/bijou-mermaid` renderer so invalid inputs fail cleanly and `accessible` mode bypasses box-drawing and Braille glyphs._

### Tool naming and schema

The tool is named `bijou_mermaid` to match the `bijou_<component>` naming convention used by all 23 existing tools in `packages/bijou-mcp/src/server.ts` (such as `bijou_dag`, `bijou_tree`, and `bijou_timeline`). Listing 1 shows the proposed Zod input shape, which `withStructuredToolOutput` extends with `output: 'text' | 'data' | 'both'`.

```typescript
const mermaidKindSchema = z.enum([
  'auto',
  'flowchart', 'sequence', 'state', 'class', 'er', 'gantt',
  'pie', 'quadrant', 'xychart', 'treemap', 'sankey', 'radar',
  'venn', 'timeline', 'journey', 'gitGraph', 'mindmap', 'treeView',
  'kanban', 'packet', 'railroad', 'ishikawa', 'info', 'block',
  'architecture', 'c4', 'requirement', 'agentflow', 'usecase',
  'eventModeling', 'swimlane', 'wardley', 'cynefin',
]);

const bijouModeSchema = z.enum(['interactive', 'static', 'pipe', 'accessible']);

const inputShape = {
  source: z.string().min(1).max(50_000).describe('Mermaid diagram source text (max 50,000 UTF-16 code units).'),
  kind: mermaidKindSchema.optional().describe('Diagram kind, or "auto" (default) to detect from the source header.'),
  mode: bijouModeSchema.optional().describe('Bijou output mode: "interactive" (default), "static", "pipe", or "accessible".'),
  terminalWidth: z.number().int().min(20).max(240).optional().describe('Target terminal width in columns (default 80).'),
};
```

_Listing 1. Proposed Zod input shape for `bijou_mermaid`. Wrapping this shape with `withStructuredToolOutput` adds the standard `output` field (`text`, `data`, or `both`) without duplicating output-mode handling._

This schema keeps `source` as the only required parameter so callers can render a diagram with minimal ceremony while still allowing strict `kind` and `mode` control.

### Diagram-type detection versus explicit kind

Today, `renderMermaidToSurface` in `packages/bijou-mermaid/src/terminal-render.ts` only parses flowcharts (`parseFlowchart`), while the other 32 diagram and chart types are exported as separate `render<Kind>ToSurface` functions in `packages/bijou-mermaid/src/index.ts`. A shared dispatcher—placed in `@flyingrobots/bijou-mermaid` so both the MCP tool and other callers benefit—inspects the first non-empty line after stripping optional YAML frontmatter (`--- ... ---`) and `%%` comment lines, maps the Mermaid header keyword (including `-beta` variants such as `xychart-beta`, `architecture-beta`, and `treemap-beta`) to one of the 33 renderers, and returns a structured error if the header is unrecognized or if an explicit `kind` disagrees with the parsed diagram. Keeping header detection in `@flyingrobots/bijou-mermaid` avoids duplicating parser routing logic inside `@flyingrobots/bijou-mcp`.

### Output-mode lowering

Existing tools in `@flyingrobots/bijou-mcp` call `mcpContext(columns)` (`packages/bijou-mcp/src/context.ts`), which returns `createTestContext({ mode: 'interactive', runtime: { columns } })` with `plainStyle()` (Unicode box-drawing, no ANSI color escapes). For `bijou_mermaid`, `mode` defaults to `'interactive'` to match every sibling tool, and callers may also select `'static'`, `'pipe'`, or `'accessible'`. Because `formatSurfaceForOptions` in `packages/bijou-mermaid/src/theme.ts` already dispatches on `ctx.mode` via `renderByMode`, and every renderer in `@flyingrobots/bijou-mermaid` short-circuits to its `accessible*` helper when `ctx.mode === 'accessible'`, the dispatcher must pass `ctx: createTestContext({ mode, runtime: { columns: terminalWidth } })` alongside `width: terminalWidth` in the renderer options (so renderers such as `renderXyChartToSurface` do not fall back to their internal default `options.width`, e.g., `64`). For renderers that derive surface width from content rather than `options.width`, the dispatcher must enforce `terminalWidth` as an upper width bound while preserving the selected `mode` lowering via `formatSurfaceForOptions` / `renderByMode` (and leaving `accessible` plain-text lowering intact).

For the MCP `output` parameter (`'text'`, `'data'`, or `'both'` in `packages/bijou-mcp/src/output.ts`), `withStructuredToolOutput` only falls back to populating `structuredContent.data` from `stripOutputMode(args)` when the handler returns no `structuredContent`. Consequently, the `bijou_mermaid` handler must explicitly build and return its result via `buildStructuredToolResult(rendered, data, output)`, passing the resolved metadata (`kind`, `mode`, `width`, `height`) merged with `stripOutputMode(args)` as `data` and the requested `output` mode; `withStructuredToolOutput` preserves that returned `structuredContent` unchanged.

### Package and publishing boundary

Because `@flyingrobots/bijou-mermaid` is `"private": true` and depends on `pele` via a GitHub tarball URL (`packages/bijou-mermaid/package.json`), `@flyingrobots/bijou-mcp` cannot declare `@flyingrobots/bijou-mermaid` in its published `dependencies` without failing `npm publish`. Under the recommended Option A packaging strategy, `@flyingrobots/bijou-mcp` moves `@flyingrobots/bijou-mermaid` into `devDependencies` (or workspace-only build inputs) and bundles `@flyingrobots/bijou-mermaid` plus its compiled `#pele/*` runtime into `packages/bijou-mcp/dist/` during `build` / `prepack`, including an attribution notice for MIT-licensed `@flyingrobots/bijou-mermaid` and `pele` alongside `@flyingrobots/bijou-mcp`'s Apache-2.0 `LICENSE`. When upstream `pele` publishes a versioned release on npm, `@flyingrobots/bijou-mermaid` can drop `"private": true`, switch `pele` to a semver range, and `@flyingrobots/bijou-mcp` can replace the bundle step with a standard dependency.

### Input and resource limits

Unbounded Mermaid input or pathological graphs can exhaust memory or stall the single-threaded stdio MCP server. Table 1 specifies the candidate limits enforced before and during rendering.

| Parameter or resource | Proposed bound | Enforcement point | Failure behavior |
| --- | --- | --- | --- |
| `source` length | 50,000 UTF-16 code units (`string.length`) | Zod `.max(50_000)` before parsing | Structured MCP error (`isError: true`) |
| `terminalWidth` | 20 to 240 columns (default 80) | Zod `.int().min(20).max(240)` and dispatcher width enforcement | Structured MCP error (`isError: true`) |
| Graph edges (`FlowDb` / graph adapters) | 500 edges default cap | Passed to parser / layout guard | Structured MCP error (`isError: true`) |
| Non-graph surface allocation (e.g., mindmap, tree, board) | 250,000 cells max (`width * height`) | Pre-allocation cell-count check before `makeSurface` | Structured MCP error (`isError: true`) |
| Uncaught parser or layout throws | Caught per tool invocation | `try/catch` in `mermaidTool.handler` | Return `{ isError: true, content: [{ type: 'text', text }] }` |

_Table 1. Proposed input and resource bounds for `bijou_mermaid`. Enforcing these limits at the tool boundary prevents malformed or oversized diagrams from crashing the stdio server._

The core invariant of this design is that `@flyingrobots/bijou-mcp` remains a single, self-contained, npm-publishable stdio server whose `bijou_mermaid` tool never leaks private workspace or git-tarball dependencies and never crashes the host process on invalid Mermaid input.

### Proposed requirements

The table below lists the candidate requirements for `DL-048`; these are proposals for maintainer ratification rather than accepted policy.

| ID | Proposed level | Requirement |
| --- | --- | --- |
| R-001 | MUST | `@flyingrobots/bijou-mcp` MUST expose a `bijou_mermaid` tool registered in `packages/bijou-mcp/src/server.ts` using `withStructuredToolOutput`. |
| R-002 | MUST | `bijou_mermaid` MUST support all 33 diagram and chart types exported by `@flyingrobots/bijou-mermaid` via `kind: 'auto'` (default) and explicit `kind` selection. |
| R-003 | MUST | `bijou_mermaid` MUST honor Bijou's four output modes (`interactive`, `static`, `pipe`, `accessible`), defaulting to `interactive` with `plainStyle()` (no ANSI escapes). |
| R-004 | MUST | `packages/bijou-mcp/package.json` MUST NOT list `@flyingrobots/bijou-mermaid` or any git-tarball package in published `dependencies` while `@flyingrobots/bijou-mermaid` remains `"private": true`. |
| R-005 | MUST | `bijou_mermaid` MUST reject inputs exceeding 50,000 UTF-16 code units, `terminalWidth` outside `20..240`, graphs exceeding the edge cap, pre-allocation surface sizes exceeding the cell-count bound (e.g., 250,000 cells), or parser/layout failures with a structured `isError: true` MCP tool result rather than an uncaught exception. |
| R-006 | SHOULD | Diagram-type header detection SHOULD live in `@flyingrobots/bijou-mermaid` so non-MCP callers can reuse the unified dispatcher without duplicating parser routing. |
| R-007 | MUST | The bundled `packages/bijou-mcp` tarball MUST include MIT license notices for bundled `@flyingrobots/bijou-mermaid` and `pele` code. |

_Table 2. Candidate requirements for DL-048. Identifiers are preserved across revisions and never reused if retired._

Requirements `R-002` (unified 33-type dispatch) and `R-004` (clean npm tarball packaging) carry the highest implementation cost and should be verified early in the follow-up implementation PR.

## Alternatives and trade-offs

Three options were framed in `flyingrobots/bijou#1224` for exposing Mermaid rendering over MCP while `@flyingrobots/bijou-mermaid` remains private with a `pele` tarball dependency. Table 3 compares the three options against the status quo.

| Alternative | Benefits | Costs or risks | Assessment |
| --- | --- | --- | --- |
| Option A: `bijou_mermaid` in `@flyingrobots/bijou-mcp` with bundled `bijou-mermaid` (recommended) | Single MCP entry point for callers; works immediately without waiting for `pele` on npm; preserves `withStructuredToolOutput` and `bijou_docs` discovery | Requires build-time bundling and MIT notice inclusion in `bijou-mcp` tarball; increases `bijou-mcp` package size | Recommended |
| Option B: Separate `@flyingrobots/bijou-mermaid-mcp` server package | Zero change to `@flyingrobots/bijou-mcp` release posture; isolates `pele` dependency in a private package | Fragments MCP client configuration; duplicates server boilerplate and `docs` tooling; harder for users to adopt | Reject |
| Option C: Defer until `pele` is published to npm | Zero packaging or bundling work now | Agents cannot render Mermaid via Bijou MCP on an open-ended external timeline | Reject / defer only if bundling proves infeasible |

_Table 3. Comparison of architectural options for DL-048. Option A delivers immediate user value through a single MCP server while isolating the `pele` packaging constraint to build time._

Option A is preferable because MCP clients already configure `@flyingrobots/bijou-mcp` once and discover tools via `bijou_docs`; only a hard licensing or bundler incompatibility with `#pele/*` imports would flip this conclusion toward Option B.

## Impact and risks

Adding `bijou_mermaid` affects packaging, bundle size, licensing compliance, and runtime error handling in `@flyingrobots/bijou-mcp`. Table 4 summarizes the primary risks and their mitigations.

| Risk area | Impact | Mitigation |
| --- | --- | --- |
| npm publish rejection | `npm publish` fails if `dependencies` references a private package or git tarball | Keep `@flyingrobots/bijou-mermaid` out of `dependencies`; bundle into `dist/` and verify with `npm pack --dry-run` |
| `#pele/*` subpath imports during bundling | Bundler fails to resolve `#pele/*` (`packages/bijou-mermaid/package.json`) | Configure the bundler or TypeScript build to resolve `#pele/*` to `packages/bijou-mermaid/dist/pele/*` and smoke-test the packed tarball |
| License attribution | `@flyingrobots/bijou-mermaid` and `pele` are MIT while `bijou-mcp` is Apache-2.0 | Include third-party MIT license notices in the packed `bijou-mcp` artifact |
| Oversized or cyclic diagrams | High CPU or memory usage on the stdio server | Enforce 50,000 UTF-16 code-unit limit, 500-edge cap, 250,000-cell pre-allocation bound, and `try/catch` error boundary |

_Table 4. Impact and risk register for DL-048. Packaging resolution and tarball verification are the highest-priority risks to monitor._

The highest-priority risk is bundler resolution of `#pele/*` inside a standalone `npm pack` tarball, which must be tested in an isolated install before releasing `@flyingrobots/bijou-mcp`.

## Validation strategy

Because this document is a design decision (`type: decision`), validation covers both document conformance now and concrete acceptance gates for the follow-up implementation issue (`flyingrobots/bijou#1229`). Before this RFC is accepted, `wide-md --check docs/design/DL-048-bijou-mcp-mermaid.md` must pass and a fresh-context Baker Street review must confirm all grounded claims. For the follow-up implementation PR, acceptance requires: unit tests covering `kind: 'auto'` detection across all 33 diagram types, explicit `kind` mismatch errors, all four Bijou modes (`interactive`, `static`, `pipe`, `accessible`), `terminalWidth` propagation across renderers (including `renderXyChartToSurface` with `terminalWidth: 20` and content-sized renderers), `output: 'text' | 'data' | 'both'` payloads built via `buildStructuredToolResult` (with resolved `kind`, `mode`, `width`, `height`, and stripped input arguments), input/edge limit rejection, a non-graph resource-bound test (a mindmap with 3,999 short children and one 25,900-character child rejected before allocating excessive surface cells), an end-to-end stdio test, and an isolated `npm pack` install check proving `@flyingrobots/bijou-mcp` runs without workspace links and includes the MIT license notices for bundled `@flyingrobots/bijou-mermaid` and `pele` code in the packed tarball. Ratification requires maintainer sign-off on the open questions below.

## Rollout and reversibility

This RFC changes only `docs/design/DL-048-bijou-mcp-mermaid.md`, leaving `@flyingrobots/bijou-mcp` and `@flyingrobots/bijou-mermaid` untouched on `main`. Once approved, implementation proceeds in follow-up Taskalisk feature issue `flyingrobots/bijou#1229` (`blocked_by: [flyingrobots/bijou#1224]`) behind a standard PR. If bundling proves problematic or `pele` ships to npm sooner than expected, the packaging mechanism can be swapped without changing the `bijou_mermaid` tool name or Zod schema. The safe rollback boundary is reverting the follow-up implementation PR before a `@flyingrobots/bijou-mcp` npm release.

## Open questions

The questions below capture the remaining design choices for maintainer sign-off before the follow-up implementation issue is unblocked.

| ID | Question | Blocking decision? |
| --- | --- | --- |
| Q-001 | Should `@flyingrobots/bijou-mcp` bundle `@flyingrobots/bijou-mermaid` + `pele` directly into `dist/` (Option A), or should Mermaid rendering live in a separate private `@flyingrobots/bijou-mermaid-mcp` package (Option B) until `pele` is on npm? | Yes |
| Q-002 | Should `kind: 'auto'` be the default with an optional explicit `kind` enum override, or should `kind` be required? | Yes |
| Q-003 | Is 500 edges (matching `MARKDOWN.md` Mermaid limits) the right default cap for `bijou_mermaid`, or should it match `FlowDb`'s current 5,000-edge limit? | No |

_Table 5. Open questions for maintainer review on DL-048. Resolving Q-001 and Q-002 unblocks the follow-up implementation issue._

Resolving `Q-001` and `Q-002` at decision sign-off provides unambiguous acceptance criteria for the implementation issue.

## Prior art and references

This proposal builds directly on existing packages, conventions, and prior PRs in the Bijou repository.

- `packages/bijou-mcp/src/server.ts`, `packages/bijou-mcp/src/context.ts`, and `packages/bijou-mcp/src/output.ts`: define the 23 existing MCP tools, `plainStyle()` interactive context, and `withStructuredToolOutput` wrapper.
- `packages/bijou-mermaid/src/index.ts`, `packages/bijou-mermaid/src/terminal-render.ts`, and `packages/bijou-mermaid/src/theme.ts`: export the 33 diagram/chart renderers and `renderByMode` output-mode lowering.
- `flyingrobots/bijou#1054` and `flyingrobots/bijou#1215`: introduced `@flyingrobots/bijou-mermaid` and added plain-text `accessible` lowering across all 33 diagram types.
- `flyingrobots/bijou#1224`: tracking decision issue framing Options A, B, and C.

This RFC extends the existing `@flyingrobots/bijou-mcp` tool pattern to `@flyingrobots/bijou-mermaid` while isolating the `pele` packaging constraint from downstream callers.

## Appendices

The appendices below provide a glossary of domain terms and a colophon documenting how this RFC was produced.

### Glossary

Table 6 defines the Bijou and MCP terms used throughout this decision record.

| Term | Meaning |
| --- | --- |
| `Surface` | Bijou's 2D cell grid abstraction rendered to terminal strings via `surfaceToString` or `formatSurfaceForOptions`. |
| `interactive`, `static`, `pipe`, `accessible` | Bijou's four canonical output modes; `accessible` lowers all 33 Mermaid types to plain-text descriptions without Braille or box-drawing characters. |
| `withStructuredToolOutput` | Helper in `packages/bijou-mcp/src/output.ts` that adds the `output` parameter (`'text'`, `'data'`, or `'both'`) and `structuredContent` to MCP tools. |
| `pele` | Upstream Mermaid layout and parsing library currently consumed by `@flyingrobots/bijou-mermaid` as a GitHub commit tarball. |

_Table 6. Glossary of key terms used in DL-048._

Readers unfamiliar with Bijou's output modes can consult `docs/topics/design-vocabulary.md` for canonical definitions.

### Colophon

This RFC was drafted on 2026-12-07 by Gemini 2.5 Pro for James Ross (`flyingrobots`) in response to `flyingrobots/bijou#1224`. It was checked with `wide-md --check` and reviewed via a fresh-context Baker Street review; human maintainer sign-off is pending.
