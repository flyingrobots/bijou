---
title: "Guía de migración v8.0.0"
summary: "Guía de migración para la actualización a 8.0.0."
---
# Migrar a Bijou 8.0.0

Estado: preparada en `main`, aún sin etiquetar ni publicar. Hasta entonces, la
candidata publicada es `8.0.0-rc.1`.

```bash
npm install @flyingrobots/bijou@8.0.0 \
            @flyingrobots/bijou-node@8.0.0 \
            @flyingrobots/bijou-tui@8.0.0
```

Todos los paquetes del espacio de trabajo se versionan a la vez. No se admite
mezclar paquetes `8.0.0` con paquetes `7.x` u `8.0.0-rc.1`.

Dos cambios rompen la compatibilidad, ambos de
[DX-052](https://github.com/flyingrobots/bijou/issues/518). La mayoría de las
aplicaciones no necesita cambiar código, pero los dos cambian lo que hace una
aplicación en situaciones que quizá no has probado. Las paletas por defecto
también cambiaron; consulta la sección 4.

## 1. `NO_COLOR` ya no fuerza el modo `'pipe'`

`detectOutputMode()` ya no consulta `NO_COLOR`. El orden de detección es:

```text
BIJOU_ACCESSIBLE=1  -> 'accessible'
TERM=dumb           -> 'pipe'
!stdout.isTTY       -> 'pipe'
CI                  -> 'static'
stdout.isTTY        -> 'interactive'
```

`createBijou()`, `createNodeContext()` e `isNoColor()` siguen leyendo `NO_COLOR`.
Con la variable definida obtienes `theme.noColor === true`, `ink()` devuelve
`undefined` y el texto sale sin estilos. Una sesión interactiva sigue emitiendo
movimientos de cursor y actualizaciones de pantalla; `NO_COLOR` solo suprime los
escapes de color y estilo.

**Si dependías de `NO_COLOR` para obtener salida de un solo fotograma**, usa lo
que corresponda:

```ts
// El terminal no admite direccionamiento del cursor:
TERM=dumb

// Estás capturando la salida: redirige stdout. Un stdout sin TTY da 'pipe'.

// Forzarlo desde la app:
const ctx = { ...createBijou(ports), mode: 'pipe' as const };
```

**Si escribiste tu propio detector para sortear esto**, puedes borrarlo.
Comprueba que no codifique también algo que todavía quieras.

## 2. Una clave de estado desconocida se resuelve a `semantic.muted`

`ctx.status(key)` y `ResolvedTheme.inkStatus(key)` recurren a `semantic.muted` en
lugar de `status.muted` cuando `key` no está en el tema. `status.muted` lleva
`['dim', 'strikethrough']` en cada preset incluido, así que una errata se veía
como texto cancelado.

En los presets incluidos los dos tokens comparten hex, de modo que la única
diferencia visible es que desaparece el tachado. Si un tema propio les da colores
distintos, una clave desconocida toma ahora el color de `semantic.muted`.
`ctx.status('muted')` no cambia.

## 3. Ampliación: `extendTheme()` llega a los seis grupos de tokens

`border` y `semantic` se suman a `status`, `ui`, `gradient` y `surface`. Ambos se
pueden sobrescribir pero no ampliar, porque `Theme` fija sus conjuntos de claves.

```ts
const theme = extendTheme(BIJOU_DARK, {
  status: { guarded: tv('#4cc9c3') },
  border: { primary: tv('#75798d') },
  semantic: { accent: tv('#d6c5ff') },
});
```

Si sobrescribes `status`, revisa también `ui` y `border`. Los presets reutilizan
un color entre grupos, así que tras sobrescribir los estados los encabezados
pueden quedar del mismo color que una advertencia.
`doctorTheme(myTheme, { maxColorReuse: 2 })` informa de la reutilización y el
contraste.

## 4. Las paletas por defecto cambiaron

`BIJOU_DARK` y `BIJOU_LIGHT` se generan ahora a partir del sistema de referencia
Sapphire Noir. Los nombres de los tokens no cambian; sus colores sí. Si guardas
instantáneas de salida con estilos, comparas colores con un preset o derivas un
tema de los valores hex del preset por defecto, actualiza esas expectativas. Los
presets vívidos heredados no cambian.

## 5. Mensajes de validación de MCP

`@flyingrobots/bijou-mcp` valida con Zod 4. Los nombres de herramientas, los
campos de entrada y los modos de salida no cambian. Si comparas el texto de los
errores de validación, la redacción puede variar.

## 6. `exactOptionalPropertyTypes`

Los tipos de opciones y registros publicados indican ahora `| undefined` donde
quien llama pasa `undefined` de forma explícita. El código compilado con
`exactOptionalPropertyTypes` que necesitaba conversiones o rodeos puede
eliminarlos. No hace falta cambiar nada más.

## Fuera de esta versión

`@flyingrobots/bijou-web` es un paquete del espacio de trabajo y no se publica en
npm con 8.0.0. Windows no está soportado por ahora
([#788](https://github.com/flyingrobots/bijou/issues/788)).
