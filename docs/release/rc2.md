# RC2 – GUI-Polishing vor der Beta

RC1 bleibt unverändert: `6a4b99342a377c7b79885109aeb26a6fe750a05e`
(Merge von PR #138 am 29.11.2026). GitHub `main` und die Releaseanleitung
`docs/release/beta15.md` wurden am 01.12.2026 gegen diesen Stand geprüft.
Es existierte keine separate veröffentlichte GitHub-Releasefassung.

Arbeitsbranch: `codex/rc2-gui-polish`, eigener Worktree `/private/tmp/sams-rc2`
in einem separat geklonten Repository. Der ursprüngliche Checkout auf
`codex/a2b-start-parchment-polish`/`2052d4a` wurde nicht verändert. Dort lagen
12 modifizierte Dateien (HTML, Bordbuch/Game, fünf CSS-Dateien, Materialicons,
drei Browsertests) sowie unversionierte Logbuchtests und visuelle Belege vor.
Der kurze Diffabgleich zeigte unter anderem Ortsanzeige und Tinten-Häkchen,
die bereits im späteren RC1 enthalten sind; eine vollständige Herkunftszuordnung
war nicht erforderlich und wurde nicht behauptet. Nichts davon wurde übernommen.

## Umsetzung

- GUI-02: reine Formatierung aus `cluePlaceIds`, `objectNames`, `map.objects.cells`;
  alle originalen Namensvorkommen, Unicode-Wortgrenzen, Groß-/Kleinschreibung,
  vollständige deterministisch sortierte Flächen und bestehende Badges. Ein eigener
  browserweiter Einstellungsschlüssel ist von Spielstand, Reset und Undo getrennt.
  Einzelhinweis, Gesamtliste und ausblendendes Blatt verwenden dieselbe Funktion.
- #59: ausschließlich vorhandene Wellenpfade an ihrer bisherigen Position;
  Kopf/Fuß, Tastatur und Touch sowie „Orte zeigen“. Vier Sekunden mit weichem
  Ein-/Ausblenden, reduzierte Bewegung drei Sekunden statisch. Retrigger pro Spalte,
  parallele Spalten und Cleanup beim Kartenwechsel. Keine Hexspaltenfüllung.
- GUI-01a/b: eine gemeinsame reine Aktionsklassifikation für Darstellung und
  Eingabe; weiße, graue und rote Konturen. Bestehende Rücknahmemutation wird vom
  Button und Rückwärtsklick geteilt. Nur die neue Rücknahme wartet auch mit Maus
  und Stift auf ein abgeschlossenes, nicht gezogenes Betätigen; sonstige Gesten
  bleiben auf dem bisherigen Pfad. Radarursprungsauswahl hat Vorrang.
- GUI-03: SVG-lokaler transienter Hovercontroller mit den vorhandenen Zellkonturen;
  keine Außenkontur, weitere Renderingebene oder Änderung der Radardistanzen.
- Feedback: offene Details werden vor dem finalen Katalogrender nach konkreter
  `recordId` erfasst und danach wieder geöffnet. Keine neue Persistenz.

Die einzige zusätzlich notwendige Renderanpassung betrifft den statischen Cache:
Ein Rahmenwechsel verwendet schon vorhandene Bildvarianten. Der folgende normale
Render darf deshalb die statischen Wellenpfade und ihre Animationen nicht ersetzen.
Die bestehende Ebenenreihenfolge bleibt erhalten. Es war keine zusätzliche
CSS-Anpassung für den Platzbedarf der Koordinaten erforderlich.

Keine Änderungen an Abhängigkeiten, Episoden, Datenformaten, Generator, Solver,
Regeln oder Reviewpipeline. Die Inhaltsversionen und Veröffentlichungsidentitäten
bleiben RC1-identisch. RC2 ist die Bezeichnung dieses GUI-/Codekandidaten; die
bestehende Appversion `0.1.0` und die Inhalts-`dataVersion` 3 werden nicht künstlich
erhöht. Paketierung erfolgt unverändert mit `scripts/package.sh` und dem bestehenden
Dateinamen `dist/Sams-Gezeitenkarten.zip`. Es erfolgt kein Deployment, Merge,
Push oder Veröffentlichen.

## Nachprüfung

Voraussetzungen und Paket-/Deploymentverfahren bleiben wie in `beta15.md`.
Für die gesamte betroffene Browsermatrix:

```sh
npx playwright test --config playwright.rc2.config.mjs
```

Sie umfasst Chromium und WebKit, Desktop und Mobil, die neuen RC2-Prüfungen und
die vorhandenen Suites für Ortsreferenzen, Mehrhex-Radar, Pointer-Gesten, vollständige
Routen, lange Hinweise, Kartenscrollen und Beta-Funktionen. Keine Retries.
Das alleinige `npm run test:beta` ist kein Ersatz für diese Matrix.

Tatsächliche Prüfergebnisse, Sichtkontrolle, Grenzen und Artefakthashes:
[RC2-Verifikation](../verification/rc2/README.md).
