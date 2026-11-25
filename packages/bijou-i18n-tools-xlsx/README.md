# @flyingrobots/bijou-i18n-tools-xlsx

XLSX workbook adapters for Bijou localization exchange workflows.

`@flyingrobots/bijou-i18n-tools-xlsx` builds on `@flyingrobots/bijou-i18n-tools` and provides:

- `ExchangeWorkbook` -> XLSX byte serialization
- XLSX byte parsing back into `ExchangeWorkbook`
- explicit translation-workbook header validation
- sheet order preserved in both directions

This package intentionally keeps spreadsheet-provider logic out of the pure `@flyingrobots/bijou-i18n-tools` package.

## API

```ts
import { readFile, writeFile } from 'node:fs/promises';
import { exportTranslationWorkbook, importTranslationWorkbook } from '@flyingrobots/bijou-i18n-tools';
import {
  parseExchangeWorkbookXlsx,
  serializeExchangeWorkbookXlsx,
} from '@flyingrobots/bijou-i18n-tools-xlsx';

await writeFile('de.xlsx', serializeExchangeWorkbookXlsx(exportTranslationWorkbook(catalogs, 'de')));

const rows = importTranslationWorkbook(parseExchangeWorkbookXlsx(await readFile('de.xlsx')));
```

- `serializeExchangeWorkbookXlsx(workbook)` returns XLSX bytes as a
  `Uint8Array`. Each sheet becomes a worksheet with the sheet's `columns` as
  the header row.
- `parseExchangeWorkbookXlsx(input)` takes a `Uint8Array` or `ArrayBuffer` and
  returns a version 1 `ExchangeWorkbook`. Every worksheet must have a header
  row with no blank or duplicate headers that includes all twelve
  translation-workbook columns (`namespace`, `id`, `kind`, `sourceLocale`,
  `targetLocale`, `status`, `sourceHash`, `description`, `sourceValueKind`,
  `sourceValue`, `translatedValueKind`, `translatedValue`); otherwise it
  throws. Cells are read as their formatted text, and empty cells as `''`.

In the example, `catalogs` stands for your authoring catalogs.

Dependency note:
As of 2026-04-02, `xlsx` is installed from the official SheetJS CDN tarball rather than the npm registry release, which is stale and carries known security advisories. See https://docs.sheetjs.com/docs/getting-started/installation/nodejs/ for the current upstream installation guidance.

## Documentation

See the [Bijou repo](https://github.com/flyingrobots/bijou) for the full documentation map, architecture guide, and design system.
