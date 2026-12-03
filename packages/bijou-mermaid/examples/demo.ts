// code-dojo: allow-large-file
import { renderByMode } from '@flyingrobots/bijou';
import { createNodeContext } from '@flyingrobots/bijou-node';
import {
  renderAgentflowToSurface,
  renderArchitectureToSurface,
  renderBlockToSurface,
  renderC4ToSurface,
  renderClassToSurface,
  renderCynefinToSurface,
  renderErToSurface,
  renderEventModelingToSurface,
  renderGanttToSurface,
  renderGitGraphToSurface,
  renderInfoToSurface,
  renderIshikawaToSurface,
  renderJourneyToSurface,
  renderKanbanToSurface,
  renderMermaidToSurface,
  renderMindmapToSurface,
  renderPacketToSurface,
  renderPieToSurface,
  renderQuadrantToSurface,
  renderRadarToSurface,
  renderRailroadToSurface,
  renderRequirementToSurface,
  renderSankeyToSurface,
  renderSequenceToSurface,
  renderStateToSurface,
  renderSwimlaneToSurface,
  renderTimelineToSurface,
  renderTreemapToSurface,
  renderTreeViewToSurface,
  renderUsecaseToSurface,
  renderVennToSurface,
  renderWardleyToSurface,
  renderXyChartToSurface,
} from '../src/index.js';
import { formatSurface } from '../src/surface-utils.js';

const ctx = createNodeContext();
const style = renderByMode(ctx.mode, {
  interactive: () => ctx.style,
  static: () => ctx.style,
  pipe: () => undefined,
  accessible: () => undefined,
});

interface DemoEntry {
  name: string;
  run: () => string;
}

