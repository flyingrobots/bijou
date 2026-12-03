import {
  renderAgentflowToSurface,
  renderArchitectureToSurface,
  renderBlockToSurface,
  renderC4ToSurface,
  renderClassToSurface,
  renderEventModelingToSurface,
  renderInfoToSurface,
  renderIshikawaToSurface,
  renderKanbanToSurface,
  renderMindmapToSurface,
  renderPacketToSurface,
  renderRailroadToSurface,
  renderRequirementToSurface,
  renderStateToSurface,
  renderSwimlaneToSurface,
  renderTreeViewToSurface,
  renderUsecaseToSurface,
} from '../src/index.js';
import type { DemoEntry } from './demo-samples-a.js';

export const DEMOS_B: DemoEntry[] = [
  {
    name: 'mindmap',
    run: (ctx) => renderMindmapToSurface(`mindmap\n  root((Bijou Mermaid))\n    Layout\n      Layered\n      Compound\n    Charts\n      Venn\n      Radar\n      Pie`, { ctx }).text,
  },
  {
    name: 'treeView',
    run: (ctx) => renderTreeViewToSurface(`treeView-beta\n  "packages"\n    "bijou"\n      "surface.ts"\n    "bijou-mermaid"\n      "terminal-render.ts"\n      "theme.ts"`, { ctx }).text,
  },
  {
    name: 'kanban',
    run: (ctx) => renderKanbanToSurface(`kanban\n  Todo\n    id1[Add themes]\n  Doing\n    id2[Render 33 types]\n  Done\n    id3[Flowchart POC]`, { ctx }).text,
  },
  {
    name: 'packet',
    run: (ctx) => renderPacketToSurface(`packet-beta\n  0-15: "Source Port"\n  16-31: "Destination Port"\n  32-63: "Sequence Number"`, { ctx }).text,
  },
  {
    name: 'railroad',
    run: (ctx) => renderRailroadToSurface(`railroad-ebnf-beta\n  expr = term , { "+" , term } ;\n  term = "id" | "(" , expr , ")" ;`, { ctx }).text,
  },
  {
    name: 'ishikawa',
    run: (ctx) => renderIshikawaToSurface(`ishikawa-beta\n  Slow Render\n    CPU\n      Layout\n      Parsing\n    Terminal\n      ANSI Flush`, { ctx }).text,
  },
  {
    name: 'info',
    run: (ctx) => renderInfoToSurface(`info\n  showInfo`, { ctx }).text,
  },
  {
    name: 'state',
    run: (ctx) => renderStateToSurface(`stateDiagram-v2\n  [*] --> Idle\n  Idle --> Parsing : input\n  Parsing --> Rendering : model\n  Rendering --> [*]`, { ctx }).text,
  },
  {
    name: 'class',
    run: (ctx) => renderClassToSurface(`classDiagram\n  Surface <|-- BrailleCanvas\n  class Surface {\n    +width\n    +height\n    +set()\n  }\n  class BrailleCanvas {\n    +plot()\n    +paintTo()\n  }`, { ctx }).text,
  },
  {
    name: 'block',
    run: (ctx) => renderBlockToSurface(`block-beta\n  A["Parser"] --> B["Layout"] --> C["Surface"]`, { ctx }).text,
  },
  {
    name: 'architecture',
    run: (ctx) => renderArchitectureToSurface(`architecture-beta\n  group tui(cloud)[Terminal]\n  service parser(server)[Parser] in tui\n  service render(database)[Surface] in tui\n  parser:R --> L:render`, { ctx }).text,
  },
  {
    name: 'c4',
    run: (ctx) => renderC4ToSurface(`C4Context\n  Person(user, "Developer", "Runs CLI")\n  System(bijou, "Bijou TUI", "Renders terminal UI")\n  Rel(user, bijou, "Uses")`, { ctx }).text,
  },
  {
    name: 'requirement',
    run: (ctx) => renderRequirementToSurface(`requirementDiagram\n  requirement terminal_render {\n    id: 1\n    text: Render diagrams in TTY\n    risk: low\n    verifymethod: test\n  }\n  element surface {\n    type: component\n  }\n  surface - satisfies -> terminal_render`, { ctx }).text,
  },
  {
    name: 'agentflow',
    run: (ctx) => renderAgentflowToSurface(`agentflow-beta LR\n  U[User] --> A(Planner)\n  A --> T[Tool]\n  T --> A`, { ctx }).text,
  },
  {
    name: 'usecase',
    run: (ctx) => renderUsecaseToSurface(`usecase-beta\n  actor Dev\n  Dev --> Render`, { ctx }).text,
  },
  {
    name: 'eventmodeling',
    run: (ctx) => renderEventModelingToSurface(`eventmodeling\n  tf 01 cmd ParseCommand\n  tf 02 evt ParsedEvent ->> 01\n  tf 03 rmo SurfaceView ->> 02`, { ctx }).text,
  },
  {
    name: 'swimlane',
    run: (ctx) => renderSwimlaneToSurface(`flowchart LR\n  subgraph Client\n    A[Input]\n  end\n  subgraph Engine\n    B[Layout] --> C[Cells]\n  end\n  A --> B`, { ctx }).text,
  },
];
