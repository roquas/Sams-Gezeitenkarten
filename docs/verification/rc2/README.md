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
