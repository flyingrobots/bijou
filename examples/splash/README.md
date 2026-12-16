# `splash`

Animated splash screen

![demo](demo.gif)

A `sequence()` of two `animate()` commands drops the gradient logo in with a
`wobbly` spring, then tweens the tagline in. When the sequence completes a
blinking "Press any key to continue..." prompt appears and any key quits.
Before that, `q` or `Ctrl+C` quits.

## Run

```sh
npx tsx examples/splash/main.ts
```

## Code

```typescript
import { initDefaultContext } from '@flyingrobots/bijou-node';
import { gradientText } from '@flyingrobots/bijou';
import {
  run, quit, tick, isKeyMsg, type App,
  animate, sequence, EASINGS,
} from '@flyingrobots/bijou-tui';
import { contentSurface } from '../_shared/example-surfaces.js';

const ctx = initDefaultContext();

const LOGO = [
  ' _     _  _             ',
  '| |__ (_)(_) ___  _   _ ',
  '| \'_ \\| || |/ _ \\| | | |',
  '| |_) | || | (_) | |_| |',
  '|_.__/|_|| |\\___/ \\__,_|',
  '        |__/            ',
];

interface Model {
  logoY: number;
  taglineOpacity: number;
  showPrompt: boolean;
  promptBlink: number;
}

type Msg =
  | { type: 'logo-y'; value: number }
  | { type: 'tagline'; value: number }
  | { type: 'show-prompt' }
  | { type: 'blink' }
  | { type: 'quit' };

const app: App<Model, Msg> = {
  init: () => [
    { logoY: -8, taglineOpacity: 0, showPrompt: false, promptBlink: 0 },
    [
      sequence<Msg>(
        animate<Msg>({
          from: -8, to: 0,
          spring: 'wobbly',
          onFrame: (v: number) => ({ type: 'logo-y', value: v }),
        }),
        animate<Msg>({
          type: 'tween', from: 0, to: 1, duration: 600, ease: EASINGS.easeOut,
          onFrame: (v: number) => ({ type: 'tagline', value: v }),
          onComplete: () => ({ type: 'show-prompt' }),
        }),
      ),
    ],
  ],

  update: (msg, model) => {
    if (isKeyMsg(msg)) {
      if (msg.key === 'q' || (msg.ctrl && msg.key === 'c') || model.showPrompt) {
        return [model, [quit()]];
      }
    }

    switch (msg.type) {
      case 'logo-y': return [{ ...model, logoY: msg.value }, []];
      case 'tagline': return [{ ...model, taglineOpacity: msg.value }, []];
      case 'show-prompt': return [{ ...model, showPrompt: true }, [tick(500, { type: 'blink' })]];
      case 'quit': return [model, [quit()]];
      case 'key':
      case 'mouse':
      case 'pulse':
      case 'resize': return [model, []];
      case 'blink': return [
        { ...model, promptBlink: model.promptBlink + 1 },
        [tick(500, { type: 'blink' })],
      ];
    }

    return [model, []];
  },

  view: (model) => {
    const lines: string[] = [];
    const stops = ctx.theme.theme.gradient.brand;

    // Vertical offset for logo spring animation
    const yOffset = Math.round(model.logoY);
    const padTop = Math.max(0, 3 + yOffset);
    for (let i = 0; i < padTop; i++) lines.push('');

    // Logo with gradient
    if (yOffset > -LOGO.length) {
      for (const line of LOGO) {
        lines.push('    ' + gradientText(line, stops, { style: ctx.style }));
      }
    }

    lines.push('');

    // Tagline fades in
    if (model.taglineOpacity > 0.5) {
      lines.push('    physics-powered TUI engine');
    } else {
      lines.push('');
    }

    lines.push('');

    // Blinking prompt
    if (model.showPrompt) {
      const visible = model.promptBlink % 2 === 0;
      lines.push(visible ? '    Press any key to continue...' : '');
    }

    lines.push('');
    return contentSurface(lines.join('\n'));
  },
};

void run(app);
```

[← Examples](../README.md)
