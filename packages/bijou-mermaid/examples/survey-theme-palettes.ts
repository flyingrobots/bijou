// Theme Book survey snapshot e172a30, docs/talks/theme-survey/deck-data.json.
// Apply the deck's body/comment APCA score and color-vision penalty to every
// specimen. Pick the highest-scoring variant per polarity and extension, then
// rank the pairs by the mean of their two scores.
export const SURVEY_PALETTES = [
  {
    extension: "ms-vscode.cpptools-themes", label: "Visual Studio C/C++", score: 137.7873,
    dark: {
      name: "Dark (Visual Studio - C/C++)", page: "#1e1e1e", ink: "#dadada", muted: "#57a64a",
      accent: "#d8a0df", success: "#ce9178", info: "#dcdcaa", warning: "#cca700", error: "#f14c4c",
    },
    light: {
      name: "Light (Visual Studio - C/C++)", page: "#ffffff", ink: "#000000", muted: "#008000",
      accent: "#8f08c4", success: "#a31515", info: "#74531f", warning: "#bf8803", error: "#e51400",
    },
  },
  {
    extension: "davidbwaters.macos-modern-theme", label: "MacOS Modern", score: 126.8699,
    dark: {
      name: "MacOS Modern Dark - Ventura Xcode Civic", page: "#232222", ink: "#dddddd", muted: "#51c34f",
      accent: "#e12da0", success: "#ec3d37", info: "#dddddd", warning: "#ffc501", error: "#e21515",
    },
    light: {
      name: "MacOS Modern Light - Ventura Xcode", page: "#ffffff", ink: "#656f81", muted: "#89c0b4",
      accent: "#ee81b0", success: "#89c0b4", info: "#8adcfb", warning: "#bf8803", error: "#e51400",
    },
  },
  {
    extension: "unthrottled.doki-theme", label: "Doki Theme", score: 121.6577,
    dark: {
      name: "Doki Theme: Franxx:  Zero Two Dark Obsidian", page: "#17070e", ink: "#f8f8f2", muted: "#57745d",
      accent: "#fdb8eb", success: "#39e6a6", info: "#66fa36", warning: "#cca700", error: "#ff0000",
    },
    light: {
      name: "Doki Theme: BunnySenpai:  Mai", page: "#faf2f1", ink: "#4d4d4a", muted: "#64757d",
      accent: "#7c75ef", success: "#d27f2d", info: "#ba2bb2", warning: "#bf8803", error: "#ff5555",
    },
  },
  {
    extension: "GitHub.github-vscode-theme", label: "GitHub Default", score: 119.2881,
    dark: {
      name: "GitHub Dark Default", page: "#0d1117", ink: "#e6edf3", muted: "#8b949e",
      accent: "#ff7b72", success: "#a5d6ff", info: "#d2a8ff", warning: "#cca700", error: "#f14c4c",
    },
    light: {
      name: "GitHub Light Default", page: "#ffffff", ink: "#1f2328", muted: "#6e7781",
      accent: "#cf222e", success: "#0a3069", info: "#8250df", warning: "#bf8803", error: "#e51400",
    },
  },
  {
    extension: "monokai.theme-monokai-pro-vscode", label: "Monokai Pro", score: 109.2997,
    dark: {
      name: "Monokai Pro", page: "#2d2a2e", ink: "#fcfcfa", muted: "#727072",
      accent: "#ff6188", success: "#ffd866", info: "#a9dc76", warning: "#fc9867", error: "#ff6188",
    },
    light: {
      name: "Monokai Pro Light", page: "#faf4f2", ink: "#29242a", muted: "#a59fa0",
      accent: "#e14775", success: "#cc7a0a", info: "#269d69", warning: "#e16032", error: "#e14775",
    },
  },
  {
    extension: "jdinhlife.gruvbox", label: "Gruvbox Medium", score: 107.3192,
    dark: {
      name: "Gruvbox Dark Medium", page: "#282828", ink: "#ebdbb2", muted: "#928374",
      accent: "#fb4934", success: "#b8bb26", info: "#fabd2f", warning: "#d79921", error: "#cc241d",
    },
    light: {
      name: "Gruvbox Light Medium", page: "#fbf1c7", ink: "#3c3836", muted: "#928374",
      accent: "#9d0006", success: "#79740e", info: "#b57614", warning: "#d79921", error: "#cc241d",
    },
  },
  {
    extension: "sdras.night-owl", label: "Night Owl", score: 104.0801,
    dark: {
      name: "Night Owl", page: "#011627", ink: "#d6deeb", muted: "#637777",
      accent: "#c792ea", success: "#ecc48d", info: "#82aaff", warning: "#b39554", error: "#ef5350",
    },
    light: {
      name: "Night Owl Light", page: "#fbfbfb", ink: "#403f53", muted: "#939dbb",
      accent: "#994cc3", success: "#c96765", info: "#4876d6", warning: "#daaa01", error: "#e64d49",
    },
  },
  {
    extension: "Shopify.ruby-extensions-pack", label: "Spinel", score: 103.6894,
    dark: {
      name: "Spinel", page: "#2f2f2f", ink: "#d1ccf1", muted: "#bea17f",
      accent: "#dd5555", success: "#5ac16c", info: "#ff9a3b", warning: "#cca700", error: "#f14c4c",
    },
    light: {
      name: "Spinel Light", page: "#e3e2ec", ink: "#595959", muted: "#9c8262",
      accent: "#c03737", success: "#158927", info: "#ea7d16", warning: "#bf8803", error: "#e51400",
    },
  },
  {
    extension: "daylerees.rainglow", label: "Rainglow Absent", score: 101.3855,
    dark: {
      name: "Absent Contrast (rainglow)", page: "#0e1114", ink: "#aeb9c4", muted: "#44515e",
      accent: "#228a96", success: "#addbbc", info: "#e6eaef", warning: "#cca700", error: "#f14c4c",
    },
    light: {
      name: "Absent Light (rainglow)", page: "#ffffff", ink: "#465360", muted: "#aeb9c4",
      accent: "#228a96", success: "#478e5f", info: "#353f49", warning: "#bf8803", error: "#e51400",
    },
  },
  {
    extension: "liviuschera.noctis", label: "Noctis", score: 101.0149,
    dark: {
      name: "Noctis", page: "#052529", ink: "#b2cacd", muted: "#5b858b",
      accent: "#df769b", success: "#49e9a6", info: "#16a3b6", warning: "#e69533", error: "#e34e1c",
    },
    light: {
      name: "Noctis Lux", page: "#fef8ec", ink: "#005661", muted: "#8ca6a6",
      accent: "#ff5792", success: "#00b368", info: "#0095a8", warning: "#e69533", error: "#ff4000",
    },
  },
] as const;
