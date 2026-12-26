---
title: "Migrar a v8.1.0"
summary: "Comprueba el tamaño de celda y el cambio de presentador."
---
# Migrar a Bijou 8.1.0

**8.1.0-alpha.2 es una versión preliminar.** Usa la misma versión para
todos los paquetes de Bijou. Para despliegues estables, conserva 8.0.0.

1. Asigna a `cellPx` los valores CSS de `cellWidth` y `cellHeight` en
   `createCanvas2dPresenter()`. Elimina el escalado adicional por densidad de píxeles.
2. Un presentador propio que use píxeles CSS debe devolver `cellUnits: 'css'`.
   Si se omite, los presentadores de atlas conservan los píxeles físicos.
3. Comprueba la última celda visible y el puntero con densidades 1 y 2.
   Repite la prueba tras cambiar el tamaño y el motor de renderizado.
4. Gestiona los errores de `switchBackend()` y `done`. Si un controlador
   lanza una excepción durante el cambio, vuelve a montar la vista.
5. Comprueba que el cursor de subrayado siga visible sobre un espacio.
