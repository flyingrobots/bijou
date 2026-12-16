---
summary: "Adaptadores del sistema de archivos de Node para flujos de intercambio de localización y archivos de paquetes de catálogos."
---

# @flyingrobots/bijou-i18n-tools-node

Utilidades del sistema de archivos de Node para los flujos de intercambio de localización de Bijou.

`@flyingrobots/bijou-i18n-tools-node` se basa en `@flyingrobots/bijou-i18n-tools` y ofrece:

- lectura y escritura de archivos de hojas de intercambio CSV/TSV
- lectura y escritura de archivos CSV/TSV de tablas de cadenas fuente
- generación de archivos JSON de catálogos de runtime por locale
- carga de un único directorio de locale seleccionado con archivos JSON de catálogos de runtime
- lectura y escritura de archivos JSON de paquetes de catálogos
- lectura y escritura de directorios de libros de trabajo con un manifiesto versionado
- inferencia de formato por extensión para `.csv`, `.tsv` y `.json`
- un adaptador de carga de paquetes de catálogos de Node para `@flyingrobots/bijou-i18n`

Este paquete mantiene intencionadamente las cuestiones de Node y de archivos fuera del paquete puro `@flyingrobots/bijou-i18n-tools`.

## Cargador de runtime

`createCatalogBundleFileLoader()` convierte archivos de paquetes indexados por locale en un
cargador de runtime para `createI18nRuntimeAsync()`:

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

Así Bijou dispone de una vía integrada de carga de archivos en Node sin acoplar
directamente el runtime del núcleo a las API del sistema de archivos.

Para catálogos de runtime generados por locale, usa el cargador de directorios:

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

El cargador lee solo `./i18n/catalogs/fr/*.json` para el locale seleccionado.
Para el comportamiento de respaldo en producción, pasa `./i18n/catalogs/en/*.json` como
`fallbackCatalogs` explícitos en las mismas opciones del runtime y deja que el cargador de directorios
se encargue solo del locale activo seleccionado:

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

`createCatalogBundleFileLoader()` lee el paquete en `resolvePath(locale)`
y lo compila con `compileCatalogs()`, de modo que el resultado lleva todos los locales
que contiene el paquete.

## Utilidades de archivos

Una ruta de hoja o de tabla de cadenas debe terminar en `.csv` o `.tsv` salvo que pases
`format`; una ruta de paquete debe terminar en `.json`. Cualquier otra extensión lanza un error.
Las funciones de escritura crean los directorios padre que falten.

| Función | Propósito |
| --- | --- |
| `readStringTableFile(path, format?)`, `readStringTableFileSync(path, format?)`, `writeStringTableFile(path, table, format?)` | Leen o escriben una tabla de cadenas fuente. |
| `writeRuntimeCatalogFiles(dir, table)`, `writeRuntimeCatalogFilesSync(dir, table)` | Escriben `dir/<locale>/<namespace>.json` para cada locale de una tabla de cadenas. El espacio de nombres se codifica como URI en el nombre del archivo. |
| `readRuntimeCatalogFilesForLocale(dir, locale)`, `readRuntimeCatalogFilesForLocaleSync(dir, locale)` | Leen todos los archivos `.json` de `dir/<locale>`, por orden de nombre de archivo. |
| `readExchangeSheetFile(path, format?)`, `writeExchangeSheetFile(path, sheet, format?)` | Leen o escriben una hoja del libro de trabajo. Al leer, la hoja toma el nombre del archivo. |
| `readCatalogBundleFile(path)`, `writeCatalogBundleFile(path, bundle)` | Leen o escriben un paquete de catálogos como JSON. |
| `writeExchangeWorkbookDirectory(dir, workbook, format)`, `readExchangeWorkbookDirectory(dir)` | Escriben cada hoja como archivo CSV o TSV más un manifiesto de la versión 1, `workbook.json` (`WorkbookDirectoryManifest`: `version`, `format` y `sheets` de `{ name, fileName }`); y lo vuelven a leer. La lectura lanza un error cuando falta el manifiesto o no es válido. |

## Documentación

Consulta el [repositorio de Bijou](https://github.com/flyingrobots/bijou) para ver el mapa completo de la documentación, la guía de arquitectura y el sistema de diseño.
