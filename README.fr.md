# Bijou

![Bobine de démonstration de Bijou : le titre Bijou, le raytracer du laboratoire de rendu, un tableau de bord en direct, un composant dans les quatre modes de sortie, DOGFOOD passant de l'anglais à l'espagnol, guidedFlow() et explainability(), la grammaire des graphiques, les changements de thème et la commande d'installation](assets/recordings/hero.webp)

[English](README.md) · Français · [Español](README.es.md) · [Deutsch](README.de.md)

Créez des applications de terminal en TypeScript, d'un petit CLI à un poste de travail plein écran.

[Lire le livre pédagogique](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) · [Archive de conception](docs/book/bijou-archive.pdf) · [Lire le livre complet de la documentation de Bijou](docs/book/bijou-designs.pdf)

![DOGFOOD dans Ghostty, avec l'explorateur de composants, la surcouche de performance et un graphique en braille](assets/screenshots/dogfood-components.png)

DOGFOOD est construit avec Bijou : un explorateur de composants, une documentation vivante et un lieu pour essayer des mises en page et des thèmes. Ce sont de vraies captures d'écran de Ghostty ; [voir Theme Lab et les réglages](assets/screenshots/README.md).

![La bibliothèque de composants parcourant chaque diapositive : le titre, chaque diapositive de section, chaque composant avec ses onglets de variantes, et la diapositive de fin](assets/recordings/components.webp)

La bibliothèque de composants présente chaque composant Bijou, une diapositive à la fois, avec ses variantes et son rendu dans chaque mode. Lancez-la avec `npm run components`.

## Essayer Bijou

Utilisez Node.js 20.19 ou plus récent dans la branche 20, ou Node.js 22.12 ou plus récent, et npm, puis lancez l'application présentée ci-dessus :

```sh
git clone https://github.com/flyingrobots/bijou.git
cd bijou
npm ci
npm run build
npm run dogfood
```

Appuyez sur **Enter** à l'écran titre. Explorez avec les touches fléchées et **Tab**, ouvrez les réglages avec **F2**, et quittez avec **q** ou **Ctrl-C**.

Pour un premier exemple plus simple, lancez `npm run hello` ou `npm run counter`.

Pour essayer Bijou sans rien installer, ouvrez la
[galerie de démos](https://flyingrobots.github.io/bijou/gallery.html) dans un navigateur :
DOGFOOD, le banc d’endurance et les [démos fun](https://flyingrobots.github.io/bijou/gallery.html?app=fun)
s’y exécutent sur un canvas. GitHub Pages la publie depuis `main` (voir
[`examples/web-gpu`](examples/web-gpu/README.md#published-site)).

## Créer votre propre application

Créez un projet de départ avec l'outil de génération publié :

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm install
npm run dev
```

Suivez le **[tutoriel Job Monitor](https://github.com/flyingrobots/bijou-job-monitor)** pour construire, tester et livrer une application complète en parallèle du livre pédagogique. Pour une toute petite application et des conseils sur les paquets, consultez [Créer votre première application Bijou](docs/guides/getting-started.md).

## Fonctionnalités

- **Composants :** invites, formulaires, tableaux, arbres, graphiques et Blocks réutilisables.
- **Mises en page d'application :** volets, onglets, tiroirs, surcouches et palettes de commandes.
- **État d'application typé :** modèle, mise à jour et vue, avec des commandes pour les effets.
- **Animation et typographie :** ressorts, transitions, dégradés et polices raster.
- **Thèmes et localisation :** jetons de couleur sémantiques, thèmes sombres et clairs, et outils de traduction.
- **Sorties adaptées à chaque environnement :** terminaux interactifs, tubes et texte accessible.

## Nouveautés de la v8.0.0

Polices Markdown configurables, un titre DOGFOOD animé, des thèmes sombres et clairs inspirés du livre, des remplacements de thème plus étendus et un comportement de `NO_COLOR` corrigé. Essayez la démonstration typographique avec :

```sh
npm run markdown-font -- examples/markdown-font/sample.md --configure
```

Également dans cette version : la mise en page de droite à gauche pour `breadcrumb()`, `progressBar()`, `stepper()`, `paginator()`, `tree()`, `enumeratedList()`, `accordion()` et les titres de boîte ; la palette Sapphire Noir de `BIJOU_DARK` et `BIJOU_LIGHT`, avec des fonctions de couleur perceptuelle ; DOGFOOD en français, en espagnol et en allemand ; la bibliothèque de composants en diapositives (`npm run components`) ; des démonstrations animées (`npm run fun`) ; et `SurfacePresenter`, une interface pour les hôtes qui ne sont pas des terminaux, montrée dans un navigateur par [`examples/web-gpu`](examples/web-gpu/README.md).

La version 8.0.0 est préparée sur `main` et n'est pas encore publiée sur npm, où la dernière version est la 7.2.0 ; l'outil de génération ci-dessus installe la dernière version publiée. Consultez le [journal des modifications](docs/CHANGELOG.md) pour le détail des versions et les changements de compatibilité.

## Plateformes prises en charge

Bijou est développé sur macOS et Linux et vérifié sous Linux, avec Node.js 20 et 22.
La CI exécute la suite de tests complète sous Linux pour les deux. Les tests locaux
s'exécutent aussi dans des conteneurs Linux ; le comportement sous macOS n'est donc
pas vérifié séparément.

> [!NOTE]
> **Windows n'est pas pris en charge pour le moment.** Rien ne vérifie Bijou sous Windows :
> la tâche de CI qui exécutait un ensemble ciblé de tests dans des conteneurs Windows natifs
> a été désactivée le 2026-11-24, car son worker manquait d'espace de stockage avant le début
> de tout test ; elle échouait donc à chaque exécution et ne prouvait rien
> ([flyingrobots/bijou#788](https://github.com/flyingrobots/bijou/issues/788)).
> Bijou fonctionne peut-être sous Windows, dans Windows Terminal ou sous WSL, mais ce n'est
> pas testé. La prise en charge de Windows reviendra avec cette tâche.

## Pour aller plus loin

[Documentation](docs/README.md) · [Guide de l'application](docs/guides/getting-started.md) · [Guide du contributeur](docs/development.md) · [Tickets](https://github.com/flyingrobots/bijou/issues) · [Licence](LICENSE)
