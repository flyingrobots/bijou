---
id: DL-049
title: "Bijou agent skill for app authoring, MCP example lookup, and enriched terminal output"
summary: "Defines the structure, distribution, and content of a unified Bijou agent skill covering app authoring, MCP example lookup, and terminal/chat output enrichment."
type: decision
visibility: public
status: draft
stage: draft
created: 2026-12-07T04:45:00-08:00
related:
  - flyingrobots/bijou#1225
  - flyingrobots/bijou#1224
  - flyingrobots/bijou#1220
---

# DL-049: Bijou agent skill for app authoring, MCP example lookup, and enriched terminal output

This RFC specifies how Bijou's agent skill should be structured, authored, and distributed so coding agents can build Bijou applications accurately, query live component examples through `@flyingrobots/bijou-mcp`, and enrich terminal or chat responses with rendered static Blocks and Mermaid diagrams.

## Table of contents

The sections below move from the executive decision and gap analysis to the proposed skill architecture, requirements, trade-offs, validation plan, and open questions for maintainer sign-off.

- [Executive summary](#executive-summary)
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
- [Acknowledgments](#acknowledgments)
- [Appendices](#appendices)

Jump directly to [Alternatives and trade-offs](#alternatives-and-trade-offs) and [Open questions](#open-questions) if you are reviewing the distribution choice.

## Executive summary

We recommend **Option A**: keep `.claude/skills/bijou/` as the canonical skill inside `flyingrobots/bijou`, expand it to cover `bijou-mcp` (`bijou_docs`, static Block tools, and `bijou_mermaid` once `flyingrobots/bijou#1224` lands), `bijou-web`, Standard Blocks, and `bijou-mermaid`, and project or mirror it into `.agents/skills/bijou/` and `flyingrobots/agents` (`agent-hub`) for cross-repository sessions.

| Option | Pros | Cons | Remarks |
| --- | --- | --- | --- |
| Option A: Canonical in-repo skill with hub mirror (Recommended) | Version-locked to `bijou`, `bijou-mcp`, and `MCP_DOCS_CATALOG`; validates in Bijou CI; still reachable cross-repo via `agent-hub` | Requires a lightweight sync or mirror step when Bijou's skill updates | Best balance of API accuracy and cross-repo availability |
| Option B: Move canonical skill to `flyingrobots/agents` | Available in every repository and session automatically | Drifts from Bijou's APIs and `MCP_DOCS_CATALOG` unless cross-repo CI checks are built | High drift risk while `bijou-web` and `bijou-mcp` evolve |
| Option C: Split into `bijou-authoring` (in-repo) and `bijou-output` (`agent-hub`) | Clean separation between app building and chat/terminal enrichment | Two skill entry points to maintain and coordinate when component guidance changes | Worth revisiting only if enrichment tools diverge from Bijou's catalog |

_Table 1. Comparison of distribution options for the Bijou agent skill. Option A preserves single-source-of-truth versioning while enabling cross-repo enrichment._

```mermaid
mindmap
  root((Bijou Agent Skill))
    Gap Analysis
      Core and TUI covered
      Missing bijou-mcp
      Missing bijou-web
      Missing bijou-mermaid
      Missing Standard Blocks
    Authoring Curriculum
      Blocks vs Components
      Four-mode lowering
      createFramedApp and TEA
      Web boundary DL-047
      mockClock and runScript
    MCP Lookup
      Query bijou_docs first
      useWhen and avoidWhen
      exampleInput and exampleOutput
      interactionProfiles
    Output Enrichment
      Static Block tools
      bijou_mermaid per #1224
      Plain-text vs ANSI modes
    Distribution
      Canonical .claude/skills/bijou/
      Mirror to .agents/skills/bijou/
      Sync to agent-hub
```

_Figure 1. Scope map for DL-049. The skill unifies app authoring, live MCP example lookup, and terminal output enrichment under one canonical entry point._

Option A asks reviewers to ratify the in-repo canonical location, the progressive-disclosure split across `SKILL.md` and `references/*.md`, and the rule that the skill teaches agents to query `bijou_docs` rather than duplicating the component catalog.

## Summary

This RFC proposes updating Bijou's existing agent skill (`.claude/skills/bijou/SKILL.md` and its `references/*.md` files) from a core-and-TUI authoring guide into a complete curriculum covering Blocks vs Components, `bijou-web`, `bijou-mermaid`, `bijou_docs` example lookup, and `bijou-mcp` terminal output enrichment, while keeping `.claude/skills/bijou/` as the canonical source in `flyingrobots/bijou`. Agents building Bijou apps, maintainers reviewing Bijou code, and agents in external repositories using `@flyingrobots/bijou-mcp` for structured terminal visuals all benefit from a single, accurate skill. Reviewers are asked to decide on the distribution model (Option A, B, or C), confirm the authoring and enrichment boundaries, and approve filing follow-up implementation tasks.

## Motivation

Today's `.claude/skills/bijou/SKILL.md` (53 lines) and its five reference files (`app-runtime.md`, `components.md`, `modes-i18n-testing.md`, `motion-graphics.md`, and `theming.md`) cover TEA loops, the 36 core/TUI component families, theming, motion, i18n, and `mockClock`/`runScript` testing, but they omit four major parts of the current Bijou platform.

| Platform capability | Current repository reality | Coverage in `.claude/skills/bijou/` | Impact of omission |
| --- | --- | --- | --- |
| `@flyingrobots/bijou-mcp` (`packages/bijou-mcp/src/server.ts`) | Exposes 23 component render tools plus `bijou_docs` (`MCP_DOCS_CATALOG` with 40 entries) | 0 mentions | Agents guess component props or read large corpus files instead of querying `bijou_docs` |
| `@flyingrobots/bijou-web` (`packages/bijou-web/src/index.ts`) | Browser host adapter (`mountBijouCanvas`, `mountBijouDom`, `createWebContext`) governed by `DL-047` | 0 mentions | Agents lack guidance on native-first web projection and canvas fallback boundaries |
| `@flyingrobots/bijou-mermaid` (`packages/bijou-mermaid/src/index.ts`) | Renders 33 Mermaid diagram and chart types to Bijou `Surface`s; MCP exposure tracked in `flyingrobots/bijou#1224` | 0 mentions | Agents hand-roll ASCII boxes or miss `renderMermaidToSurface` |
| Standard Blocks (`packages/bijou/src/core/components/`) | Higher-level semantic Blocks (`guidedFlow`, `preferenceListSurface`, `statsPanelSurface`, `explainability`) | 0 mentions of Standard Blocks | Agents confuse low-level Components with semantic Blocks that own data contracts |

_Table 2. Verified gaps in the existing Bijou skill as of 2026-12-07. Searching `.claude/skills/bijou/` returns zero matches for `bijou-mcp`, `bijou_docs`, `bijou-web`, `bijou-mermaid`, and `Standard Block`._

Without updating the skill, agents continue to hallucinate component options, bypass `bijou_docs` when live `exampleInput` and `exampleOutput` payloads are one tool call away, and emit brittle hand-drawn ASCII tables and diagrams instead of calling `bijou-mcp`.

## Goals

These goals define what the updated skill must achieve so agents work reliably across Bijou app authoring and MCP-backed terminal rendering.

- Teach agents the distinction between Components (presentation primitives), Standard Blocks (`guidedFlow`, `preferenceListSurface`, `statsPanelSurface`, `explainability`), and Surfaces across all four output modes (`interactive`, `static`, `pipe`, `accessible`).
- Document the full package surface accurately, adding `bijou-web` (grounded in `DL-047`) and `bijou-mermaid` alongside `@flyingrobots/bijou`, `@flyingrobots/bijou-tui`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui-app`, and `@flyingrobots/bijou-i18n`.
- Establish a "query `bijou_docs` first" workflow so agents retrieve live `useWhen`, `avoidWhen`, `interactionProfiles`, `exampleInput`, and `exampleOutput` fields instead of guessing APIs or reading raw corpus files.
- Define clear triggers and mode rules for calling `bijou-mcp` static Block tools (`bijou_table`, `bijou_tree`, `bijou_dag`, `bijou_explainability`, `bijou_inspector`, `bijou_alert`, `bijou_timeline`, `bijou_box`) and `bijou_mermaid` (`flyingrobots/bijou#1224`) to enrich terminal and chat output.
- Keep `SKILL.md` concise and scannable while preventing catalog drift through automated consistency checks against `MCP_DOCS_CATALOG`.

Together, these goals close the four platform gaps identified in Table 2 without turning the skill into an unmaintainable copy of the API docs.

## Non-goals

Explicitly bounding this RFC keeps the decision focused on the skill's architecture, curriculum, and distribution rather than runtime implementation work.

- Writing the updated `.claude/skills/bijou/SKILL.md` and `references/*.md` files in this change (tracked as follow-up implementation tasks blocked on this RFC).
- Implementing `bijou_mermaid` inside `@flyingrobots/bijou-mcp` (tracked separately in `flyingrobots/bijou#1224`).
- Replacing `docs/topics/design-vocabulary.md`, `MCP_DOCS_CATALOG`, or `docs/book/source-corpus.json` as the repository's canonical documentation authority.
- Generating a static copy of all 40 `MCP_DOCS_CATALOG` entries inside `references/components.md`.

None of these exclusions reject future automation; they ensure the RFC settles the design before implementation PRs touch skill or MCP files.

## Proposed design

The proposed design organizes `.claude/skills/bijou/` around a lightweight router in `SKILL.md` that routes agents to focused reference files depending on whether they are authoring a Bijou app, looking up a component contract via `bijou_docs`, or enriching terminal/chat output via `bijou-mcp`.

```mermaid
flowchart LR
  Agent["Agent Task"] --> Route{"Task Type?"}
  Route -->|"Build / Edit Bijou App"| Author["Read SKILL.md + references/"]
  Author --> Lookup["Query bijou_docs for family & examples"]
  Lookup --> Build["Compose Blocks, Components, Surfaces"]
  Build --> Verify["Test 4 modes with mockClock & runScript"]
  Route -->|"Enrich Terminal / Chat Output"| Enrich["Read references/mcp-enrichment.md"]
  Enrich --> MCPTools["Call bijou_table, bijou_dag, bijou_alert, bijou_mermaid"]
  MCPTools --> OutputMode["Select output: text | data | both"]
```

_Figure 2. Agent routing flow across app authoring, MCP example lookup, and terminal output enrichment. Both paths converge on live `bijou-mcp` contracts rather than static guesswork._

### Skill file layout and progressive disclosure

`SKILL.md` remains a compact entry point (under ~80 lines) that states Bijou's core mental model (TEA loop, `Surface`, Blocks vs Components, four-mode lowering) and points to six topic-scoped reference files under `.claude/skills/bijou/references/`.

| File | Primary job | Key additions over current skill |
| --- | --- | --- |
| `SKILL.md` | Mental model, 6-step workflow, repo gates, and reference index | Adds `bijou-web`, `bijou-mermaid`, `bijou-mcp`, and Blocks vs Components routing |
| `references/app-runtime.md` | TEA `App` contract, `createFramedApp`, `bijou-tui-app`, and `bijou-web` host mounting | Adds `mountBijouCanvas`, `mountBijouDom`, `createWebContext`, and `DL-047` native-first boundary |
| `references/components.md` | Family selection, Blocks vs Components, and `bijou_docs` lookup protocol | Replaces static prop guesswork with `bijou_docs` queries; documents Standard Blocks |
| `references/theming.md` | Theme tokens, presets, BCSS, shell themes, and contrast rules | Preserves existing token/BCSS guidance; notes web CSS/canvas token projection |
| `references/motion-graphics.md` | `animate()`, `timeline()`, transition shaders, and `bijou-mermaid` | Adds `renderMermaid`, `renderMermaidToSurface`, and 33-type Mermaid rendering |
| `references/modes-i18n-testing.md` | Four-mode lowering, `@flyingrobots/bijou-i18n`, RTL, `mockClock`, `runScript`, and recording | Preserves deterministic testing rules; adds web/accessible mode verification notes |
| `references/mcp-enrichment.md` | Using `@flyingrobots/bijou-mcp` in any agent session for structured terminal visuals | New file: tool selection table, `output` (`text` / `data` / `both`), and Mermaid handoff |

_Table 3. Proposed file layout under `.claude/skills/bijou/`. Adding `references/mcp-enrichment.md` keeps chat-enrichment rules separate from TUI/Web app-authoring details._

Splitting `references/mcp-enrichment.md` from the app-authoring references lets agents outside the Bijou repository load output-enrichment rules without wading through TEA runtime details.

### Authoring curriculum updates

The authoring curriculum preserves the existing six-step flow (`Pick the app shape`, `Choose each component by its job`, `Stay on the Surface path`, `Style through tokens`, `Add motion only where it clarifies`, `Prove every mode`) while closing the three authoring gaps:

- **Blocks vs Components**: Explain that a **Block** owns product semantics, data contracts, and lowering facts (for example `guidedFlow`, `preferenceListSurface`, `statsPanelSurface`, and `explainability`), whereas a **Component** is a lower-level presentation primitive (`badge`, `alert`, `tableSurface`, `boxSurface`).
- **Web projection (`@flyingrobots/bijou-web`)**: Teach agents to project Bijou apps to the browser using `mountBijouDom` (native-first DOM projection) or `mountBijouCanvas` (`BIJOU_CANVAS_LADDER`) in accordance with `DL-047`, rather than inventing custom DOM wrappers.
- **Mermaid diagrams (`@flyingrobots/bijou-mermaid`)**: Teach agents to render diagrams inside Bijou Surfaces with `renderMermaidToSurface` or `renderMermaid` instead of hand-drawing box characters.

### MCP-powered example discovery (`bijou_docs`)

Instead of embedding large component signatures in Markdown, `references/components.md` instructs agents with access to `bijou-mcp` to call `bijou_docs` before writing component calls. Because `createDocsTool(TOOLS)` in `packages/bijou-mcp/src/tools/docs.part04.ts` indexes all 40 entries of `MCP_DOCS_CATALOG` (both the 23 MCP-exposed render tools and docs-only families such as `bijou_markdown`, `bijou_guided_flow`, `bijou_preference_list`, `bijou_stats_panel`, `bijou_braille_chart`, and form primitives), a single `bijou_docs` query returns `useWhen`, `avoidWhen`, `interactionProfiles`, `related`, `exampleInput`, and `exampleOutput`.

```json
{
  "query": "dag",
  "limit": 3,
  "includeExamples": true,
  "output": "both"
}
```

_Listing 1. Representative `bijou_docs` query payload. Requesting `includeExamples: true` returns a runnable `exampleInput` and its rendered `exampleOutput` directly from the MCP server._

This live lookup replaces guesswork and keeps the skill decoupled from individual component option signatures.

### Agent output enrichment via `bijou-mcp`

`references/mcp-enrichment.md` teaches agents how to replace ad-hoc ASCII art in terminal or chat replies with deterministic, plain-text Unicode visuals rendered by `@flyingrobots/bijou-mcp`. Each tool in `packages/bijou-mcp/src/server.ts` renders with a plain-style interactive context (Unicode box-drawing, no ANSI escape codes) and supports `output: 'text' | 'data' | 'both'` via `withOutputMode` in `packages/bijou-mcp/src/output.ts`.

| Visual need in agent output | MCP tool | Notes |
| --- | --- | --- |
| Comparisons, matrices, status grids | `bijou_table` | Enforces column alignment and clean Unicode borders |
| Directory layouts, ASTs, nested hierarchies | `bijou_tree` | Avoids manual indentation drift |
| Dependency graphs, task pipelines, DAGs | `bijou_dag` | Renders topological layout cleanly |
| Decision rationale, evidence, next actions | `bijou_explainability` | Structured verdict + evidence block |
| Key-value state or object diagnostics | `bijou_inspector` | Consistent label/value framing |
| Warnings, blockers, status callouts | `bijou_alert` | Clear severity framing without raw ANSI |
| Chronological steps, milestones, history | `bijou_timeline` | Ordered event rendering |
| Highlighted summary or grouped prose | `bijou_box` / `bijou_header_box` | Framed containers with optional titles |
| Flowcharts, sequence, state, ER, or architecture diagrams | `bijou_mermaid` | Contingent on `flyingrobots/bijou#1224` implementation |

_Table 4. Mapping agent output needs to `@flyingrobots/bijou-mcp` tools. Agents use `output: 'text'` for chat/terminal display and `'both'` when downstream tooling also consumes structured `data`._

Using these tools gives agents consistent box-drawing and layout geometry across terminal and chat surfaces.

### Distribution and sync model

Under Option A, `.claude/skills/bijou/` in `flyingrobots/bijou` is the single canonical source. To support multi-agent environments and external repositories:

1. **In-repo mirror**: `.agents/skills/bijou/` (when adopted in the repo) mirrors or symlinks `.claude/skills/bijou/` so both Claude Code and `.agents`-aware tools read identical files.
2. **Hub projection**: `flyingrobots/agents` (`agent-hub`) can import or mirror the skill for sessions outside the `bijou` repository, with `flyingrobots/bijou` remaining the upstream source of truth.
3. **Catalog sync check**: A lightweight test or script in `flyingrobots/bijou` verifies that every tool name cited in `.claude/skills/bijou/` exists in `packages/bijou-mcp/src/server.ts` or `MCP_DOCS_CATALOG`.

### Proposed requirements

These candidate requirements specify the observable behavior of the updated skill and its verification checks.

| ID | Proposed level | Requirement |
| --- | --- | --- |
| R-001 | MUST | `.claude/skills/bijou/SKILL.md` MUST stay concise (under 100 lines) and route agents to topic-scoped files under `.claude/skills/bijou/references/`. |
| R-002 | MUST | The skill MUST document Blocks vs Components, the four output modes (`interactive`, `static`, `pipe`, `accessible`), `bijou-web` (`DL-047`), and `bijou-mermaid`. |
| R-003 | MUST | `references/components.md` MUST instruct agents to query `bijou_docs` for live `useWhen`, `avoidWhen`, `exampleInput`, and `exampleOutput` instead of duplicating `MCP_DOCS_CATALOG` tables. |
| R-004 | MUST | `references/mcp-enrichment.md` MUST document the 8 primary enrichment tools (`bijou_table`, `bijou_tree`, `bijou_dag`, `bijou_explainability`, `bijou_inspector`, `bijou_alert`, `bijou_timeline`, `bijou_box`) and `output` modes (`text`, `data`, `both`). |
| R-005 | SHOULD | `references/mcp-enrichment.md` SHOULD document `bijou_mermaid` once `flyingrobots/bijou#1224` is implemented, clearly marking it as gated until that tool ships. |
| R-006 | MUST | Every tool name and package name referenced in `.claude/skills/bijou/` MUST match `packages/bijou-mcp/src/server.ts`, `MCP_DOCS_CATALOG`, and workspace `package.json` manifests. |
| R-007 | SHOULD | An automated check SHOULD fail CI if `.claude/skills/bijou/` references an unknown MCP tool name or omits a newly added `bijou-mcp` tool category. |

_Table 5. Candidate requirements for DL-049. Preserving R-003 and R-006 prevents the skill from drifting out of sync with `bijou-mcp`._

The core invariant of this design is that the skill teaches *judgment and routing* (when to build a Block vs a Component, when to query `bijou_docs`, when to call `bijou-mcp`) while delegating exact schemas and live examples to `bijou_docs` itself.

## Alternatives and trade-offs

We evaluated three distribution and packaging architectures against the status quo of leaving `.claude/skills/bijou/` unchanged.

### Comparison of options

The table below compares the status quo against the three candidate skill architectures.

| Alternative | Benefits | Costs or risks | Assessment |
| --- | --- | --- | --- |
| Status quo (no skill update) | Zero authoring or maintenance effort | Agents miss `bijou-mcp`, `bijou-web`, `bijou-mermaid`, and Standard Blocks; continued API guesswork | Reject |
| Option A: Canonical in-repo skill + hub mirror | Version-locked to Bijou packages and `MCP_DOCS_CATALOG`; testable in Bijou CI; shareable via `agent-hub` | External repos only receive updates when `agent-hub` syncs from `bijou` | Recommended |
| Option B: Move canonical skill to `flyingrobots/agents` | Immediate availability across all repos using `agent-hub` | High risk of drift from Bijou's fast-moving packages and `MCP_DOCS_CATALOG`; harder to test in Bijou CI | Reject |
| Option C: Split into `bijou-authoring` (in-repo) + `bijou-output` (`agent-hub`) | Decouples app-authoring guidance from generic chat/terminal enrichment | Two skill files to maintain; risk of inconsistent terminology between authoring and enrichment | Defer |

_Table 6. Alternatives and trade-offs for structuring and distributing the Bijou skill._

Option A is the only option that preserves single-repository CI validation while still supporting cross-repository enrichment.

### Why Option A wins and what would flip it

Option A is preferable because Bijou's APIs (`bijou-web`, `bijou-mermaid`, and `bijou-mcp` tools) are actively evolving inside `flyingrobots/bijou`, so keeping the canonical skill next to the code allows CI to validate tool names and keeps `DL-047` and `docs/topics/design-vocabulary.md` aligned in the same PR. We would flip toward Option C only if `bijou-mcp` grows into a standalone general-purpose agent formatting server whose enrichment rules diverge completely from Bijou app authoring.

## Impact and risks

Updating the skill has zero runtime impact on Bijou's published npm packages, because skill files are Markdown guidance consumed by AI coding agents rather than runtime dependencies.

### Drift and coupling risks

The primary risk is documentation drift: if `references/components.md` copies parameter tables from `MCP_DOCS_CATALOG`, every new component option will make the skill stale. Teaching agents to call `bijou_docs` (R-003) and adding a CI check for referenced MCP tool names (R-007) mitigates this risk.

### Cross-issue dependency on `flyingrobots/bijou#1224`

Because `bijou_mermaid` is not yet registered in `packages/bijou-mcp/src/server.ts` (pending `flyingrobots/bijou#1224`), documenting `bijou_mermaid` as live today would cause agents to call a non-existent tool. Splitting `bijou_mermaid` documentation into a gated follow-up—or clearly marking it pending `#1224`—prevents broken tool calls.

The highest-priority risk to monitor is stale tool names or premature `bijou_mermaid` instructions before `#1224` merges.

## Validation strategy

Because this RFC governs agent guidance rather than runtime TypeScript code, validation combines structural checks in Bijou's repository with task-based agent verification.

- **Markdown and vocabulary checks**: Run `wide-md --check` on all new and edited skill Markdown files, and verify alignment with `docs/topics/design-vocabulary.md` (canonical terms and R52 family fields).
- **Catalog consistency check**: Add a Vitest check (or extend `packages/bijou-mcp/src/tools/docs.test.ts`) verifying that every `bijou_*` tool name cited in `.claude/skills/bijou/` exists in `server.ts` or `MCP_DOCS_CATALOG`.
- **Behavioral agent checks**: In follow-up testing after implementation, run representative prompts (authoring a `bijou-web` view, querying `bijou_docs` for a component, and rendering a `bijou_table` / `bijou_dag` summary) and confirm agents invoke `bijou_docs` and `bijou-mcp` rather than guessing props or hand-drawing ASCII art.

Before ratifying this RFC, reviewers should confirm that the catalog consistency check (R-007) is an acceptable lightweight gate in Bijou CI.

## Rollout and reversibility

The updated skill rolls out incrementally through follow-up Taskalisk implementation issues blocked on this RFC, without breaking any existing packages or workflows.

### Phased delivery

The skill update lands in three incremental phases so each slice is independently verifiable.

1. **Phase 1 (immediate after RFC acceptance)**: Expand `.claude/skills/bijou/SKILL.md` and `references/*.md` with `bijou_docs`, the 23 existing `bijou-mcp` tools, Standard Blocks, `bijou-web` (`DL-047`), and `bijou-mermaid` (package usage), plus add `references/mcp-enrichment.md` and the catalog consistency test.
2. **Phase 2 (after `flyingrobots/bijou#1224` merges)**: Add `bijou_mermaid` examples and routing to `references/mcp-enrichment.md`.
3. **Phase 3 (hub sync)**: Mirror or project the skill into `.agents/skills/bijou/` and `flyingrobots/agents` (`agent-hub`) so external sessions gain `bijou-mcp` enrichment guidance.

Phasing separates the unblocked skill expansion from `flyingrobots/bijou#1224` and cross-repository hub syncing.

### Reversibility

This decision is fully reversible: moving from Option A to Option C (splitting `bijou-output` into `agent-hub`) or Option B requires only relocating Markdown files and updating sync scripts, with zero impact on runtime code or published packages.

## Open questions

Reviewers should resolve these questions before moving `DL-049` from `draft` to `accepted` and unblocking implementation issues.

| ID | Question | Blocking decision? |
| --- | --- | --- |
| Q-001 | Does the maintainer ratify **Option A** (canonical `.claude/skills/bijou/` with hub mirror) over Option B (`agent-hub` canonical) or Option C (two split skills)? | Yes |
| Q-002 | Should `bijou_mermaid` enrichment guidance wait for `flyingrobots/bijou#1224` to merge (Phase 2), or land behind a clear "pending `#1224`" note in Phase 1? | No |
| Q-003 | Should `.agents/skills/bijou/` in this repository be a symlink to `.claude/skills/bijou/` or synced by a script? | No |

_Table 7. Open questions for maintainer review on DL-049._

Resolving Q-001 unblocks filing the Phase 1 implementation issue in Taskalisk; Q-002 and Q-003 can be settled during PR review or in the implementation issue.

## Prior art and references

This proposal builds on Bijou's existing skill, MCP catalog, and design records.

- **Existing Bijou skill (`.claude/skills/bijou/SKILL.md` and `references/*.md`)**: Provides the six-step TEA/Surface authoring workflow and reference file structure that this RFC preserves and expands.
- **Bijou MCP server (`packages/bijou-mcp/src/server.ts`, `output.ts`, `tools/docs.part01.ts`, `tools/docs.part04.ts`)**: Defines the 23 component render tools, `output: 'text' | 'data' | 'both'`, and `bijou_docs` over the 40-entry `MCP_DOCS_CATALOG`.
- **Mermaid MCP RFC (`flyingrobots/bijou#1224`)**: Companion decision issue specifying how `@flyingrobots/bijou-mermaid` will be exposed as `bijou_mermaid` in `@flyingrobots/bijou-mcp`.
- **Web lowering boundary (`DL-047`, PR `#1220`)**: Establishes the native-first DOM projection and canvas fallback contract for `@flyingrobots/bijou-web` referenced in `references/app-runtime.md`.
- **Bijou Design Vocabulary (`docs/topics/design-vocabulary.md`)**: Canonical definitions for Component, Block, Surface, family, variant, and the four output modes.

Rather than inventing a separate documentation taxonomy, DL-049 aligns the agent skill directly with `MCP_DOCS_CATALOG` and `docs/topics/design-vocabulary.md`.

## Acknowledgments

This RFC was drafted from `flyingrobots/bijou#1225` (authored by James Ross) and grounded in the current `.claude/skills/bijou/`, `packages/bijou-mcp/`, `packages/bijou-web/`, and `packages/bijou-mermaid/` sources.

## Appendices

The colophon below records authorship and verification status for this draft.

### Colophon

This document was drafted on 2026-12-07 by James Ross (issue author) and Gemini 3.1 Pro (RFC drafting agent), formatted to `MARKDOWN.md` and `RFC-TEMPLATE.md`, verified with `wide-md --check`, and awaits human review and ratification by `@flyingrobots`.
