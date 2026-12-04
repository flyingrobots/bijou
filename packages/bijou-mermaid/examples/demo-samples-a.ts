import type { BijouContext, Surface } from '@flyingrobots/bijou';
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
  source: string;
  typescript: string;
  render: (ctx: BijouContext) => { text: string; surface: Surface };
}

interface DemoSize {
  readonly width: number;
  readonly height: number;
}

export const makeDemo = (
  name: string,
  source: string,
  fn: (src: string, opts: { ctx: BijouContext } & Partial<DemoSize>) => { text: string; surface: Surface },
  size?: DemoSize,
): DemoEntry => {
  const sourceLiteral = source.replaceAll('\\', '\\\\').replaceAll('`', '\\`').replaceAll('${', '\\${');
  const dimensions = size === undefined ? [] : [
    `    width: ${String(size.width)},`,
    `    height: ${String(size.height)},`,
  ];
  return {
    name,
    source,
    typescript: [
      "import { initDefaultContext }",
      "  from '@flyingrobots/bijou-node';",
      'import {',
      `  ${fn.name},`,
      "} from '@flyingrobots/bijou-mermaid';",
      '',
      'const ctx = initDefaultContext();',
      `const source = \`${sourceLiteral}\`;`,
      '',
      `const { text } = ${fn.name}(`,
      '  source,',
      '  {',
      '    ctx,',
      ...dimensions,
      '  },',
      ');',
      'console.log(text);',
    ].join('\n'),
    render: (ctx) => fn(source, { ctx, ...size }),
  };
};

export const DEMOS_A: DemoEntry[] = [
  makeDemo('flowchart', `flowchart LR\n  subgraph Input\n    A(Mermaid Text) -->|parse| B[FlowDb]\n  end\n  B -->|compoundLayout| C(Bijou Surface)`, renderMermaidToSurface),
  makeDemo('er', `erDiagram\n  CUSTOMER ||--o{ ORDER : places\n  ORDER ||--|{ LINE_ITEM : contains\n  CUSTOMER {\n    uuid id PK\n    string email\n  }\n  ORDER {\n    uuid id PK\n    uuid customer_id FK\n  }\n  LINE_ITEM {\n    uuid id PK\n    int qty\n  }`, renderErToSurface),
  makeDemo('venn', `venn-beta\n  title "Pele + Bijou Overlap"\n  set A["Pele Layout"]:10\n  set B["Bijou Surface"]:10\n  set C["Braille"]:8\n  union A,B["Cells"]:3\n  union B,C["Shaders"]:2\n  union A,C["Curves"]:2\n  union A,B,C["Magic"]:1`, renderVennToSurface, { width: 60, height: 20 }),
  makeDemo('radar', `radar-beta\n  title "Renderer Comparison"\n  axis speed["Speed"], size["Tiny"], tui["Terminal"], gpu["GPU"], theme["Theme"]\n  curve pele["Pele"]{95, 90, 40, 50, 95}\n  curve bijou["Bijou+Pele"]{85, 80, 98, 75, 92}\n  max 100\n  ticks 4`, renderRadarToSurface, { width: 60, height: 20 }),
  makeDemo('pie', `pie title Browser Share\n  "Chrome" : 65\n  "Safari" : 20\n  "Firefox" : 10\n  "Other" : 5`, renderPieToSurface),
  makeDemo('quadrant', `quadrantChart\n  title Reach vs Effort\n  x-axis Low Effort --> High Effort\n  y-axis Low Reach --> High Reach\n  quadrant-1 Expand\n  quadrant-2 Quick Wins\n  quadrant-3 Backlog\n  quadrant-4 Reconsider\n  Flowchart: [0.2, 0.85]\n  Venn: [0.35, 0.75]\n  ER: [0.65, 0.9]\n  Wardley: [0.75, 0.45]`, renderQuadrantToSurface),
  makeDemo('xychart', `xychart-beta\n  title "Monthly Throughput"\n  x-axis [Jan, Feb, Mar, Apr, May, Jun]\n  y-axis "Requests" 0 --> 100\n  bar [35, 52, 68, 84, 72, 95]\n  line [30, 48, 60, 78, 82, 92]`, renderXyChartToSurface),
  makeDemo('treemap', `treemap-beta\n"Workspace"\n  "Core": 45\n  "Charts": 30\n  "Layout": 25`, renderTreemapToSurface),
  makeDemo('sankey', `sankey-beta\nSource,Parser,40\nParser,Layout,35\nParser,Errors,5\nLayout,Surface,35`, renderSankeyToSurface),
  makeDemo('wardley', `wardley-beta\n  title Tea Shop\n  anchor Business [0.95, 0.63]\n  component Cup of Tea [0.79, 0.61]\n  component Tea [0.63, 0.81]\n  component Hot Water [0.52, 0.80]\n  Business -> Cup of Tea\n  Cup of Tea -> Tea\n  Cup of Tea -> Hot Water`, renderWardleyToSurface),
  makeDemo('cynefin', `cynefin-beta\n  complex\n    "Emergent TUI"\n  complicated\n    "Sugiyama Layout"\n  chaotic\n    "Live Incident"\n  clear\n    "Unit Tests"\n  confusion\n    "Triage"`, renderCynefinToSurface),
  makeDemo('sequence', `sequenceDiagram\n  participant User\n  participant Pele\n  participant Bijou\n  User->>Pele: Mermaid text\n  Pele-->>Bijou: Layout boxes\n  Bijou->>User: ANSI Surface`, renderSequenceToSurface),
  makeDemo('gantt', `gantt\n  title Release Schedule\n  dateFormat YYYY-MM-DD\n  section Core\n    Parsers :done, p1, 2026-01-01, 5d\n    Layout :active, p2, after p1, 6d\n  section UI\n    Surface :crit, p3, after p2, 4d`, renderGanttToSurface),
  makeDemo('timeline', `timeline\n  title Project Evolution\n  2024 : SVG Engine\n  2025 : Compound Layout\n  2026 : Bijou Terminal`, renderTimelineToSurface),
  makeDemo('journey', `journey\n  title Developer Experience\n  section Setup\n    Clone repo: 5: Dev\n    Run demo: 5: Dev\n  section Build\n    Adapt layout: 4: Dev`, renderJourneyToSurface),
  makeDemo('gitGraph', `gitGraph\n  commit id: "init"\n  branch feat\n  commit id: "layout"\n  commit id: "braille" tag: "v0.1"\n  checkout main\n  merge feat id: "merge"`, renderGitGraphToSurface),
];
