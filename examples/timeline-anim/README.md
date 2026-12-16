# `animate()`, `sequence()`

Orchestrated GSAP-style animation: a `sequence()` of five `animate()` commands slides the title in
on the `wobbly` spring, reveals the Build, Test and Deploy badges with eased tweens, then fills a
progress bar. The app quits three seconds after the sequence finishes; `q` or `Ctrl+C` quits early.

![demo](demo.gif)

## Run

```sh
npx tsx examples/timeline-anim/main.ts
```

## Use this when

- motion should clarify staged progress or reveal order
- multiple animations need one coherent timeline instead of ad hoc timers
- the visual sequence reinforces the state change rather than replacing it

## Choose something else when

- choose a simpler `animate()` call when full choreography is unnecessary
- avoid this pattern when the motion would compete with dense content or obscure the destination state

## What this example proves

- timeline-style orchestration on top of Bijou motion primitives
- staged reveal and progress behavior driven by one deterministic sequence
- animation that should still make sense when reduced-motion or non-interactive paths collapse it to state snapshots

## Code

```typescript
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { progressBar, type Surface } from '@flyingrobots/bijou';
import {
  run, quit, tick, isKeyMsg, type App,
  animate, sequence, EASINGS,
} from '@flyingrobots/bijou-tui';
import { badgeSurface, column, line, row, spacer } from '../_shared/example-surfaces.js';

const ctx = initDefaultContext();

interface Model {
  titleX: number;
  card1Opacity: number;
  card2Opacity: number;
  card3Opacity: number;
  barPercent: number;
  phase: 'animating' | 'done';
}

type Msg =
  | { type: 'title-x'; value: number }
  | { type: 'card1'; value: number }
  | { type: 'card2'; value: number }
  | { type: 'card3'; value: number }
  | { type: 'bar'; value: number }
  | { type: 'all-done' }
  | { type: 'quit' };

const app: App<Model, Msg> = {
  init: () => [
    { titleX: -30, card1Opacity: 0, card2Opacity: 0, card3Opacity: 0, barPercent: 0, phase: 'animating' },
    [
      // Orchestrated sequence: title slides in, then cards fade in, then bar fills
      sequence<Msg>(
        animate<Msg>({
          from: -30, to: 0,
          spring: 'wobbly',
          onFrame: (v: number) => ({ type: 'title-x', value: v }),
        }),
        animate<Msg>({
          type: 'tween', from: 0, to: 1, duration: 300, ease: EASINGS.easeOut,
          onFrame: (v: number) => ({ type: 'card1', value: v }),
        }),
        animate<Msg>({
          type: 'tween', from: 0, to: 1, duration: 300, ease: EASINGS.easeOut,
          onFrame: (v: number) => ({ type: 'card2', value: v }),
        }),
        animate<Msg>({
          type: 'tween', from: 0, to: 1, duration: 300, ease: EASINGS.easeOut,
          onFrame: (v: number) => ({ type: 'card3', value: v }),
        }),
        animate<Msg>({
          type: 'tween', from: 0, to: 100, duration: 800, ease: EASINGS.easeInOut,
          onFrame: (v: number) => ({ type: 'bar', value: v }),
          onComplete: () => ({ type: 'all-done' }),
        }),
      ),
    ],
  ],

  update: (msg, model) => {
    if (isKeyMsg(msg)) {
      if (msg.key === 'q' || (msg.ctrl && msg.key === 'c')) return [model, [quit()]];
    }

    switch (msg.type) {
      case 'title-x': return [{ ...model, titleX: msg.value }, []];
      case 'card1': return [{ ...model, card1Opacity: msg.value }, []];
      case 'card2': return [{ ...model, card2Opacity: msg.value }, []];
      case 'card3': return [{ ...model, card3Opacity: msg.value }, []];
      case 'bar': return [{ ...model, barPercent: msg.value }, []];
      case 'all-done': return [{ ...model, phase: 'done' }, [tick(3000, { type: 'quit' })]];
      case 'quit': return [model, [quit()]];
      case 'key':
      case 'mouse':
      case 'pulse':
      case 'resize': return [model, []];
    }

    return [model, []];
  },

  view: (model) => {
    const rows: Surface[] = [];

    // Title with spring offset
    const indent = Math.max(0, Math.round(model.titleX + 4));
    rows.push(spacer());
    rows.push(line(' '.repeat(indent) + '  Timeline Animation'));
    rows.push(spacer());

    // Cards fade in (use opacity to show/hide)
    const cards = [
      { opacity: model.card1Opacity, label: 'Build', variant: 'success' as const },
      { opacity: model.card2Opacity, label: 'Test', variant: 'info' as const },
      { opacity: model.card3Opacity, label: 'Deploy', variant: 'warning' as const },
    ];

    for (const card of cards) {
      if (card.opacity > 0.5) {
        rows.push(row(['    ', badgeSurface(card.label, card.variant, ctx)]));
      } else {
        rows.push(spacer());
      }
    }

    // Progress bar
    rows.push(spacer());
    if (model.barPercent > 0) {
      rows.push(line(`    ${progressBar(Math.round(model.barPercent), { width: 40, showPercent: true })}`));
    }

    if (model.phase === 'done') {
      rows.push(spacer());
      rows.push(row(['    ', badgeSurface('COMPLETE', 'success', ctx), '  Sequence finished.']));
    }

    rows.push(spacer());
    return column(rows);
  },
};

void run(app);
```

[← Examples](../README.md)
