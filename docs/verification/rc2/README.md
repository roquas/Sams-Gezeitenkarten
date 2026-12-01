# RC2 – Prüfprotokoll

Stand: 01.12.2026. Grundlage und Implementierungsumfang: [Releasebeschreibung](../../release/rc2.md).

Die abschließenden Resultate werden nach Beendigung der laufenden Prüfungen ergänzt.
Dieser Zwischenstand ist keine Freigabe.

## Prüfgrenzen

Keine erneute fachliche Qualifikation der 15 Episoden. Geprüft werden unveränderte
Inhalts-/Releasebindungen und die beauftragten Änderungen. WebKit-Geräteprofile
sind Browseremulation und kein Test auf physischer iPhone-/iPad-Hardware.
Der persönliche vollständige Live-Spieltest der Geschichten bleibt wie bei RC1
beim Auftraggeber nach eigenem Deployment.

## Während der Entwicklung korrigierte Befunde

- Der erste Node-/Bild-/Paketlauf hatte kein Pillow. Die vorhandene Voraussetzung
  wurde in einer isolierten temporären Python-Umgebung installiert; der unvollständige
  Node-Lauf wurde beendet und durch einen vollständigen Lauf mit dieser Umgebung ersetzt.
  Keine Projektabhängigkeit wurde geändert.
- Die erste lokale Browserausführung konnte den Serverport in der Sandbox nicht
  öffnen. Die autorisierten Browserprüfungen liefen anschließend außerhalb dieser
  Sandbox, weiterhin ausschließlich mit lokalem Testserver.
- Ein neuer Wave-Test belegte, dass nach einem Rahmenwechsel der nächste Render
  den statischen Cache erneuerte und laufende Wellenanimationen verlor. Die gezielte
  Cachekorrektur erhält beide vorhandenen Rahmenvarianten und die Wellenpfade.
- Neue Testselektoren wurden nach den ersten Läufen korrigiert: versteckte native
  Einstellungen gezielt auslösen, Feedback auf den richtigen Titel und die konkrete
  Version begrenzen und den finalen DOM-Austausch tatsächlich abwarten. Die schmale
  Buchseite liegt in der Kartenansicht, die Gesamtliste in der Logbuchansicht;
  Layoutprüfungen verlangen ausdrücklich sichtbaren Text in der jeweiligen Ansicht.
- Eine bestehende Land-Hover-Erwartung wurde an die beauftragte graue Kontur angepasst.
  Keine bestehenden Tests wurden abgeschaltet und keine Retries hinzugefügt.

## Ergänzende Diagnose und Sichtprüfung

Ein parallel gestarteter isolierter Kontrolllauf verwendete zunächst das
übergeordnete Standardausgabeverzeichnis `test-results`. Playwright entfernte damit
Trace-Arbeitsdateien der noch laufenden Matrix. Der nachgewiesene WebKit-Fehler
`browserContext.close: ENOENT ... recording2.trace` stammt aus dieser Überschneidung.
Der betroffene Matrixlauf wurde beendet; die finale Matrix schreibt ausschließlich
nach `.dev/rc2-test-results`/`.dev/rc2-results.json`. Deploymentausgaben liegen
separat in `deployment-test-results`.

Ein zuvor beobachteter Timeout des unveränderten Beta-Zählertests ist damit nicht
ursächlich erklärt. Sein Trace zeigte einen verzögerten Evaluate-Aufruf der
Notizprüfung; der folgende Prüfbutton-Aufruf begann erst im bereits abgelaufenen
Testbudget. Je ein isolierter Kontrolllauf ohne Budgetänderung bestand auf RC1
(11,0 s) und RC2 (11,9 s). Dies ist kein Beweis für die Ursache des ersten Timeouts.
Der finale vollständige Lauf bleibt für die Freigabe maßgeblich; keine Rerunserie.

Die bestehende Ortsanimationsprüfung musste außerdem ihre alte Annahme „nach
manuellem Beenden der Ortsschilder laufen keinerlei Kartenanimationen“ präzisieren:
„Orte zeigen“ startet laut RC2-Auftrag unabhängige Wellen. Der Test prüft weiterhin
unveränderte 4900-ms-Papier-/Tintenspuren und deren Entfernung; verbleibende
Animationen dürfen nur 4000-ms-Spaltenwellen sein. Nach deren separatem Beenden
müssen die Aktivmarker und sämtliche Kartenanimationen entfernt sein.

Erzeugte Chromium-Browserbilder wurden visuell kontrolliert:

- [Lange Koordinatenliste bei 320 Pixeln](coordinates-320.png): Text und Badges
  bleiben innerhalb der Buchseite; die Seite wächst in der Höhe.
- [Spaltenwellen im ruhigen Rahmen](waves-quiet.png): Ortsschilder liegen darüber.
- [Abgeschwächtes Land-Hover](hover-blocked.png), [rotes Rücknahmeziel](hover-back.png)
  und [vollständige Radarfläche](radar-footprint.png): bestehende Einzelkonturen,
  Stundenkanten und Routenebene bleiben unterscheidbar.
- [C-11-Telegramm](telegram-coordinates.png): ursprüngliche Großschreibung mit
  ergänzter Koordinate.

Zusätzlich wurde die tatsächlich sichtbare Einstellung über native Checkbox-
Bedienung aus- und wieder eingeschaltet. Die Aufnahme der Hoverbilder erfolgte mit
vollständig sichtbarer Karte, damit Screenshot-Scrollen den Mauszeiger nicht vom
Ziel verschiebt. Keine physische Geräteprüfung wird damit behauptet.

