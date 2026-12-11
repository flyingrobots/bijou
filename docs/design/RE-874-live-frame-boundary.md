# Where a live Bijou app runs when Geordi presents its Surface

**Proposed for James Ross's decision.** Start the native-window milestone with
option A: keep the app in Node and run the Geordi window in a separate Rust
process. The app keeps its existing host services and Rust owns the window's
event loop. The cost is a process to supervise and a frame transfer to measure.
[Decision #874](https://github.com/flyingrobots/bijou/issues/874)

## Who owns a frame and an input event?

Bijou owns app state, focus, update, layout and view. Its synchronous Surface
presenter sees live buffers which the runtime swaps and reuses immediately after
the callback. A presenter that queues a write must take ownership of the needed
cells and side-table strings before returning. Geordi validates the received
frame and presents it. In the other direction the window reports keyboard,
pointer, resize and close events to the Bijou adapter. A resize goes through
Bijou layout before the newly sized frame reaches Geordi.
[Surface presenter contract](../../packages/bijou-tui/src/surface-presenter.ts) ·
[RE-510 input and runtime boundary](RE-510-geordi-native-gpu-host-for-bijou-cell-buffers.md#input-and-runtime-boundary)

A fixture encoded as `packed-bijou-cells/1` identifies a complete snapshot.
Live delivery adds ownership, capacity, ordering, backpressure and shutdown
requirements. Ratifying A would give the frame and input contracts a concrete
producer and consumer. The choice of pipe or local socket, encodings, limits
and slow-consumer policy belongs in those contracts. Opening a window or
passing a fixture through it cannot establish live input or bounded delivery.
[RE-510 live frame boundary](RE-510-geordi-native-gpu-host-for-bijou-cell-buffers.md#live-frame-boundary) ·
[Frame contract #875](https://github.com/flyingrobots/bijou/issues/875) ·
[Input contract #876](https://github.com/flyingrobots/bijou/issues/876)

## Options for the first live window

| Option | What it buys | Cost or unresolved assumption |
| --- | --- | --- |
| **A. Node app and Rust window in separate processes (recommended)** | Preserves the Node host and gives the window its own main thread. A protocol trace can distinguish a bad frame from a presentation failure. | Each delivered snapshot crosses a process boundary. Supervision must handle a closed window, a lost peer and a stalled reader. The total copies and latency depend on the chosen transport. [Node host](../../packages/bijou-node/README.md) · [RE-510 live adapter](RE-510-geordi-native-gpu-host-for-bijou-cell-buffers.md#slice-4-live-bijou-host-adapter) |
| **B. Embed a JavaScript engine in Rust** | A single executable can own window startup and shutdown. | The proposed non-Node engine needs host bindings for the services the app uses. The shared terminal host and its Node and Bun adapters show where runtime-specific work remains. Select B if single-executable delivery justifies a new adapter and its debugging/build cost. [Shared host and Bun adapter PR](https://github.com/flyingrobots/bijou/pull/1233) |
| **C. Load a native window addon in Node** | Keeps Node services and can avoid the interprocess transfer. | The presenter still borrows its Surface synchronously. The addon must also reconcile Node progress with the window's main-thread requirements on macOS. To prefer C, first demonstrate input, redraw, resize and clean shutdown with Node timers progressing in the same process. [Surface presenter contract](../../packages/bijou-tui/src/surface-presenter.ts) · [winit event loop construction](https://docs.rs/winit/0.30.13/winit/event_loop/struct.EventLoopBuilder.html#method.build) |

Issue #874 reports sub-millisecond work in its November 24 Node/Chrome
scenarios at 177 by 53 cells. That comparison measures application work.
A separate benchmark at the same grid size measured median `view` calls of
14.6 ms for the raymarcher and 76.6 ms for the raytracer on Node 22. Workload
selection matters. To revisit A on performance grounds, measure snapshot
capture, transport, validation and presentation separately on the same workload,
including a stalled reader. Until then the native transport budget is unknown.
[Decision card's browser observation](https://github.com/flyingrobots/bijou/issues/874) ·
[Recorded demo measurements](../../examples/fun/README.md#frame-cost-at-177-by-53)

## Decision requested

James Ross can select **A** to prioritize the existing Node runtime and an
independently owned native event loop, **B** to prioritize a single executable
with an embedded engine, or **C** subject to the macOS event-loop proof.
The versioned frame and input semantics remain useful if a later addon replaces
the initial transport. Moving to B also changes who supplies app host services.
Record the owner's choice and reasons for declining the other options here once
the owner decides. [Native-window milestone](https://github.com/flyingrobots/geordi/issues/228)
