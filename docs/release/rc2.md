# RC2 – GUI-Polishing vor der Beta

## Ausdrückliche Beta-Freigabe vom 01.12.2026

Der Auftraggeber meldete den persönlichen manuellen GUI-Smoke-Test von RC2
als vollständig und ohne Befund abgeschlossen und gab RC2 ausdrücklich für
die Beta frei. Er autorisierte Branch-Push, Merge nach erfolgreicher CI,
Releasekennzeichnung und dauerhafte Paketablage. Das produktive Deployment
führt der Auftraggeber selbst durch. Es wurden keine zusätzlichen Geräte-,
Browser- oder Prüfumfangsdetails behauptet.

Die Freigabe bezieht sich auf den qualifizierten Laufzeitstand aus
`0bc6be54dd2cc01a3d23982f77d00db94f955a86` und dessen ZIP mit SHA-256
`2183992dd9fcd1edd09b3c29d48f3445159afa034eb2ac6408357e472af8333d`.
Nachfolgende Finalisierungsänderungen betreffen ausschließlich Dokumentation
und die unten erläuterte Pflege bereits vorhandener Regressionstests.

### Reguläres Testgate

Die lokalen gezielten Node-Nachprüfungen belegen die vollständige Abdeckung
der damaligen Umgebungsbefunde, sind jedoch kein Ersatz für das reguläre
CI-Gate. `.github/workflows/tests.yml` verlangt auf einem sauberen Checkout
mit Pillow und NumPy den vollständigen Lauf `npm run test:unit`, zusätzlich
Content-/Rätselprüfungen und die übrigen ausgewählten Jobs. Der Merge erfolgt
erst nach erfolgreicher vollständiger PR-CI. Auch die Main-CI wird nach dem
Merge geprüft. Ein weiterer identischer lokaler macOS-Gesamtlauf ist neben
diesem vollständigen sauberen CI-Lauf nicht erforderlich.

### Testnachführung aus der vollständigen PR-CI

Der erste vollständige PR-Lauf auf `04b2682` deckte überholte Erwartungen in
Entwicklungsbestands-Tests auf: Diese vergleichen Original-Hinweisformulierungen,
während die neue Koordinatenpräferenz standardmäßig Ortskoordinaten ergänzt.
Die fünf betroffenen Text-Suites prüfen daher ausdrücklich mit deaktivierter
optionaler Ergänzung weiterhin exakt den unveränderten Exporttext und dessen
bestehende Koordinaten-Badges. Die neue standardmäßig aktive Darstellung bleibt
separat in `rc2-coordinates.spec.mjs` vollständig geprüft. Ein weiterer Test für
benannte Startorte berücksichtigt nun zusätzlich die unabhängigen 4000-ms-Wellen
von „Orte zeigen“ und verlangt nach deren Beendigung weiterhin vollständigen Cleanup.
Keine Erwartung an die eigentlichen Ortsreferenzspuren wurde gelockert.

Die sechs betroffenen Suites bestanden lokal im mobilen WebKit-Projekt 29/29,
ohne Retries und ohne erhöhte Zeitbudgets. Keine Laufzeit-, Asset-, Episoden-,
Generator- oder Konfigurationsdatei des Deploymentpakets wurde verändert.
Nach dem Push der Testnachführung wird die vollständige PR-CI neu ausgeführt;
der überholte Lauf des vorherigen Heads wird beendet. Dies ersetzt keinen
fehlgeschlagenen Lauf durch einen bloßen Retry desselben Codes.

Der anschließende vollständige Chromium-Lauf meldete noch genau eine weitere
überholte Erwartung in `beta-a2b.spec.mjs`: Für das Landfeld B2 verlangte der
ältere Kombinationstest weiterhin die weiße 3-px-Kontur. Er prüft nun ausdrücklich
die freigegebene Aktionsklassifikation `none` sowie die graue 2-px-Kontur.
Diese zusätzliche Testnachführung bestand lokal 4/4 in Chromium und Desktop-WebKit,
ohne Retries und ohne Zeitbudgetänderung. Auch danach blieb der qualifizierte
Laufzeitbaum und ZIP-Hash unverändert. Der neue Head benötigt erneut die gesamte
reguläre CI; kein fehlgeschlagener Job wird als bestanden umgedeutet.

### Kennzeichnung und dauerhafte Ablage

Beim Abgleich existierten weder Git-Tags noch GitHub-Releases und keine
weitergehende dokumentierte Taggingregel. Unter Beibehaltung von Appversion
`0.1.0` werden daher annotierte Tags `v0.1.0-rc.1` (unveränderte RC1-Basis)
und `v0.1.0-rc.2` (verifizierter Main-Merge) verwendet. Beide werden als
GitHub-Prerelease mit Deployment-ZIP und SHA-256-Datei dauerhaft abgelegt;
ein kurzlebiges Actions-Artefakt allein reicht nicht aus. Das RC1-Paket
wird aus dem unveränderten RC1-Commit mit dem bestehenden Packager neu
erzeugt und ausdrücklich als reproduzierbarer Rückfallbuild bezeichnet.

Das finale RC2-Paket muss bytegleich mit dem oben qualifizierten und manuell
freigegebenen ZIP sein. Die Bindung wird anhand des SHA-256, des Laufzeitbaums
und des aus dem verifizierten Main-Stand erzeugten CI-Pakets geprüft. Kein
produktives Deployment und keine erneute inhaltliche Rätselqualifikation.

## Historischer Umsetzungs- und Qualifikationsstand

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
