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

### Testzuschnitt nach der Main-Nachprüfung

PR #139 bestand auf `6500c80` die vollständige saubere CI
([Lauf 46639656982](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46639656982)):
780/780 Node-Unit-, 21/21 Content-, 642 Chromium- und 642 WebKit-Tests
sowie 344 Tests gegen das entpackte Deployment-ZIP. Die Browser-Skips
waren 6 in Chromium und 7 in WebKit. Der anschließende Merge `d9e7f1f`
hatte exakt denselben Dateibaum; auch sein CI-ZIP blieb bytegleich mit
dem manuell freigegebenen ZIP.

Die zusätzliche Main-CI
([Lauf 46644564058](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46644564058))
bestand wiederum sämtliche 780 Node- und 21 Contenttests sowie das
Deployment-Gate, meldete jedoch WebKit-Zeitüberschreitungen. Die Traces
zeigten erfolgreiche Funktionsassertionen, aber kumulierte native Klick-
und Screenshotlaufzeiten bis zum unveränderten Gesamttestlimit. Die drei
betroffenen Kombinationstests lagen im grünen PR-Lauf bereits bei etwa
25–26 Sekunden gegenüber einem 30-Sekunden-Budget. Eine ausdrücklich
protokollierte einmalige Nachprüfung der beiden roten WebKit-Jobs wurde
mit unveränderten Tests und Limits ausgeführt. Die beiden RC2-Abläufe
bestanden darin; der zusammengesetzte 620-px-Logbuchtest blieb flaky.
Es wird keine Serie weiterer Wiederholungen gestartet.

Ausschließlich testseitig werden deshalb die bisherigen Erwartungen in
kleinere unabhängige Fälle aufgeteilt: Fertigmarkierung mit/ohne Randnotiz
und Navigation zwischen beiden, Routenrücknahme/Undo/Radarpriorität sowie
je ein vollständiger Wellentest pro Rahmenvariante. Echte Pointer- und
Tastatureingaben, geprüfte Werte, Screenshotbelege, bisherige Zeitgrenzen,
Retries und die strenge Flaky-Erkennung bleiben erhalten. Die vollständige
reguläre CI muss auch diese Testnachführung vor dem Merge bestehen.
Keine Laufzeit-, Asset-, Episoden-, Versions- oder Paketänderung.
Die drei nachgeführten Suites bestanden lokal in Desktop- und mobilem
WebKit: 82 bestanden, 2 projektbedingte Skips, keine Retries (2,2 Minuten).

Der erste vollständige Lauf der Testnachführung auf `1657a18`
([46655489327](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46655489327))
bestand wiederum Node, Content, Chromium und Deployment, meldete aber noch
einen Gesamttest-Timeout am letzten Layoutmesswert des 620-px-Logbuchfalls
sowie im langen Radar-Hover-Kombinationstest. Auch dieser Befund wird nicht
per Rerun übergangen. Die bereits verwendete Reduced-Motion-Vorgabe wird
vor dem Laden gesetzt; die unveränderte Layoutdifferenz wird direkt im DOM
gemessen, ohne zusätzliche Locator-Auflösung vor jedem Messwert. Der
Radarablauf wird in Gruppenbildung, normalen Redraw/Pointeraustritt und
Auswahlende/Reaktivierung/Kartenwechsel getrennt. Sämtliche geprüften
Zustände und echte Pointereingaben bleiben erhalten; keine höhere Zeitgrenze.
Die vier betroffenen Suites bestanden lokal in Desktop- und mobilem WebKit
mit 85 bestandenen Tests und 5 projektbedingten Skips, ohne Retries (2,5 Minuten).

Der letzte WebKit-Teil desselben alten Heads meldete zusätzlich erneut
einen Timeout in `gui-final-review.spec.mjs` beim fünfmaligen Setzen von
Distanz-2-Notizen mit jeweils vollständiger Overlayprüfung; der eingebaute
Retry bestand. Dieser bereits in der ersten Main-Nachprüfung beobachtete
Kombinationsfall wird je Zielfeld parametrisiert. Alle fünf Felder,
Entfernungswerte, gespeicherten Markierungen und die drei Overlayassertionen
werden weiterhin mit echten Klicks und dem bisherigen Zeitlimit geprüft.
Die zehn Desktop-/Mobil-WebKit-Fälle bestanden lokal ohne Retries (16,6 Sekunden).

Der vollständige Lauf auf `1bb1f4e`
([46662219053](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46662219053))
bestand 13/14 Gates einschließlich sämtlicher nachgeführter RC2-Abläufe,
780/780 Node-, 21/21 Content- und 682 Chromiumtests (8 bisherige,
durch Fallaufteilung mehrfach gezählte Geräte-Skips). Ausschließlich
WebKit-Teil 3 blieb wegen zweier alter 30-Sekunden-Timeouts flaky:
`illustrated-rules.spec.mjs` kombinierte Regeltext, vier Bilder, Ankerlinks,
Spielstart/Fortsetzen und Rätselwechsel; `place-references.spec.mjs`
kombinierte Animationsidentität, Langnamengeometrie, Reload und vier Bilder.
Beide bestanden im eingebauten Retry. Kein Funktionsassertion-Befund.

