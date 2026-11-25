# Migrating to Bijou 8.0.0

Status: prepared on `main`, not yet tagged or published. Until it is, the
published candidate is `8.0.0-rc.1`.

```bash
npm install @flyingrobots/bijou@8.0.0 \
            @flyingrobots/bijou-node@8.0.0 \
            @flyingrobots/bijou-tui@8.0.0
```

All workspace packages are versioned in lock-step. Mixing `8.0.0` packages with
`7.x` or `8.0.0-rc.1` packages is unsupported.

Two changes are breaking, both from
[DX-052](https://github.com/flyingrobots/bijou/issues/518). Most applications need
no code change, but both change what an application does in situations you may
not have tested. The default palettes also changed; see section 4.

## 1. `NO_COLOR` no longer forces `'pipe'` mode

`detectOutputMode()` no longer inspects `NO_COLOR`. The detection order is:

```text
BIJOU_ACCESSIBLE=1  -> 'accessible'
TERM=dumb           -> 'pipe'
!stdout.isTTY       -> 'pipe'
CI                  -> 'static'
stdout.isTTY        -> 'interactive'
```

`NO_COLOR` is still read by `createBijou()`, `createNodeContext()` and
`isNoColor()`. With it set you get `theme.noColor === true`, `ink()` returning
`undefined`, and unstyled text. An interactive session still emits cursor
movement and screen updates; `NO_COLOR` suppresses colour and style escapes only.

**If you relied on `NO_COLOR` for single-frame output**, use what is accurate:

```ts
// The terminal cannot do cursor addressing:
TERM=dumb

// You are capturing output: redirect stdout. A non-TTY stdout yields 'pipe'.

// Force it from inside the app:
const ctx = { ...createBijou(ports), mode: 'pipe' as const };
```

**If you wrote your own detector to work around this**, you can delete it. Check
that it does not also encode something you still want.

## 2. An unknown status key resolves to `semantic.muted`

`ctx.status(key)` and `ResolvedTheme.inkStatus(key)` fall back to
`semantic.muted` instead of `status.muted` when `key` is not in the theme.
`status.muted` carries `['dim', 'strikethrough']` in every shipped preset, so a
typo used to render as cancelled text.

In the shipped presets the two tokens share a hex, so the only visible difference
is that the strikethrough is gone. If a custom theme gives them different
colours, an unknown key now takes the `semantic.muted` colour.
`ctx.status('muted')` itself is unchanged.

## 3. Additive: `extendTheme()` reaches all six token groups

`border` and `semantic` join `status`, `ui`, `gradient` and `surface`. Both are
overridable but not extensible, because `Theme` fixes their key sets.

```ts
const theme = extendTheme(BIJOU_DARK, {
  status: { guarded: tv('#4cc9c3') },
  border: { primary: tv('#75798d') },
  semantic: { accent: tv('#d6c5ff') },
});
```

If you override `status`, check `ui` and `border` too. The presets alias one
colour across groups, so a status override can leave headings the same colour as
a warning. `doctorTheme(myTheme, { maxColorReuse: 2 })` reports reuse and
contrast.

## 4. The default palettes changed

`BIJOU_DARK` and `BIJOU_LIGHT` now compile from the Sapphire Noir reference
system. Token names are unchanged; their colours are not. If you snapshot
styled output, compare colours against a preset, or derive a theme from the
default preset's hex values, refresh those expectations. The legacy vivid
presets are unchanged.

## 5. MCP validation messages

`@flyingrobots/bijou-mcp` validates with Zod 4. Tool names, input fields and
output modes are unchanged. If you match on validation error text, the wording
may differ.

## 6. `exactOptionalPropertyTypes`

Published option and record types now state `| undefined` where callers pass
`undefined` explicitly. Code compiled with `exactOptionalPropertyTypes` that
needed casts or workarounds can drop them. Nothing else needs to change.

## Not in this release

`@flyingrobots/bijou-web` is a workspace package and is not published to npm in
8.0.0. Windows is not supported at present
([#788](https://github.com/flyingrobots/bijou/issues/788)).
