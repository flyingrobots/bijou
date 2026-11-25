# `create-bijou-tui-app`

Scaffold a new Bijou TUI app with batteries-included defaults.

## Package Role

- **Canonical starter** — generated apps target the current `@flyingrobots/bijou-tui` + `@flyingrobots/bijou-tui-app` path instead of an older shell-starter path.
- **Public API only** — the scaffolded app uses public package APIs so it can serve as a downstream canary for real-world upgrades.
- **Release-aligned defaults** — the generated project matches the same shell/runtime split described in the root docs and migration guide.

## Usage

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm run dev
```

The generated app can also be run directly with:

```sh
npx tsx src/main.ts
```

## What it generates

The scaffolder writes five files:

| File | Contents |
| --- | --- |
| `src/main.ts` | Entrypoint that calls `createTuiAppSkeleton()` and starts it with `run(..., { mouse: true })` |
| `package.json` | Private ES module package named after the target directory. Scripts: `dev` (`tsx src/main.ts`), `build` (`tsc -p tsconfig.json`), `start` (`node dist/main.js`). Dependencies `@flyingrobots/bijou`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui` and `@flyingrobots/bijou-tui-app` at `latest`; dev dependencies `@types/node`, `tsx` and `typescript`. |
| `tsconfig.json` | Strict `NodeNext` config from `src/` to `dist/` |
| `README.md` | Explains the shell patterns the starter models |
| `.gitignore` | `node_modules` and `dist` |

The package name is the target directory's base name in lower case, with
characters other than `a-z`, `0-9`, `.`, `_` and `-` replaced by `-`.

## Arguments and flags

`create-bijou-tui-app [directory] [options]`

- `directory`: target directory, relative to the current directory. Default:
  `bijou-tui-app`. Only one is accepted. The directory is created when it
  does not exist.
- `-h`, `--help`: show usage
- `-y`, `--yes`, `--force`: allow writing into a non-empty target directory.
  A directory that holds only `.git` or `.DS_Store` counts as empty.
- `--install`: run dependency installation (default)
- `--no-install`: skip dependency installation

An unknown option or a second directory prints the error and the usage, and
exits with status 1.

The package manager comes from the `npm_config_user_agent` environment
variable that `npm`, `pnpm`, `yarn` and `bun` set: `pnpm`, `yarn` or `bun`
when the agent names one, and `npm` otherwise. The scaffolder runs that
manager's install in the new directory, then prints the next steps.

## Programmatic API

The package entry point exports the functions behind the CLI:

| Export | Behaviour |
| --- | --- |
| `parseArgs(argv): ParsedArgs` | Parses the arguments above into `{ targetDirArg, install, force, help }`. Throws on an unknown option or a second directory. |
| `scaffoldProject(options?): ScaffoldResult` | Writes the files and, unless `install` is `false`, installs dependencies. Options: `targetDir`, `cwd` (default `process.cwd()`), `install` (default `true`), `packageManager` (default detected), `force` (default `false`). Returns `{ targetDir, packageName, packageManager, installed }` with an absolute `targetDir`. |
| `createTemplateFiles(packageName)` | Returns the generated file contents keyed by relative path. |
| `resolveTarget(targetDir, cwd)` | Returns `{ targetDir, absTargetDir, packageName }`. |
| `detectPackageManager(env?)` | Returns `'npm'`, `'pnpm'`, `'yarn'` or `'bun'`. |
| `usage()` | Returns the help text. |
| `DEFAULT_TARGET_DIR` | `'bijou-tui-app'`. |

Types: `PackageManager`, `ParsedArgs`, `ScaffoldOptions`, `ScaffoldResult`.

## Test this scaffolder locally (from this monorepo)

From the repository root:

```sh
# Run scaffolder unit tests (in the sealed Docker runner; see docs/guides/sealed-tests.md)
npm run test:run -- packages/create-bijou-tui-app/src/index.test.ts packages/create-bijou-tui-app/src/cli.part01.test.ts packages/create-bijou-tui-app/src/cli.part02.test.ts

# Validate the stock generated scaffold end-to-end from packed local tarballs
npm run smoke:canaries

# Generate a scaffold by hand to look at it (manual, not a validation step;
# the sealed commands above are the validation)
TMP="$(mktemp -d /tmp/bijou-scaffold-XXXXXX)"
TARGET="$TMP/my-app"
npx tsx packages/create-bijou-tui-app/src/cli.ts "$TARGET" --no-install
find "$TARGET" -maxdepth 2 -type f | sort

# Run the generated app
cd "$TARGET"
npm install
npm run dev
```

The canary smoke run is the strongest downstream check: it generates the stock scaffold, rewrites only the Bijou dependency specs to local tarballs, builds the app, and drives the shipped shell through tab switches, drawer toggles, resizes, and quit-confirm flows under a PTY.

## Design-System Role

The generated app is intentionally opinionated:
- tabs model peer destinations
- the drawer models supplemental side work
- the split page models comparison and inspection
- the modal models blocking confirmation

Use this scaffolder when you want a real shell starter, not just an empty `run(app)` bootstrap.

For the generated shell's options and keys, see the
[`@flyingrobots/bijou-tui-app` README](../bijou-tui-app/README.md). For
upgrade notes, see the
[8.0.0 migration guide](../../docs/releases/8.0.0/migration-guide.md). The
historical records [Migrating To Bijou v4.0.0 (R47)](../../docs/book/bijou-designs.pdf#page=322)
and [ARCHITECTURE (R5)](../../docs/book/bijou-designs.pdf#page=141) give
older context.

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
