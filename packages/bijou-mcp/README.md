# @flyingrobots/bijou-mcp

MCP (Model Context Protocol) server that exposes Bijou terminal
components as rendering tools over stdio.

Any MCP client — Claude Code, Cursor, or a custom integration — can
call these tools to get Unicode box-drawing output that renders cleanly
in monospace chat contexts without requiring a terminal. Tools use plain
styling; `bijou_hyperlink` renders the selected plain-text fallback.

## Install

```bash
npm install @flyingrobots/bijou @flyingrobots/bijou-mcp
```

## Configure

Add to your MCP client config (e.g. `.mcp.json` for Claude Code):

```json
{
  "mcpServers": {
    "bijou": {
      "command": "node",
      "args": ["node_modules/@flyingrobots/bijou-mcp/bin/bijou-mcp.js"]
    }
  }
}
```

The package also installs a `bijou-mcp` command that starts the same server.
It takes no flags or arguments and speaks MCP over stdin and stdout until the
client closes the connection.

The package entry point (`@flyingrobots/bijou-mcp`) is the server itself:
importing it starts a stdio server. It exports no functions.

Or point directly at a local checkout (run `npm run build` in the package
first, since `bin/bijou-mcp.js` loads `dist/server.js`):

```json
{
  "mcpServers": {
    "bijou": {
      "command": "node",
      "args": ["/path/to/bijou/packages/bijou-mcp/bin/bijou-mcp.js"]
    }
  }
}
```

## Tools

### Data and Structure

| Tool | What it renders |
| --- | --- |
| `bijou_table` | Box-drawn table with auto-sized columns |
| `bijou_tree` | Hierarchy with Unicode connectors |
| `bijou_dag` | Directed acyclic graph with boxed nodes and edge lines |
| `bijou_enumerated_list` | Bulleted, numbered, roman, or lettered lists |

### Containers and Layout

| Tool | What it renders |
| --- | --- |
| `bijou_box` | Bordered box with optional title |
| `bijou_header_box` | Labeled box with optional detail line |
| `bijou_separator` | Horizontal rule with optional centered label |
| `bijou_constrain` | Text truncated to a max width/height |

### Feedback and Status

| Tool | What it renders |
| --- | --- |
| `bijou_alert` | Alert box with icon (success, error, warning, info) |
| `bijou_progress_bar` | Static progress bar with percentage |
| `bijou_stepper` | Horizontal step indicator with checkmarks and dots |
| `bijou_timeline` | Vertical timeline with status dots |
| `bijou_log` | Styled log line with level prefix |
| `bijou_badge` | Inline pill label |

### Navigation

| Tool | What it renders |
| --- | --- |
| `bijou_tabs` | Horizontal tab bar with active indicator |
| `bijou_breadcrumb` | Breadcrumb trail with separators |
| `bijou_paginator` | Page indicator (dots or text) |

### Rich Panels

| Tool | What it renders |
| --- | --- |
| `bijou_explainability` | AI decision card with rationale, evidence, confidence |
| `bijou_inspector` | Detail panel with sections and current value |
| `bijou_accordion` | Collapsible sections with expand/collapse indicators |

### Utility

| Tool | What it renders |
| --- | --- |
| `bijou_kbd` | Keyboard key indicator |
| `bijou_hyperlink` | Plain link text and URL, with configurable fallback |
| `bijou_skeleton` | Placeholder loading block |
| `bijou_docs` | Machine-readable docs for the render tools and for public first-party component families, including families with no render tool yet |

## Tool Inputs

