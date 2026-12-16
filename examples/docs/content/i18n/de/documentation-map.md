---
---

# Bijou-Dokumentation

| Surface | Rolle |
| :--- | :--- |
| [Projekt-README](../README.md) | Öffentliche Eingangstür |
| [Lehrbuch](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf) | Den Job-Monitor bauen und testen |
| [Designarchiv](./book/bijou-archive.pdf) | Historische Designdokumente |
| [Gesamtausgabe](./book/bijou-designs.pdf) | Eingefrorene Lehr- und historische Sammlung |

[Lies das Lehrbuch](https://github.com/flyingrobots/bijou-job-monitor/blob/main/book/bijou-book.pdf), nutze das
[Designarchiv](./book/bijou-archive.pdf) oder
[lies das vollständige Buch](./book/bijou-designs.pdf).
Siehe [LaTeX-Quellen und Angaben zur Ausgabe](./book/README.md).

Das Lehrbuch begleitet einen Job-Monitor durch fünf Teile: warum Bijou, die
Anwendung bauen, ihre Mechanik verstehen, sie zuverlässig machen sowie sie
ausliefern und pflegen. Es enthält praktisches Referenzmaterial und den
Komponentenatlas.

Das Archiv bewahrt 426 Leitfäden, Prinzipien, Designdokumente,
Release Notes, Audits und Retrospektiven als historische Anhänge. Ihre ursprünglichen
Aussagen und ihr Status wurden nicht als aktuelle Implementierungsgarantien
umklassifiziert. Die Gesamtausgabe bewahrt die kombinierte Veröffentlichung vom
20. Oktober 2026. Das lebende Lehrbuch und seine LaTeX-Quellen gehören jetzt zum
Job-Monitor-Repository. Die einzelnen Markdown-Quelldateien bleiben entfernt;
ihr exakter Text und ihre Hashes überdauern im eingefrorenen Korpus für DOGFOOD und Prüfungen.

Übersetzungen: Das Lehrbuch (etwa 13.600 lexikalische Token, 106 Seiten) ist
die erste Ausgabe, die übersetzt wird. Die geplanten übersetzten Quellen werden im
Job-Monitor-Repository unter `book/locales/<locale>/` liegen, unter denselben
relativen Pfaden wie die englischen Dateien, und werden zu `bijou-book.<locale>.pdf`
gebaut, sobald die Build-Unterstützung für Locales
([#618](https://github.com/flyingrobots/bijou/issues/618)) da ist.
Die Gesamtausgabe und das Archiv bleiben nur auf Englisch, und die englischen
Hash-Festlegungen ändern sich nicht. Siehe
[DL-036](./design/DL-036-book-translation-edition.md).

Für einen begrenzten Quellauszug führe vom Repository-Wurzelverzeichnis aus:

```bash
node --import tsx scripts/read-documentation.ts docs/ARCHITECTURE.md 1 80
```

Die Argumente sind der ursprüngliche Pfad, die erste Zeile und das Zeilenlimit (maximal 250).
`npm run docs:inventory` listet die beibehaltenen Betriebsdokumente und Buchartefakte auf.

Beginne mit dem Vorwort und der Versionsseite des Lehrbuchs. Jeder Lehrteil
hat eine Einführung und ein konkretes Lernziel. Die sieben Workshops nutzen das
separate [veröffentlichte Begleit-Repository](https://github.com/flyingrobots/bijou-job-monitor),
festgelegt auf Bijou 7.2.0 in der Ausgabe `book-v2`. Fünf unabhängige Baustufen, echte
Quell-Diffs und ein erläuterter Lösungsschlüssel zu den Übungen unterstützen die Workshops.
Der menschliche Durchgang ist vorbereitet; der Nutzer organisiert eine Leserin oder einen
Leser ohne Vorkenntnisse. Glossar und Themenfinder unterstützen das praktische Nachschlagen.

## Erste Schritte

- [Baue deine erste Bijou-App](./guides/getting-started.md): minimale App, Pakete, Layouts und DOGFOOD-Steuerung.
- [Job-Monitor-Tutorial](https://github.com/flyingrobots/bijou-job-monitor): eine vollständige Anwendung und das Lehrbuch.
- [Bijou entwickeln](./development.md): Toolchain, Tests, Lokalisierung und Beitrags-Workflow.
- [Tests in einer wegwerfbaren Docker-Kopie ausführen](./guides/sealed-tests.md): Isolation durch Hineinkopieren, Offline-Ausführung und Validierungsbelege.
- [Tutorial für gerahmte Apps](./guides/framed-app-tutorial.md): Seiten, Bereiche, Overlays und die Befehlspalette mit `createFramedApp()`.
- [Deklarative Datenvisualisierung](./guides/declarative-data-viz.md): Skalen, Marks, `plotSurface()` und `BrailleCanvas`.

## Beispiele

Jedes Verzeichnis unter `examples/` ist eine lauffähige App mit eigener README. Das
[Beispielverzeichnis](../examples/README.md) führt die meisten auf; beginne mit
diesen:

- [hello](../examples/hello/README.md) (`npm run hello`) und
  [counter](../examples/counter/README.md) (`npm run counter`): die kleinsten Apps.
- [app-frame](../examples/app-frame/README.md) (`npm run app-frame`): eine gerahmte Shell.
- [Components Library](../examples/components/README.md) (`npm run components`):
  jede Komponente, eine Folie nach der anderen.
- [hero](../examples/hero/README.md) (`npm run hero`): das README-Reel und sein Rekorder.
- [fun](../examples/fun/README.md) (`npm run fun`): animierte Demos.
- [plot](../examples/plot/README.md) (`npm run plot`, `npm run btop`): Datenvisualisierung.
- [markdown-font](../examples/markdown-font/README.md) (`npm run markdown-font`): Markdown-Typografie mit Rasterschriften.
- [image-viewer](../examples/image-viewer/README.md) (`npm run img`): Bilder als Glyphenkunst.
- [perf-gradient](../examples/perf-gradient/README.md) (`npm run perf`): ein Stresstest für den Renderer.
- [web-gpu](../examples/web-gpu/README.md) (`npm run web-gpu`): Beispiel-Apps im Browser.
- [grid-layout](../examples/grid-layout/README.md) und
  [enumerated-list](../examples/enumerated-list/README.md): Referenzen für einzelne Komponenten.

## Aktuelle Betriebsreferenzen

- [Neueste Funktionen in DOGFOOD](../examples/docs/content/guides-latest-features.md)
- [Leitfaden zum MCP-Paket](../examples/docs/content/package-mcp.md)
- [Eingangstür des Projekts](../README.md)
- [Vereinbarungen für Agenten](../AGENTS.md)
- [Designvokabular](./topics/design-vocabulary.md): kanonische Begriffe, Felder für Komponentenfamilien und Schreibstil
- [Browser-Renderer-Schnittstelle für `ui-scene-ir/1`](./topics/ui-scene-browser/README.md): Elementzuordnung, Verweigerungen, Beleg und [Testplan](./topics/ui-scene-browser/test-plan.md)
- [Paritätszeuge zwischen Terminal und Browser für `ui-scene-ir/1`](./topics/ui-scene-parity/README.md): gleiche Fakten, benannte Lücken, Verweigerungen, Grenzen und [Testplan](./topics/ui-scene-parity/test-plan.md)
- [Vertrag für Semantic-Scene-Apps](./topics/semantic-scene-app/README.md): Projektion auf `ui-scene-ir/1`, Aktionsauslösung, Diagnosen und [Testplan](./topics/semantic-scene-app/test-plan.md)
- [Browser-Host-Adapter](./topics/bijou-web/README.md): die Port-Verträge von `@flyingrobots/bijou-web`, Verweigerungen und [Testplan](./topics/bijou-web/test-plan.md)
- [Web-GPU-Showcase](./topics/web-gpu-showcase/README.md): Beispiel-Apps auf Geordis WebGPU-, WebGL2- und Canvas-2D-Presentern im Browser, die Components Library und die Hero-App, die Demo-Galerie (DOGFOOD, Soak-Bench, Fun-Demos), das HUD, die festgelegten Geordi-Pakete und [Testplan](./topics/web-gpu-showcase/test-plan.md)
- [DOM-Host](./topics/bijou-web-dom/README.md): Elementzuordnung von `mountBijouDom()`, geschlüsseltes Patchen, Ereignisse, Fokus-Fallback, Theme-Synchronisierung und [Testplan](./topics/bijou-web-dom/test-plan.md)
- [Ostasiatische Textbreite](./topics/text-width/README.md): Zellbreiten, die schmale Ambiguous-Regel, Umbruch, Kürzung, Tabellen, bekannte Fehler und [Testplan](./topics/text-width/test-plan.md)
- [bijou-fun-Demos](./topics/fun-demos/README.md): der typisierte Demo-Vertrag, die Shell, die Demos (`npm run fun`), der Eintrag in der Browser-Galerie und [Testplan](./topics/fun-demos/test-plan.md)
- Übersetzungsglossare ([Französisch](./topics/glossary.fr.md), [Spanisch](./topics/glossary.es.md), [Deutsch](./topics/glossary.de.md)): eine Wiedergabe pro Bijou-Begriff, Anredeform und Typografie; Entscheidung in [DL-035](./design/DL-035-translation-glossary.md)
- [TypeScript-Code-Standards](./typescript-code-standards.editors-edition.md)
- [Code-Dojo-Ausnahmen und -Schulden](./code-dojo-exceptions.md)
- [Ratsche für Laufzeit-Importzyklen](./topics/runtime-import-cycles/README.md): der Laufzeit-Importgraph, das SCC-Inventar, die Regel „halten oder schrumpfen“ und [Testplan](./topics/runtime-import-cycles/test-plan.md)
- [Changelog](./CHANGELOG.md)
- [Components Library](../examples/components/README.md): jede Komponente, eine Folie nach der anderen, in jedem Ausgabemodus
- [DOGFOOD](../examples/docs/README.md): die Dokumentations-App, auf Englisch, Französisch, Spanisch und Deutsch
- [Bijou-Skill für Coding-Agenten](../.claude/skills/bijou/SKILL.md): wie man Bijou-Apps baut, Komponenten auswählt, Themes gestaltet, animiert und testet
- [V8-Produktzeugen-Replay](./releases/8.0.0/product-witness-replay.md)
- [V8-Abnahmepaket für Stable](./releases/8.0.0/stable-acceptance.md)

GitHub-Issues und -Milestones verantworten den aktuellen Umfang. Historische Vorschläge
im Buch behalten ihren ursprünglichen Status. Die Linear-Migration erfordert weiterhin
ein verbundenes Team.

`npm run release:readiness -- --milestone v8.0.0` erfordert ein lebendes
Release-Paket unter `docs/releases/8.0.0/stable-acceptance.md` oder den alten Pfad
`README.md` in diesem Verzeichnis. Ein archiviertes Paket bleibt zum historischen
Lesen verfügbar, kann die aktuelle Prüfung der Release-Nachweise aber nicht erfüllen.
Der Bericht nennt das gefundene lebende Paket; sein Vorhandensein ersetzt nicht die
Prüfung seiner Nachweise.

DOGFOOD kennzeichnet seine archivgestützten Artikel als historische Referenzen. Sein
lebender Leitfaden zu den neuesten Funktionen behandelt spätere Arbeit an Schriften,
Typografie, Animation und Themes; die Paket-READMEs und ausführbaren Beispiele liefern
die detaillierten aktuellen Verträge.

Pfade von Release-Dokumenten verwenden die Release-Linie: `8.0.0-alpha.1`, `8.0.0-beta.12`,
`8.0.0-rc.1` und das stabile `8.0.0` teilen sich `docs/releases/8.0.0/`. Der
Readiness-Milestone ist `v8.0.0`; DOGFOOD nutzt dasselbe Verzeichnis für seine
Release-Leitfäden. Vorabversionen behalten ihre exakte Version im Dokumentinhalt, ohne
das Verzeichnis zu duplizieren. Bewahrte historische Dokumente bleiben über den oben
genannten begrenzten Lesebefehl zugänglich.
