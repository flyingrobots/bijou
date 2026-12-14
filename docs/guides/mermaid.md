# Render Mermaid diagrams in the terminal

Run `npm ci` and `npm run build` from the repository root. The showcase and renderers are available in the checkout through the `@flyingrobots/bijou-mermaid` workspace package.

## Mermaid showcase

Run `npm run mermaid:app`. Press **Enter** to start, **← / →** to browse, or **/** to find a diagram by name. The top bar counts the entire deck, including the opening and closing slides. At the closing slide, **Enter** returns to the title.

![Mermaid pie chart with colored Braille slices, a Risque title, and a progress bar](../../assets/screenshots/mermaid-fonts/mermaid-pie.png)

_Figure 1. Browser Share in the Mermaid showcase with the TypeScript listing hidden._

Press **t** to hide or show the TypeScript listing. It includes the displayed diagram's Mermaid source and the renderer options used by that slide. The diagram, accent-colored Risque heading, and visible listing center together when they fit. If the slide is taller than the window, scroll with **↑ / ↓**.

Press **F3** to cycle theme families, **Ctrl+T** to switch light and dark, or **F2** to open Settings. To skip the dissolve transitions, run `npm run mermaid:app -- --reduced-motion`.

## Render your own flowchart

Create `mermaid-demo.ts` at the repository root and run `node --import tsx mermaid-demo.ts`. The renderer parses the diagram, lays out nodes and edges, and returns a terminal string.

```ts
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { renderMermaid } from '@flyingrobots/bijou-mermaid';

const ctx = initDefaultContext();
const source = `flowchart LR
  queue[Queued] --> worker[Processing]
  worker --> done[Complete]`;

console.log(renderMermaid(source, { ctx }));
```

_Listing 1. Render a flowchart using the detected terminal context._

Use `renderMermaidToSurface(source, { ctx })` when you need a Surface for composition in a TUI. It returns both `surface` and `text`. For other diagram types, open the corresponding showcase slide and press **t** to see its renderer, source, and options. The flowchart entry point above parses flowcharts.

Run `npm run --silent mermaid -- --list` to list the bundled examples. Run `npm run --silent mermaid -- pie` to print the bundled pie chart directly. These commands take a showcase example name. Use the TypeScript API for your own source.

See the [screenshot gallery](../../assets/screenshots/mermaid-fonts/README.md) for title, chart, and closing slides.

## Render from an MCP client

Send `{"source":"flowchart LR\nPack --> Run","mode":"accessible"}` to [`bijou_mermaid`](../../packages/bijou-mcp/README.md#bijou_mermaid). The server describes the two nodes and the edge as `Pack -> Run`. Omit `mode` for a plain Unicode diagram. Call `bijou_docs` with `{"query":"mermaid"}` to see the example in your client.

In the workspace, `detectMermaidKind(source)` identifies the header and `renderMermaidDiagram(source, { ctx, width: 80 })` returns `kind`, `text`, `width` and `height`. Both functions come from `@flyingrobots/bijou-mermaid`. Pass a matching `kind` to check an expected diagram type. The dispatcher throws on invalid input or a resource limit. The MCP tool reports these failures as `isError: true` and keeps the connection open.

## How the renderer uses Pele

Pele parses Mermaid and computes graph layouts. Bijou draws the resulting nodes, labels, and edges on terminal Surfaces. The workspace depends on the official source archive for Pele 1.13.0 because its published JavaScript exports omit the layout functions Bijou calls. The lockfile pins the archive by commit and SHA-512 digest. The build compiles it into `packages/bijou-mermaid/dist/pele` with the workspace TypeScript compiler. The installed dependency includes its license and third-party notices. [Pele source and license](https://github.com/obsidianmd/pele/tree/3a2f075ee0c3d914f0fad3545fc0f193693975ac)

The workspace build and MCP prepack step bundle the compiled renderer and Pele into `packages/bijou-mcp/dist/bijou-mcp.js`. The MCP package includes their [MIT notices](../../packages/bijou-mcp/NOTICE). MCP consumers install the server and its Bijou peer without the private workspace or the Pele archive.

## Refresh the TypeScript highlighting

Graft generates syntax spans for the Mermaid examples. The showcase reads the checked-in spans and applies the current theme at render time. After editing a displayed snippet, regenerate the spans with the pinned Graft tool outside the offline test lane.

```sh
npm exec --yes --package=@flyingrobots/graft@0.14.0 -c \
  'node --import tsx packages/bijou-mermaid/examples/generate-showcase-syntax.mjs "$(command -v graft)"'
```

_Listing 2. Regenerate the showcase’s TypeScript syntax spans._