Diese bestehenden Prüfungen werden ebenfalls nach ihren bisherigen Aufgaben
getrennt: Regeltext, je ein reales decodiertes Bild samt Alternativtext,
Ankerlinks, Beginn/Fortsetzen und Stunden-/Markupwechsel; getrennt davon
Ortsreferenzidentität/Langnamen und je eine der drei visuellen Phasen plus
Aktionsleistenbild. Der Notizzustand vor den Bildern wird weiterhin mit
echter Tastatureingabe hergestellt. Alle bisherigen Assertions und
Screenshotbelege bleiben erhalten, Zeitlimits und Flaky-Gate unverändert.
Die 26 betroffenen Desktop-/Mobil-WebKit-Fälle bestanden lokal ohne Retries
(31,3 Sekunden). Die vollständige CI wird auf dem geänderten Head neu ausgeführt;
kein alter roter Lauf wird als grüne Releasefreigabe gewertet.

Im Lauf auf `a2205ea`
([46668529783](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46668529783))
blieb ein einzelner Logbuch-Timeout beim ersten ausgewählten 768-px-Fall
übrig; der Retry bestand. Der Trace zeigte im ersten Versuch 9,6 Sekunden
bis zur Kartenbereitschaft und weitere 5,3 Sekunden für die erste
Layoutmessung; im Retry war die Karte nach 0,3 Sekunden bereit.

Die Logbuch-Suite verwendet deshalb nun denselben bereits bestehenden
Testimport `../integration/webkit-startup.mjs` wie unter anderem die
Regel- und Ortsreferenz-Suites. Diese projektübliche Workerfixture wärmt
nur einen leeren WebKit-Renderer unter dem bestehenden Workerstartbudget
vor, schließt dessen Kontext und übernimmt weder Spiel noch Zustand.
Spielstart, echte Interaktionen, Assertions und die unveränderten
30-Sekunden-Tests bleiben vollständig im jeweiligen Test. Es wird keine
neue Fixture, Ausnahme oder höhere Zeitgrenze eingeführt. Die vollständige
Logbuch-Suite bestand damit lokal in Desktop- und mobilem WebKit:
64/64 ohne Retries (1,4 Minuten). Der neue Head benötigt erneut die reguläre CI.

Der Lauf auf `6bf2f15`
([46675340504](https://github.com/roquas/Sams-Gezeitenkarten/actions/runs/46675340504))
bestand zunächst alle 13 ausführbaren Gates. WebKit-Teil 3 startete wegen
fehlgeschlagener Ubuntu-Schriftpaketdownloads nicht; ausschließlich dieser
Infrastrukturjob wurde unverändert nachgeholt. Die Installation gelang.
Die tatsächliche Nachprüfung meldete dann einen einzelnen Flake im bereits
bestehenden Reduced-Motion-Ortsreferenztest: Die Labels waren nach dessen
pauschalem Vier-Sekunden-Walltime-Fenster noch vorhanden; der Retry bestand.
Auch dieser Lauf bleibt rot und wird nicht zur Releasefreigabe umgedeutet.

Die Reduced-Motion-Prüfung verwendet deshalb nun denselben bestehenden
nativen Finish-Beobachter wie die normale 4,9-Sekunden-Prüfung in derselben
Suite. Die bisherige Vier-Sekunden-Walltime-Annahme wird ausdrücklich ersetzt:
Jeder Track muss exakt 3000 ms dauern, ohne Delay, Enddelay, Iterations- oder
Geschwindigkeitsänderung, synchron starten und nativ bei 3000 ms enden.
Die bereits projektübliche 3000-ms-Zustellreserve trennt die Zustellung im
Software-Renderer von der tatsächlichen Animationsdauer. Nach dem letzten
zugestellten Finish muss der Cleanup innerhalb von 1000 ms erfolgen.
Abbruch oder abgewiesene Animationspromises bleiben Fehler; alle Targets,
Labels und der Overlayknoten müssen getrennt sein. Das 30-Sekunden-Gesamtlimit,
der echte vorangehende Buttonklick, die Namensprüfung sowie die bisherigen
Checks gegen Retrigger beim normalen Render bleiben erhalten. Keine Änderung
an Produktcode oder Animationen und keine pauschale Erhöhung des Gesamttestlimits.
Die vier natürlichen Normal-/Reduced-Motion-Fälle bestanden lokal in Desktop-
und mobilem WebKit ohne Retries (29,4 Sekunden). Der neue Head benötigt erneut
alle regulären CI-Gates vor dem Merge.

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
