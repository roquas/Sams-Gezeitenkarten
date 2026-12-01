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
