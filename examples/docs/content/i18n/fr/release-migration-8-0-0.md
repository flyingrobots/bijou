---
title: "Guide de migration v8.0.0"
summary: "Conseils de migration pour la mise à niveau vers 8.0.0."
---
# Migrer vers Bijou 8.0.0

État : préparée sur `main`, pas encore étiquetée ni publiée. D’ici là, la
candidate publiée est `8.0.0-rc.1`.

```bash
npm install @flyingrobots/bijou@8.0.0 \
            @flyingrobots/bijou-node@8.0.0 \
            @flyingrobots/bijou-tui@8.0.0
```

Tous les paquets de l’espace de travail sont versionnés ensemble. Mélanger des
paquets `8.0.0` avec des paquets `7.x` ou `8.0.0-rc.1` n’est pas pris en charge.

Deux changements sont incompatibles, tous deux issus de
[DX-052](https://github.com/flyingrobots/bijou/issues/518). La
plupart des applications n’ont rien à modifier dans leur code, mais les deux
changent ce que fait une application dans des situations que vous n’avez
peut-être pas testées. Les palettes par défaut ont aussi changé ; voir la
section 4.

## 1. `NO_COLOR` n’impose plus le mode `'pipe'`

`detectOutputMode()` ne consulte plus `NO_COLOR`. L’ordre de détection est :

```text
BIJOU_ACCESSIBLE=1  -> 'accessible'
TERM=dumb           -> 'pipe'
!stdout.isTTY       -> 'pipe'
CI                  -> 'static'
stdout.isTTY        -> 'interactive'
```

`createBijou()`, `createNodeContext()` et `isNoColor()` lisent toujours
`NO_COLOR`. Quand elle est définie, `theme.noColor === true`, `ink()` renvoie
`undefined` et le texte reste sans style. Une session interactive émet toujours
des déplacements de curseur et des mises à jour d’écran ; `NO_COLOR` ne supprime
que les séquences de couleur et de style.

**Si vous comptiez sur `NO_COLOR` pour une sortie en une seule image**,
utilisez ce qui correspond :

```ts
// Le terminal ne gère pas l’adressage du curseur :
TERM=dumb

// Vous capturez la sortie : redirigez stdout. Un stdout sans TTY donne 'pipe'.

// L’imposer depuis l’app :
const ctx = { ...createBijou(ports), mode: 'pipe' as const };
```

**Si vous avez écrit votre propre détecteur pour contourner ce comportement**,
vous pouvez le supprimer. Vérifiez qu’il ne code pas aussi autre chose que vous
voulez garder.

## 2. Une clé d’état inconnue se résout en `semantic.muted`

`ctx.status(key)` et `ResolvedTheme.inkStatus(key)` se rabattent sur
`semantic.muted` au lieu de `status.muted` quand `key` n’est pas dans le thème.
`status.muted` porte `['dim', 'strikethrough']` dans chaque preset fourni : une
faute de frappe s’affichait donc comme un texte annulé.

Dans les presets fournis, les deux tokens partagent la même valeur hex ; seule
la disparition du barré est visible. Si un thème personnalisé leur donne des
couleurs différentes, une clé inconnue prend désormais la couleur de
`semantic.muted`. `ctx.status('muted')` ne change pas.

## 3. Ajout : `extendTheme()` atteint les six groupes de tokens

`border` et `semantic` rejoignent `status`, `ui`, `gradient` et `surface`. Les deux
peuvent être surchargés mais pas étendus, car `Theme` fixe leurs ensembles de
clés.

```ts
const theme = extendTheme(BIJOU_DARK, {
  status: { guarded: tv('#4cc9c3') },
  border: { primary: tv('#75798d') },
  semantic: { accent: tv('#d6c5ff') },
});
```

Si vous surchargez `status`, vérifiez aussi `ui` et `border`. Les presets
réutilisent une couleur d’un groupe à l’autre : après une surcharge des états,
les titres peuvent garder la couleur d’un avertissement.
`doctorTheme(myTheme, { maxColorReuse: 2 })` signale la réutilisation et le
contraste.

## 4. Les palettes par défaut ont changé

`BIJOU_DARK` et `BIJOU_LIGHT` sont désormais générés à partir du système de
référence Sapphire Noir. Les noms des tokens restent ; leurs couleurs changent.
Si vous figez la sortie stylée dans des instantanés, comparez des couleurs à un
preset ou dérivez un thème des valeurs hex du preset par défaut, mettez ces
attentes à jour. Les anciens presets vifs ne changent pas.

## 5. Messages de validation MCP

`@flyingrobots/bijou-mcp` valide avec Zod 4. Les noms d’outils, les champs
d’entrée et les modes de sortie ne changent pas. Si vous comparez le texte des
erreurs de validation, la formulation peut varier.

## 6. `exactOptionalPropertyTypes`

Les types d’options et d’enregistrements publiés indiquent désormais
`| undefined` là où l’appelant passe `undefined` explicitement. Le code compilé
avec `exactOptionalPropertyTypes` qui avait besoin de conversions ou de
contournements peut les retirer. Rien d’autre n’est à changer.

## Hors de cette version

`@flyingrobots/bijou-web` est un paquet de l’espace de travail, non publié sur
npm avec 8.0.0. Windows n’est pas pris en charge pour l’instant
([#788](https://github.com/flyingrobots/bijou/issues/788)).
