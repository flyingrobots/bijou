# Run tests in a disposable Docker copy

Bijou tests must run inside Docker, including tests launched by CI, release
gates, smoke harnesses and release witnesses. Git hooks run no tests: the
pre-commit hook runs four dependency-free Code Dojo checks on the host, and there
is no pre-push hook. GitHub CI gates every merge, and `npm run verify:sealed`
runs the former commit and push gates in the seal before a release
(flyingrobots/bijou#956). The launcher copies the input files and
independent Git objects into the container. It never mounts the host checkout.
The copied repository has no remotes, external object store or linked-worktree
pointer. Test fixtures may change that disposable repository without changing
the source repository.

Implementation and validation evidence are recorded in
[issue #750](https://github.com/flyingrobots/bijou/issues/750).

## Prepare the toolchain

Use a supported Node.js version and a running Docker daemon. Nothing else is
required: the scripts invoke no lock tool. The initial Linux toolchain uses a
pinned Node 22 Bookworm image.

One sealed run uses the local worker at a time. The worker container has a
fixed name, and a second run started while it is active is refused at once
with `Worker already active`; it does not wait. Run it again when the first
finishes. A caller that wants runs to queue, such as several agents sharing a
workstation, wraps its own command in a lock of its choosing, for example
`git locks with --job "seal-$$" --holder "${USER:-me}" --wait 600 <key> -- npm test` where
[git-locks](https://github.com/git-stunts/locks) is installed. That is the
caller's choice and never the repository's requirement.

The worker's size comes from the Docker VM it runs in (`docker info`), less a
reserve for the VM itself: CPUs are Docker's CPUs minus 2, between 2 and 8, and
memory is Docker's memory minus 2 GiB, between 4 and 8 GiB. Vitest runs one
worker per CPU, but never more than one per GiB (`BIJOU_VITEST_MAX_WORKERS`,
set by the worker). A 4-CPU GitHub runner gets 2 CPUs, as it always did. A
workstation with 10 CPUs and an 8 GB Docker VM gets 8 CPUs, 5 GiB and 5 Vitest
workers; there the pre-push full suite took 271 s instead of 467 s
(flyingrobots/bijou#953). A stopped worker sized for different Docker capacity
is recreated, never reused. A 16 GB GitHub runner's worker gets 8 GiB, where it
had 4. The worker is named `bijou-sealed-tests-v2`; branches older than this
change keep the fixed-size `bijou-sealed-tests`. A v2 run also waits for that
older worker, but an older branch's run cannot see the v2 worker: do not start
sealed runs from an older branch while a v2 run is active.

Bootstrap refuses an absent base image instead of downloading it without
resource admission.

Local execution uses Linux containers, including on macOS through Docker.
There is no sealed Windows worker. The one Bijou had, a disposable Windows
container on a GitHub-hosted runner, ran out of storage before any test started
(flyingrobots/bijou#788), and it has been removed. Windows tests run outside the
seal: see [Windows, outside the seal](#windows-outside-the-seal).

```sh
node scripts/docker-seal/bootstrap.mjs --node-version 22
```

Bootstrap adds only a seal marker to the toolchain image. Project source,
dependencies and completed builds are not baked into that image.

## Execute a test

```sh
npm test
npm run test:run -- scripts/frame-assertions.test.ts
npm run test:frames
```

These commands build inside the container before running tests. `test:run`
preserves the existing focused/full runner semantics. Each invocation takes a new source
snapshot; edits to the host checkout do not appear in a running container.
`test:watch` currently runs one sealed snapshot because the worker sets `CI=true`;
it does not watch host edits. Repeat a focused command after editing. Live watch
support requires a launcher that refreshes copies; a host bind mount is not an
acceptable substitute.

For a compound validation, run the commands in one copied environment:

```sh
node scripts/docker-seal/run.mjs -- sh -c 'npm run build && npm run lint && npm run test:run'
```

Package downloads happen in a separate bounded setup worker that receives only
package manifests, the lockfile, and the repository tarballs the lockfile
resolves with `file:` (the vendored Geordi packages of `examples/web-gpu`,
listed by `scripts/docker-seal/local-tarballs.mjs`). npm checks each tarball
against its lockfile `integrity`. Package lifecycle scripts are disabled
there. Tests and lifecycle execution run afterward with networking disabled.
Missing offline dependencies fail the run; the launcher does not restore
network access as a fallback.

That setup worker does two things: it installs the producer graph from the
lockfile, then warms npm's cache for the consumer graphs that the packaging
smokes install offline. A run whose packed installs need nothing from that
cache can skip the second with `--no-consumer-graphs`; the lockfile install is
unchanged. CI's full-suite shards use it. The Vitest suite installs one packed
package: the CLI test of `create-bijou-tui-app`
(`packages/create-bijou-tui-app/src/cli.part02.test.ts`) runs `npm pack` and
installs the tarball with `npm install`. That install needs nothing from the
consumer-graph cache only because `create-bijou-tui-app` has no runtime
dependencies: its `package.json` declares no `dependencies`,
`peerDependencies` or `optionalDependencies`, and
`scripts/docker-seal/consumer-graphs-option.test.ts` holds it to that. If it
gains one, that test fails; give the suite shards the warm-up back or move the
install to a packaging smoke. The suite passed in the sealed runner with the
warm-up skipped, and the warm-up was 12 to 15 s of every shard. A packed install
that needed a package absent from the cache would fail there, with no network,
rather than fetch it.

### Run one shard of the full suite

`npm run test:run` with no file runs every test file, in chunks of 48 files,
one chunk after another. `BIJOU_VITEST_SHARD=k/n` runs the k-th of n shares of
the files. The files are dealt by measured weight
(`scripts/vitest-weights.json`): heaviest first, each to the shard that is
lightest so far, so the shards take similar time and together run every file
once. CI runs the suite as shards on separate runners, for each Node version;
the workflow names how many.

```bash
node scripts/docker-seal/run.mjs -- sh -c 'npm run build && BIJOU_VITEST_SHARD=2/8 npm run test:run'
```

The run's first line names the share, in the form `vitest shard 2/8: 150 of
1159 files, about 110 s of measured test time` (illustrative counts). A value
that is not `k/n` with `1 <= k <= n` is refused with exit status 2. With the
variable unset the whole suite runs, as before.

The weights are measurements, not rules. A file the weights do not list counts
a default, and a stale weight only makes the shards less even: it cannot drop
or repeat a test. Measure again after adding or speeding up slow test files:

```bash
node scripts/docker-seal/run.mjs --export scripts/vitest-weights.json -- \
  sh -c 'npm run build && node scripts/measure-vitest-weights.mjs'
```

The measured file is written under the run's evidence directory, in
`exports/scripts/vitest-weights.json`; copy it over the checked-in one.

### Shared modules and isolated files

Loading modules once for every test file was about three quarters of the
suite's time. `scripts/run-vitest.mjs` therefore runs the full suite in two
groups. A file that cannot change what other files see runs with isolation off,
so the files in a worker share the modules they load. A file that changes
shared state keeps a module graph of its own, as before.

A file is isolated when its source uses a module mock, a global or environment
stub, fake timers, a spy, a module-registry reset, a write to `process.env` or
`globalThis`, `process.chdir`, or an import of the Node host package. The rule
is `needsIsolation` in `scripts/vitest-shards.mjs`. A file measured at two
seconds or more in `scripts/vitest-weights.json` is isolated as well: a worker
that shares modules keeps what every file loaded, and a run of heavy files in
one worker ended with `Worker exited unexpectedly`.

Setting or resetting the default context does not isolate a file. Instead
`scripts/vitest-setup.ts` runs before every test file and clears the default
context, so a file starts as it would alone. Without it a pipe-mode context
left by one file made another file's app quit on `q` without asking
(flyingrobots/bijou#917). A file that changes shared state in a way the rule
does not see asks for isolation with a comment line of its own:

```ts
// vitest: isolate (patches Date for the whole file)
```

A test that passes alone and fails in the full suite is the sign of such a
file. Run the suite with every file isolated to tell the two apart:

```bash
node scripts/docker-seal/run.mjs -- sh -c 'npm run build && BIJOU_VITEST_ISOLATE=all npm run test:run'
```

If it passes that way, some file in the failing chunk changes shared state:
find it and give it the comment line. Running named files
(`npm run test:run -- path/to/file.test.ts`) is always isolated.

## Inspect results

The launcher prints the path to its evidence directory. Admission and completion
receipts record the copied source, image, limits, exit status and observed
resource usage. A started worker or a printed admission record is not a pass.
Only a completed run with a successful exit status establishes test success.

While the command runs, the Linux supervisor samples the bytes written under
`/work`, `/tmp`, `/dev/shm` and the test user's home directory every 250 ms by walking those
trees, and stops the workload with exit status 2 when a limit is reached or
the measurement itself fails. A directory that the workload removes during a
walk, such as a test's temporary Git repository, counts as empty. A
measurement failure is reported as `Sealed supervisor stopped the workload:
its generated-byte measurement failed, not a test: ...`; the workload's own
result is not established by such a run.

Explicit `--export` requests copy ordinary artifact files into the evidence
directory. Exports reject symlinks, traversal and repository internals. They do
not overwrite source files. A container's changed working tree is disposable.

## Boundaries and failure handling

The `@git-stunts/docker-guard` package is paired with actual container checks.
`GITHUB_ACTIONS` or `GIT_STUNTS_DOCKER=1` alone never grants admission.
Linux workers use a read-only root, bounded temporary filesystems, private
processes and networking, and no Docker socket or host mounts. CPU, memory,
process, output and runtime limits remain active while commands execute.

A worker has no network. Inside it, the seal reads `/sys/class/net` and admits
only loopback, the bonding driver's `bonding_masters` control file, and the
fallback tunnel devices that some kernels create in every network namespace
(`tunl0`, `sit0`, `gre0` and their relatives), and those only while they are
down. Docker Desktop's kernel lists them in a worker started with
`--network none`. Any other device, or a fallback tunnel device that is up, is
refused as `network interface beyond loopback`.

The Git copy intentionally retains repository history and staged blobs for
base-sensitive and staged-file checks. Host Git configuration, credential
stores and ignored local inputs are not copied. This is not a claim that
historical repository content has been scanned for secrets.

When shutdown cannot be verified, the launcher retains a quarantine marker and
refuses reuse. Inspect the recorded worker and establish that its writers have
stopped before recovering it. Lease expiry alone does not establish that fact.
Never bypass admission, attach the source checkout, or run the failed test on
the host to obtain a passing result.

## The local lane

`npm run test:local` runs the Vitest unit tests directly on this machine. It is
for a quick answer while working, such as one test file after an edit, without
the seal and without waiting for CI:

```sh
npm run test:local -- packages/bijou-tui/src/app-frame-core.part06.test.ts
```

It builds first (`tsc -b`, a few seconds once `dist` exists), because the tests
import the workspace packages' built entries as the sealed run does, then runs
Vitest with `scripts/vitest-local.config.ts`: the same shared settings as
`vitest.config.ts` and no seal guard. It has none of the seal's isolation: no
copy-in, no independent Git storage, and the host's own network, files, Node
and `node_modules`. A result from it is evidence about this machine only.

Pass the files you want. With none, Vitest runs the whole suite on the host,
including tests that write into the checkout (such as Graft receipts under
`.graft/`); the smoke and frame harnesses are not unit tests and keep the seal.
The lane refuses to run on Windows, which runs tests only in its CI job.

It is not a gate. CI on the exact head still gates every merge, and
`npm run verify:sealed` the release. `vitest.config.ts` keeps refusing host
execution, so `npm test` and `npm run test:run` stay sealed.
`scripts/vitest-local.test.ts` holds the script and both configs to this.

## Two exceptions to the seal

Two CI jobs run tests outside the sealed runner. Each is held to its commands by
a test that runs sealed. Nothing else is an exception.

### The browser suite

The browser suite of `examples/web-gpu` (`npm run test:browser:web-gpu`) does not
run in the sealed runner. The sealed workers have no browser and no GPU, and the
suite's job is to show that the built showcase renders, takes input and recovers
in a real Chrome. It runs on a developer machine and in the CI job "Browser Suite
(web-gpu, Chrome)". `AGENTS.md` records it.

The showcase's build and typecheck, and every test that does not need a browser,
still run in the seal. `tests/web-gpu/ci-browser-job.test.ts`, which runs sealed,
holds the CI job to installing the locked dependencies and running the suite.
See [`examples/web-gpu/README.md`](../../examples/web-gpu/README.md) for the
commands and for what each run does and does not show.

### Windows, outside the seal

Windows is cursed. Handle it with extreme caution: never breathe near it, hold
it at arm's length at all times, cross your fingers, and swear under your breath
whenever it is the only build that fails.

In practice, that means the following rules:

- **It runs in CI only.** The CI job "Focused Unit Tests (windows, Node 22,
  outside the seal)" (`unit_windows`) runs on a GitHub-hosted `windows-2022`
  runner. Each job gets a fresh virtual machine, and GitHub discards it when the
  job ends. That is the isolation the job gets in place of the seal.
  `scripts/vitest-windows.config.ts` refuses to load anywhere except in a
  GitHub-hosted Windows job (`scripts/docker-seal/github-hosted.mjs`, the same
  check the seal's CI bootstrap uses). Never run tests on a developer's Windows
  machine outside the seal.
- **It runs four commands.** It installs the locked dependencies, builds,
  typechecks the tests, and runs Vitest with `scripts/vitest-windows.config.ts`.
  It stops after 30 minutes, the seal's own session limit.
  `tests/ci-windows-job.test.ts` holds the job to those commands and holds that
  config to this one job.
- **It runs the Linux focused lane's tests.** The list is in
  `scripts/windows-tests.ts`. It is the list of the Linux job
  `unit_cross_platform`, less the tests in `SEAL_ONLY_TESTS`, which need the
  seal itself. The same test fails when the two lists drift apart.
- **It has no network or Git isolation.** The tests in the job can reach the
  network, and the checkout keeps its remote. The checkout does not keep the
  job's token (`persist-credentials: false`). A test that needs either
  restriction belongs in the seal, not in the Windows list.
- **A Windows-only failure is a real failure.** Do not retry it until it passes.
  Do not skip it or mark the job optional. Reproduce it in the job, fix the
  cause, and record what Windows did differently.
