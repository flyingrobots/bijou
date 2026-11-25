# Showcase

Interactive component explorer with live previews in the `interactive`, `pipe`, and `accessible` output modes.

The showcase is now a secondary example surface. Use `npm run dogfood` for the
canonical human-facing docs app, `npm run blocklab` for the interactive story
browser, and `npm run blocklab:index` for the text-first story index and capture
matrix over the canonical DOGFOOD stories.

The registry holds 42 entries across 4 categories, one framed-app tab per
category: Display (11), Data (11), Forms (8), and TUI (12). Each tab is a split
with a component sidebar on the left and a detail pane on the right.

## Run

```sh
npx tsx examples/showcase/main.ts
```

## Controls

- `Up` / `Down`: previous/next component in the sidebar
- `PageUp` / `PageDown`: page the sidebar
- `o`: toggle the welcome drawer
- `q`: open the quit confirmation; `Enter` confirms, `Esc` cancels
- `Ctrl+C`: force quit

The standard framed-app keys (tab switching, pane focus, the command palette, and help) also apply.

## Preview Contract

Each showcase entry may now return either:

- a styled `string` preview
- a structured `Surface` preview

The showcase tri-mode renderer (`tri-mode.ts`) renders the entry once per output
mode, with a copy of the context set to that mode, and stacks the three results
vertically under the separators "Rich (interactive)", "Pipe (non-TTY)", and
"Accessible":

- a `string` preview is used as returned
- a `Surface` preview is lowered with `surfaceToString()` using that mode's style
- a preview that throws shows a render-error line for that mode instead

Use a `Surface` preview when the component being demonstrated is already surface-native and the example should keep that structure intact. Keep string previews for examples that are intentionally teaching text-first output.

## Notes

- The badge preview now uses structured surface composition instead of lowering each badge individually.
- The showcase presents all three modes together, stacked in the detail pane, so graceful lowering stays visible.
- Sidebar scrolling is delegated to `browsableListSurface()` so the example does not own its own row slicing.

[← Examples](../README.md)
