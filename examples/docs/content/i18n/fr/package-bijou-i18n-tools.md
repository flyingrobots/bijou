---
summary: "Outillage de localisation indépendant du fournisseur pour l'échange, la détection des traductions obsolètes et la compilation des catalogues."
---
# @flyingrobots/bijou-i18n-tools

Outillage de flux de travail et de rédaction pour la localisation de Bijou.

`@flyingrobots/bijou-i18n-tools` fournit :

- des types de catalogues de rédaction
- la détection des traductions obsolètes par hachage de la source
- des lignes tabulaires d'export/import indépendantes du fournisseur
- l'export/import de classeurs adaptés aux feuilles de calcul
- la sérialisation et l'analyse de feuilles CSV/TSV
- l'import/export CSV/TSV de tables de chaînes source
- la génération de catalogues du runtime par locale à partir de tables de chaînes
- l'export/import de bundles de catalogues sérialisables
- la sérialisation et l'analyse de bundles JSON
- des ports d'adaptateurs de services asynchrones indépendants du fournisseur pour l'échange de classeurs et de bundles
- l'encodage/décodage typé des valeurs pour les chaînes, les données et les références
- la validation et la normalisation des références
- la compilation en catalogues du runtime `@flyingrobots/bijou-i18n`
- des utilitaires de pseudo-localisation

Ce paquet est volontairement indépendant du fournisseur. Des adaptateurs pour le système de fichiers, XLSX ou des services peuvent s'appuyer dessus sans polluer l'API centrale de l'outillage.

## Flux de travail des tables de chaînes

Utilisez les utilitaires de tables de chaînes lorsqu'un seul fichier CSV/TSV
versionné doit servir de source de traduction et que le runtime doit charger une
seule locale sélectionnée à la fois :

```typescript
import {
  parseStringTable,
  runtimeCatalogsForLocaleFromStringTable,
} from '@flyingrobots/bijou-i18n-tools';

const table = parseStringTable(csv, 'csv');
const catalogs = runtimeCatalogsForLocaleFromStringTable(table, 'fr');
```

Les catalogues du runtime générés n'incluent que les valeurs de la locale
sélectionnée. Les chaînes source restent dans la table de chaînes et dans le
catalogue généré de la locale source. Les traductions des autres locales restent
dans la table source et ne sont pas embarquées dans le contenu du runtime. Pour
une locale cible, seules les traductions dont le `status` vaut `current` sont
incluses ; les lignes `stale` et `missing` sont laissées de côté, et le runtime
utilise donc le repli pour elles.

Une table de chaînes a une ligne par entrée et par locale, avec les colonnes
`namespace`, `id`, `kind`, `sourceLocale`, `sourceValueKind`, `sourceValue`,
`locale`, `valueKind`, `value`, `status` et `description`. Les cellules de valeur
sont encodées avec `encodeExchangeValue()` (voir plus bas).

| Fonction | Rôle |
| --- | --- |
| `parseStringTable(input, format)`, `serializeStringTable(table, format)` | Lire et écrire une table de chaînes en `'csv'` ou `'tsv'`. |
| `stringTableFromDelimitedSheet(sheet)` | Valider une feuille analysée comme table de chaînes ; lève une exception si une colonne manque. |
| `exportStringTable(catalogs, locales)` | Une ligne par entrée pour la locale source et chaque locale listée. |
| `authoringCatalogsFromStringTable(table)` | Catalogues de rédaction à partir d'une table de chaînes. |
| `runtimeCatalogsForLocaleFromStringTable(table, locale)` | Catalogues du runtime pour une locale. |
| `runtimeCatalogsByLocaleFromStringTable(table)` | Catalogues du runtime pour chaque locale de la table, indexés par locale. |

## Catalogues de rédaction

Un `AuthoringCatalog` contient des entrées avec une `sourceValue`, une
`description` facultative et une table `translations` qui associe chaque locale à
`{ value, sourceHash, status }`, où `status` vaut `current`, `stale` ou
`missing`.

