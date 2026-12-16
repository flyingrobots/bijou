---
summary: "Der Scaffolder zum Aufsetzen eines lauffähigen Bijou-TUI-App-Projekts."
---

# `create-bijou-tui-app`

Erzeuge eine neue Bijou-TUI-App mit Standardeinstellungen, bei denen alles Nötige dabei ist.

## Rolle des Pakets

- **Kanonischer Starter** — generierte Apps zielen auf den aktuellen Pfad `@flyingrobots/bijou-tui` + `@flyingrobots/bijou-tui-app` statt auf einen älteren Shell-Starter-Pfad.
- **Nur öffentliche API** — die erzeugte App nutzt öffentliche Paket-APIs, damit sie als nachgelagerter Kanarienvogel für reale Upgrades dienen kann.
- **Release-konforme Standards** — das generierte Projekt folgt derselben Aufteilung in Shell und Laufzeit, die in der Root-Dokumentation und im Migrationsleitfaden beschrieben ist.

## Verwendung

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm run dev
```

Die generierte App lässt sich auch direkt ausführen mit:

```sh
npx tsx src/main.ts
```

## Was erzeugt wird

Der Scaffolder schreibt fünf Dateien:

| Datei | Inhalt |
| --- | --- |
| `src/main.ts` | Einstiegspunkt, der `createTuiAppSkeleton()` aufruft und die App mit `run(..., { mouse: true })` startet |
| `package.json` | Privates ES-Modul-Paket, benannt nach dem Zielverzeichnis. Skripte: `dev` (`tsx src/main.ts`), `build` (`tsc -p tsconfig.json`), `start` (`node dist/main.js`). Abhängigkeiten `@flyingrobots/bijou`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui` und `@flyingrobots/bijou-tui-app` in der Version `latest`; Entwicklungsabhängigkeiten `@types/node`, `tsx` und `typescript`. |
| `tsconfig.json` | Strikte `NodeNext`-Konfiguration von `src/` nach `dist/` |
| `README.md` | Erklärt die Shell-Muster, die der Starter modelliert |
| `.gitignore` | `node_modules` und `dist` |

Der Paketname ist der Basisname des Zielverzeichnisses in Kleinbuchstaben, wobei
Zeichen außer `a-z`, `0-9`, `.`, `_` und `-` durch `-` ersetzt werden.

## Argumente und Flags

`create-bijou-tui-app [directory] [options]`

- `directory`: Zielverzeichnis, relativ zum aktuellen Verzeichnis. Standard:
  `bijou-tui-app`. Es wird nur eines akzeptiert. Das Verzeichnis wird angelegt,
  wenn es nicht existiert.
- `-h`, `--help`: Verwendung anzeigen
- `-y`, `--yes`, `--force`: Schreiben in ein nicht leeres Zielverzeichnis erlauben.
  Ein Verzeichnis, das nur `.git` oder `.DS_Store` enthält, gilt als leer.
- `--install`: Abhängigkeiten installieren (Standard)
- `--no-install`: Installation der Abhängigkeiten überspringen

Eine unbekannte Option oder ein zweites Verzeichnis gibt den Fehler und die
Verwendung aus und beendet sich mit Status 1.

Der Paketmanager ergibt sich aus der Umgebungsvariable `npm_config_user_agent`,
die `npm`, `pnpm`, `yarn` und `bun` setzen: `pnpm`, `yarn` oder `bun`, wenn der
Agent einen davon nennt, sonst `npm`. Der Scaffolder führt die Installation
dieses Paketmanagers im neuen Verzeichnis aus und gibt dann die nächsten Schritte aus.

## Programmatische API

Der Einstiegspunkt des Pakets exportiert die Funktionen hinter der CLI:

| Export | Verhalten |
| --- | --- |
| `parseArgs(argv): ParsedArgs` | Wandelt die obigen Argumente in `{ targetDirArg, install, force, help }` um. Wirft bei einer unbekannten Option oder einem zweiten Verzeichnis. |
| `scaffoldProject(options?): ScaffoldResult` | Schreibt die Dateien und installiert die Abhängigkeiten, sofern `install` nicht `false` ist. Optionen: `targetDir`, `cwd` (Standard `process.cwd()`), `install` (Standard `true`), `packageManager` (Standard: erkannt), `force` (Standard `false`). Gibt `{ targetDir, packageName, packageManager, installed }` mit absolutem `targetDir` zurück. |
| `createTemplateFiles(packageName)` | Gibt die erzeugten Dateiinhalte zurück, mit dem relativen Pfad als Schlüssel. |
| `resolveTarget(targetDir, cwd)` | Gibt `{ targetDir, absTargetDir, packageName }` zurück. |
| `detectPackageManager(env?)` | Gibt `'npm'`, `'pnpm'`, `'yarn'` oder `'bun'` zurück. |
| `usage()` | Gibt den Hilfetext zurück. |
| `DEFAULT_TARGET_DIR` | `'bijou-tui-app'`. |

Typen: `PackageManager`, `ParsedArgs`, `ScaffoldOptions`, `ScaffoldResult`.

## Diesen Scaffolder lokal testen (aus diesem Monorepo)

Im Repository-Stamm:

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

Der Canary-Smoke-Lauf ist die stärkste nachgelagerte Prüfung: Er erzeugt das Standardgerüst, schreibt nur die Bijou-Abhängigkeitsangaben auf lokale Tarballs um, baut die App und steuert die mitgelieferte Shell unter einem PTY durch Tab-Wechsel, Drawer-Umschaltungen, Größenänderungen und Abläufe mit Beenden-Bestätigung.

## Rolle im Designsystem

Die generierte App ist bewusst meinungsstark:
- Tabs modellieren gleichrangige Ziele
- der Drawer modelliert ergänzende Nebenarbeit
- die geteilte Seite modelliert Vergleich und Inspektion
- der modale Dialog modelliert blockierende Bestätigung

Verwende diesen Scaffolder, wenn du einen echten Shell-Starter willst und nicht nur einen leeren `run(app)`-Bootstrap.

Optionen und Tasten der generierten Shell stehen in der
[README von `@flyingrobots/bijou-tui-app`](../bijou-tui-app/README.md).
Hinweise zum Upgrade stehen im
[Änderungsprotokoll für 8.0.0](https://github.com/flyingrobots/bijou/blob/main/docs/CHANGELOG.md#800---2026-12-03). Die
historischen Quellen [Migrating To Bijou v4.0.0 (R47)](../../docs/book/bijou-designs.pdf#page=322)
und [ARCHITECTURE (R5)](../../docs/book/bijou-designs.pdf#page=141) liefern
älteren Kontext.

## Dokumentation

Die vollständige Dokumentationsübersicht, den Architekturleitfaden und das Designsystem findest du im [Bijou-Repo](https://github.com/flyingrobots/bijou).
