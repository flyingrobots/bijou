# Rendering performance demo

A full-screen stress test for the renderer. Every frame repaints every cell
with one of four animated scenes and draws a stats panel over them: frames per
second, frame count, elapsed time, frame time, terminal size in cells, the
frame cap, the scene, `update` and `view` time, memory (heap, RSS, external,
and garbage collections per half second), and a graph of render time for the
last 60 frames.

## Run

```sh
npm run perf
```

| Key | Action |
| --- | --- |
| `1` `2` `3` `4` | Scene: gradient, horizon, noise, quad |
| `Space` | Switch between a 60 fps cap (a tick every 17 ms) and uncapped (a tick every 1 ms) |
| Mouse button held | Run the animation backwards |
| `q`, `Ctrl+C` | Quit |

Resize the terminal to change how many cells each frame paints.

## Files

- `main.ts`: the app, keys and tick loop.
- `perf-model.ts`: the model, scene names and tick intervals.
- `perf-render.ts`, `perf-surface.ts`: paint the frame.
- `perf-paint-ansi.ts`, `perf-paint-rgb.ts`, `perf-paint-quad.ts`, `perf-noise.ts`: the scenes.
- `perf-stats.ts`, `perf-chart.ts`, `perf-memory.ts`: the stats panel, render-time graph and memory sampling.

For repeatable measurements, use the benchmark harness (`npm run bench`); see
the [benchmark README](../../bench/README.md).

[← Examples](../README.md)
