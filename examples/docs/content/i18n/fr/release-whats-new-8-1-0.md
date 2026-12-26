---
title: "Nouveautés de la v8.1.0"
summary: "La préversion corrige la grille Canvas2D sur les écrans HiDPI."
---
# Nouveautés de Bijou 8.1.0

**8.1.0-alpha.2 est une préversion.** La version stable reste la 8.0.0.

Dans un conteneur de 805 × 410 pixels CSS avec des cellules de 10 × 20
pixels CSS, le présentateur Canvas2D intégré affiche 80 colonnes et 20 lignes.
Quand la densité de pixels double, la largeur et la hauteur du tampon doublent.
La grille et la zone du pointeur de 800 × 400 pixels CSS restent identiques.

Le présentateur actif détermine l’unité, même après un basculement automatique.
Les présentateurs à atlas conservent les pixels physiques. L’écran d’erreur
reste visible lors du changement de moteur. Si un gestionnaire de redimensionnement
lève une exception pendant le changement, les deux présentateurs sont libérés.

Canvas2D peut désormais souligner et barrer les espaces. Le curseur en forme de trait de soulignement reste visible sur une espace.
