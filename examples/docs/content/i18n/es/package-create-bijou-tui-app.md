---
title: "create-bijou-tui-app"
summary: "El generador para arrancar un proyecto de app TUI de Bijou listo para ejecutarse."
---

# `create-bijou-tui-app`

Genera una nueva app TUI de Bijou con valores predeterminados completos.

## Función del paquete

- **Plantilla canónica** — las apps generadas apuntan a la ruta actual `@flyingrobots/bijou-tui` + `@flyingrobots/bijou-tui-app` en lugar de una ruta antigua de plantilla de shell.
- **Solo API pública** — la app generada usa las API públicas de los paquetes para que pueda servir como canario downstream de actualizaciones reales.
- **Valores predeterminados alineados con la versión** — el proyecto generado sigue la misma división shell/runtime descrita en la documentación raíz y en la guía de migración.

## Uso

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm run dev
```

La app generada también se puede ejecutar directamente con:

```sh
npx tsx src/main.ts
```

## Qué genera

El generador escribe cinco archivos:

| Archivo | Contenido |
| --- | --- |
| `src/main.ts` | Punto de entrada que llama a `createTuiAppSkeleton()` y lo arranca con `run(..., { mouse: true })` |
| `package.json` | Paquete privado de módulos ES con el nombre del directorio de destino. Scripts: `dev` (`tsx src/main.ts`), `build` (`tsc -p tsconfig.json`), `start` (`node dist/main.js`). Dependencias `@flyingrobots/bijou`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui` y `@flyingrobots/bijou-tui-app` en `latest`; dependencias de desarrollo `@types/node`, `tsx` y `typescript`. |
| `tsconfig.json` | Configuración `NodeNext` estricta de `src/` a `dist/` |
| `README.md` | Explica los patrones de shell que modela la plantilla |
| `.gitignore` | `node_modules` y `dist` |

El nombre del paquete es el nombre base del directorio de destino en minúsculas, con
los caracteres distintos de `a-z`, `0-9`, `.`, `_` y `-` sustituidos por `-`.

## Argumentos y opciones

`create-bijou-tui-app [directory] [options]`

- `directory`: directorio de destino, relativo al directorio actual. Predeterminado:
  `bijou-tui-app`. Solo se acepta uno. El directorio se crea si no
  existe.
- `-h`, `--help`: muestra el uso
- `-y`, `--yes`, `--force`: permite escribir en un directorio de destino que no está vacío.
  Un directorio que solo contiene `.git` o `.DS_Store` cuenta como vacío.
- `--install`: ejecuta la instalación de dependencias (predeterminado)
- `--no-install`: omite la instalación de dependencias

Una opción desconocida o un segundo directorio imprime el error y el uso, y
termina con el código de estado 1.

El gestor de paquetes sale de la variable de entorno `npm_config_user_agent`
que definen `npm`, `pnpm`, `yarn` y `bun`: `pnpm`, `yarn` o `bun`
cuando el agente nombra uno, y `npm` en otro caso. El generador ejecuta la
instalación de ese gestor en el nuevo directorio y después imprime los pasos siguientes.

## API programática

El punto de entrada del paquete exporta las funciones que hay detrás de la CLI:

| Exportación | Comportamiento |
| --- | --- |
| `parseArgs(argv): ParsedArgs` | Analiza los argumentos anteriores en `{ targetDirArg, install, force, help }`. Lanza un error ante una opción desconocida o un segundo directorio. |
| `scaffoldProject(options?): ScaffoldResult` | Escribe los archivos y, salvo que `install` sea `false`, instala las dependencias. Opciones: `targetDir`, `cwd` (predeterminado `process.cwd()`), `install` (predeterminado `true`), `packageManager` (predeterminado: el detectado), `force` (predeterminado `false`). Devuelve `{ targetDir, packageName, packageManager, installed }` con un `targetDir` absoluto. |
| `createTemplateFiles(packageName)` | Devuelve el contenido de los archivos generados indexado por ruta relativa. |
| `resolveTarget(targetDir, cwd)` | Devuelve `{ targetDir, absTargetDir, packageName }`. |
| `detectPackageManager(env?)` | Devuelve `'npm'`, `'pnpm'`, `'yarn'` o `'bun'`. |
| `usage()` | Devuelve el texto de ayuda. |
| `DEFAULT_TARGET_DIR` | `'bijou-tui-app'`. |

Tipos: `PackageManager`, `ParsedArgs`, `ScaffoldOptions`, `ScaffoldResult`.

## Probar este generador localmente (desde este monorepo)

Desde la raíz del repositorio:

```sh
# Run scaffolder unit tests (in the sealed Docker runner; see docs/guides/sealed-tests.md)
npm run test:run -- packages/create-bijou-tui-app/src/index.test.ts packages/create-bijou-tui-app/src/cli.part01.test.ts packages/create-bijou-tui-app/src/cli.part02.test.ts

# Validate the stock generated scaffold end-to-end from packed local tarballs
npm run smoke:canaries

# Generate a scaffold by hand to look at it (manual, not a validation step;
# the sealed commands above are the validation)
TMP="$(mktemp -d /tmp/bijou-scaffold-XXXXXX)"
TARGET="$TMP/my-app"
npx tsx packages/create-bijou-tui-app/src/cli.ts "$TARGET" --no-install
find "$TARGET" -maxdepth 2 -type f | sort

# Run the generated app
cd "$TARGET"
npm install
npm run dev
```

La ejecución smoke de canarios es la comprobación downstream más sólida: genera la plantilla estándar, reescribe solo las especificaciones de dependencias de Bijou para apuntar a tarballs locales, compila la app y maneja el shell publicado mediante cambios de pestaña, apertura y cierre del cajón, redimensionados y flujos de confirmación de salida bajo una PTY.

## Función en el sistema de diseño

La app generada tiene opiniones propias de forma intencionada:
- las pestañas modelan destinos de igual nivel
- el cajón modela trabajo lateral complementario
- la página dividida modela comparación e inspección
- el modal modela confirmaciones bloqueantes

Usa este generador cuando quieras una plantilla de shell real, no solo un arranque vacío de `run(app)`.

Para las opciones y teclas del shell generado, consulta el
[README de `@flyingrobots/bijou-tui-app`](../bijou-tui-app/README.md). Para las
notas de actualización, consulta la
[Registro de cambios de 8.0.0](https://github.com/flyingrobots/bijou/blob/main/docs/CHANGELOG.md#800---2026-12-03). Los
registros históricos [Migrating To Bijou v4.0.0 (R47)](../../docs/book/bijou-designs.pdf#page=322)
y [ARCHITECTURE (R5)](../../docs/book/bijou-designs.pdf#page=141) aportan
contexto más antiguo.

## Documentación

Consulta el [repositorio de Bijou](https://github.com/flyingrobots/bijou) para el mapa completo de la documentación, la guía de arquitectura y el sistema de diseño.