Every tool also accepts `output` (see [How It Works](#how-it-works)). Every
tool except `bijou_table` and `bijou_docs` accepts `terminalWidth`, the
rendering width (default 80); `bijou_table` names it `width`. Required fields
are marked with `*`. A default listed here is the one the renderer applies.

| Tool | Fields |
| --- | --- |
| `bijou_table` | `columns`* (`{ header, width? }[]`), `rows`* (`string[][]`), `width` |
| `bijou_tree` | `nodes`* (`{ label, children? }[]`, nested) |
| `bijou_dag` | `nodes`* (`{ id, label, edges?, badge?, compactShape? }[]`; `compactShape` is `square`, `round`, `angle`, `brace` or `plain`), `nodeWidth`, `nodeStyle` (`box` or `compact`), `edgeStyle` (`single`, `heavy`, `double` or `dashed`), `maxWidth`. Without `terminalWidth`, the width is `maxWidth`, then 80. |
| `bijou_enumerated_list` | `items`* (`string[]`), `style` (`arabic`, `alpha`, `roman`, `bullet`, `dash` or `none`; default `arabic`), `indent` (default 2), `start` (default 1) |
| `bijou_box` | `content`*, `title`, `padding` (left and right; default 1), `width` |
| `bijou_header_box` | `label`*, `detail`, `padding` (left and right; default 1), `width` |
| `bijou_separator` | `label`, `width` |
| `bijou_constrain` | `content`*, `maxWidth`, `maxHeight`, `ellipsis` (default `…`) |
| `bijou_alert` | `message`*, `variant` (`success`, `error`, `warning` or `info`; default `info`) |
| `bijou_progress_bar` | `percent`* (0 to 100), `width`, `showPercent` (default `true`), `filled`, `empty` |
| `bijou_stepper` | `steps`* (`{ label }[]`), `current`* (0-based) |
| `bijou_timeline` | `events`* (`{ label, description?, status? }[]`; `status` is `success`, `error`, `warning`, `info`, `active` or `muted`, default `muted`) |
| `bijou_log` | `level`* (`debug`, `info`, `warn` or `error`), `message`*, `timestamp` (default `false`), `prefix` (default `true`) |
| `bijou_badge` | `text`*, `variant` (`success`, `error`, `warning`, `info`, `accent` or `primary`; default `info`) |
| `bijou_tabs` | `items`* (`{ label }[]`), `active`* (0-based), `separator` (default ` │ `) |
| `bijou_breadcrumb` | `items`* (`string[]`), `separator` (default ` › `) |
| `bijou_paginator` | `current`* (1-based), `total`*, `style` (`dots` or `text`; default `dots`) |
| `bijou_explainability` | `title`*, `label`, `artifactKind`, `source`, `sourceMode`, `rationale`, `evidence` (`{ label, value }[]`), `nextAction`, `governance`, `confidence` (number or string), `width` |
| `bijou_inspector` | `title`*, `currentValue`, `currentValueLabel`, `supportingText`, `supportingTextLabel`, `sections` (`{ title, content, tone? }[]`; `tone` is `default` or `muted`), `chrome` (`boxed` or `none`; default `boxed`), `width` |
| `bijou_accordion` | `sections`* (`{ title, content, expanded? }[]`) |
| `bijou_kbd` | `key`* |
| `bijou_hyperlink` | `text`*, `url`*, `fallback` (`both`, `text` or `url`; default `both`) |
| `bijou_skeleton` | `width` (default 20), `lines` (default 1) |
| `bijou_docs` | `query` (matched against tool names, families, categories and aliases), `limit` (1 to 50; default 3 with a query, every entry without), `includeExamples` (default `true` with a query, `false` without) |

The schema descriptions that MCP clients display state some defaults
differently from the renderer: `bijou_enumerated_list` says `bullet`,
`bijou_constrain` says `"..."`, and `bijou_breadcrumb` says `" > "`. The
table above gives the values the server applies.

## Example Output

```
bijou_table

┌────────────┬─────────┬─────────┐
│ Name       │ Status  │ Version │
├────────────┼─────────┼─────────┤
│ bijou      │ healthy │ 8.0.0   │
│ bijou-node │ healthy │ 8.0.0   │
│ bijou-mcp  │ new     │ 8.0.0   │
└────────────┴─────────┴─────────┘

bijou_tree

├─ src
│  ├─ server.ts
│  ├─ context.ts
│  └─ tools/
└─ package.json

bijou_dag

          ╭──────────────╮
          │    Parse     │
          ╰──────────────╯
                  │
        ┌─────────┴─────────┐
        ▼                   ▼
╭──────────────╮    ╭──────────────╮
│   Validate   │    │   Tokenize   │
╰──────────────╯    ╰──────────────╯
        │                   │
        └─────────┬─────────┘
                  ▼
          ╭──────────────╮
          │   Compile    │
          ╰──────────────╯

bijou_stepper

✓ Plan ── ✓ Build ── ● Test ── ○ Ship

bijou_alert

┌─────────────────────┐
│ ✓︎ All tests passed. │
└─────────────────────┘
```

These samples are the `rendered` text the server returned for the matching
inputs. The alert icon carries U+FE0E (text presentation), so it occupies one
column.

## How It Works

The server creates a Bijou context for each call using `createTestContext`
with `mode: 'interactive'`, whose default style is `plainStyle()`, and the
call's width. This gives full Unicode box-drawing layout with plain styling.
The hyperlink tool separately selects pipe rendering to preserve its
plain-text fallback.

Each tool accepts structured JSON input, renders via the corresponding
Bijou component, and returns the result as a plain text string.

`bijou_hyperlink` uses the component's plain-text fallback rather than OSC 8
terminal controls: `both` (default) returns `text (url)`, `text` returns only
the label, and `url` returns only the target. This also applies to the
`structuredContent.rendered` field; the semantic payload keeps the original
text and URL.

All tools also accept an optional `output` field. Every successful result
carries MCP `structuredContent` of the shape `{ output, rendered?, data }`,
where `data` is the semantic payload: the tool's input without `output` for a
render tool, and the catalog result for `bijou_docs`.

- `text` (default): the rendered text in `content`, and `structuredContent`
  with `rendered` and `data`
- `both`: the same result as `text`, with `output: 'both'`
- `data`: empty `content`, and `structuredContent` with `data` but no
  `rendered`

## Runtime compatibility

MCP uses SDK 1.32.1+ and Zod 4.6.6+. The Zod 4 migration retains tool names,
input fields, and the `text`, `data`, and `both` output modes. Validation error
wording may differ from Zod 3. The stdio regression checks discovery, public
input/output schemas, rejected arguments, and successful subsequent requests.

Repository overrides constrain this workspace's runtime dependency graph,
including body-parser 2.4.0+ and ip-address 10.7.4+. Downstream consumers
resolve their own dependency trees. This server uses stdio; dependency audit
results do not establish exposure or mitigation for hypothetical HTTP servers.

## License

Apache-2.0
