---
summary: "Node-Dateisystemadapter für Lokalisierungs-Austauschworkflows und Bundle-Dateien."
---
# @flyingrobots/bijou-i18n-tools-node

Node-Dateisystemhelfer für Bijous Lokalisierungs-Austauschworkflows.

`@flyingrobots/bijou-i18n-tools-node` baut auf `@flyingrobots/bijou-i18n-tools` auf und bietet:

- Lesen und Schreiben von CSV/TSV-Austauschtabellen
- Lesen und Schreiben von CSV/TSV-Dateien mit Quell-String-Tabellen
- Erzeugen von Laufzeitkatalog-JSON-Dateien pro Locale
- Laden eines ausgewählten Locale-Verzeichnisses mit Laufzeitkatalog-JSON-Dateien
- Lesen und Schreiben von JSON-Katalog-Bundle-Dateien
- Lesen und Schreiben von Arbeitsmappenverzeichnissen mit versioniertem Manifest
- erweiterungsbasierte Formaterkennung für `.csv`, `.tsv` und `.json`
- einen Node-Loader-Adapter für Katalog-Bundles für `@flyingrobots/bijou-i18n`

Dieses Paket hält Node- und Dateibelange bewusst aus dem reinen Paket `@flyingrobots/bijou-i18n-tools` heraus.

## Laufzeit-Loader

`createCatalogBundleFileLoader()` macht aus nach Locale geschlüsselten Bundle-Dateien
einen Laufzeit-Loader für `createI18nRuntimeAsync()`:

```ts
import { createI18nRuntimeAsync } from '@flyingrobots/bijou-i18n';
import { createCatalogBundleFileLoader } from '@flyingrobots/bijou-i18n-tools-node';

const runtime = await createI18nRuntimeAsync({
  locale: 'fr',
  direction: 'ltr',
  loader: createCatalogBundleFileLoader({
    resolvePath: (locale) => `./i18n/${locale}.json`,
  }),
});
```

Damit erhält Bijou einen eingebauten Node-Dateiladepfad, ohne die Kernlaufzeit direkt
an Dateisystem-APIs zu koppeln.

Für generierte Laufzeitkataloge pro Locale nutze den Verzeichnis-Loader:

```ts
import { createI18nRuntimeAsync } from '@flyingrobots/bijou-i18n';
import { createRuntimeCatalogDirectoryLoader } from '@flyingrobots/bijou-i18n-tools-node';

const runtime = await createI18nRuntimeAsync({
  locale: 'fr',
  direction: 'ltr',
  loader: createRuntimeCatalogDirectoryLoader({
    rootDir: './i18n/catalogs',
  }),
});
```

Der Loader liest für die ausgewählte Locale nur `./i18n/catalogs/fr/*.json`.
Für produktives Fallback-Verhalten übergib `./i18n/catalogs/en/*.json` als
explizite `fallbackCatalogs` in denselben Laufzeitoptionen und lass den
Verzeichnis-Loader nur für die aktive ausgewählte Locale zuständig sein:

```ts
import { createI18nRuntimeAsync } from '@flyingrobots/bijou-i18n';
import {
  createRuntimeCatalogDirectoryLoader,
  readRuntimeCatalogFilesForLocaleSync,
} from '@flyingrobots/bijou-i18n-tools-node';

const runtime = await createI18nRuntimeAsync({
  locale: 'fr',
  direction: 'ltr',
  fallbackLocale: 'en',
  fallbackCatalogs: readRuntimeCatalogFilesForLocaleSync('./i18n/catalogs', 'en'),
  loader: createRuntimeCatalogDirectoryLoader({ rootDir: './i18n/catalogs' }),
});
```

`createCatalogBundleFileLoader()` liest das Bundle unter `resolvePath(locale)`
und kompiliert es mit `compileCatalogs()`, sodass das Ergebnis jede Locale
enthält, die das Bundle mitbringt.

## Dateihelfer

Ein Pfad zu einem Blatt oder einer String-Tabelle muss auf `.csv` oder `.tsv`
enden, sofern du kein `format` übergibst; ein Bundle-Pfad muss auf `.json`
enden. Jede andere Endung wirft. Schreibfunktionen legen fehlende
Elternverzeichnisse an.

| Funktion | Zweck |
| --- | --- |
| `readStringTableFile(path, format?)`, `readStringTableFileSync(path, format?)`, `writeStringTableFile(path, table, format?)` | Liest oder schreibt eine Quell-String-Tabelle. |
| `writeRuntimeCatalogFiles(dir, table)`, `writeRuntimeCatalogFilesSync(dir, table)` | Schreibt `dir/<locale>/<namespace>.json` für jede Locale einer String-Tabelle. Der Namensraum wird im Dateinamen URI-kodiert. |
| `readRuntimeCatalogFilesForLocale(dir, locale)`, `readRuntimeCatalogFilesForLocaleSync(dir, locale)` | Liest jede `.json`-Datei in `dir/<locale>`, in der Reihenfolge der Dateinamen. |
| `readExchangeSheetFile(path, format?)`, `writeExchangeSheetFile(path, sheet, format?)` | Liest oder schreibt ein Arbeitsmappenblatt. Beim Lesen erhält das Blatt den Namen der Datei. |
| `readCatalogBundleFile(path)`, `writeCatalogBundleFile(path, bundle)` | Liest oder schreibt ein Katalog-Bundle als JSON. |
| `writeExchangeWorkbookDirectory(dir, workbook, format)`, `readExchangeWorkbookDirectory(dir)` | Schreibt jedes Blatt als CSV- oder TSV-Datei plus ein Manifest in Version 1, `workbook.json` (`WorkbookDirectoryManifest`: `version`, `format` und `sheets` aus `{ name, fileName }`); liest es wieder ein. Das Lesen wirft, wenn das Manifest fehlt oder ungültig ist. |

## Dokumentation

Im [Bijou-Repo](https://github.com/flyingrobots/bijou) findest du die vollständige Dokumentationsübersicht, den Architekturleitfaden und das Design-System.
