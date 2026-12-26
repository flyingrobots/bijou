---
title: "Novedades de v8.1.0"
summary: "La versión preliminar corrige la cuadrícula Canvas2D en pantallas HiDPI."
---
# Novedades de Bijou 8.1.0

**8.1.0-alpha.2 es una versión preliminar.** La versión estable sigue siendo 8.0.0.

En 805 × 410 píxeles CSS con celdas de 10 × 20 píxeles CSS, el presentador
Canvas2D integrado muestra 80 columnas y 20 filas. Al duplicar la densidad
de píxeles se duplican el ancho y el alto del búfer. La cuadrícula y la
zona del puntero de 800 × 400 píxeles CSS permanecen iguales.

La unidad depende del presentador activo, incluso tras un cambio automático.
Los presentadores de atlas conservan los píxeles físicos. La pantalla de
error sigue visible al cambiar de motor. Si un controlador de cambio de
tamaño lanza una excepción durante el cambio, se liberan ambos presentadores.

Canvas2D ahora dibuja el subrayado y el tachado en los espacios. El cursor de subrayado sigue visible sobre un espacio.
