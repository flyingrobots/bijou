---
summary: "XLSX-Arbeitsmappen-Adapter für tabellenbasierten Lokalisierungsaustausch."
---

# @flyingrobots/bijou-i18n-tools-xlsx

XLSX-Arbeitsmappen-Adapter für Bijou-Workflows zum Lokalisierungsaustausch.

`@flyingrobots/bijou-i18n-tools-xlsx` baut auf `@flyingrobots/bijou-i18n-tools` auf und bietet:

- Serialisierung von `ExchangeWorkbook` -> XLSX-Bytes
- Parsen von XLSX-Bytes zurück in `ExchangeWorkbook`
- explizite Validierung der Kopfzeilen von Übersetzungsarbeitsmappen
- in beiden Richtungen erhaltene Reihenfolge der Arbeitsblätter

Dieses Paket hält Logik für Tabellenkalkulationsanbieter bewusst aus dem reinen Paket `@flyingrobots/bijou-i18n-tools` heraus.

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

- `serializeExchangeWorkbookXlsx(workbook)` gibt XLSX-Bytes als `Uint8Array`
  zurück. Jedes Blatt wird zu einem Arbeitsblatt, dessen Kopfzeile die
  `columns` des Blatts bilden.
- `parseExchangeWorkbookXlsx(input)` nimmt ein `Uint8Array` oder einen
  `ArrayBuffer` und gibt ein `ExchangeWorkbook` in Version 1 zurück. Jedes
  Arbeitsblatt braucht eine Kopfzeile ohne leere oder doppelte Überschriften,
  die alle zwölf Spalten einer Übersetzungsarbeitsmappe enthält (`namespace`,
  `id`, `kind`, `sourceLocale`, `targetLocale`, `status`, `sourceHash`,
  `description`, `sourceValueKind`, `sourceValue`, `translatedValueKind`,
  `translatedValue`); andernfalls wirft es. Zellen werden als ihr formatierter
  Text gelesen, leere Zellen als `''`.

Im Beispiel steht `catalogs` für deine Autorenkataloge.

Hinweis zur Abhängigkeit:
Seit dem 02.04.2026 wird `xlsx` aus dem offiziellen SheetJS-CDN-Tarball installiert statt aus dem Release in der npm-Registry, das veraltet ist und bekannte Sicherheitshinweise aufweist. Siehe https://docs.sheetjs.com/docs/getting-started/installation/nodejs/ für die aktuelle Installationsanleitung des Upstream-Projekts.

## Dokumentation

Im [Bijou-Repository](https://github.com/flyingrobots/bijou) findest du die vollständige Dokumentationsübersicht, den Architekturleitfaden und das Designsystem.
