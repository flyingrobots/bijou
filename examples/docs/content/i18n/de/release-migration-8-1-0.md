---
title: "Migration auf v8.1.0"
summary: "Zellgröße und Wechsel des Presenters prüfen."
---
# Migration auf Bijou 8.1.0

**8.1.0-alpha.2 ist eine Vorschau.** Verwende für alle Bijou-Pakete dieselbe
Version. Für den stabilen Betrieb bleibt 8.0.0 die richtige Wahl.

1. Setze `cellPx` auf die CSS-Werte von `cellWidth` und `cellHeight` in
   `createCanvas2dPresenter()`. Entferne eine zusätzliche Skalierung mit der Pixeldichte.
2. Eigene Presenter mit CSS-Pixeln geben `cellUnits: 'css'` zurück. Ohne
   diese Angabe verwenden Atlas-Presenter physische Pixel.
3. Prüfe bei Pixeldichte 1 und 2 die letzte sichtbare Zelle und die
   Zeigerposition, auch nach einer Größenänderung und einem Backendwechsel.
4. Behandle Fehler von `switchBackend()` und `done`. Wirft ein Listener
   beim Wechsel eine Ausnahme, starte die Ansicht neu.
5. Prüfe, ob ein Unterstrich als Cursor auf einem Leerzeichen sichtbar bleibt.
