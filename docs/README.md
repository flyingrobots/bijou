# Bijou documentation

| Surface | Role |
| :--- | :--- |
| [Project README](../README.md) | Public front door |
| [Teaching book](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) | Build and test the job monitor |
| [Design Archive](./book/bijou-archive.pdf) | Historical design records |
| [Complete edition](./book/bijou-designs.pdf) | Frozen teaching and historical collection |

[Read the teaching book](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf), use the
[Design Archive](./book/bijou-archive.pdf), or
[Read the complete book](./book/bijou-designs.pdf).
See [LaTeX sources and edition details](./book/README.md).

The teaching book follows a job monitor through five Parts: why Bijou, building
the application, understanding its machinery, making it dependable, and shipping
and maintaining it. It includes practical reference material and the component atlas.

The archive preserves 426 guides, principles, design records,
release notes, audits and retrospectives as historical appendices. Their original
claims and status have not been reclassified as current implementation guarantees.
The complete edition preserves the combined 20 October 2026 publication. The live
teaching book and its LaTeX sources now belong to the job-monitor repository.
Individual source Markdown files remain removed;
their exact text and hashes survive in the frozen corpus for DOGFOOD and checks.

Translations: the teaching book (about 13,600 lexical tokens, 106 pages) is
the first edition to be translated. The planned translated sources will live
in the job-monitor repository
under `book/locales/<locale>/`, at the same relative paths as the English files,
and will build to `bijou-book.<locale>.pdf` after locale build support
([#618](https://github.com/flyingrobots/bijou/issues/618)) lands.
The complete edition and the archive
stay English only, and the English hash pins do not change. See
[DL-036](./design/DL-036-book-translation-edition.md).

For a bounded source excerpt, run from the repository root:

```bash
node --import tsx scripts/read-documentation.ts docs/ARCHITECTURE.md 1 80
```

The arguments are the original path, first line and line limit (maximum 250).
`npm run docs:inventory` lists the retained operating documents and book artifacts.

Start with the teaching book's Preface and version page. Every teaching Part
has an introduction and a concrete learning outcome. The seven workshops use the
separate [published companion repository](https://github.com/flyingrobots/bijou-job-monitor),
pinned to Bijou 7.2.0 at edition `book-v2`. Five independent build stages, actual
source diffs and an explained exercise answer key support the workshops. The human
walkthrough is prepared; the user will arrange an unfamiliar reader.
The glossary and topic finder support practical lookup.

## Getting started

- [Feature inventory](features.md) groups the public packages, Component families, Blocks, tools, and runtime APIs by capability.

- [Build your first Bijou app](./guides/getting-started.md): minimal app, packages, layouts, and DOGFOOD controls.
- [Job Monitor tutorial](https://github.com/flyingrobots/bijou-job-monitor): a complete application and the teaching book.
- [Developing Bijou](./development.md): toolchain, testing, localization, and contribution workflow.
- [Run tests in a disposable Docker copy](./guides/sealed-tests.md): copy-in isolation, offline execution, and validation receipts.

## Current operating references

- [Latest features in DOGFOOD](../examples/docs/content/guides-latest-features.md)
- [MCP package guide](../examples/docs/content/package-mcp.md)
- [Project front door](../README.md)
- [Agent agreements](../AGENTS.md)
- [Design vocabulary](./topics/design-vocabulary.md): canonical terms, component family fields, and writing style
- [Architecture decision records](./adrs/README.md): Scene Hexagon adapter acceptance ([ACCEPT-DL-050](./adrs/ACCEPT-DL-050-bijou-scene-hexagon-role.md), [ACCEPT-DL-051](./adrs/ACCEPT-DL-051-block-as-specialized-bud.md)) with Editor's Editions [DL-050](./design/DL-050-bijou-scene-hexagon-role.md) and [DL-051](./design/DL-051-block-as-specialized-bud.md)
- [Browser renderer seam for `ui-scene-ir/1`](./topics/ui-scene-browser/README.md): element mapping, refusals, receipt, and [test plan](./topics/ui-scene-browser/test-plan.md)
- [Terminal and browser parity witness for `ui-scene-ir/1`](./topics/ui-scene-parity/README.md): equal facts, named gaps, refusals, limits, and [test plan](./topics/ui-scene-parity/test-plan.md)
- [Semantic scene app contract](./topics/semantic-scene-app/README.md): `ui-scene-ir/1` projection, action dispatch, diagnostics, and [test plan](./topics/semantic-scene-app/test-plan.md)
- [Browser host adapter](./topics/bijou-web/README.md): the `@flyingrobots/bijou-web` port contracts, refusals, and [test plan](./topics/bijou-web/test-plan.md)
- [Web GPU showcase](./topics/web-gpu-showcase/README.md): example apps on Geordi's WebGPU, WebGL2 and Canvas 2D presenters in a browser, the HUD, the pinned Geordi packages, and [test plan](./topics/web-gpu-showcase/test-plan.md)
- [DOM host](./topics/bijou-web-dom/README.md): `mountBijouDom()` element mapping, keyed patching, events, focus fallback, theme sync, and [test plan](./topics/bijou-web-dom/test-plan.md)
- [Verification lane classifier](./topics/verification-lanes/README.md): `npm run verify:lane`, the fast and full path rules, fail-closed cases, and [test plan](./topics/verification-lanes/test-plan.md)
- [Replay event outbox](./topics/replay-events/README.md): `bijou-replay-event/1` JSONL in memory or a file, canonical bytes, errors, and [test plan](./topics/replay-events/test-plan.md)
- [East Asian text width](./topics/text-width/README.md): cell widths, the narrow Ambiguous policy, wrapping, truncation, tables, known defects, and [test plan](./topics/text-width/test-plan.md)
- [bijou-fun demos](./topics/fun-demos/README.md): the typed demo contract, the shell, the first three demos, and [test plan](./topics/fun-demos/test-plan.md)
- Translation glossaries ([French](./topics/glossary.fr.md), [Spanish](./topics/glossary.es.md), [German](./topics/glossary.de.md)): one rendering per Bijou term, address form, and typography; decision in [DL-035](./design/DL-035-translation-glossary.md)
- [TypeScript Code Standards](./typescript-code-standards.editors-edition.md)
- [Code Dojo exceptions and debt](./code-dojo-exceptions.md)
- [Runtime import cycle ratchet](./topics/runtime-import-cycles/README.md): the runtime import graph, the SCC inventory, the hold-or-shrink rule, and [test plan](./topics/runtime-import-cycles/test-plan.md)
- [Changelog](./CHANGELOG.md)
- [Components Library](../examples/components/README.md): every component, one slide at a time, in every output mode
- [DOGFOOD](../examples/docs/README.md): the documentation app, in English, French, Spanish, and German
- [Bijou skill for coding agents](../.claude/skills/bijou/SKILL.md): how to build Bijou apps, choose components, theme, animate, and test
- [V8 product witness replay](./releases/8.0.0/product-witness-replay.md)
- [V8 stable acceptance packet](./releases/8.0.0/stable-acceptance.md)
- [Framed app tutorial](./guides/framed-app-tutorial.md)
- [Render Mermaid diagrams in the terminal](./guides/mermaid.md)
- [Render and animate terminal fonts](./guides/terminal-fonts.md)

GitHub issues and milestones own current scope. Historical proposals in the book
retain their original status. Linear migration still requires a connected team.

`npm run release:readiness -- --milestone v8.0.0` requires a live release
packet at `docs/releases/8.0.0/stable-acceptance.md` or the legacy `README.md`
path in that directory. An archived packet remains available for historical
reading, but cannot satisfy the current release-evidence check. The report names
the live packet it found; its presence does not replace review of its evidence.

DOGFOOD labels its archive-backed articles as historical references. Its live
Latest Features guide covers later font, typography, animation, and theme work;
the package READMEs and runnable examples provide the detailed current contracts.

Release document paths use the release line: `8.0.0-alpha.1`, `8.0.0-beta.12`,
`8.0.0-rc.1`, and stable `8.0.0` share `docs/releases/8.0.0/`. The readiness
milestone is `v8.0.0`; DOGFOOD uses the same directory for its release guides.
Prereleases keep their exact version in document content, without duplicating
the directory. Preserved historical documents remain accessible through the
bounded reading command above.
