---
title: "Was ist neu in v8.1.0"
summary: "Die Vorschau korrigiert das Canvas2D-Raster auf HiDPI-Bildschirmen."
---
# Was ist neu in Bijou 8.1.0

**8.1.0-alpha.2 ist eine Vorschau.** Die stabile Version bleibt 8.0.0.

Bei 805 × 410 CSS-Pixeln und Zellen von 10 × 20 CSS-Pixeln zeigt der
integrierte Canvas2D-Presenter 80 Spalten und 20 Zeilen. Bei doppelter
Pixeldichte verdoppeln sich Breite und Höhe des Bildspeichers. Das Raster
und die Zeigerfläche von 800 × 400 CSS-Pixeln bleiben gleich.

Der aktive Presenter bestimmt die Einheit auch nach einem Wechsel.
Atlas-Presenter verwenden weiterhin physische Pixel. Fehlermeldungen
bleiben beim Wechsel sichtbar. Löst ein Größenänderungslistener während
des Wechsels eine Ausnahme aus, gibt die Anwendung beide Presenter frei.

Canvas2D zeichnet nun auch bei Leerzeichen Unter- und Durchstreichungen. Ein Unterstrich als Cursor bleibt auf Leerzeichen sichtbar.
