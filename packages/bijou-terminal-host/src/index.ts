/**
 * Shared terminal-host implementation for Bijou.
 *
 * This barrel exports process-compatible adapters and helpers. It performs no
 * ambient context registration and selects no public host identity.
 *
 * @packageDocumentation
 */

export { nodeRuntime, detectRefreshRate } from './runtime.js';
export {
  nodeIO,
  scopedNodeIO,
  ScopedNodeIOError,
  type ScopedNodeIO,
  type ScopedNodeIOOptions,
  type NodeIOOptions,
  type NodeWriteStream,
} from './io.js';
export { chalkStyle, type ChalkStyleOptions } from './style.js';
export type {
  CreateNodeContextOptions,
  InitDefaultContextOptions,
  NodeThemeEntry,
  NodeThemeMode,
  NodeThemeOptions,
} from './options.js';
export { createNodeContext } from './node-context.js';
export {
  isBijouWorker,
  runInWorker,
  sendToMain,
  startWorkerApp,
  type RunWorkerOptions,
  type WorkerHandle,
  type WorkerMessage,
  type MainMessage,
} from './worker/worker.js';
export {
  DISABLE_MOUSE,
  mouseModeEnableSequence,
  resolveWorkerMouseMode,
  type WorkerMouseTrackingMode,
} from './worker/worker-mouse-mode.js';
export {
  recordDemoGif,
  rasterizeSurface,
  writeSurfaceGif,
  type NativeDemoSpec,
  type RecorderResult,
  type SurfaceGifOptions,
} from './recorder.js';
export {
  applyGifPalette,
  createGifEncoder,
  quantizeColors,
} from './gifenc-runtime.js';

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
