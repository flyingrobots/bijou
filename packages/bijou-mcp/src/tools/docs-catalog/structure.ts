import type { ToolDocsCatalogEntry } from "./types.js";
import { STRUCTURE_DOCS_CATALOG_PART_01 } from "./structure-part01.js";
import { STRUCTURE_DOCS_CATALOG_PART_02 } from "./structure-part02.js";

export const STRUCTURE_DOCS_CATALOG: readonly ToolDocsCatalogEntry[] = [
  ...STRUCTURE_DOCS_CATALOG_PART_01,
  {
    toolName: "bijou_mermaid",
    family: "renderMermaidDiagram()",
    category: "Data and Structure",
    summary: "Render Mermaid source as a Unicode diagram or a plain-text description.",
    aliases: ["mermaid", "diagram", "flowchart", "sequence diagram", "xychart"],
    useWhen: ["You have Mermaid source.", "You need a semantic description of a graph or chart."],
    avoidWhen: ["Your input is already a list of nodes for bijou_dag or bijou_tree."],
    interactionProfiles: {
      interactive: "Draw the diagram with plain Unicode cells and no ANSI styling.",
      static: "Show a single Unicode frame.",
      pipe: "Read unstyled cells with trailing whitespace removed.",
      accessible: "Describe nodes, relationships or chart values in reading order.",
    },
    related: ["dag()", "tree()", "timeline()"],
    exampleArgs: { source: "flowchart LR\nPack --> Run", mode: "accessible" },
  },
  ...STRUCTURE_DOCS_CATALOG_PART_02,
];
