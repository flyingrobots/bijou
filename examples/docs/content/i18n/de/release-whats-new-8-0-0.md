---
title: "Was ist neu in v8.0.0"
summary: "Die ausführliche Release-Geschichte der Linie 8.0.0."
---
# Was ist neu in Bijou 8.0.0

Stand: auf `main` vorbereitet, noch nicht getaggt oder veröffentlicht. Das
Stable-Acceptance-Paket hält fest, welche Release-Gates noch offen sind.
`8.0.0-rc.1` ist die zuletzt veröffentlichte Version.

Alle Workspace-Pakete wechseln gemeinsam auf `8.0.0`. Lies den
Migrationsleitfaden, bevor du von `7.2.0` oder vom Release Candidate aktualisierst.

## Zwei Verhaltensänderungen

### `NO_COLOR` ist keine Fähigkeit

`detectOutputMode()` wertet `NO_COLOR` nicht mehr aus. Die Variable verlangt
keine Farbe; sie hat nie verlangt, auf die Benutzeroberfläche zu verzichten.
Bisher verlor, wer `NO_COLOR=1` im Shell-Profil gesetzt hatte, die TUI: Jede
Component fiel auf ihre Einzelbild-Form zurück, und die Beenden-Bestätigung
fragte nicht mehr. Jetzt gibt es eine einfarbige TUI. Die Farbbehandlung bleibt
gleich: `NO_COLOR` ergibt weiterhin `theme.noColor === true` und ungestylte Ausgabe.

### Ein unbekannter Status-Schlüssel sieht nicht mehr abgebrochen aus

`ctx.status('typo')` fiel bisher auf `status.muted` zurück, das in jedem
mitgelieferten Preset `strikethrough` trägt; ein vertippter Schlüssel strich
seinen Text also durch. Jetzt greift `semantic.muted`, das nur gedimmt ist.

## `extendTheme()` erreicht jede Token-Gruppe

`border` und `semantic` kommen zu `status`, `ui`, `gradient` und `surface` hinzu.
Die mitgelieferten Presets verwenden eine Farbe gruppenübergreifend; wer nur
`status` überschrieb, behielt diese Farbe auf Überschriften, Cursorn und Rahmen.

## Themes und Farbe

- **Sapphire Noir.** `BIJOU_DARK` und `BIJOU_LIGHT` entstehen aus einem
  farbtonverankerten Referenzsystem. Graphit und Eis prägen den dunklen Modus,
  warmes Porzellan und Saphirtinte den hellen. Fokus, Warnung, Information,
  Erfolg und Fehler bleiben in Truecolor, ANSI-256 und ANSI-16 unterscheidbar.
  Die bisherigen kräftigen Presets bleiben unverändert.
- **Wahrnehmungsbasierte Farbe.** `@flyingrobots/bijou` exportiert Umrechnungen
  zwischen sRGB, OKLAB und OKLCH, Gamut-Helfer, OKLAB-Abstand, Farbton-Interpolation
  und `createSapphireReferencePalette()`.
- **Theme-Herkunft.** Regelbasierte Presets behalten ihre Definitionen beim
  Umbenennen, und Token-Graphen melden direkte und transitive Abhängige. Theme Lab
  erklärt Regel, Gewinner, verworfene Kandidaten und Kontrast eines Tokens.
- **Tastenbelegungskonflikte.** `findKeyBindingConflicts()` und
  `describeKeyBindingConflict()` in `@flyingrobots/bijou-tui` melden Belegungen,
  die dieselbe Taste beanspruchen.

## Rechts-nach-links-Layout

`BijouContext` und `createBijou()` akzeptieren `direction: 'ltr' | 'rtl'`.
`resolveDirection()`, `mirrorsLayout()` und die Glyphen-Helfer bilden logische
Kanten und Richtungsglyphen ab. Diese Components spiegeln sich in der Ausgabe
`interactive` und `static`: `breadcrumb()`, `progressBar()`, `stepper()`,
`paginator()`, `tree()`, `enumeratedList()`, `accordion()` sowie die Rahmentitel
von `box()` und `headerBox()`. `pipe` und `accessible` behalten die logische
Reihenfolge, und Links-nach-rechts-Ausgabe bleibt unverändert.

