import type { BijouContext } from '@flyingrobots/bijou';
import {
  renderCynefinToSurface,
  renderErToSurface,
  renderGanttToSurface,
  renderGitGraphToSurface,
  renderJourneyToSurface,
  renderMermaidToSurface,
  renderPieToSurface,
  renderQuadrantToSurface,
  renderRadarToSurface,
  renderSankeyToSurface,
  renderSequenceToSurface,
  renderTimelineToSurface,
  renderTreemapToSurface,
  renderVennToSurface,
  renderWardleyToSurface,
  renderXyChartToSurface,
} from '../src/index.js';

export interface DemoEntry {
  name: string;
  run: (ctx: BijouContext) => string;
}

export const DEMOS_A: DemoEntry[] = [
  {
    name: 'flowchart',
    run: (ctx) =>
      renderMermaidToSurface(
        `flowchart LR\n  subgraph Input\n    A(Mermaid Text) -->|parse| B[FlowDb]\n  end\n  B -->|compoundLayout| C(Bijou Surface)`,
        { ctx },
      ).text,
  },
  {
    name: 'er',
    run: (ctx) =>
      renderErToSurface(
        `erDiagram\n  CUSTOMER ||--o{ ORDER : places\n  ORDER ||--|{ LINE_ITEM : contains\n  CUSTOMER {\n    uuid id PK\n    string email\n  }\n  ORDER {\n    uuid id PK\n    uuid customer_id FK\n  }\n  LINE_ITEM {\n    uuid id PK\n    int qty\n  }`,
        { ctx },
      ).text,
  },
  {
    name: 'venn',
    run: (ctx) =>
      renderVennToSurface(
        `venn-beta\n  title "Pele + Bijou Overlap"\n  set A["Pele Layout"]:10\n  set B["Bijou Surface"]:10\n  set C["Braille"]:8\n  union A,B["Cells"]:3\n  union B,C["Shaders"]:2\n  union A,C["Curves"]:2\n  union A,B,C["Magic"]:1`,
        { ctx, width: 60, height: 20 },
      ).text,
  },
  {
    name: 'radar',
    run: (ctx) =>
      renderRadarToSurface(
        `radar-beta\n  title "Renderer Comparison"\n  axis speed["Speed"], size["Tiny"], tui["Terminal"], gpu["GPU"], theme["Theme"]\n  curve pele["Pele"]{95, 90, 40, 50, 95}\n  curve bijou["Bijou+Pele"]{85, 80, 98, 75, 92}\n  max 100\n  ticks 4`,
        { ctx, width: 60, height: 20 },
      ).text,
  },
  {
    name: 'pie',
    run: (ctx) => renderPieToSurface(`pie title Browser Share\n  "Chrome" : 65\n  "Safari" : 20\n  "Firefox" : 10\n  "Other" : 5`, { ctx }).text,
  },
  {
    name: 'quadrant',
    run: (ctx) =>
      renderQuadrantToSurface(
        `quadrantChart\n  title Reach vs Effort\n  x-axis Low Effort --> High Effort\n  y-axis Low Reach --> High Reach\n  quadrant-1 Expand\n  quadrant-2 Quick Wins\n  quadrant-3 Backlog\n  quadrant-4 Reconsider\n  Flowchart: [0.2, 0.85]\n  Venn: [0.35, 0.75]\n  ER: [0.65, 0.9]\n  Wardley: [0.75, 0.45]`,
        { ctx },
      ).text,
  },
  {
    name: 'xychart',
    run: (ctx) =>
      renderXyChartToSurface(
        `xychart-beta\n  title "Monthly Throughput"\n  x-axis [Jan, Feb, Mar, Apr, May, Jun]\n  y-axis "Requests" 0 --> 100\n  bar [35, 52, 68, 84, 72, 95]\n  line [30, 48, 60, 78, 82, 92]`,
        { ctx },
      ).text,
  },
  {
    name: 'treemap',
    run: (ctx) => renderTreemapToSurface(`treemap-beta\n"Workspace"\n  "Core": 45\n  "Charts": 30\n  "Layout": 25`, { ctx }).text,
  },
  {
    name: 'sankey',
    run: (ctx) => renderSankeyToSurface(`sankey-beta\nSource,Parser,40\nParser,Layout,35\nParser,Errors,5\nLayout,Surface,35`, { ctx }).text,
  },
  {
    name: 'wardley',
    run: (ctx) =>
      renderWardleyToSurface(
        `wardley-beta\n  title Tea Shop\n  anchor Business [0.95, 0.63]\n  component Cup of Tea [0.79, 0.61]\n  component Tea [0.63, 0.81]\n  component Hot Water [0.52, 0.80]\n  Business -> Cup of Tea\n  Cup of Tea -> Tea\n  Cup of Tea -> Hot Water`,
        { ctx },
      ).text,
  },
  {
    name: 'cynefin',
    run: (ctx) =>
      renderCynefinToSurface(
        `cynefin-beta\n  complex\n    "Emergent TUI"\n  complicated\n    "Sugiyama Layout"\n  chaotic\n    "Live Incident"\n  clear\n    "Unit Tests"\n  confusion\n    "Triage"`,
        { ctx },
      ).text,
  },
  {
    name: 'sequence',
    run: (ctx) =>
      renderSequenceToSurface(
        `sequenceDiagram\n  participant User\n  participant Pele\n  participant Bijou\n  User->>Pele: Mermaid text\n  Pele-->>Bijou: Layout boxes\n  Bijou->>User: ANSI Surface`,
        { ctx },
      ).text,
  },
  {
    name: 'gantt',
    run: (ctx) =>
      renderGanttToSurface(
        `gantt\n  title Release Schedule\n  dateFormat YYYY-MM-DD\n  section Core\n    Parsers :done, p1, 2026-01-01, 5d\n    Layout :active, p2, after p1, 6d\n  section UI\n    Surface :crit, p3, after p2, 4d`,
        { ctx },
      ).text,
  },
  {
    name: 'timeline',
    run: (ctx) => renderTimelineToSurface(`timeline\n  title Project Evolution\n  2024 : SVG Engine\n  2025 : Compound Layout\n  2026 : Bijou Terminal`, { ctx }).text,
  },
  {
    name: 'journey',
    run: (ctx) => renderJourneyToSurface(`journey\n  title Developer Experience\n  section Setup\n    Clone repo: 5: Dev\n    Run demo: 5: Dev\n  section Build\n    Adapt layout: 4: Dev`, { ctx }).text,
  },
  {
    name: 'gitGraph',
    run: (ctx) => renderGitGraphToSurface(`gitGraph\n  commit id: "init"\n  branch feat\n  commit id: "layout"\n  commit id: "braille" tag: "v0.1"\n  checkout main\n  merge feat id: "merge"`, { ctx }).text,
  },
];
