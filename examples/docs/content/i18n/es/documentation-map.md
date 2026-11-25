---
---

# Documentación de Bijou

| Surface | Función |
| :--- | :--- |
| [README del proyecto](../README.md) | Puerta de entrada pública |
| [Libro didáctico](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) | Construir y probar el monitor de trabajos |
| [Archivo de diseño](./book/bijou-archive.pdf) | Registros de diseño históricos |
| [Edición completa](./book/bijou-designs.pdf) | Colección didáctica e histórica congelada |

[Lee el libro didáctico](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf), usa el
[Archivo de diseño](./book/bijou-archive.pdf) o
[lee el libro completo](./book/bijou-designs.pdf).
Consulta las [fuentes LaTeX y los detalles de la edición](./book/README.md).

El libro didáctico sigue a un monitor de trabajos a lo largo de cinco Partes: por qué Bijou, la construcción
de la aplicación, la comprensión de su maquinaria, cómo hacerla fiable, y su publicación
y mantenimiento. Incluye material de referencia práctico y el atlas de componentes.

El archivo preserva 426 guías, principios, registros de diseño,
notas de versión, auditorías y retrospectivas como apéndices históricos. Sus afirmaciones
y estados originales no se han reclasificado como garantías de la implementación actual.
La edición completa preserva la publicación combinada del 20 de octubre de 2026. El libro
didáctico vivo y sus fuentes LaTeX pertenecen ahora al repositorio del monitor de trabajos.
Los archivos Markdown fuente individuales siguen eliminados;
su texto exacto y sus hashes se conservan en el corpus congelado para DOGFOOD y las comprobaciones.

