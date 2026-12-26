---
title: "Passer à la v8.1.0"
summary: "Vérifier la taille des cellules et le changement de présentateur."
---
# Passer à Bijou 8.1.0

**8.1.0-alpha.2 est une préversion.** Utilisez la même version pour tous
les paquets Bijou. Pour les déploiements stables, gardez la version 8.0.0.

1. Donnez à `cellPx` les valeurs CSS de `cellWidth` et `cellHeight` dans
   `createCanvas2dPresenter()`. Supprimez la multiplication par la densité de pixels.
2. Un présentateur personnalisé en pixels CSS doit renvoyer `cellUnits: 'css'`.
   Sans ce champ, les présentateurs à atlas conservent les pixels physiques.
3. Vérifiez la dernière cellule et le pointeur aux densités 1 et 2,
   puis après un redimensionnement et un changement de moteur.
4. Gérez les rejets de `switchBackend()` et `done`. Si un gestionnaire lève
   une exception pendant le changement, remontez la vue.
5. Vérifiez que le curseur de soulignement reste visible sur une espace.
