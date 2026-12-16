---
summary: "Le générateur de projet pour amorcer un projet d'application TUI Bijou exécutable."
---
# `create-bijou-tui-app`

Générez une nouvelle application TUI Bijou avec des valeurs par défaut tout compris.

## Rôle du paquet

- **Point de départ canonique** — les applications générées ciblent le chemin actuel `@flyingrobots/bijou-tui` + `@flyingrobots/bijou-tui-app` plutôt qu'un ancien chemin de démarrage de shell.
- **API publique uniquement** — l'application générée utilise les API publiques des paquets afin de servir de canari en aval pour les mises à niveau en conditions réelles.
- **Valeurs par défaut alignées sur la version** — le projet généré reprend la même séparation shell/runtime que celle décrite dans la documentation racine et le guide de migration.

## Utilisation

```sh
npm create bijou-tui-app@latest my-app
cd my-app
npm run dev
```

L'application générée peut aussi être exécutée directement avec :

```sh
npx tsx src/main.ts
```

## Ce qui est généré

Le générateur écrit cinq fichiers :

| Fichier | Contenu |
| --- | --- |
| `src/main.ts` | Point d'entrée qui appelle `createTuiAppSkeleton()` et le démarre avec `run(..., { mouse: true })` |
| `package.json` | Paquet module ES privé, nommé d'après le répertoire cible. Scripts : `dev` (`tsx src/main.ts`), `build` (`tsc -p tsconfig.json`), `start` (`node dist/main.js`). Dépendances `@flyingrobots/bijou`, `@flyingrobots/bijou-node`, `@flyingrobots/bijou-tui` et `@flyingrobots/bijou-tui-app` en `latest` ; dépendances de développement `@types/node`, `tsx` et `typescript`. |
| `tsconfig.json` | Configuration `NodeNext` stricte, de `src/` vers `dist/` |
| `README.md` | Explique les modèles de shell que ce point de départ illustre |
| `.gitignore` | `node_modules` et `dist` |

Le nom du paquet est le nom de base du répertoire cible en minuscules, où
chaque caractère autre que `a-z`, `0-9`, `.`, `_` et `-` est remplacé par `-`.

## Arguments et options

`create-bijou-tui-app [directory] [options]`

- `directory` : répertoire cible, relatif au répertoire courant. Par défaut :
  `bijou-tui-app`. Un seul est accepté. Le répertoire est créé s'il
  n'existe pas.
- `-h`, `--help` : afficher l'aide d'utilisation
- `-y`, `--yes`, `--force` : autoriser l'écriture dans un répertoire cible non vide.
  Un répertoire qui ne contient que `.git` ou `.DS_Store` compte comme vide.
- `--install` : lancer l'installation des dépendances (par défaut)
- `--no-install` : ignorer l'installation des dépendances

Une option inconnue ou un second répertoire affiche l'erreur et l'aide
d'utilisation, puis se termine avec le code 1.

Le gestionnaire de paquets est déduit de la variable d'environnement
`npm_config_user_agent` que définissent `npm`, `pnpm`, `yarn` et `bun` : `pnpm`,
`yarn` ou `bun` lorsque l'agent en nomme un, et `npm` sinon. Le générateur lance
l'installation de ce gestionnaire dans le nouveau répertoire, puis affiche les
étapes suivantes.

## API programmatique

Le point d'entrée du paquet exporte les fonctions qui sous-tendent la CLI :

| Export | Comportement |
| --- | --- |
| `parseArgs(argv): ParsedArgs` | Analyse les arguments ci-dessus en `{ targetDirArg, install, force, help }`. Lève une erreur sur une option inconnue ou un second répertoire. |
| `scaffoldProject(options?): ScaffoldResult` | Écrit les fichiers et, sauf si `install` vaut `false`, installe les dépendances. Options : `targetDir`, `cwd` (par défaut `process.cwd()`), `install` (par défaut `true`), `packageManager` (détecté par défaut), `force` (par défaut `false`). Renvoie `{ targetDir, packageName, packageManager, installed }` avec un `targetDir` absolu. |
| `createTemplateFiles(packageName)` | Renvoie le contenu des fichiers générés, indexé par chemin relatif. |
| `resolveTarget(targetDir, cwd)` | Renvoie `{ targetDir, absTargetDir, packageName }`. |
| `detectPackageManager(env?)` | Renvoie `'npm'`, `'pnpm'`, `'yarn'` ou `'bun'`. |
| `usage()` | Renvoie le texte d'aide. |
| `DEFAULT_TARGET_DIR` | `'bijou-tui-app'`. |

Types : `PackageManager`, `ParsedArgs`, `ScaffoldOptions`, `ScaffoldResult`.

## Tester ce générateur localement (depuis ce monorepo)

Depuis la racine du dépôt :

```sh
# Run scaffolder unit tests (in the sealed Docker runner; see docs/guides/sealed-tests.md)
npm run test:run -- packages/create-bijou-tui-app/src/index.test.ts packages/create-bijou-tui-app/src/cli.part01.test.ts packages/create-bijou-tui-app/src/cli.part02.test.ts

# Validate the stock generated scaffold end-to-end from packed local tarballs
npm run smoke:canaries

# Generate a scaffold by hand to look at it (manual, not a validation step;
# the sealed commands above are the validation)
TMP="$(mktemp -d /tmp/bijou-scaffold-XXXXXX)"
TARGET="$TMP/my-app"
npx tsx packages/create-bijou-tui-app/src/cli.ts "$TARGET" --no-install
find "$TARGET" -maxdepth 2 -type f | sort

# Run the generated app
cd "$TARGET"
npm install
npm run dev
```

L'exécution de fumée des canaris est la vérification en aval la plus solide : elle génère le projet standard, remplace uniquement les spécifications des dépendances Bijou par des archives locales, construit l'application et pilote le shell livré à travers des changements d'onglet, des ouvertures et fermetures du tiroir, des redimensionnements et des parcours de confirmation de sortie sous un PTY.

## Rôle dans le design system

L'application générée fait délibérément des choix assumés :
- les onglets représentent des destinations de même niveau
- le tiroir représente le travail annexe complémentaire
- la page partagée représente la comparaison et l'inspection
- la modale représente la confirmation bloquante

Utilisez ce générateur lorsque vous voulez un vrai point de départ de shell, et pas seulement un amorçage `run(app)` vide.

Pour les options et les touches du shell généré, consultez le
[README de `@flyingrobots/bijou-tui-app`](../bijou-tui-app/README.md). Pour les
notes de mise à niveau, consultez le
[Journal des modifications de la version 8.0.0](https://github.com/flyingrobots/bijou/blob/main/docs/CHANGELOG.md#800---2026-12-03). Les
documents historiques [Migrating To Bijou v4.0.0 (R47)](../../docs/book/bijou-designs.pdf#page=322)
et [ARCHITECTURE (R5)](../../docs/book/bijou-designs.pdf#page=141) donnent
un contexte plus ancien.

## Documentation

Consultez le [dépôt Bijou](https://github.com/flyingrobots/bijou) pour la carte complète de la documentation, le guide d'architecture et le design system.
