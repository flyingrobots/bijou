---
summary: "Anbieterneutrale Lokalisierungswerkzeuge für Austausch, Erkennung veralteter Einträge und Katalogkompilierung."
---

# @flyingrobots/bijou-i18n-tools

Workflow- und Autorenwerkzeuge für die Lokalisierung mit Bijou.

`@flyingrobots/bijou-i18n-tools` bietet:

- Typen für Autorenkataloge
- Erkennung veralteter Einträge über Quell-Hashes
- anbieterneutrale tabellarische Export-/Importzeilen
- tabellenfreundlichen Arbeitsmappen-Export/-Import
- Serialisierung und Parsen von CSV/TSV-Tabellen
- CSV/TSV-Import/-Export von Quell-String-Tabellen
- Generierung von Laufzeitkatalogen pro Locale aus String-Tabellen
- serialisierbaren Export/Import von Katalog-Bundles
- Serialisierung und Parsen von JSON-Bundles
- anbieterneutrale asynchrone Service-Adapter-Ports für den Austausch von Arbeitsmappen und Bundles
- typisierte Wertkodierung/-dekodierung für Strings, Daten und Referenzen
- Validierung und Normalisierung von Referenzen
- Kompilierung in Laufzeitkataloge von `@flyingrobots/bijou-i18n`
- Helfer für Pseudo-Lokalisierung

Dieses Paket ist bewusst anbieterneutral. Dateisystem-, XLSX- oder servicegestützte Adapter können darauf aufsetzen, ohne die Kern-API der Werkzeuge zu verunreinigen.

## Workflow mit String-Tabellen

Verwende die String-Tabellen-Helfer, wenn eine eingecheckte CSV/TSV-Datei die
Übersetzungsquelle sein soll und die Laufzeit jeweils eine ausgewählte Locale laden soll:

```typescript
import {
  parseStringTable,
  runtimeCatalogsForLocaleFromStringTable,
} from '@flyingrobots/bijou-i18n-tools';

const table = parseStringTable(csv, 'csv');
const catalogs = runtimeCatalogsForLocaleFromStringTable(table, 'fr');
```

Die generierten Laufzeitkataloge enthalten nur die Werte der ausgewählten Locale. Quell-
Strings bleiben in der String-Tabelle und im generierten Katalog der Quell-Locale.
Übersetzungen anderer Locales bleiben in der Quelltabelle und reisen nicht in der
Laufzeit-Nutzlast mit. Für eine Ziel-Locale werden nur Übersetzungen mit dem
`status` `current` aufgenommen; Zeilen mit `stale` und `missing` bleiben
draußen, sodass die Laufzeit für sie auf den Fallback zurückgreift.

Eine String-Tabelle hat eine Zeile pro Eintrag und Locale, mit den Spalten
`namespace`, `id`, `kind`, `sourceLocale`, `sourceValueKind`, `sourceValue`,
`locale`, `valueKind`, `value`, `status` und `description`. Wertzellen werden mit
`encodeExchangeValue()` kodiert (siehe unten).

| Funktion | Zweck |
| --- | --- |
| `parseStringTable(input, format)`, `serializeStringTable(table, format)` | Liest und schreibt eine String-Tabelle als `'csv'` oder `'tsv'`. |
| `stringTableFromDelimitedSheet(sheet)` | Validiert ein geparstes Blatt als String-Tabelle; wirft, wenn eine Spalte fehlt. |
| `exportStringTable(catalogs, locales)` | Eine Zeile pro Eintrag für die Quell-Locale und jede aufgeführte Locale. |
| `authoringCatalogsFromStringTable(table)` | Autorenkataloge aus einer String-Tabelle. |
| `runtimeCatalogsForLocaleFromStringTable(table, locale)` | Laufzeitkataloge für eine Locale. |
| `runtimeCatalogsByLocaleFromStringTable(table)` | Laufzeitkataloge für jede Locale der Tabelle, nach Locale geschlüsselt. |

## Autorenkataloge

Ein `AuthoringCatalog` enthält Einträge mit einem `sourceValue`, einer optionalen
`description` und einer `translations`-Map von der Locale auf
`{ value, sourceHash, status }`, wobei `status` `current`, `stale` oder
`missing` ist.

