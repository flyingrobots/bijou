# Documentation de Bijou

| Point d’accès | Rôle |
| :--- | :--- |
| [README du projet](../README.md) | Porte d’entrée publique |
| [Livre d’apprentissage](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) | Construire et tester le moniteur de tâches |
| [Archive de conception](./book/bijou-archive.pdf) | Archives de conception historiques |
| [Édition complète](./book/bijou-designs.pdf) | Collection pédagogique et historique figée |

[Lisez le livre d’apprentissage](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf), consultez
l’[Archive de conception](./book/bijou-archive.pdf) ou
[lisez le livre complet](./book/bijou-designs.pdf).
Voir [les sources LaTeX et les détails de l’édition](./book/README.md).

Le livre d’apprentissage suit un moniteur de tâches à travers cinq parties : pourquoi Bijou, la construction
de l’application, la compréhension de ses mécanismes, sa fiabilisation, puis sa livraison
et sa maintenance. Il comprend des documents de référence pratiques et l’atlas des composants.

L’archive préserve 426 guides, principes, archives de conception,
notes de version, audits et rétrospectives sous forme d’annexes historiques. Leurs affirmations
et statuts d’origine n’ont pas été reclassés comme garanties d’implémentation actuelles.
L’édition complète préserve la publication combinée du 20 octobre 2026. Le livre
d’apprentissage vivant et ses sources LaTeX appartiennent désormais au dépôt job-monitor.
Les fichiers Markdown sources individuels restent supprimés ;
leur texte exact et leurs empreintes subsistent dans le corpus figé pour DOGFOOD et les vérifications.

