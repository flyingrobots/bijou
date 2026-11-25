# Packages

This section is the package guide for Bijou's published workspace.

## Current package map

- `@flyingrobots/bijou` — core surfaces, tokens, layout helpers, and components
- `@flyingrobots/bijou-node` — Node adapters for runtime and styling
- `@flyingrobots/bijou-tui` — framed shell and terminal app runtime
- `@flyingrobots/bijou-tui-app` — app helpers and shell scaffolding
- `create-bijou-tui-app` — project template and starter workflow
- `@flyingrobots/bijou-i18n*` — localization runtime, tools, and adapters
- `@flyingrobots/bijou-mcp` — component rendering and semantic data for MCP clients

`@flyingrobots/bijou-web` (browser host: `mountBijouCanvas()`, `mountBijouDom()`)
is a workspace package that is not published to npm, so it has no page here.

## How to use this section

- use the left pane to open the package you care about
- use the center pane to read the package role and surface guide
- use the right pane for a short summary of what that page is for

The package pages in this section are published from the repo's real
workspace docs so DOGFOOD can act like a proper package guide instead of
just a placeholder home.

The TUI package owns the immutable raster-font API. Font decoding, Google Fonts
downloads, and per-element typography controls live in the Markdown example;
they are not automatic TTF-loading features of the pure renderer. See
**Guides → Latest Features** and `examples/markdown-font/README.md`.
