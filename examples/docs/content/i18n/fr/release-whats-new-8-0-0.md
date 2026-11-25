---
title: "Nouveautés de la v8.0.0"
summary: "Le récit détaillé de la version pour la ligne 8.0.0."
---
# Nouveautés de Bijou 8.0.0

État : préparée sur `main`, pas encore étiquetée ni publiée. Le [dossier
d’acceptation stable](./stable-acceptance.md) indique quelles étapes de publication restent ouvertes.
`8.0.0-rc.1` est la dernière version publiée.

Tous les paquets de l’espace de travail passent ensemble à `8.0.0`. Lisez le
[guide de migration](./migration-guide.md) avant de mettre à niveau depuis `7.2.0` ou depuis la version
candidate.

## Deux changements de comportement

### `NO_COLOR` n’est pas une capacité

`detectOutputMode()` ne consulte plus `NO_COLOR`. La variable demande l’absence
de couleur ; elle n’a jamais demandé l’absence d’interface. Auparavant, avec
`NO_COLOR=1` dans le profil du shell, on perdait la TUI : chaque composant
passait à sa forme en une seule image, et la confirmation de sortie ne demandait
plus rien. On obtient désormais une TUI monochrome. La couleur ne change pas :
`NO_COLOR` donne toujours `theme.noColor === true` et une sortie sans style.

### Une clé d’état inconnue ne paraît plus annulée

`ctx.status('typo')` se rabattait sur `status.muted`, qui porte `strikethrough`
dans chaque preset fourni ; une clé mal saisie barrait donc son texte. Le repli
est désormais `semantic.muted`, simplement atténué.

## `extendTheme()` atteint tous les groupes de tokens

`border` et `semantic` rejoignent `status`, `ui`, `gradient` et `surface`. Les
presets fournis réutilisent une couleur d’un groupe à l’autre ; surcharger
seulement `status` laissait cette couleur sur les titres, curseurs et bordures.

## Thèmes et couleur

- **Sapphire Noir.** `BIJOU_DARK` et `BIJOU_LIGHT` sont générés à partir d’un
  système de référence ancré sur la teinte. Graphite et glace mènent le mode
  sombre ; porcelaine chaude et encre saphir, le mode clair. Focus,
  avertissement, information, succès et erreur restent distincts en truecolor,
  ANSI-256 et ANSI-16. Les anciens presets vifs ne changent pas.
- **Couleur perceptuelle.** `@flyingrobots/bijou` exporte des conversions entre
  sRGB, OKLAB et OKLCH, des aides de gamut, la distance OKLAB, l’interpolation de
  teinte et `createSapphireReferencePalette()`.
- **Provenance des thèmes.** Les presets fondés sur des règles conservent leurs
  définitions quand on les renomme, et les graphes de tokens signalent les
  dépendants directs et transitifs. Theme Lab explique la règle, le gagnant, les
  candidats écartés et le contraste d’un token.
- **Conflits de raccourcis.** `findKeyBindingConflicts()` et
  `describeKeyBindingConflict()` de `@flyingrobots/bijou-tui` signalent les
  raccourcis qui réclament la même touche.

## Mise en page de droite à gauche

`BijouContext` et `createBijou()` acceptent `direction: 'ltr' | 'rtl'`.
`resolveDirection()`, `mirrorsLayout()` et les aides de glyphes associent bords
logiques et glyphes directionnels. Ces composants se reflètent dans la sortie
`interactive` et `static` : `breadcrumb()`, `progressBar()`, `stepper()`,
`paginator()`, `tree()`, `enumeratedList()`, `accordion()` et les titres de bordure
de `box()` et `headerBox()`. `pipe` et `accessible` gardent l’ordre logique, et la
sortie de gauche à droite ne change pas.

## Hôtes qui ne sont pas des terminaux

- `SurfacePresenter` de `@flyingrobots/bijou-tui` permet à `run()` de confier les
  images à un hôte au lieu d’écrire des octets de terminal
  (`RunOptions.presenter`).
- `SemanticSceneApp` projette le modèle d’une app vers une scène `ui-scene-ir/1`
  et associe les actions déclarées à des messages.
- `@flyingrobots/bijou` abaisse les scènes `ui-scene-ir/1` vers un arbre
  d’éléments de navigateur (`lowerUiSceneToBrowser()`) et compare l’abaissement
  terminal à l’abaissement navigateur (`witnessUiSceneParity()`).
- `@flyingrobots/bijou-web` fournit `createWebContext()`, `mountBijouCanvas()`
  (WebGPU, WebGL2 ou canvas 2D), `mountBijouDom()` et `createWebInteractiveIO()`.
  C’est un paquet de l’espace de travail, **non publié sur npm** avec 8.0.0.
- `examples/web-gpu` est une page de démonstration avec galerie qui monte
  DOGFOOD, la Components Library, l’app hero, le banc d’endurance et les démos
  fun. Une suite navigateur la pilote dans Chrome.

## Texte et polices

`@flyingrobots/bijou-tui` exporte des polices raster immuables, une mise en
page du texte par point de code et un rendu de police vers Surface.
`npm run markdown-font` dessine les titres Markdown avec de vraies polices, et la
démo typographique règle police et taille par élément.

## DOGFOOD et la Components Library

- DOGFOOD s’ouvre sur un titre V8 qui fait rouler des glyphes Jacquard 12 autour
  d’un cylindre, avec des informations de version lisibles dans chaque mode
  inférieur.
- DOGFOOD utilise par défaut une paire de thèmes assortie au livre, avec des
  modes de shell sombre et clair.
- DOGFOOD est traduit en français, en espagnol et en allemand. Les traductions
  ont été rédigées par des agents et attendent une relecture par des locuteurs
  natifs.
- Les pages de documentation ont un tiroir contextuel (`i`) avec les
  métadonnées des variantes et des guides.
- La Components Library (`npm run components`) est un diaporama : une
  diapositive par section suivie de ses composants, chacun avec des onglets de
  variantes, des onglets de mode de sortie et les conseils de sa famille.
- `npm run audit:components` vérifie l’ajustement et le contraste de chaque
  variante dans chaque mode de sortie et thème de shell.
- La famille Guided flows documente `guidedFlow()`.

## Paquets et dépendances

- La validation MCP utilise Zod 4. Les noms d’outils, les champs d’entrée et les
  modes de sortie ne changent pas ; la formulation des erreurs de validation peut
  varier.
- Les versions minimales du SDK MCP, de `@hono/node-server` et d’autres
  dépendances d’exécution ont été relevées. L’audit d’exécution ne signale aucun
  problème, quelle que soit la gravité.
- Les types d’options publiés indiquent `| undefined` là où l’appelant le passe,
  si bien que le code compilé avec `exactOptionalPropertyTypes` passe la
  vérification de types.

## Plateformes

Bijou est développé sous macOS et Linux et vérifié sous Linux, avec Node.js 20
et 22 ; les tests locaux s’exécutent aussi dans des conteneurs Linux, donc macOS
n’est pas vérifié séparément.
Windows n’est pas pris en charge pour l’instant : sa ligne de CI est désactivée
([#788](https://github.com/flyingrobots/bijou/issues/788)).

## Liste complète

[`docs/CHANGELOG.md`](../../CHANGELOG.md) recense chaque changement, y compris l’entrée de
`8.0.0-rc.1`.