Traductions : le livre d’apprentissage (environ 13 600 unités lexicales, 106 pages) est
la première édition à traduire. Les sources traduites prévues se trouveront
dans le dépôt job-monitor,
sous `book/locales/<locale>/`, aux mêmes chemins relatifs que les fichiers anglais,
et produiront `bijou-book.<locale>.pdf` une fois la prise en charge de la compilation par locale
([#618](https://github.com/flyingrobots/bijou/issues/618)) intégrée.
L’édition complète et l’archive
restent uniquement en anglais, et les empreintes épinglées de l’anglais ne changent pas. Voir
[DL-036](./design/DL-036-book-translation-edition.md).

Pour un extrait de source borné, exécutez depuis la racine du dépôt :

```bash
node --import tsx scripts/read-documentation.ts docs/ARCHITECTURE.md 1 80
```

Les arguments sont le chemin d’origine, la première ligne et la limite de lignes (250 au maximum).
`npm run docs:inventory` liste les documents d’exploitation et les artefacts du livre conservés.

Commencez par la préface et la page de version du livre d’apprentissage. Chaque partie
pédagogique comporte une introduction et un objectif d’apprentissage concret. Les sept ateliers utilisent le
[dépôt compagnon publié](https://github.com/flyingrobots/bijou-job-monitor) distinct,
épinglé à Bijou 7.2.0 pour l’édition `book-v2`. Cinq étapes de construction indépendantes, de vrais
diffs de sources et un corrigé commenté des exercices accompagnent les ateliers. La
relecture guidée par un humain est prête ; l’utilisateur organisera la lecture par un lecteur novice.
Le glossaire et l’index thématique facilitent la consultation pratique.

## Premiers pas

- [Construire votre première application Bijou](./guides/getting-started.md) : application minimale, paquets, mises en page et contrôles de DOGFOOD.
- [Tutoriel Job Monitor](https://github.com/flyingrobots/bijou-job-monitor) : une application complète et le livre d’apprentissage.
- [Développer Bijou](./development.md) : chaîne d’outils, tests, localisation et processus de contribution.
- [Exécuter les tests dans une copie Docker jetable](./guides/sealed-tests.md) : isolation par copie, exécution hors ligne et reçus de validation.
- [Tutoriel d’application encadrée](./guides/framed-app-tutorial.md) : pages, volets, superpositions et palette de commandes avec `createFramedApp()`.
- [Visualisation de données déclarative](./guides/declarative-data-viz.md) : échelles, marques, `plotSurface()` et `BrailleCanvas`.

## Exemples

Chaque répertoire sous `examples/` est une application exécutable avec son propre README.
L’[inventaire des exemples](../examples/README.md) en liste la plupart ; commencez par
ceux-ci :

- [hello](../examples/hello/README.md) (`npm run hello`) et
  [counter](../examples/counter/README.md) (`npm run counter`) : les plus petites applications.
- [app-frame](../examples/app-frame/README.md) (`npm run app-frame`) : un shell encadré.
- [Components Library](../examples/components/README.md) (`npm run components`) :
  chaque composant, une diapositive à la fois.
- [hero](../examples/hero/README.md) (`npm run hero`) : la bobine du README et son enregistreur.
- [fun](../examples/fun/README.md) (`npm run fun`) : des démonstrations animées.
- [plot](../examples/plot/README.md) (`npm run plot`, `npm run btop`) : visualisation de données.
- [markdown-font](../examples/markdown-font/README.md) (`npm run markdown-font`) : typographie Markdown raster.
- [image-viewer](../examples/image-viewer/README.md) (`npm run img`) : des images en art de glyphes.
- [perf-gradient](../examples/perf-gradient/README.md) (`npm run perf`) : un test de charge du moteur de rendu.
- [web-gpu](../examples/web-gpu/README.md) (`npm run web-gpu`) : des applications d’exemple dans un navigateur.
- [grid-layout](../examples/grid-layout/README.md) et
  [enumerated-list](../examples/enumerated-list/README.md) : des références consacrées à un seul composant.

## Références d’exploitation actuelles

- [Dernières fonctionnalités dans DOGFOOD](../examples/docs/content/guides-latest-features.md)
- [Guide du paquet MCP](../examples/docs/content/package-mcp.md)
- [Porte d’entrée du projet](../README.md)
- [Accords des agents](../AGENTS.md)
- [Vocabulaire de conception](./topics/design-vocabulary.md) : termes canoniques, champs des familles de composants et style rédactionnel
- [Interface du moteur de rendu navigateur pour `ui-scene-ir/1`](./topics/ui-scene-browser/README.md) : correspondance des éléments, refus, reçu et [plan de test](./topics/ui-scene-browser/test-plan.md)
- [Témoin de parité terminal et navigateur pour `ui-scene-ir/1`](./topics/ui-scene-parity/README.md) : faits égaux, écarts nommés, refus, limites et [plan de test](./topics/ui-scene-parity/test-plan.md)
- [Contrat des applications de scène sémantique](./topics/semantic-scene-app/README.md) : projection `ui-scene-ir/1`, distribution des actions, diagnostics et [plan de test](./topics/semantic-scene-app/test-plan.md)
- [Adaptateur d’hôte navigateur](./topics/bijou-web/README.md) : les contrats de ports de `@flyingrobots/bijou-web`, les refus et le [plan de test](./topics/bijou-web/test-plan.md)
- [Vitrine Web GPU](./topics/web-gpu-showcase/README.md) : des applications d’exemple sur les presenters WebGPU, WebGL2 et Canvas 2D de Geordi dans un navigateur, la Components Library et l’application hero, la galerie de démonstrations (DOGFOOD, banc d’endurance, démonstrations fun), le HUD, les paquets Geordi épinglés et le [plan de test](./topics/web-gpu-showcase/test-plan.md)
- [Hôte DOM](./topics/bijou-web-dom/README.md) : correspondance des éléments de `mountBijouDom()`, correctifs par clé, événements, repli du focus, synchronisation du thème et [plan de test](./topics/bijou-web-dom/test-plan.md)
- [Largeur du texte d’Asie de l’Est](./topics/text-width/README.md) : largeurs de cellule, politique étroite pour les caractères Ambiguous, retour à la ligne, troncature, tableaux, défauts connus et [plan de test](./topics/text-width/test-plan.md)
- [Démonstrations bijou-fun](./topics/fun-demos/README.md) : le contrat typé des démonstrations, le shell, les démonstrations (`npm run fun`), l’entrée de la galerie navigateur et le [plan de test](./topics/fun-demos/test-plan.md)
- Glossaires de traduction ([français](./topics/glossary.fr.md), [espagnol](./topics/glossary.es.md), [allemand](./topics/glossary.de.md)) : une traduction par terme Bijou, forme d’adresse et typographie ; décision dans [DL-035](./design/DL-035-translation-glossary.md)
- [Normes de code TypeScript](./typescript-code-standards.editors-edition.md)
- [Exceptions et dette Code Dojo](./code-dojo-exceptions.md)
- [Cliquet des cycles d’import du runtime](./topics/runtime-import-cycles/README.md) : le graphe des imports du runtime, l’inventaire des SCC, la règle « maintenir ou réduire » et le [plan de test](./topics/runtime-import-cycles/test-plan.md)
- [Journal des modifications](./CHANGELOG.md)
- [Components Library](../examples/components/README.md) : chaque composant, une diapositive à la fois, dans chaque mode de sortie
- [DOGFOOD](../examples/docs/README.md) : l’application de documentation, en anglais, français, espagnol et allemand
- [Skill Bijou pour les agents de programmation](../.claude/skills/bijou/SKILL.md) : comment construire des applications Bijou, choisir des composants, appliquer des thèmes, animer et tester
- [Rejeu du témoin produit V8](./releases/8.0.0/product-witness-replay.md)
- [Dossier d’acceptation stable V8](./releases/8.0.0/stable-acceptance.md)

Les tickets et jalons GitHub définissent le périmètre actuel. Les propositions historiques du livre
conservent leur statut d’origine. La migration vers Linear nécessite encore une équipe connectée.

`npm run release:readiness -- --milestone v8.0.0` exige un dossier de publication
vivant à `docs/releases/8.0.0/stable-acceptance.md` ou au chemin hérité `README.md`
dans ce répertoire. Un dossier archivé reste disponible pour une lecture
historique, mais ne peut pas satisfaire la vérification actuelle des preuves de publication. Le rapport nomme
le dossier vivant qu’il a trouvé ; sa présence ne dispense pas d’examiner ses preuves.

DOGFOOD signale ses articles issus de l’archive comme références historiques. Son guide vivant
Fonctionnalités récentes couvre les travaux ultérieurs sur les polices, la typographie, l’animation et les thèmes ;
les README des paquets et les exemples exécutables fournissent les contrats actuels détaillés.

Les chemins des documents de publication suivent la ligne de version : `8.0.0-alpha.1`, `8.0.0-beta.12`,
`8.0.0-rc.1` et la version stable `8.0.0` partagent `docs/releases/8.0.0/`. Le jalon
de préparation est `v8.0.0` ; DOGFOOD utilise le même répertoire pour ses guides de publication.
Les préversions conservent leur version exacte dans le contenu des documents, sans dupliquer
le répertoire. Les documents historiques préservés restent accessibles via la
commande de lecture bornée ci-dessus.
