# Select an interval in a Mermaid Gantt chart

Pass the terminal width and an interval map to `renderGanttToSurface`.
Use explicit, unique Mermaid task IDs. Keep the selected ID when the
terminal resizes and render again with the new width.

```ts
import { renderGanttToSurface } from './src/index.js';

const source = `gantt
dateFormat YYYY-MM-DD HH:mm:ss
Write :w, 2026-12-14 00:00:00, 40s
Check :c, 2026-12-14 00:01:00, 10s
Merge :milestone, m, 2026-12-14 00:01:40, 0s`;

const chart = renderGanttToSurface(source, {
  width: 100,
  gantt: {
    selected: 'c',
    intervals: {
      w: { lane: 'Policy', phase: 'Draft', laneColor: '#69c8c0' },
      c: { lane: 'Policy', phase: 'CI', color: '#ffa750' },
      m: { lane: 'Policy', phase: 'Merged' },
    },
  },
});
const check = chart.geometry?.get('c');
```

Each geometry entry gives the lane, phase, selection, zero-based column
`x`, row `y` and cell width on the returned Surface. Rows share the time
range of scheduled tasks. The parser uses local time. Milestones and
zero-length intervals occupy one cell. Overlapping spans and collisions
after rounding spill onto additional rows. Gaps contain only gridlines.
Supply measured intervals only. A Mermaid start with no supplied end may
receive a duration from the parser.

The first explicit lane color applies to every track of that lane.
The renderer clips lane names and omits durations, then phase labels,
when space runs out. Fill patterns cycle through four shapes. Selection
uses bold underline and a leading arrow on bars. Phases use theme series
colors unless overridden. Accessible mode lists times and IDs as plain
text and omits cell geometry. Omit `gantt` to keep the original layout.
