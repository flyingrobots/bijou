---
title: "Migrationsleitfaden v8.0.0"
summary: "Migrationshinweise für das Upgrade auf 8.0.0."
---
# Migration auf Bijou 8.0.0

Stand: auf `main` vorbereitet, noch nicht getaggt oder veröffentlicht. Bis dahin
ist `8.0.0-rc.1` der veröffentlichte Kandidat.

```bash
npm install @flyingrobots/bijou@8.0.0 \
            @flyingrobots/bijou-node@8.0.0 \
            @flyingrobots/bijou-tui@8.0.0
```

Alle Workspace-Pakete werden im Gleichschritt versioniert. `8.0.0`-Pakete mit
`7.x`- oder `8.0.0-rc.1`-Paketen zu mischen, wird nicht unterstützt.

Zwei Änderungen sind Breaking Changes, beide aus DX-052 (#518). Die meisten
Anwendungen brauchen keine Codeänderung, aber beide ändern, was eine Anwendung
in Situationen tut, die du womöglich nicht getestet hast. Außerdem haben sich die
Standardpaletten geändert; siehe Abschnitt 4.

## 1. `NO_COLOR` erzwingt nicht mehr den Modus `'pipe'`

`detectOutputMode()` prüft `NO_COLOR` nicht mehr. Die Erkennungsreihenfolge:

```text
BIJOU_ACCESSIBLE=1  -> 'accessible'
TERM=dumb           -> 'pipe'
!stdout.isTTY       -> 'pipe'
CI                  -> 'static'
stdout.isTTY        -> 'interactive'
```

`createBijou()`, `createNodeContext()` und `isNoColor()` lesen `NO_COLOR`
weiterhin. Ist es gesetzt, gilt `theme.noColor === true`, `ink()` liefert
`undefined`, und Text bleibt ungestylt. Eine interaktive Sitzung sendet weiterhin
Cursorbewegungen und Bildschirmaktualisierungen; `NO_COLOR` unterdrückt nur
Farb- und Stil-Escapes.

**Wenn du dich für Einzelbild-Ausgabe auf `NO_COLOR` verlassen hast**, nimm, was
zutrifft:

```ts
// Das Terminal kann keine Cursor-Adressierung:
TERM=dumb

// Du zeichnest Ausgabe auf: leite stdout um. Ein stdout ohne TTY ergibt 'pipe'.

// Aus der App heraus erzwingen:
const ctx = { ...createBijou(ports), mode: 'pipe' as const };
```

**Wenn du einen eigenen Detektor als Umgehung geschrieben hast**, kannst du ihn
löschen. Prüfe, dass er nicht noch etwas anderes abbildet, das du behalten willst.

## 2. Ein unbekannter Status-Schlüssel ergibt `semantic.muted`

`ctx.status(key)` und `ResolvedTheme.inkStatus(key)` fallen auf `semantic.muted`
statt auf `status.muted` zurück, wenn `key` nicht im Theme steht. `status.muted`
trägt in jedem mitgelieferten Preset `['dim', 'strikethrough']`, ein Tippfehler
erschien also als abgebrochener Text.

In den mitgelieferten Presets teilen sich beide Tokens einen Hex-Wert; sichtbar
fällt nur das Durchstreichen weg. Gibt ein eigenes Theme ihnen verschiedene
Farben, nimmt ein unbekannter Schlüssel jetzt die Farbe von `semantic.muted` an.
`ctx.status('muted')` selbst bleibt unverändert.

## 3. Additiv: `extendTheme()` erreicht alle sechs Token-Gruppen

`border` und `semantic` kommen zu `status`, `ui`, `gradient` und `surface` hinzu.
Beide lassen sich überschreiben, aber nicht erweitern, weil `Theme` ihre
Schlüsselmengen festlegt.

```ts
const theme = extendTheme(BIJOU_DARK, {
  status: { guarded: tv('#4cc9c3') },
  border: { primary: tv('#75798d') },
  semantic: { accent: tv('#d6c5ff') },
});
```

Wenn du `status` überschreibst, prüfe auch `ui` und `border`. Die Presets
verwenden eine Farbe gruppenübergreifend, sodass Überschriften nach einer
Status-Überschreibung die Farbe einer Warnung behalten können.
`doctorTheme(myTheme, { maxColorReuse: 2 })` meldet Wiederverwendung und Kontrast.

## 4. Die Standardpaletten haben sich geändert

`BIJOU_DARK` und `BIJOU_LIGHT` entstehen jetzt aus dem Referenzsystem Sapphire
Noir. Die Token-Namen bleiben, ihre Farben nicht. Wenn du gestylte Ausgabe als
Snapshot festhältst, Farben mit einem Preset vergleichst oder ein Theme aus den
Hex-Werten des Standard-Presets ableitest, aktualisiere diese Erwartungen. Die
bisherigen kräftigen Presets bleiben unverändert.

## 5. MCP-Validierungsmeldungen

`@flyingrobots/bijou-mcp` validiert mit Zod 4. Werkzeugnamen, Eingabefelder und
Ausgabemodi bleiben gleich. Wenn du auf den Text von Validierungsfehlern prüfst,
kann der Wortlaut abweichen.

## 6. `exactOptionalPropertyTypes`

Veröffentlichte Options- und Record-Typen geben jetzt `| undefined` an, wo
Aufrufer `undefined` ausdrücklich übergeben. Code mit
`exactOptionalPropertyTypes`, der Casts oder Umwege brauchte, kann sie entfernen.
Sonst ist nichts zu ändern.

## Nicht in diesem Release

`@flyingrobots/bijou-web` ist ein Workspace-Paket und wird mit 8.0.0 nicht auf
npm veröffentlicht. Windows wird derzeit nicht unterstützt (#788).
