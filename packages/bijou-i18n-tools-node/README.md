# @flyingrobots/bijou-i18n-tools-node

Node filesystem helpers for Bijou localization exchange workflows.

`@flyingrobots/bijou-i18n-tools-node` builds on `@flyingrobots/bijou-i18n-tools` and provides:

- reading and writing CSV/TSV exchange sheet files
- reading and writing source string-table CSV/TSV files
- generating per-locale runtime catalog JSON files
- loading one selected locale directory of runtime catalog JSON files
- reading and writing JSON catalog bundle files
- reading and writing workbook directories with a versioned manifest
- extension-based format inference for `.csv`, `.tsv`, and `.json`
- a Node catalog-bundle loader adapter for `@flyingrobots/bijou-i18n`

This package intentionally keeps Node/file concerns out of the pure `@flyingrobots/bijou-i18n-tools` package.

## Runtime Loader

`createCatalogBundleFileLoader()` turns locale-keyed bundle files into a
runtime loader for `createI18nRuntimeAsync()`:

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

That gives Bijou a built-in Node file-loader path without coupling the
core runtime to filesystem APIs directly.

For generated per-locale runtime catalogs, use the directory loader:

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

The loader reads only `./i18n/catalogs/fr/*.json` for the selected locale.
For production fallback behavior, pass `./i18n/catalogs/en/*.json` as explicit
`fallbackCatalogs` in the same runtime options and keep the directory loader
responsible only for the active selected locale:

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

`createCatalogBundleFileLoader()` reads the bundle at `resolvePath(locale)`
and compiles it with `compileCatalogs()`, so the result carries every locale
the bundle holds.

## File Helpers

A sheet or string-table path must end in `.csv` or `.tsv` unless you pass
`format`; a bundle path must end in `.json`. Any other extension throws.
Writers create missing parent directories.

| Function | Purpose |
| --- | --- |
| `readStringTableFile(path, format?)`, `readStringTableFileSync(path, format?)`, `writeStringTableFile(path, table, format?)` | Read or write a source string table. |
| `writeRuntimeCatalogFiles(dir, table)`, `writeRuntimeCatalogFilesSync(dir, table)` | Write `dir/<locale>/<namespace>.json` for every locale in a string table. The namespace is URI-encoded in the file name. |
| `readRuntimeCatalogFilesForLocale(dir, locale)`, `readRuntimeCatalogFilesForLocaleSync(dir, locale)` | Read every `.json` file in `dir/<locale>`, in file-name order. |
| `readExchangeSheetFile(path, format?)`, `writeExchangeSheetFile(path, sheet, format?)` | Read or write one workbook sheet. Reading names the sheet after the file. |
| `readCatalogBundleFile(path)`, `writeCatalogBundleFile(path, bundle)` | Read or write a catalog bundle as JSON. |
| `writeExchangeWorkbookDirectory(dir, workbook, format)`, `readExchangeWorkbookDirectory(dir)` | Write each sheet as a CSV or TSV file plus a version 1 manifest, `workbook.json` (`WorkbookDirectoryManifest`: `version`, `format`, and `sheets` of `{ name, fileName }`); read it back. Reading throws when the manifest is missing or invalid. |

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