| Fonction | Rôle |
| --- | --- |
| `hashSourceValue(value)` | Un hachage FNV-1a stable d'une valeur source, indépendant de l'ordre des clés d'objet. |
| `markStaleTranslations(catalogs)` | Passe chaque traduction à `current` lorsque son `sourceHash` correspond au hachage de la valeur source, sinon à `stale`. |
| `exportTranslationRows(catalogs, locale)` | Une `TranslationRow` par entrée qui demande du travail pour `locale` : absente ou pas `current`. |
| `importTranslationRows(catalogs, rows)` | Réécrit chaque ligne qui a une `translatedValue` comme traduction `current`. |
| `compileCatalogs(catalogs)` | Catalogues du runtime `@flyingrobots/bijou-i18n` avec la valeur de chaque locale. Lève une exception sur une cible `ref()` absente ou cyclique. |
| `pseudoLocalize(value)` | Accentue les lettres et entoure le texte de `[¡¡ … ~~~ !!]`, sans modifier les noms `{placeholder}`. |
| `ref(key)` | Réexporté depuis `@flyingrobots/bijou-i18n`. |

## Formats d'échange

| Fonction | Rôle |
| --- | --- |
| `exportTranslationWorkbook(catalogs, locale)`, `importTranslationWorkbook(workbook)` | Un `ExchangeWorkbook` version 1 avec une seule feuille, `translations-<locale>`, construit à partir de `exportTranslationRows()` ; et le retour vers les lignes. |
| `exportCatalogBundle(catalogs)`, `importCatalogBundle(bundle)` | Un `CatalogBundle` version 1 qui sérialise des catalogues de rédaction entiers ; et le retour. |
| `serializeCatalogBundleJson(bundle)`, `parseCatalogBundleJson(input)` | Texte JSON d'un bundle. L'analyse valide la forme et lève une exception sur une entrée mal formée. |
| `serializeExchangeSheet(sheet, format)`, `parseExchangeSheet(name, input, format)` | Une feuille de classeur en CSV ou TSV. |
| `serializeDelimitedSheet(sheet, format)`, `parseDelimitedSheet(input, format)` | CSV ou TSV générique avec une ligne d'en-tête. Les cellules contenant le délimiteur, un guillemet ou un saut de ligne sont mises entre guillemets. |
| `encodeExchangeValue(value)`, `decodeExchangeValue(encoded)` | Une valeur sous la forme `{ kind, payload }`, où `kind` vaut `string`, `number`, `boolean`, `null`, `object`, `array` ou `reference`. |

Une feuille de classeur de traduction a les colonnes `namespace`, `id`, `kind`,
`sourceLocale`, `targetLocale`, `status`, `sourceHash`, `description`,
`sourceValueKind`, `sourceValue`, `translatedValueKind` et `translatedValue`.

## Adaptateurs de services

Les flux de travail adossés à des services peuvent utiliser les ports
d'adaptateurs asynchrones intégrés sans introduire les détails des services
distants dans le core de l'outillage. Un adaptateur a `pull()` et
`push(snapshot)`, où un instantané est `{ value, revision? }`.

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

`pullTranslationWorkbookFromService(adapter)` renvoie l'instantané et ses lignes
de traduction. `pushCatalogBundleToService(adapter, catalogs, snapshot?)` et
`pullCatalogBundleFromService(adapter)` font de même pour les bundles de
catalogues.

Les clients concrets pour Google Sheets ou d'autres services distants doivent
vivre en dehors de ce paquet et implémenter le contrat d'adaptateur par-dessus
les formes d'échange de classeurs ou de bundles existantes.

## Documentation

Consultez le [dépôt Bijou](https://github.com/flyingrobots/bijou) pour la carte complète de la documentation, le guide d'architecture et le design system.
