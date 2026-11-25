---
title: "Novedades de v8.0.0"
summary: "La historia detallada de la versión para la línea 8.0.0."
---
# Novedades de Bijou 8.0.0

Estado: preparada en `main`, aún sin etiquetar ni publicar. El
[paquete de aceptación estable](./stable-acceptance.md) registra qué controles de versión quedan pendientes.
`8.0.0-rc.1` es la última versión publicada.

Todos los paquetes del espacio de trabajo pasan juntos a `8.0.0`. Lee la
[guía de migración](./migration-guide.md) antes de actualizar desde `7.2.0` o desde la versión candidata.

## Dos cambios de comportamiento

### `NO_COLOR` no es una capacidad

`detectOutputMode()` ya no consulta `NO_COLOR`. La variable pide que no haya
color; nunca pidió que no hubiera interfaz. Antes, quien tenía `NO_COLOR=1` en
el perfil del shell perdía la TUI: cada componente se reducía a su forma de un
solo fotograma y la confirmación de salida dejaba de preguntar. Ahora obtiene una TUI
monocroma. El color no cambia: `NO_COLOR` sigue dando `theme.noColor === true` y
salida sin estilos.

### Una clave de estado desconocida ya no parece cancelada

`ctx.status('typo')` recurría a `status.muted`, que lleva `strikethrough` en cada
preset incluido, así que una clave mal escrita tachaba su texto. Ahora recurre a
`semantic.muted`, que solo atenúa.

## `extendTheme()` llega a todos los grupos de tokens

`border` y `semantic` se suman a `status`, `ui`, `gradient` y `surface`. Los
presets incluidos reutilizan un color entre grupos; quien solo sobrescribía
`status` conservaba ese color en encabezados, cursores y bordes.

## Temas y color

- **Sapphire Noir.** `BIJOU_DARK` y `BIJOU_LIGHT` se generan a partir de un
  sistema de referencia anclado en el tono. Grafito y hielo dominan el modo
  oscuro; porcelana cálida y tinta zafiro, el claro. Foco, advertencia,
  información, éxito y error siguen distinguiéndose en truecolor, ANSI-256 y
  ANSI-16. Los presets vívidos heredados no cambian.
- **Color perceptual.** `@flyingrobots/bijou` exporta conversiones entre sRGB,
  OKLAB y OKLCH, ayudas de gama, distancia OKLAB, interpolación de tono y
  `createSapphireReferencePalette()`.
- **Procedencia de temas.** Los presets basados en reglas conservan sus
  definiciones al renombrarse, y los grafos de tokens informan de dependientes
  directos y transitivos. Theme Lab explica la regla, el ganador, los candidatos
  descartados y el contraste de un token.
- **Conflictos de atajos.** `findKeyBindingConflicts()` y
  `describeKeyBindingConflict()` de `@flyingrobots/bijou-tui` informan de los
  atajos que reclaman la misma tecla.

## Diseño de derecha a izquierda

`BijouContext` y `createBijou()` aceptan `direction: 'ltr' | 'rtl'`.
`resolveDirection()`, `mirrorsLayout()` y las ayudas de glifos asignan bordes
lógicos y glifos direccionales. Estos componentes se reflejan en la salida
`interactive` y `static`: `breadcrumb()`, `progressBar()`, `stepper()`,
`paginator()`, `tree()`, `enumeratedList()`, `accordion()` y los títulos de borde
de `box()` y `headerBox()`. `pipe` y `accessible` mantienen el orden lógico, y la
salida de izquierda a derecha no cambia.

## Anfitriones que no son terminales

- `SurfacePresenter` de `@flyingrobots/bijou-tui` permite que `run()` entregue
  fotogramas a un anfitrión en lugar de escribir bytes de terminal
  (`RunOptions.presenter`).
- `SemanticSceneApp` proyecta el modelo de una app en una escena `ui-scene-ir/1`
  y asigna las acciones declaradas a mensajes.
- `@flyingrobots/bijou` reduce escenas `ui-scene-ir/1` a un árbol de elementos de
  navegador (`lowerUiSceneToBrowser()`) y compara la reducción de terminal con la
  de navegador (`witnessUiSceneParity()`).
- `@flyingrobots/bijou-web` ofrece `createWebContext()`, `mountBijouCanvas()`
  (WebGPU, WebGL2 o canvas 2D), `mountBijouDom()` y `createWebInteractiveIO()`. Es
  un paquete del espacio de trabajo y **no se publica en npm** con 8.0.0.
- `examples/web-gpu` es una página de muestra con galería que monta DOGFOOD, la
  Biblioteca de componentes, la app hero, el banco de resistencia y las demos fun. Una
  suite de navegador la ejecuta en Chrome.

## Texto y fuentes

`@flyingrobots/bijou-tui` exporta fuentes ráster inmutables, maquetación de texto
por punto de código y renderizado de fuente a Surface. `npm run markdown-font`
dibuja los encabezados de Markdown con fuentes reales, y la demo tipográfica fija
fuente y tamaño por elemento.

## DOGFOOD y la Biblioteca de componentes

- DOGFOOD abre con un título V8 que hace rodar glifos Jacquard 12 alrededor de un
  cilindro, con datos de versión legibles en cada modo inferior.
- DOGFOOD usa por defecto un par de temas a juego con el libro, con modos de
  shell oscuro y claro.
- DOGFOOD está traducido al francés, al español y al alemán. Las traducciones las
  redactaron agentes y esperan la revisión de hablantes nativos.
- Las páginas de documentación tienen un cajón contextual (`i`) con metadatos de
  variantes y guías.
- La Biblioteca de componentes (`npm run components`) es una presentación: una
  diapositiva por sección seguida de sus componentes, cada uno con pestañas de
  variantes, pestañas de modo de salida y la guía de su familia.
- `npm run audit:components` comprueba el ajuste y el contraste de cada variante
  en cada modo de salida y tema de shell.
- La familia Guided flows documenta `guidedFlow()`.

## Paquetes y dependencias

- La validación de MCP usa Zod 4. Los nombres de herramientas, los campos de
  entrada y los modos de salida no cambian; la redacción de los errores de
  validación puede variar.
- Se elevaron los mínimos del SDK de MCP, de `@hono/node-server` y de otras
  dependencias de ejecución. La auditoría de ejecución no informa de hallazgos en
  ninguna gravedad.
- Los tipos de opciones publicados indican `| undefined` donde quien llama lo
  pasa, de modo que el código compilado con `exactOptionalPropertyTypes` supera la
  comprobación de tipos.

## Plataformas

Bijou se desarrolla en macOS y Linux y se verifica en Linux, con Node.js 20 y 22;
las pruebas locales también se ejecutan en contenedores Linux, así que macOS no
se verifica por separado. Windows no
está soportado por ahora: su línea de CI está desactivada
([#788](https://github.com/flyingrobots/bijou/issues/788)).

## Lista completa

[`docs/CHANGELOG.md`](../../CHANGELOG.md) recoge cada cambio, incluida la entrada de `8.0.0-rc.1`.