| Funktion | Zweck |
| --- | --- |
| `hashSourceValue(value)` | Ein stabiler FNV-1a-Hash eines Quellwerts, unabhängig von der Reihenfolge der Objektschlüssel. |
| `markStaleTranslations(catalogs)` | Setzt jede Übersetzung auf `current`, wenn ihr `sourceHash` zum Hash des Quellwerts passt, sonst auf `stale`. |
| `exportTranslationRows(catalogs, locale)` | Eine `TranslationRow` pro Eintrag, der für `locale` Arbeit braucht: fehlend oder nicht `current`. |
| `importTranslationRows(catalogs, rows)` | Schreibt jede Zeile mit einem `translatedValue` als `current`-Übersetzung zurück. |
| `compileCatalogs(catalogs)` | Laufzeitkataloge von `@flyingrobots/bijou-i18n` mit den Werten aller Locales. Wirft bei einem fehlenden oder zyklischen `ref()`-Ziel. |
| `pseudoLocalize(value)` | Versieht Buchstaben mit Akzenten und umschließt den Text mit `[¡¡ … ~~~ !!]`; `{placeholder}`-Namen bleiben unverändert. |
| `ref(key)` | Aus `@flyingrobots/bijou-i18n` re-exportiert. |

## Austauschformate

| Funktion | Zweck |
| --- | --- |
| `exportTranslationWorkbook(catalogs, locale)`, `importTranslationWorkbook(workbook)` | Ein `ExchangeWorkbook` in Version 1 mit einem Blatt, `translations-<locale>`, aufgebaut aus `exportTranslationRows()`; und zurück in Zeilen. |
| `exportCatalogBundle(catalogs)`, `importCatalogBundle(bundle)` | Ein `CatalogBundle` in Version 1, das ganze Autorenkataloge serialisiert; und zurück. |
| `serializeCatalogBundleJson(bundle)`, `parseCatalogBundleJson(input)` | Bundle-JSON als Text. Das Parsen validiert die Form und wirft bei fehlerhafter Eingabe. |
| `serializeExchangeSheet(sheet, format)`, `parseExchangeSheet(name, input, format)` | Ein Arbeitsmappenblatt als CSV oder TSV. |
| `serializeDelimitedSheet(sheet, format)`, `parseDelimitedSheet(input, format)` | Allgemeines CSV oder TSV mit Kopfzeile. Zellen, die das Trennzeichen, ein Anführungszeichen oder einen Zeilenumbruch enthalten, werden in Anführungszeichen gesetzt. |
| `encodeExchangeValue(value)`, `decodeExchangeValue(encoded)` | Ein Wert als `{ kind, payload }`, wobei `kind` `string`, `number`, `boolean`, `null`, `object`, `array` oder `reference` ist. |

Ein Blatt einer Übersetzungsarbeitsmappe hat die Spalten `namespace`, `id`,
`kind`, `sourceLocale`, `targetLocale`, `status`, `sourceHash`, `description`,
`sourceValueKind`, `sourceValue`, `translatedValueKind` und `translatedValue`.

## Service-Adapter

Servicegestützte Workflows können die eingebauten asynchronen Adapter-Ports nutzen, ohne
Details entfernter Dienste in den Werkzeugkern zu ziehen. Ein Adapter hat
`pull()` und `push(snapshot)`, wobei ein Snapshot `{ value, revision? }` ist.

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

`pullTranslationWorkbookFromService(adapter)` gibt den Snapshot und seine
Übersetzungszeilen zurück. `pushCatalogBundleToService(adapter, catalogs, snapshot?)`
und `pullCatalogBundleFromService(adapter)` tun dasselbe für Katalog-Bundles.

Konkrete Clients für Google Sheets oder andere entfernte Dienste sollten außerhalb dieses
Pakets leben und den Adapter-Vertrag auf Basis der vorhandenen Austauschformen für
Arbeitsmappen oder Bundles implementieren.

## Dokumentation

Im [Bijou-Repository](https://github.com/flyingrobots/bijou) findest du die vollständige Dokumentationsübersicht, den Architekturleitfaden und das Designsystem.
