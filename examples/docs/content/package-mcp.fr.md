# @flyingrobots/bijou-mcp

Le serveur MCP expose les composants Bijou comme outils de rendu sur stdio.
Cet adaptateur pour clients MCP est distinct de l’application DOGFOOD plein écran.

```sh
npm install @flyingrobots/bijou @flyingrobots/bijou-mcp
```

Configurer le client MCP pour lancer `node` avec
`node_modules/@flyingrobots/bijou-mcp/bin/bijou-mcp.js` comme argument.
Les outils comprennent `bijou_table`, `bijou_tree`, `bijou_dag`, `bijou_box`,
`bijou_progress_bar`, des panneaux de navigation et de statut, et `bijou_docs`
pour le guide des composants lisible par machine.

Chaque outil accepte `output` : `text` renvoie le contenu rendu, `data` renvoie
le `structuredContent` MCP, et `both` renvoie les deux. Choisir les données
sémantiques si le consommateur a besoin de valeurs plutôt que d’art terminal.

Bijou 8.0.0 inclut l’outil Mermaid. Avant la publication, compilez cette copie avec `npm run build` et configurez le client pour utiliser `packages/bijou-mcp/bin/bijou-mcp.js`. En mode données, Mermaid renvoie le code source, les options de rendu et les dimensions.

Transmettre le code Mermaid à `bijou_mermaid` dans le champ `source`. Le serveur détecte le type de diagramme à partir de l’en-tête. Utiliser `mode: "accessible"` pour obtenir une description des relations ou des valeurs du graphique. Le champ `terminalWidth` permet de choisir entre 20 et 240 colonnes (80 par défaut).

Par défaut, le serveur utilise une disposition interactive avec un adaptateur de style
simple. `bijou_hyperlink` sélectionne séparément son repli en texte simple sans
contrôles OSC 8. Par défaut, `fallback: "both"` renvoie `text (url)` ; `text`
renvoie le libellé et `url` la cible. Cela s’applique aussi à
`structuredContent.rendered` ; les données sémantiques conservent le texte et l’URL d’origine.

Voir `packages/bijou-mcp/README.md` pour la configuration et la liste complète.
Vérifier le paquet en cours et le suivi avant de considérer un correctif ouvert
comme publié.