const DEMOS: DemoEntry[] = [
  {
    name: 'flowchart',
    run: () => {
      const res = renderMermaidToSurface(`
flowchart LR
  subgraph Input
    A(Mermaid Text) -->|parse| B[FlowDb]
  end
  B -->|compoundLayout| C(Bijou Surface)
`);
      return formatSurface(res.surface, style);
    },
  },
  {
    name: 'er',
    run: () =>
      renderErToSurface(
        `
erDiagram
  CUSTOMER ||--o{ ORDER : places
  ORDER ||--|{ LINE_ITEM : contains
  CUSTOMER {
    uuid id PK
    string email
  }
  ORDER {
    uuid id PK
    uuid customer_id FK
  }
  LINE_ITEM {
    uuid id PK
    int qty
  }
`,
        { style },
      ).text,
  },
  {
    name: 'venn',
    run: () =>
      renderVennToSurface(
        `
venn-beta
  title "Pele + Bijou Overlap"
  set A["Pele Layout"]:10
  set B["Bijou Surface"]:10
  set C["Braille"]:8
  union A,B["Cells"]:3
  union B,C["Shaders"]:2
  union A,C["Curves"]:2
  union A,B,C["Magic"]:1
`,
        { style, width: 60, height: 20 },
      ).text,
  },
  {
    name: 'radar',
    run: () =>
      renderRadarToSurface(
        `
radar-beta
  title "Renderer Comparison"
  axis speed["Speed"], size["Tiny"], tui["Terminal"], gpu["GPU"], theme["Theme"]
  curve pele["Pele"]{95, 90, 40, 50, 95}
  curve bijou["Bijou+Pele"]{85, 80, 98, 75, 92}
  max 100
  ticks 4
`,
        { style, width: 60, height: 20 },
      ).text,
  },
  {
    name: 'pie',
    run: () =>
      renderPieToSurface(
        `
pie title Browser Share
  "Chrome" : 65
  "Safari" : 20
  "Firefox" : 10
  "Other" : 5
`,
        { style },
      ).text,
  },
  {
    name: 'quadrant',
    run: () =>
      renderQuadrantToSurface(
        `
quadrantChart
  title Reach vs Effort
  x-axis Low Effort --> High Effort
  y-axis Low Reach --> High Reach
  quadrant-1 Expand
  quadrant-2 Quick Wins
  quadrant-3 Backlog
  quadrant-4 Reconsider
  Flowchart: [0.2, 0.85]
  Venn: [0.35, 0.75]
  ER: [0.65, 0.9]
  Wardley: [0.75, 0.45]
`,
        { style },
      ).text,
  },
  {
    name: 'xychart',
    run: () =>
      renderXyChartToSurface(
        `
xychart-beta
  title "Monthly Throughput"
  x-axis [Jan, Feb, Mar, Apr, May, Jun]
  y-axis "Requests" 0 --> 100
  bar [35, 52, 68, 84, 72, 95]
  line [30, 48, 60, 78, 82, 92]
`,
        { style },
      ).text,
  },
  {
    name: 'treemap',
    run: () =>
      renderTreemapToSurface(
        `
treemap-beta
"Workspace"
  "Core": 45
  "Charts": 30
  "Layout": 25
`,
        { style },
      ).text,
  },
  {
    name: 'sankey',
    run: () =>
      renderSankeyToSurface(
        `
sankey-beta
Source,Parser,40
Parser,Layout,35
Parser,Errors,5
Layout,Surface,35
`,
        { style },
      ).text,
  },
  {
    name: 'wardley',
    run: () =>
      renderWardleyToSurface(
        `
wardley-beta
  title Tea Shop
  anchor Business [0.95, 0.63]
  component Cup of Tea [0.79, 0.61]
  component Tea [0.63, 0.81]
  component Hot Water [0.52, 0.80]
  Business -> Cup of Tea
  Cup of Tea -> Tea
  Cup of Tea -> Hot Water
`,
        { style },
      ).text,
  },
  {
    name: 'cynefin',
    run: () =>
      renderCynefinToSurface(
        `
cynefin-beta
  complex
    "Emergent TUI"
  complicated
    "Sugiyama Layout"
  chaotic
    "Live Incident"
  clear
    "Unit Tests"
  confusion
    "Triage"
`,
        { style },
      ).text,
  },
  {
    name: 'sequence',
    run: () =>
      renderSequenceToSurface(
        `
sequenceDiagram
  participant User
  participant Pele
  participant Bijou
  User->>Pele: Mermaid text
  Pele-->>Bijou: Layout boxes
  Bijou->>User: ANSI Surface
`,
        { style },
      ).text,
  },
  {
    name: 'gantt',
    run: () =>
      renderGanttToSurface(
        `
gantt
  title Release Schedule
  dateFormat YYYY-MM-DD
  section Core
    Parsers      :done, p1, 2026-01-01, 5d
    Layout       :active, p2, after p1, 6d
  section UI
    Surface      :crit, p3, after p2, 4d
`,
        { style },
      ).text,
  },
  {
    name: 'timeline',
    run: () =>
      renderTimelineToSurface(
        `
timeline
  title Project Evolution
  2024 : SVG Engine
  2025 : Compound Layout
  2026 : Bijou Terminal
`,
        { style },
      ).text,
  },
  {
    name: 'journey',
    run: () =>
      renderJourneyToSurface(
        `
journey
  title Developer Experience
  section Setup
    Clone repo: 5: Dev
    Run demo: 5: Dev
  section Build
    Adapt layout: 4: Dev
`,
        { style },
      ).text,
  },
  {
    name: 'gitGraph',
    run: () =>
      renderGitGraphToSurface(
        `
gitGraph
  commit id: "init"
  branch feat
  commit id: "layout"
  commit id: "braille" tag: "v0.1"
  checkout main
  merge feat id: "merge"
`,
        { style },
      ).text,
  },
  {
    name: 'mindmap',
    run: () =>
      renderMindmapToSurface(
        `
mindmap
  root((Bijou Mermaid))
    Layout
      Layered
      Compound
    Charts
      Venn
      Radar
      Pie
`,
        { style },
      ).text,
  },
  {
    name: 'treeView',
    run: () =>
      renderTreeViewToSurface(
        `
treeView-beta
  "packages"
    "bijou"
      "surface.ts"
    "bijou-mermaid"
      "terminal-render.ts"
      "charts-render.ts"
`,
        { style },
      ).text,
  },
  {
    name: 'kanban',
    run: () =>
      renderKanbanToSurface(
        `
kanban
  Todo
    id1[Add themes]
  Doing
    id2[Render 33 types]
  Done
    id3[Flowchart POC]
`,
        { style },
      ).text,
  },
  {
    name: 'packet',
    run: () =>
      renderPacketToSurface(
        `
packet-beta
  0-15: "Source Port"
  16-31: "Destination Port"
  32-63: "Sequence Number"
`,
        { style },
      ).text,
  },
  {
    name: 'railroad',
    run: () =>
      renderRailroadToSurface(
        `
railroad-ebnf-beta
  expr = term , { "+" , term } ;
  term = "id" | "(" , expr , ")" ;
`,
        { style },
      ).text,
  },
  {
    name: 'ishikawa',
    run: () =>
      renderIshikawaToSurface(
        `
ishikawa-beta
  Slow Render
    CPU
      Layout
      Parsing
    Terminal
      ANSI Flush
`,
        { style },
      ).text,
  },
  {
    name: 'info',
    run: () => renderInfoToSurface(`info\n  showInfo`, { style }).text,
  },
  {
    name: 'state',
    run: () =>
      renderStateToSurface(
        `
stateDiagram-v2
  [*] --> Idle
  Idle --> Parsing : input
  Parsing --> Rendering : model
  Rendering --> [*]
`,
        { style },
      ).text,
  },
  {
    name: 'class',
    run: () =>
      renderClassToSurface(
        `
classDiagram
  Surface <|-- BrailleCanvas
  class Surface {
    +width
    +height
    +set()
  }
  class BrailleCanvas {
    +plot()
    +paintTo()
  }
`,
        { style },
      ).text,
  },
  {
    name: 'block',
    run: () =>
      renderBlockToSurface(
        `
block-beta
  A["Parser"] --> B["Layout"] --> C["Surface"]
`,
        { style },
      ).text,
  },
  {
    name: 'architecture',
    run: () =>
      renderArchitectureToSurface(
        `
architecture-beta
  group tui(cloud)[Terminal]
  service parser(server)[Parser] in tui
  service render(database)[Surface] in tui
  parser:R --> L:render
`,
        { style },
      ).text,
  },
  {
    name: 'c4',
    run: () =>
      renderC4ToSurface(
        `
C4Context
  Person(user, "Developer", "Runs CLI")
  System(bijou, "Bijou TUI", "Renders terminal UI")
  Rel(user, bijou, "Uses")
`,
        { style },
      ).text,
  },
  {
    name: 'requirement',
    run: () =>
      renderRequirementToSurface(
        `
requirementDiagram
  requirement terminal_render {
    id: 1
    text: Render diagrams in TTY
    risk: low
    verifymethod: test
  }
  element surface {
    type: component
  }
  surface - satisfies -> terminal_render
`,
        { style },
      ).text,
  },
  {
    name: 'agentflow',
    run: () =>
      renderAgentflowToSurface(
        `
agentflow-beta LR
  U[User] --> A(Planner)
  A --> T[Tool]
  T --> A
`,
        { style },
      ).text,
  },
  {
    name: 'usecase',
    run: () =>
      renderUsecaseToSurface(
        `
usecase-beta
  actor Dev
  Dev --> Render
`,
        { style },
      ).text,
  },
  {
    name: 'eventmodeling',
    run: () =>
      renderEventModelingToSurface(
        `
eventmodeling
  tf 01 cmd ParseCommand
  tf 02 evt ParsedEvent ->> 01
  tf 03 rmo SurfaceView ->> 02
`,
        { style },
      ).text,
  },
  {
    name: 'swimlane',
    run: () =>
      renderSwimlaneToSurface(
        `
flowchart LR
  subgraph Client
    A[Input]
  end
  subgraph Engine
    B[Layout] --> C[Cells]
  end
  A --> B
`,
        { style },
      ).text,
  },
];

const args = process.argv.slice(2);
if (args.includes('--list')) {
  console.log(DEMOS.map((d, i) => `${i + 1}. ${d.name}`).join('\n'));
  process.exit(0);
}

const filter = args.find((a) => !a.startsWith('-'))?.toLowerCase();
const selected = filter ? DEMOS.filter((d) => d.name.toLowerCase().includes(filter)) : DEMOS;

let passed = 0;
let failed = 0;

for (const demo of selected) {
  console.log(`\n==================== ${demo.name.toUpperCase()} ====================`);
  try {
    console.log(demo.run());
    passed++;
  } catch (err) {
    failed++;
    console.error(`[ERROR in ${demo.name}]:`, err instanceof Error ? err.message : err);
  }
}

console.log(`\nSummary: ${passed}/${selected.length} rendered (${failed} failed).`);
if (failed > 0) process.exit(1);