## Hosts, die keine Terminals sind

- `SurfacePresenter` in `@flyingrobots/bijou-tui` lässt `run()` Frames an einen
  Host übergeben, statt Terminal-Bytes zu schreiben (`RunOptions.presenter`).
- `SemanticSceneApp` projiziert das Modell einer App auf eine `ui-scene-ir/1`-Szene
  und bildet deklarierte Aktionen auf Nachrichten ab.
- `@flyingrobots/bijou` senkt `ui-scene-ir/1`-Szenen auf einen Browser-Elementbaum
  ab (`lowerUiSceneToBrowser()`) und vergleicht Terminal- und Browser-Absenkung
  (`witnessUiSceneParity()`).
- `@flyingrobots/bijou-web` bietet `createWebContext()`, `mountBijouCanvas()`
  (WebGPU, WebGL2 oder Canvas 2D), `mountBijouDom()` und `createWebInteractiveIO()`.
  Es ist ein Workspace-Paket und wird mit 8.0.0 **nicht auf npm veröffentlicht**.
- `examples/web-gpu` ist eine Showcase-Seite mit Galerie, die DOGFOOD, die
  Components Library, die Hero-App, den Soak-Bench und die Fun-Demos einbindet.
  Eine Browser-Suite steuert sie in Chrome.

## Text und Schriften

`@flyingrobots/bijou-tui` exportiert unveränderliche Rasterschriften,
Textlayout nach Codepoints und Schrift-zu-Surface-Rendering. `npm run markdown-font`
rendert Markdown-Überschriften in echten Schriften, und die Typografie-Demo setzt
Schrift und Größe pro Element.

## DOGFOOD und die Components Library

- DOGFOOD öffnet mit einem V8-Titel, der Jacquard-12-Glyphen um einen Zylinder
  rollt, mit lesbaren Release-Fakten in jedem niedrigeren Modus.
- DOGFOOD verwendet standardmäßig ein zum Buch passendes Theme-Paar mit dunklem
  und hellem Shell-Modus.
- DOGFOOD ist ins Französische, Spanische und Deutsche übersetzt. Die
  Übersetzungen sind von Agenten entworfen und warten auf die Prüfung durch
  Muttersprachler.
- Docs-Seiten haben eine kontextbezogene Schublade (`i`) mit Varianten- und
  Leitfaden-Metadaten.
- Die Components Library (`npm run components`) ist ein Foliensatz: eine
  Abschnittsfolie, gefolgt von ihren Components, jeweils mit Varianten-Tabs,
  Ausgabemodus-Tabs und Familienhinweisen.
- `npm run audit:components` prüft jede Variante in jedem Ausgabemodus und
  Shell-Theme auf Passform und Kontrast.
- Die Familie Guided flows dokumentiert `guidedFlow()`.

## Pakete und Abhängigkeiten

- Die MCP-Validierung nutzt Zod 4. Werkzeugnamen, Eingabefelder und
  Ausgabemodi bleiben gleich; der Wortlaut von Validierungsfehlern kann abweichen.
- Die Mindestversionen des MCP SDK, von `@hono/node-server` und weiterer
  Laufzeitabhängigkeiten wurden angehoben. Das Laufzeit-Audit meldet null Befunde
  in jedem Schweregrad.
- Veröffentlichte Optionstypen geben `| undefined` an, wo Aufrufer es übergeben,
  sodass Code mit `exactOptionalPropertyTypes` die Typprüfung besteht.

## Plattformunterstützung

Bijou wird unter macOS und Linux entwickelt und unter Linux mit Node.js 20 und 22
geprüft; auch lokale Tests laufen in Linux-Containern, macOS wird also nicht
eigens geprüft.
Windows wird derzeit nicht unterstützt: Sein CI-Lauf ist abgeschaltet (#788).

## Vollständige Liste

`docs/CHANGELOG.md` führt jede Änderung auf, einschließlich des Eintrags für
`8.0.0-rc.1`.
