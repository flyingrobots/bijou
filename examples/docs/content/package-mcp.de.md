# @flyingrobots/bijou-mcp

Der MCP-Server stellt Bijou-Komponenten als Rendering-Werkzeuge über stdio
bereit. Er ist ein Adapter für MCP-Clients und von der DOGFOOD-Vollbildanwendung
getrennt.

```sh
npm install @flyingrobots/bijou @flyingrobots/bijou-mcp
```

Den MCP-Client so konfigurieren, dass er `node` mit
`node_modules/@flyingrobots/bijou-mcp/bin/bijou-mcp.js` als Argument startet.
Zu den Werkzeugen gehören `bijou_table`, `bijou_tree`, `bijou_dag`, `bijou_box`,
`bijou_progress_bar`, Navigations- und Statuspanels sowie `bijou_docs` für den
maschinenlesbaren Komponentenleitfaden.

Jedes Werkzeug akzeptiert `output`: `text` liefert gerenderten Inhalt, `data`
liefert MCP-`structuredContent`, `both` liefert beides. Semantische Daten sind
passend, wenn ein Verbraucher Werte statt Terminalgrafik benötigt.

Bijou 8.0.0 enthält das Mermaid-Werkzeug. Baue vor der Veröffentlichung diesen Checkout mit `npm run build` und verwende im Client `packages/bijou-mcp/bin/bijou-mcp.js`. Im Datenmodus liefert Mermaid den Quelltext, die Darstellungsoptionen und die Abmessungen.

Übergib den Mermaid-Quelltext im Feld `source` an `bijou_mermaid`. Der Server erkennt den Diagrammtyp an der Kopfzeile. Mit `mode: "accessible"` erhältst du eine Beschreibung der Beziehungen oder Diagrammwerte als Text. Mit `terminalWidth` wählst du 20 bis 240 Spalten (Standardwert 80).

Der Server verwendet standardmäßig interaktives Komponentenlayout mit einem schlichten
Stiladapter. `bijou_hyperlink` verwendet separat seine Klartextalternative statt
OSC-8-Steuersequenzen. Standardmäßig liefert `fallback: "both"` den Wert
`text (url)`; `text` liefert die Beschriftung und `url` das Ziel. Das gilt auch
für `structuredContent.rendered`; semantische Daten behalten Originaltext und URL.

Client-Konfiguration und vollständige Werkzeugliste stehen in
`packages/bijou-mcp/README.md`. Vor der Annahme, ein offener Fix sei ausgeliefert,
die laufende Paketversion und den Tracker prüfen.
