# Bijou

![Reel principal de Bijou: el título de Bijou, el raytracer del laboratorio de render, un panel en vivo, un componente en cuatro modos de salida, DOGFOOD cambiando de inglés a español, guidedFlow() y explainability(), la gramática de gráficos, cambios de tema y el comando de instalación](assets/recordings/hero.webp)

[English](README.md) · [Français](README.fr.md) · Español · [Deutsch](README.de.md)

Crea aplicaciones de terminal en TypeScript, desde una pequeña CLI hasta un banco de trabajo a pantalla completa.

[Lee el libro didáctico](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [Archivo de diseño](docs/book/bijou-archive.pdf) · [Lee el libro completo de documentación de Bijou](docs/book/bijou-designs.pdf)

![DOGFOOD en Ghostty, con el explorador de componentes, la superposición de rendimiento y un gráfico braille](assets/screenshots/dogfood-components.png)

DOGFOOD está hecho con Bijou: un explorador de componentes, documentación en vivo y un lugar donde probar diseños y temas. Son capturas reales de Ghostty; [consulta Theme Lab y los ajustes](assets/screenshots/README.md).

![La Biblioteca de componentes recorriendo todas las diapositivas: el título, cada diapositiva de sección, cada componente con sus pestañas de variantes y la diapositiva final](assets/recordings/components.webp)

La Biblioteca de componentes muestra cada componente de Bijou en una diapositiva, con sus variantes y su salida en cada modo. Ejecútala con `npm run components`.

## Prueba Bijou

Usa Node.js 20.19 o posterior en la rama 20, o Node.js 22.12 o posterior, y npm, y luego ejecuta la aplicación que se muestra arriba:

```sh
git clone https://github.com/flyingrobots/bijou.git
cd bijou
npm ci
npm run build
npm run dogfood
```

Pulsa **Enter** en la pantalla de título. Explora con las teclas de flecha y **Tab**, abre los ajustes con **F2** y sal con **q** o **Ctrl-C**.

Para un primer ejemplo más pequeño, ejecuta `npm run hello` o `npm run counter`.

Para probar Bijou sin instalar nada, abre la
[galería de demos](https://flyingrobots.github.io/bijou/gallery.html) en el navegador:
DOGFOOD, el banco de resistencia y las [demos fun](https://flyingrobots.github.io/bijou/gallery.html?app=fun)
se ejecutan allí sobre un canvas. GitHub Pages la publica desde `main` (consulta
[`examples/web-gpu`](examples/web-gpu/README.md#published-site)).

## Crea tu propia aplicación

Crea un proyecto inicial con el generador publicado:

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm install
npm run dev
```

Sigue el **[tutorial de Job Monitor](https://github.com/flyingrobots/bijou-job-monitor)** para crear, probar y publicar una aplicación completa junto con el libro didáctico. Para una app mínima y una guía de paquetes, consulta [Crea tu primera aplicación Bijou](docs/guides/getting-started.md).

## Características

- **Componentes:** prompts, formularios, tablas, árboles, gráficos y Blocks reutilizables.
- **Diseños de aplicación:** paneles, pestañas, cajones, superposiciones y paletas de comandos.
- **Estado de aplicación tipado:** modelo, actualización y vista, con comandos para los efectos.
- **Movimiento y tipografía:** resortes, transiciones, degradados y fuentes raster.
- **Temas y localización:** tokens de color semánticos, temas oscuros y claros, y herramientas de traducción.
- **Salida para distintos entornos:** terminales interactivas, pipes y texto accesible.

## Novedades de v8.0.0

Fuentes Markdown configurables, un título animado de DOGFOOD, temas oscuros y claros inspirados en el libro, anulaciones de tema más amplias y un comportamiento corregido de `NO_COLOR`. Prueba la demo de tipografía con:

```sh
npm run markdown-font -- examples/markdown-font/sample.md --configure
```

También en esta versión: diseño de derecha a izquierda para `breadcrumb()`, `progressBar()`, `stepper()`, `paginator()`, `tree()`, `enumeratedList()`, `accordion()` y los títulos de caja; la paleta Sapphire Noir de `BIJOU_DARK` y `BIJOU_LIGHT`, con funciones de color perceptual; DOGFOOD en francés, español y alemán; la Biblioteca de componentes en diapositivas (`npm run components`); demos animadas (`npm run fun`); y `SurfacePresenter`, una interfaz para hosts que no son terminales, que [`examples/web-gpu`](examples/web-gpu/README.md) muestra en un navegador.

La versión 8.0.0 está preparada en `main` y aún no se ha publicado en npm, donde la última versión es la 7.2.0; el generador de arriba instala la última versión publicada. Consulta el [registro de cambios](docs/CHANGELOG.md) para ver los detalles de la versión y los cambios de compatibilidad.

## Plataformas compatibles

Bijou se desarrolla en macOS y Linux y se verifica en Linux, con Node.js 20 y 22.
La CI ejecuta la suite de pruebas completa en Linux para ambas versiones. Las pruebas
locales también se ejecutan en contenedores Linux, así que el comportamiento en macOS
no se verifica por separado.

> [!NOTE]
> **Windows no es compatible por ahora.** Nada verifica Bijou en Windows:
> el trabajo de CI que ejecutaba un conjunto acotado de pruebas en contenedores nativos de Windows
> se desactivó el 2026-11-24, porque su worker se quedaba sin almacenamiento antes de que empezara
> ninguna prueba, así que fallaba en cada ejecución y no demostraba nada
> ([flyingrobots/bijou#788](https://github.com/flyingrobots/bijou/issues/788)).
> Puede que Bijou funcione en Windows, en Windows Terminal o con WSL, pero no está
> probado. La compatibilidad con Windows volverá cuando vuelva ese trabajo.

## Sigue explorando

[Documentación](docs/README.md) · [Guía de aplicación](docs/guides/getting-started.md) · [Guía para colaboradores](docs/development.md) · [Issues](https://github.com/flyingrobots/bijou/issues) · [Licencia](LICENSE)
