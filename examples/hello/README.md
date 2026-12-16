# Hello

The smallest Bijou app: `startApp()` runs an `App` whose model holds one line
of text, and whose view draws it above a quit hint.

## Run

```sh
npm run hello
```

Press `q` to quit.

## Code

The whole app is `hello.ts`:

```typescript
import { startApp } from '@flyingrobots/bijou-node';
import { isKeyMsg, quit, type App } from '@flyingrobots/bijou-tui';
import { ansiSurface } from '../_shared/example-surfaces.js';

interface Model {
  readonly text: string;
}

const app: App<Model> = {
  init: () => [{ text: 'Hello, Bijou!' }, []],

  update: (msg, model) => {
    if (isKeyMsg(msg) && msg.key === 'q') {
      return [model, [quit()]];
    }
    return [model, []];
  },

  view: (model) => {
    const lines = [model.text, '', 'Press q to exit.'];
    return ansiSurface(lines.join('\n'), Math.max(24, ...lines.map((line) => line.length)), lines.length);
  },
};

await startApp(app);
```

For the next step, see [`counter`](../counter/README.md), which adds messages
that change the model.

[← Examples](../README.md)
