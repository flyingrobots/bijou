---
title: "bijou-i18n-tools"
summary: "Herramientas de localización neutrales respecto al proveedor para intercambio, detección de obsolescencia y compilación de catálogos."
---

# @flyingrobots/bijou-i18n-tools

Herramientas de flujo de trabajo y autoría para la localización de Bijou.

`@flyingrobots/bijou-i18n-tools` proporciona:

- tipos de catálogo de autoría
- detección de obsolescencia por hash de origen
- filas tabulares de exportación/importación neutrales respecto al proveedor
- exportación/importación de libros aptos para hojas de cálculo
- serialización y análisis de hojas CSV/TSV
- importación/exportación CSV/TSV de tablas de cadenas de origen
- generación de catálogos de runtime por idioma a partir de tablas de cadenas
- exportación/importación de paquetes de catálogos serializables
- serialización y análisis de paquetes JSON
- puertos de adaptadores de servicio asíncronos neutrales respecto al proveedor para el intercambio de libros y paquetes
- codificación/decodificación de valores tipados para cadenas, datos y referencias
- validación y normalización de referencias
- compilación a catálogos de runtime de `@flyingrobots/bijou-i18n`
- helpers de pseudolocalización

Este paquete es intencionadamente neutral respecto al proveedor. Los adaptadores de sistema de archivos, XLSX o respaldados por servicios pueden apoyarse en él sin contaminar la API central de las herramientas.

## Flujo de trabajo con tablas de cadenas

Usa los helpers de tablas de cadenas cuando un único archivo CSV/TSV confirmado deba ser la
fuente de traducción y el runtime deba cargar un solo idioma seleccionado a la vez:

```typescript
import {
  parseStringTable,
  runtimeCatalogsForLocaleFromStringTable,
} from '@flyingrobots/bijou-i18n-tools';

const table = parseStringTable(csv, 'csv');
const catalogs = runtimeCatalogsForLocaleFromStringTable(table, 'fr');
```

Los catálogos de runtime generados incluyen solo los valores del idioma seleccionado. Las cadenas
de origen permanecen en la tabla de cadenas y en el catálogo generado del idioma de origen.
Las traducciones de otros idiomas se quedan en la tabla de origen y no viajan en la
carga del runtime. Para un idioma de destino solo se incluyen las traducciones cuyo `status` es
`current`; las filas `stale` y `missing` se omiten, así que el runtime
recurre al respaldo para ellas.

Una tabla de cadenas tiene una fila por entrada e idioma, con las columnas `namespace`,
`id`, `kind`, `sourceLocale`, `sourceValueKind`, `sourceValue`, `locale`,
`valueKind`, `value`, `status` y `description`. Las celdas de valor se codifican con
`encodeExchangeValue()` (ver más abajo).

| Función | Propósito |
| --- | --- |
| `parseStringTable(input, format)`, `serializeStringTable(table, format)` | Leen y escriben una tabla de cadenas como `'csv'` o `'tsv'`. |
| `stringTableFromDelimitedSheet(sheet)` | Valida una hoja analizada como tabla de cadenas; lanza un error cuando falta una columna. |
| `exportStringTable(catalogs, locales)` | Una fila por entrada para el idioma de origen y cada idioma indicado. |
| `authoringCatalogsFromStringTable(table)` | Catálogos de autoría a partir de una tabla de cadenas. |
| `runtimeCatalogsForLocaleFromStringTable(table, locale)` | Catálogos de runtime para un idioma. |
| `runtimeCatalogsByLocaleFromStringTable(table)` | Catálogos de runtime para cada idioma de la tabla, indexados por idioma. |

## Catálogos de autoría

Un `AuthoringCatalog` contiene entradas con un `sourceValue`, una
`description` opcional y un mapa `translations` de idioma a
`{ value, sourceHash, status }`, donde `status` es `current`, `stale` o
`missing`.

| Función | Propósito |
| --- | --- |
| `hashSourceValue(value)` | Un hash FNV-1a estable de un valor de origen, independiente del orden de las claves del objeto. |
| `markStaleTranslations(catalogs)` | Marca cada traducción como `current` cuando su `sourceHash` coincide con el hash del valor de origen, y como `stale` en caso contrario. |
| `exportTranslationRows(catalogs, locale)` | Un `TranslationRow` por cada entrada que necesita trabajo para `locale`: ausente o no `current`. |
| `importTranslationRows(catalogs, rows)` | Escribe de vuelta cada fila que tiene un `translatedValue` como traducción `current`. |
| `compileCatalogs(catalogs)` | Catálogos de runtime de `@flyingrobots/bijou-i18n` con el valor de cada idioma. Lanza un error ante un destino de `ref()` ausente o cíclico. |
| `pseudoLocalize(value)` | Acentúa las letras y envuelve el texto en `[¡¡ … ~~~ !!]`, sin cambiar los nombres de `{placeholder}`. |
| `ref(key)` | Reexportado desde `@flyingrobots/bijou-i18n`. |

## Formatos de intercambio

| Función | Propósito |
| --- | --- |
| `exportTranslationWorkbook(catalogs, locale)`, `importTranslationWorkbook(workbook)` | Un `ExchangeWorkbook` de la versión 1 con una hoja, `translations-<locale>`, construida a partir de `exportTranslationRows()`; y de vuelta a filas. |
| `exportCatalogBundle(catalogs)`, `importCatalogBundle(bundle)` | Un `CatalogBundle` de la versión 1 que serializa catálogos de autoría completos; y de vuelta. |
| `serializeCatalogBundleJson(bundle)`, `parseCatalogBundleJson(input)` | Texto JSON del paquete. El análisis valida la forma y lanza un error ante una entrada mal formada. |
| `serializeExchangeSheet(sheet, format)`, `parseExchangeSheet(name, input, format)` | Una hoja del libro como CSV o TSV. |
| `serializeDelimitedSheet(sheet, format)`, `parseDelimitedSheet(input, format)` | CSV o TSV genérico con una fila de encabezado. Las celdas que contienen el delimitador, una comilla o un salto de línea van entre comillas. |
| `encodeExchangeValue(value)`, `decodeExchangeValue(encoded)` | Un valor como `{ kind, payload }`, donde `kind` es `string`, `number`, `boolean`, `null`, `object`, `array` o `reference`. |

Una hoja de libro de traducción tiene las columnas `namespace`, `id`, `kind`,
`sourceLocale`, `targetLocale`, `status`, `sourceHash`, `description`,
`sourceValueKind`, `sourceValue`, `translatedValueKind` y `translatedValue`.

## Adaptadores de servicio

Los flujos respaldados por servicios pueden usar los puertos de adaptadores asíncronos integrados sin
arrastrar detalles del servicio remoto al núcleo de las herramientas. Un adaptador tiene
`pull()` y `push(snapshot)`, donde una instantánea es `{ value, revision? }`.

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

`pullTranslationWorkbookFromService(adapter)` devuelve la instantánea y sus
filas de traducción. `pushCatalogBundleToService(adapter, catalogs, snapshot?)`
y `pullCatalogBundleFromService(adapter)` hacen lo mismo con los paquetes de catálogos.

Los clientes concretos de Google Sheets u otros servicios remotos deben vivir fuera de este
paquete e implementar el contrato del adaptador sobre las formas existentes de intercambio de libros o
paquetes.

## Documentación

Consulta el [repositorio de Bijou](https://github.com/flyingrobots/bijou) para ver el mapa completo de la documentación, la guía de arquitectura y el sistema de diseño.
