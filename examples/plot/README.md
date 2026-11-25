# Plot and data visualization

Two full-screen apps built on Bijou's plot grammar and `BrailleCanvas`.

- `showcase.ts`: a synthetic latency chart and Lissajous figure, labelled as
  synthetic data.
- `main.ts`: a host monitor with four views. `btop` shows live CPU, memory and
  process telemetry read from the host (`os`, `ps`, and `vm_stat` where it
  exists; metrics that cannot be read show as `n/a`). `scope`, `force` and
  `flame` show a waterfall, a force-directed graph and a flame graph.

See [declarative data visualization](../../docs/guides/declarative-data-viz.md)
for the plot grammar these apps use.

## Run

```sh
npm run plot          # the synthetic showcase (alias: npm run data-viz)
npm run btop          # the host monitor, btop view
npm run scope         # the host monitor, scope view
npm run force-dag     # the host monitor, force view
npm run flame         # the host monitor, flame view
```

Both apps print one frame and exit when stdout is not a terminal, or when
given `--once` (for example `npm run plot -- --once`).

## Keys

Showcase:

| Key | Action |
| --- | --- |
| `h` `l`, left and right arrows | Move the cursor |
| `+` `-` | Zoom the y axis |
| `Space` | Pause |
| `q`, `Ctrl+C` | Quit |

Host monitor:

| Key | Action |
| --- | --- |
| `Tab` | Next view: btop, scope, force, flame |
| `j` `k`, up and down arrows | Select the next or previous process, graph node, or flame frame |
| `h` `l`, left and right arrows | Step back or forward through samples; in the force view, also nudge the selected node |
| `f` | Follow the live sample again |
| `Enter` | btop: pin the selected process. force: pin or unpin the selected node. flame: zoom into the selected frame |
| `u`, `Backspace` | Reset the flame zoom |
| `s` | Sort processes by CPU, memory, or PID |
| `+` `-` | Sample faster or slower (0.05 to 1 s) |
| `1` `2` `3` `4` | Palette: inferno, viridis, plasma, cool |
| `Space` | Pause |
| `q`, `Ctrl+C` | Quit |

[← Examples](../README.md)
