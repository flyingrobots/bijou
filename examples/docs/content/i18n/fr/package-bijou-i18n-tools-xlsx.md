---
summary: "Adaptateurs de classeurs XLSX pour l'échange de localisation piloté par feuilles de calcul."
---
# @flyingrobots/bijou-i18n-tools-xlsx

Adaptateurs de classeurs XLSX pour les flux d'échange de localisation de Bijou.

`@flyingrobots/bijou-i18n-tools-xlsx` s'appuie sur `@flyingrobots/bijou-i18n-tools` et fournit :

- la sérialisation `ExchangeWorkbook` -> octets XLSX
- l'analyse des octets XLSX vers `ExchangeWorkbook`
- la validation explicite des en-têtes des classeurs de traduction
- l'ordre des feuilles préservé dans les deux sens

Ce paquet tient volontairement la logique propre aux fournisseurs de feuilles de calcul à l'écart du paquet pur `@flyingrobots/bijou-i18n-tools`.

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

- `serializeExchangeWorkbookXlsx(workbook)` renvoie les octets XLSX sous forme de
  `Uint8Array`. Chaque feuille devient une feuille de calcul dont la ligne
  d'en-tête reprend les `columns` de la feuille.
- `parseExchangeWorkbookXlsx(input)` accepte un `Uint8Array` ou un `ArrayBuffer`
  et renvoie un `ExchangeWorkbook` version 1. Chaque feuille de calcul doit avoir
  une ligne d'en-tête sans en-tête vide ni en double, qui inclut les douze
  colonnes du classeur de traduction (`namespace`, `id`, `kind`, `sourceLocale`,
  `targetLocale`, `status`, `sourceHash`, `description`, `sourceValueKind`,
  `sourceValue`, `translatedValueKind`, `translatedValue`) ; sinon, la fonction
  lève une exception. Les cellules sont lues sous forme de texte formaté, et les
  cellules vides comme `''`.

Dans l'exemple, `catalogs` représente vos catalogues de rédaction.

Note sur les dépendances :
Depuis le 2026-04-02, `xlsx` est installé depuis l'archive tarball officielle du CDN SheetJS plutôt que depuis la version du registre npm, qui est obsolète et fait l'objet d'avis de sécurité connus. Voir https://docs.sheetjs.com/docs/getting-started/installation/nodejs/ pour les instructions d'installation amont actuelles.

## Documentation

Consultez le [dépôt Bijou](https://github.com/flyingrobots/bijou) pour la carte complète de la documentation, le guide d'architecture et le design system.
