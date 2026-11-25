# @flyingrobots/bijou-i18n-tools

Workflow and authoring tooling for Bijou localization.

`@flyingrobots/bijou-i18n-tools` provides:

- authoring catalog types
- source-hash stale detection
- provider-neutral tabular export/import rows
- spreadsheet-friendly workbook export/import
- CSV/TSV sheet serialization and parsing
- source string-table CSV/TSV import/export
- per-locale runtime catalog generation from string tables
- serializable catalog-bundle export/import
- JSON bundle serialization and parsing
- provider-neutral async service adapter ports for workbook and bundle exchange
- typed value encoding/decoding for strings, data, and refs
- reference validation and normalization
- compilation into `@flyingrobots/bijou-i18n` runtime catalogs
- pseudo-localization helpers

This package is intentionally provider-neutral. Filesystem, XLSX, or service-backed adapters can sit on top of it without polluting the core tooling API.

## String Table Workflow

Use the string-table helpers when one committed CSV/TSV file should be the
translation source and runtime should load one selected locale at a time:

```typescript
import {
  parseStringTable,
  runtimeCatalogsForLocaleFromStringTable,
} from '@flyingrobots/bijou-i18n-tools';

const table = parseStringTable(csv, 'csv');
const catalogs = runtimeCatalogsForLocaleFromStringTable(table, 'fr');
```

The generated runtime catalogs include only the selected locale's values. Source
strings remain in the string table and the generated source-locale catalog.
Other locale translations stay in the source table and do not ride along in the
runtime payload. For a target locale, only translations whose `status` is
`current` are included; `stale` and `missing` rows are left out, so the runtime
falls back for them.

A string table has one row per entry and locale, with the columns `namespace`,
`id`, `kind`, `sourceLocale`, `sourceValueKind`, `sourceValue`, `locale`,
`valueKind`, `value`, `status` and `description`. Value cells are encoded with
`encodeExchangeValue()` (see below).

| Function | Purpose |
| --- | --- |
| `parseStringTable(input, format)`, `serializeStringTable(table, format)` | Read and write a string table as `'csv'` or `'tsv'`. |
| `stringTableFromDelimitedSheet(sheet)` | Validate a parsed sheet as a string table; throws when a column is missing. |
| `exportStringTable(catalogs, locales)` | One row per entry for the source locale and each listed locale. |
| `authoringCatalogsFromStringTable(table)` | Authoring catalogs from a string table. |
| `runtimeCatalogsForLocaleFromStringTable(table, locale)` | Runtime catalogs for one locale. |
| `runtimeCatalogsByLocaleFromStringTable(table)` | Runtime catalogs for every locale in the table, keyed by locale. |

## Authoring Catalogs

An `AuthoringCatalog` holds entries with a `sourceValue`, an optional
`description`, and a `translations` map from locale to
`{ value, sourceHash, status }`, where `status` is `current`, `stale` or
`missing`.

| Function | Purpose |
| --- | --- |
| `hashSourceValue(value)` | A stable FNV-1a hash of a source value, independent of object key order. |
| `markStaleTranslations(catalogs)` | Sets each translation to `current` when its `sourceHash` matches the source value's hash, else `stale`. |
| `exportTranslationRows(catalogs, locale)` | One `TranslationRow` per entry that needs work for `locale`: missing or not `current`. |
| `importTranslationRows(catalogs, rows)` | Writes each row that has a `translatedValue` back as a `current` translation. |
| `compileCatalogs(catalogs)` | `@flyingrobots/bijou-i18n` runtime catalogs with every locale's value. Throws on a missing or cyclic `ref()` target. |
| `pseudoLocalize(value)` | Accents letters and wraps the text in `[¡¡ … ~~~ !!]`, leaving `{placeholder}` names unchanged. |
| `ref(key)` | Re-exported from `@flyingrobots/bijou-i18n`. |

## Exchange Formats

| Function | Purpose |
| --- | --- |
| `exportTranslationWorkbook(catalogs, locale)`, `importTranslationWorkbook(workbook)` | A version 1 `ExchangeWorkbook` with one sheet, `translations-<locale>`, built from `exportTranslationRows()`; and back to rows. |
| `exportCatalogBundle(catalogs)`, `importCatalogBundle(bundle)` | A version 1 `CatalogBundle` that serializes whole authoring catalogs; and back. |
| `serializeCatalogBundleJson(bundle)`, `parseCatalogBundleJson(input)` | Bundle JSON text. Parsing validates the shape and throws on malformed input. |
| `serializeExchangeSheet(sheet, format)`, `parseExchangeSheet(name, input, format)` | One workbook sheet as CSV or TSV. |
| `serializeDelimitedSheet(sheet, format)`, `parseDelimitedSheet(input, format)` | Generic CSV or TSV with a header row. Cells holding the delimiter, a quote or a line break are quoted. |
| `encodeExchangeValue(value)`, `decodeExchangeValue(encoded)` | A value as `{ kind, payload }`, where `kind` is `string`, `number`, `boolean`, `null`, `object`, `array` or `reference`. |

A translation workbook sheet has the columns `namespace`, `id`, `kind`,
`sourceLocale`, `targetLocale`, `status`, `sourceHash`, `description`,
`sourceValueKind`, `sourceValue`, `translatedValueKind` and `translatedValue`.

## Service Adapters

Service-backed workflows can use the built-in async adapter ports without
pulling remote service details into the tooling core. An adapter has
`pull()` and `push(snapshot)`, where a snapshot is `{ value, revision? }`.

```typescript
import {
  pushTranslationWorkbookToService,
  type AuthoringCatalog,
  type ExchangeWorkbook,
  type ExchangeWorkbookServiceAdapter,
} from '@flyingrobots/bijou-i18n-tools';

declare const existingWorkbook: ExchangeWorkbook;
declare const authoringCatalogs: readonly AuthoringCatalog[];

const adapter: ExchangeWorkbookServiceAdapter = {
  pull: async () => ({ value: existingWorkbook, revision: 'rev-1' }),
  push: async (snapshot) => snapshot,
};

await pushTranslationWorkbookToService(adapter, authoringCatalogs, 'de', {
  revision: 'rev-1',
});
```

`pullTranslationWorkbookFromService(adapter)` returns the snapshot and its
translation rows. `pushCatalogBundleToService(adapter, catalogs, snapshot?)`
and `pullCatalogBundleFromService(adapter)` do the same for catalog bundles.

Concrete Google Sheets or other remote service clients should live outside this
package and implement the adapter contract on top of the existing workbook or
bundle exchange shapes.

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