[Inhaltsintegrität](content-integrity.json) belegt Bytegleichheit von RC1,
Arbeitsstand und ZIP für alle 15 Episoden, Manifest, Inventar und öffentlichen
Assetkatalog. ZIP-CRC geprüft; keine Neuqualifikation der Geschichten.

## Abgeschlossene Deploymentqualifikation

`DEPLOY_ROOT=/private/tmp/sams-rc2-extracted npx playwright test --config playwright.deployment.config.mjs`:
**344/344 bestanden**, 0 Fehler, 0 Skips, keine Retries (18,6 Minuten).
Chromium Desktop, Pixel-7-Profil, iPhone- und iPad-WebKit. Ausschließlich das frisch
entpackte ZIP unter `/gk/pr38/` und dem alternativen Releasepfad wurde verwendet.
Alle 15 tatsächlichen Episoden, deren Namen, Texte, Identitäten, Start-/Sperrflächen
und Bilder wurden geladen; Feedbackexport, getrennte Phasen, Scrollen, Undo und
beide Rahmenvarianten bestanden. Der neue Pakettest für Koordinaten, Wellen,
Rücknahme und persistente Präferenz bestand in allen vier Projekten.

## Abgeschlossene Browserqualifikation

`npx playwright test --config playwright.rc2.config.mjs`: **374 bestanden,
10 gerätebedingt übersprungen, 0 Fehler, 0 Flakes, 0 Retries** (20,4 Minuten).
Chromium Desktop/Mobil und WebKit Desktop/Mobil. Alle sechs RC2-Punkte sowie die
einschlägigen bestehenden Suites sind enthalten. Die Skips betreffen ausschließlich
Mausprüfungen auf Touchprofilen beziehungsweise reine Touchtests auf Desktop.
[Maschinenlesbarer Ergebnisüberblick](browser-summary.json).

Der zuvor auffällige Beta-Zählertest bestand in der finalen Matrix in allen vier
Projekten. Der erste Timeout bleibt als Entwicklungsbefund oben dokumentiert;
keine Ursache wird aus dem erfolgreichen Nachlauf abgeleitet.

## Abgeschlossene Asset- und Paketprüfungen

`npm run test:assets` mit den bestehenden Python-Voraussetzungen in der temporären
Umgebung: erfolgreich. 24 Assets und ein Hintergrund, die tatsächlichen
Laufzeitplatzierungen sowie sämtliche gültigen Bildpositionen wurden geprüft.
Python-Teilsuites: 14 Bildtests, 4 Rahmentests, 5 Mehrhex-Exporttests und 2
Wasser-Finale-Tests, jeweils erfolgreich. Die Prüfung aller zulässigen
Bildpositionen benötigte unter der parallelen Last rund 35 Minuten.

`python3 tests/test_package.py`: **30/30 bestanden** (162,6 Sekunden).
Das tatsächliche RC2-ZIP wurde mit dem unveränderten `scripts/package.sh` gebaut:
115 Dateien, 17.399.821 Bytes. SHA-256:
`2183992dd9fcd1edd09b3c29d48f3445159afa034eb2ac6408357e472af8333d`.

## Zusätzliche Testumgebungsbefunde der breiten Node-Suite

Die vorhandene CI installiert laut `.github/workflows/tests.yml` neben Pillow
auch NumPy. Das fehlte zunächst lokal und wurde ebenfalls ausschließlich in der
temporären Python-Umgebung ergänzt. Weitere CLI-Fehler mit leerer Ausgabe wurden
auf die lokale temporäre Pfadauflösung eingegrenzt: Bei einem Einstieg unter
`/var/folders/...` ist `import.meta.url` unter Node bereits auf
`/private/var/folders/...` aufgelöst, während `pathToFileURL(process.argv[1])` den
Symlinkpfad enthält. Die bestehende CLI-Main-Erkennung vergleicht beide URLs. Ein
minimales unabhängiges Node-Beispiel zeigte `matches:false` über den Symlink und
`matches:true` über den realen Pfad. Keine CLI wurde in diesem Auftrag geändert.

Die betroffenen Vertragsdateien werden mit `TMPDIR=/private/tmp/sams-rc2-tests`
und der vollständigen temporären Python-Umgebung nachgeprüft. Der einzelne
Map-Batch-Vertrag bestand dabei 12/12. Ergebnisse des restlichen Nachlaufs folgen
nach dessen Abschluss. Die bereits qualifizierten Browser-/ZIP-Prüfungen sind
von diesen ausschließlich lokalen Vertrags-Testvoraussetzungen unabhängig.

Der breite Node-Lauf ist abgeschlossen: 780 Fälle, 693 bestanden, 87 zunächst
fehlgeschlagen. Die gemeldeten Fehler betreffen elf Vertragsdateien (fehlendes
NumPy beziehungsweise CLI-Einstieg über den macOS-Tempsymlink) sowie zwei
Integrationsdateien. Bei einer Integrationsprüfung wurde korrekt ein während des
langen Laufs geänderter Testkonfigurationsstand als „runtime has tracked changes“
abgewiesen; die andere benötigte NumPy zum vorhandenen PNG-Renderer. Der Arbeitsstand
wird vor diesen beiden gezielten Nachprüfungen vollständig committed und danach
während des Laufs nicht verändert. Dies sind keine gelockerten Produktprüfungen.
