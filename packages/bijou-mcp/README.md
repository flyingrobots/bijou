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

For a local checkout, run `npm run build` at the repository root before pointing your client at the server. The build compiles the workspaces and bundles the stdio entry point.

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
| [`bijou_mermaid`](#bijou_mermaid) | Mermaid diagrams and charts as Unicode or accessible text |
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
| `bijou_docs` | Machine-readable docs for the MCP surface plus the full first-party component-family field guide |

## bijou_mermaid

The tool is included in Bijou 8.0.0. Install matching versions of
`@flyingrobots/bijou` and `@flyingrobots/bijou-mcp` when the version is
available on npm. Until publication, build this checkout and use the local
client configuration above.

Send Mermaid source to `bijou_mermaid` to render a diagram without a browser. Only `source` is required. This example uses the same arguments as the `bijou_docs` entry for `mermaid`.

```json
{
  "source": "flowchart LR\nPack --> Run",
  "mode": "accessible"
}
```

_Listing 4. Tool arguments for a flowchart with a single directed edge._

The client receives the following text in `content[0].text`.

```text
Nodes:
- Pack
- Run
Edges:
- Pack -> Run
```

_Listing 5. The accessible description names the two nodes and the direction of the edge._

Use `mode` to choose the rendering and `output` to choose which fields the MCP response includes.

| Field | Type and default | Behavior |
| --- | --- | --- |
| `source` | Required string | Supply 1 to 50,000 UTF-16 code units, including frontmatter and comments. |
| `kind` | String, `auto` | Detect the header after optional YAML frontmatter, blank lines and `%%` comments. An explicit kind must match the header. |
| `mode` | String, `interactive` | `interactive` and `static` use plain Unicode. `pipe` removes trailing whitespace. `accessible` describes relationships and values in words. |
| `terminalWidth` | Integer, 80 | Choose 20 to 240 columns. Charts such as XY use this width for layout. Wider diagrams are clipped by terminal column. Accessible text wraps. |
| `output` | String, `text` | `text` and `both` return text alongside structured data. `data` omits `rendered` and returns an empty `content` array. |

_Table 7. Mermaid inputs and their defaults. The width limit applies to the rendering, while the original source remains in the data._

The 33 explicit kinds are `flowchart`, `sequence`, `state`, `class`, `er`, `gantt`, `pie`, `quadrant`, `xychart`, `treemap`, `sankey`, `radar`, `venn`, `timeline`, `journey`, `gitGraph`, `mindmap`, `treeView`, `kanban`, `packet`, `railroad`, `ishikawa`, `info`, `block`, `architecture`, `c4`, `requirement`, `agentflow`, `usecase`, `eventModeling`, `swimlane`, `wardley` and `cynefin`. For example, the headers `graph TD`, `sequenceDiagram`, `xychart-beta` and `swimlane-beta` resolve to `flowchart`, `sequence`, `xychart` and `swimlane`, respectively.

On success, `structuredContent.output` records the selected output. `structuredContent.data` includes the supplied arguments except `output`, with the resolved `kind` and `mode` and the rendered dimensions `width` and `height` in cells. When requested, `structuredContent.rendered` matches the text in `content`.

The tool reads only the supplied source. Invalid arguments, unknown or mismatched headers, parser or layout errors, graphs above 500 edges and Surfaces above 250,000 cells return `isError: true` with a text explanation. The cell limit applies before clipping. Split large diagrams into smaller ones and retry on the same connection.

## Example Output

```
bijou_table

┌────────────┬─────────┬─────────┐
│ Name       │ Status  │ Version │
├────────────┼─────────┼─────────┤
│ bijou      │ healthy │ 5.0.0   │
│ bijou-node │ healthy │ 5.0.0   │
│ bijou-mcp  │ new     │ 5.0.0   │
└────────────┴─────────┴─────────┘

bijou_tree

├─ src
│  ├─ server.ts
│  ├─ context.ts
│  └─ tools/
└─ package.json

bijou_dag

╭──────────────╮
│ Parse        │
╰──────────────╯
        │
        ├──────────────────╮
        ▼                  ▼
╭──────────────╮  ╭──────────────╮
│ Validate     │  │ Tokenize     │
╰──────────────╯  ╰──────────────╯
        │                  │
        ├──────────────────┘
        ▼
╭──────────────╮
│ Compile      │
╰──────────────╯

bijou_stepper

✓ Plan ── ✓ Build ── ● Test ── ○ Ship

bijou_alert

┌──────────────────────┐
│ ✓ All tests passed.  │
└──────────────────────┘
```

## How It Works

The server creates a Bijou context using `createTestContext` and `plainStyle()`. The default `interactive` mode gives Unicode box drawing without ANSI styling. The Mermaid tool also accepts the other three output modes. The hyperlink tool selects pipe rendering for its plain-text fallback.

Each tool accepts structured JSON input, renders via the corresponding
Bijou component, and returns the result as a plain text string.

`bijou_hyperlink` uses the component's plain-text fallback rather than OSC 8
terminal controls: `both` (default) returns `text (url)`, `text` returns only
the label, and `url` returns only the target. This also applies to the
`structuredContent.rendered` field; the semantic payload keeps the original
text and URL.

All tools also accept an optional `output` field:

- `text` (default): return the rendered plain-text output in `content`
- `data`: return only MCP `structuredContent` with machine-readable semantic payload
- `both`: return both the rendered text and the structured payload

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

The server uses [Apache-2.0](./LICENSE). The package includes [MIT notices](./NOTICE) for the bundled `@flyingrobots/bijou-mermaid` and Pele code.
