---
title: "bijou-i18n-tools-xlsx"
summary: "Adaptadores de libros XLSX para el intercambio de localización basado en hojas de cálculo."
---

# @flyingrobots/bijou-i18n-tools-xlsx

Adaptadores de libros XLSX para los flujos de intercambio de localización de Bijou.

`@flyingrobots/bijou-i18n-tools-xlsx` se basa en `@flyingrobots/bijou-i18n-tools` y proporciona:

- serialización de `ExchangeWorkbook` -> bytes XLSX
- análisis de bytes XLSX de vuelta a `ExchangeWorkbook`
- validación explícita de los encabezados del libro de traducción
- orden de las hojas conservado en ambas direcciones

Este paquete mantiene intencionadamente la lógica del proveedor de hojas de cálculo fuera del paquete puro `@flyingrobots/bijou-i18n-tools`.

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

- `serializeExchangeWorkbookXlsx(workbook)` devuelve los bytes XLSX como un
  `Uint8Array`. Cada hoja se convierte en una hoja de cálculo con las `columns` de la hoja como
  fila de encabezado.
- `parseExchangeWorkbookXlsx(input)` acepta un `Uint8Array` o un `ArrayBuffer` y
  devuelve un `ExchangeWorkbook` de la versión 1. Cada hoja de cálculo debe tener una fila de
  encabezado, sin encabezados vacíos ni duplicados, que incluya las doce columnas
  del libro de traducción (`namespace`, `id`, `kind`, `sourceLocale`,
  `targetLocale`, `status`, `sourceHash`, `description`, `sourceValueKind`,
  `sourceValue`, `translatedValueKind`, `translatedValue`); si no, lanza
  un error. Las celdas se leen como su texto con formato, y las celdas vacías como `''`.

En el ejemplo, `catalogs` representa tus catálogos de autoría.

Nota sobre dependencias:
Desde el 2026-04-02, `xlsx` se instala desde el tarball oficial del CDN de SheetJS en lugar de la versión del registro de npm, que está desactualizada y tiene avisos de seguridad conocidos. Consulta https://docs.sheetjs.com/docs/getting-started/installation/nodejs/ para ver la guía de instalación upstream actual.

## Documentación

Consulta el [repositorio de Bijou](https://github.com/flyingrobots/bijou) para ver el mapa completo de la documentación, la guía de arquitectura y el sistema de diseño.