Traducciones: el libro didáctico (unos 13.600 tokens léxicos, 106 páginas) es
la primera edición que se traducirá. Las fuentes traducidas previstas vivirán
en el repositorio del monitor de trabajos,
bajo `book/locales/<locale>/`, con las mismas rutas relativas que los archivos en inglés,
y se compilarán como `bijou-book.<locale>.pdf` cuando llegue la compilación por idioma
([#618](https://github.com/flyingrobots/bijou/issues/618)).
La edición completa y el archivo
siguen solo en inglés, y los hashes fijados del inglés no cambian. Consulta
[DL-036](./design/DL-036-book-translation-edition.md).

Para obtener un extracto acotado de una fuente, ejecuta desde la raíz del repositorio:

```bash
node --import tsx scripts/read-documentation.ts docs/ARCHITECTURE.md 1 80
```

Los argumentos son la ruta original, la primera línea y el límite de líneas (máximo 250).
`npm run docs:inventory` lista los documentos operativos conservados y los artefactos del libro.

Empieza por el Prefacio y la página de versión del libro didáctico. Cada Parte didáctica
tiene una introducción y un resultado de aprendizaje concreto. Los siete talleres usan el
[repositorio complementario publicado](https://github.com/flyingrobots/bijou-job-monitor) independiente,
fijado a Bijou 7.2.0 en la edición `book-v2`. Cinco etapas de construcción independientes, diffs
reales del código fuente y un solucionario explicado de los ejercicios respaldan los talleres. El recorrido
con una persona real está preparado; el usuario organizará un lector que no conozca el material.
El glosario y el buscador de temas facilitan la consulta práctica.

## Primeros pasos

- [Crea tu primera aplicación Bijou](./guides/getting-started.md): aplicación mínima, paquetes, layouts y controles de DOGFOOD.
- [Tutorial del monitor de trabajos](https://github.com/flyingrobots/bijou-job-monitor): una aplicación completa y el libro didáctico.
- [Desarrollar Bijou](./development.md): cadena de herramientas, pruebas, localización y flujo de contribución.
- [Ejecuta las pruebas en una copia desechable de Docker](./guides/sealed-tests.md): aislamiento por copia, ejecución sin conexión y recibos de validación.
- [Tutorial de aplicación con marco](./guides/framed-app-tutorial.md): páginas, paneles, overlays y la paleta de comandos con `createFramedApp()`.
- [Visualización de datos declarativa](./guides/declarative-data-viz.md): escalas, marcas, `plotSurface()` y `BrailleCanvas`.

## Ejemplos

Cada directorio bajo `examples/` es una aplicación ejecutable con su propio README. El
[inventario de ejemplos](../examples/README.md) recoge la mayoría; empieza por
estos:

- [hello](../examples/hello/README.md) (`npm run hello`) y
  [counter](../examples/counter/README.md) (`npm run counter`): las aplicaciones más pequeñas.
- [app-frame](../examples/app-frame/README.md) (`npm run app-frame`): un shell con marco.
- [Biblioteca de componentes](../examples/components/README.md) (`npm run components`):
  cada componente, una diapositiva cada vez.
- [hero](../examples/hero/README.md) (`npm run hero`): el reel del README y su grabador.
- [fun](../examples/fun/README.md) (`npm run fun`): demos animadas.
- [plot](../examples/plot/README.md) (`npm run plot`, `npm run btop`): visualización de datos.
- [markdown-font](../examples/markdown-font/README.md) (`npm run markdown-font`): tipografía Markdown rasterizada.
- [image-viewer](../examples/image-viewer/README.md) (`npm run img`): imágenes como arte de glifos.
- [perf-gradient](../examples/perf-gradient/README.md) (`npm run perf`): una prueba de estrés del renderizador.
- [web-gpu](../examples/web-gpu/README.md) (`npm run web-gpu`): aplicaciones de ejemplo en un navegador.
- [grid-layout](../examples/grid-layout/README.md) y
  [enumerated-list](../examples/enumerated-list/README.md): referencias de un solo componente.

## Referencias operativas actuales

- [Últimas funciones en DOGFOOD](../examples/docs/content/guides-latest-features.md)
- [Guía del paquete MCP](../examples/docs/content/package-mcp.md)
- [Puerta de entrada del proyecto](../README.md)
- [Acuerdos para agentes](../AGENTS.md)
- [Vocabulario de diseño](./topics/design-vocabulary.md): términos canónicos, campos de familias de componentes y estilo de redacción
- [Costura del renderizador de navegador para `ui-scene-ir/1`](./topics/ui-scene-browser/README.md): correspondencia de elementos, rechazos, recibo y [plan de pruebas](./topics/ui-scene-browser/test-plan.md)
- [Testigo de paridad entre terminal y navegador para `ui-scene-ir/1`](./topics/ui-scene-parity/README.md): hechos iguales, diferencias con nombre, rechazos, límites y [plan de pruebas](./topics/ui-scene-parity/test-plan.md)
- [Contrato de aplicación de escena semántica](./topics/semantic-scene-app/README.md): proyección de `ui-scene-ir/1`, despacho de acciones, diagnósticos y [plan de pruebas](./topics/semantic-scene-app/test-plan.md)
- [Adaptador de host de navegador](./topics/bijou-web/README.md): los contratos de puertos de `@flyingrobots/bijou-web`, rechazos y [plan de pruebas](./topics/bijou-web/test-plan.md)
- [Escaparate Web GPU](./topics/web-gpu-showcase/README.md): aplicaciones de ejemplo sobre los presentadores WebGPU, WebGL2 y Canvas 2D de Geordi en un navegador, la Biblioteca de componentes y la aplicación hero, la galería de demos (DOGFOOD, banco de resistencia, demos fun), el HUD, los paquetes de Geordi fijados y [plan de pruebas](./topics/web-gpu-showcase/test-plan.md)
- [Host DOM](./topics/bijou-web-dom/README.md): correspondencia de elementos de `mountBijouDom()`, parcheo por claves, eventos, foco de respaldo, sincronización de tema y [plan de pruebas](./topics/bijou-web-dom/test-plan.md)
- [Ancho de texto de Asia oriental](./topics/text-width/README.md): anchos de celda, la política estrecha para Ambiguous, ajuste de línea, truncado, tablas, defectos conocidos y [plan de pruebas](./topics/text-width/test-plan.md)
- [Demos de bijou-fun](./topics/fun-demos/README.md): el contrato tipado de demos, el shell, las demos (`npm run fun`), la entrada en la galería del navegador y [plan de pruebas](./topics/fun-demos/test-plan.md)
- Glosarios de traducción ([francés](./topics/glossary.fr.md), [español](./topics/glossary.es.md), [alemán](./topics/glossary.de.md)): una traducción por término de Bijou, forma de tratamiento y tipografía; decisión en [DL-035](./design/DL-035-translation-glossary.md)
- [Estándares de código TypeScript](./typescript-code-standards.editors-edition.md)
- [Excepciones y deuda de Code Dojo](./code-dojo-exceptions.md)
- [Trinquete de ciclos de importación en tiempo de ejecución](./topics/runtime-import-cycles/README.md): el grafo de importaciones en tiempo de ejecución, el inventario de SCC, la regla de mantener o reducir y [plan de pruebas](./topics/runtime-import-cycles/test-plan.md)
- [Registro de cambios](./CHANGELOG.md)
- [Biblioteca de componentes](../examples/components/README.md): cada componente, una diapositiva cada vez, en cada modo de salida
- [DOGFOOD](../examples/docs/README.md): la aplicación de documentación, en inglés, francés, español y alemán
- [Skill de Bijou para agentes de programación](../.claude/skills/bijou/SKILL.md): cómo crear aplicaciones Bijou, elegir componentes, aplicar temas, animar y probar
- [Reproducción del testigo de producto de V8](./releases/8.0.0/product-witness-replay.md)
- [Paquete de aceptación estable de V8](./releases/8.0.0/stable-acceptance.md)

Los issues y milestones de GitHub definen el alcance actual. Las propuestas históricas del libro
conservan su estado original. La migración a Linear todavía requiere un equipo conectado.

`npm run release:readiness -- --milestone v8.0.0` requiere un paquete de publicación
vivo en `docs/releases/8.0.0/stable-acceptance.md` o en la ruta heredada `README.md`
de ese directorio. Un paquete archivado sigue disponible para lectura histórica,
pero no puede satisfacer la comprobación actual de evidencias de publicación. El informe indica
el paquete vivo que encontró; su presencia no sustituye la revisión de sus evidencias.

DOGFOOD marca sus artículos respaldados por el archivo como referencias históricas. Su guía viva
Latest Features cubre el trabajo posterior en fuentes, tipografía, animación y temas;
los README de los paquetes y los ejemplos ejecutables ofrecen los contratos actuales detallados.

Las rutas de los documentos de publicación usan la línea de versión: `8.0.0-alpha.1`, `8.0.0-beta.12`,
`8.0.0-rc.1` y la estable `8.0.0` comparten `docs/releases/8.0.0/`. El milestone de
preparación es `v8.0.0`; DOGFOOD usa el mismo directorio para sus guías de versión.
Las versiones preliminares conservan su versión exacta en el contenido del documento, sin duplicar
el directorio. Los documentos históricos preservados siguen accesibles mediante el
comando de lectura acotada anterior.
