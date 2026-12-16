/**
 * Bun adapter package for bijou.
 *
 * Re-exports the shared terminal-host implementation under Bun public names
 * and owns Bun host startup policy (`initDefaultContext`, `startApp`).
 *
 * Importing this module does not mutate ambient Bijou context.
 *
 * @packageDocumentation
 */

export { startApp } from './start-app.js';
export type { StartAppOptions } from './start-app.js';

export { bunRuntime, detectRefreshRate } from './runtime.js';
export {
  bunIO,
  scopedBunIO,
  ScopedBunIOError,
  type ScopedBunIO,
  type ScopedBunIOOptions,
  type BunIOOptions,
  type BunWriteStream,
} from './io.js';
export { chalkStyle, type ChalkStyleOptions } from './style.js';
export type {
  CreateBunContextOptions,
  InitDefaultContextOptions,
  BunThemeEntry,
  BunThemeMode,
  BunThemeOptions,
} from './options.js';
export { createBunContext } from './bun-context.js';

export {
  isBijouWorker,
  runInWorker,
  sendToMain,
  startWorkerApp,
  type RunWorkerOptions,
} from './worker.js';
export {
  recordDemoGif,
  rasterizeSurface,
  writeSurfaceGif,
  type NativeDemoSpec,
  type RecorderResult,
  type SurfaceGifOptions,
} from './recorder.js';

export {
  createReplayFileOutbox,
  type ReplayFileOutbox,
  type ReplayFileOutboxOptions,
} from './replay-file-outbox.js';
export {
  REPLAY_EVENT_KINDS,
  REPLAY_EVENT_SCHEMA,
  ReplayOutboxError,
  canonicalJson,
  createMemoryReplayOutbox,
  createReplayOutbox,
  surfaceFrameHash,
  type MemoryReplayOutbox,
  type ReplayEvent,
  type ReplayEventInput,
  type ReplayEventKind,
  type ReplayLineSinkPort,
  type ReplayOutbox,
  type ReplayOutboxErrorCode,
} from '@flyingrobots/bijou';

export { BijouBootstrapError } from './bootstrap-error.js';
export {
  initDefaultContext,
  _resetInitializedForTesting,
  _registerDefaultContextInitializerForTesting,
} from './bun-default-context.js';
