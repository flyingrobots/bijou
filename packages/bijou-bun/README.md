# `@flyingrobots/bijou-bun`

Bun host adapter for Bijou.

Application code imports this package for Bun-named startup and context APIs. Shared terminal behavior lives in `@flyingrobots/bijou-terminal-host`.

## Install

```bash
bun add @flyingrobots/bijou @flyingrobots/bijou-bun
```

## Quick start

```typescript
import { stringToSurface } from '@flyingrobots/bijou';
import { startApp } from '@flyingrobots/bijou-bun';
import { isKeyMsg, quit, type App } from '@flyingrobots/bijou-tui';

const app: App<{ count: number }> = {
  init: () => [{ count: 0 }, []],
  update: (msg, model) => {
    if (isKeyMsg(msg) && msg.key === 'q') return [model, [quit()]];
    return [model, []];
  },
  view: (model) => stringToSurface(`Count: ${model.count}\nPress q to quit`, 16, 2),
};

await startApp(app);
```

## Ambient context policy

Importing `@flyingrobots/bijou-bun` does not register or replace ambient Bijou context. Call `initDefaultContext()` or `startApp()` when ambient defaults are required. Conflicting ambient initialization fails with a typed error.
