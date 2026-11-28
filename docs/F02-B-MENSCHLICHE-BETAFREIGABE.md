# Getrennte menschliche Betafreigabe der C-02-Uberfahrt

`f02b-c02-human-beta-acceptance-1` ist ein eigener, expliziter Beta-Nachweis für
das konkret gebundene erzählerische Insel-/Anlegebedenken. Er ist kein positives
Modellurteil. `qualified`, `batch.decide`, bestehende Modellmethoden und die
ursprünglichen `false`-/`uncertain`-Befunde bleiben unverändert.

Die operative Beta-Auswertung zählt disjunkt `modelQualified` und
`humanBetaAccepted`. Eine Episode ist `betaEligible`, wenn eine dieser beiden
Voraussetzungen tatsächlich aktuell erfüllt ist. Für den autorisierten 15er-Stand
bedeutet das **14 modellqualifizierte Episoden + 1 menschlich angenommene Episode**.
Der normale Modell-Batch darf weiterhin `waiting-inference` melden; der getrennte
Beta-Status ist dann `beta-ready`, wenn alle 15 Episoden beta-verwendbar sind und
keine reguläre Rollenarbeit offen ist. `BETA.json` enthält beide vollständigen
Auswertungen, die Gründe sowie die Annahme-/Belegkette. Kein completed-Modellbatch
wird erfunden und keine Auswahl oder Veröffentlichung vorgenommen.

## Enger Zulässigkeitsbereich

Die Annahme betrifft ausschließlich C-02, Variante `independent-1`, Revision 1,
Claim `c021`, Feld `otherConcerns: uncertain`, benannt durch
`uberfahrt-island-landing-1`. Der genaue Revisionshash, die konkrete Antwort und der
konkrete Restgrund werden aus den unveränderten, ausdrücklich autorisierten
Unterlagen gebunden. Es gibt keine Wortsuche im Reader-`meaning`, keine allgemeine
Override-API und kein Filtern beliebiger uncertain-/other-review-open-Gründe.

Die Prüfung verlangt vor Registrierung und vor jeder erneuten Anwendung:

- Aktuelle, vollständige Reader-/Reviewer-/Vergleichs- und Importkette unter der
  tatsächlich gepinnten Modellruntime; Hinweise `equivalent`, keine regulären
  Reviewer-Findings und ausschließlich der gebundene mathematische Legacygrund.
- Akzeptierte Ergänzungsrohbytes und Receipt exakt gebunden, Herkunft
  `external-manual`, Claimherkunft `reader-inference`, vollständige Bewertung aller
  beteiligten Nicht-Hinweiseinheiten als `public-premise-only`, alle
  Informationsgrenzen `clear`.
- Vollständiger, nicht leerer, begrenzter Enginebeweis ohne Gegenbeispiele, fremde
  Hinweise oder gespeicherte Zielroute. Das einzige verbleibende Ergänzungsergebnis
  muss exakt `other-review-open:c021` sein.
- Keine technische Produktion, Reader-/Reviewer-/Ergänzungsherkunft, veraltete
  Bindung, beantwortete spätere Klärung oder verworfene Variante. Ein Modellname
  kann technische oder unbekannte Herkunft nicht aufwerten.

Ein historischer Produktionsreceipt vor Einführung von `kind` darf nur als der
bereits vorhandene manuelle Deklarationsfall mit `origin: operator-supplied`,
`model:null` und `producedAt:null` weiterverwendet werden. Ein beliebiger Modellname
im alten Format genügt nicht. Reader-/Reviewer- und Ergänzungsreceipts verlangen
explizit `external-manual`. Das ist nachvollziehbare manuelle Herkunft, keine
unabhängig beobachtete Provider-/Modellausführung.

## Eigener unveränderlicher Entscheidungsstore

Der bestehende Freigabeumfang bleibt mit `notAnImplementedAcceptanceReceipt:true`
als Autorisierung erhalten. Proposal, Freigabeumfang und redaktioneller
Entscheidungsbeleg werden bytegleich angehängt; ihre SHA-256-Bindungen werden
geprüft. Erst der neue versiegelte Receipt dokumentiert die tatsächliche Erfassung.
Er enthält Akteur, Begründung, bekanntes Entscheidungsdatum mit
`decisionTime:null` und separat den tatsächlichen ISO-Erfassungszeitpunkt
`capturedAt`. Eine unbekannte Uhrzeit der Nutzerentscheidung wird nicht erfunden.

Gebunden werden Revision, Request-/Quell-/Präsentations-/Kontextbindung,
Batchplan, Modellruntime und Methoden, sämtliche relevanten akzeptierten
Reader-/Reviewerimporte mit Rohbyte- und Receipthashes, Vergleich und Bindungsdatei,
Produktionsherkunft sowie Ergänzungsjob, Input, Methode, Antwortbytes und konkreter
Claim/Restgrund. Identische erneute Registrierung erhält den ersten Receipt und
Erfassungszeitpunkt. Abweichende Entscheidungen oder Bindungen werden nicht
überschrieben. Registrierung allein erzeugt niemals Modellqualifikation; jede
Beta-Auswertung prüft den gespeicherten Nachweis erneut gegen aktuelle Quellen.

Jede Änderung einer gebundenen Revision, Quelle, eines Kontextes, einer Methode,
Antwort oder des Nebenbedenkens invalidiert die Annahme. Es gibt keine automatische
Migration oder Vererbung. Eine spätere neue Entscheidung benötigt eine neue
ausdrückliche Autorisierung und getrennte unveränderliche Ablage; diese enge
Policy erweitert sich nicht selbst auf eine neue Revision oder andere Claims.
Ungültige Registrierungen erzeugen keinen Receipt. Ungültige Reloads liefern
`humanBetaAccepted:false` mit Diagnose. Alle JSON-/UTF-8-Eingänge verwenden den
vorhandenen strikten Parser, einschließlich eingefrorener Antwort-/Receiptbytes.
Scheitert bereits die Runtime-/Storeprüfung des Befehls, wird eine vorhandene eigene
positive Beta-Auswertung archiviert und durch einen aktuellen blockierten Bericht
ersetzt. Ein alter grüner Einstieg bleibt dann nicht als aktuelle Freigabe stehen;
ungeprüfte Modellzahlen werden als unbekannt ausgewiesen, nicht neu klassifiziert.

## Isolierte Bedienung

```
node scripts/flavor-human-beta.mjs register BETA-PLAN.json
node scripts/flavor-human-beta.mjs status BETA-PLAN.json
node scripts/flavor-human-beta.mjs import BETA-PLAN.json
```

Der Plan verlangt `version:1`, `mode:isolated-human-beta`, `modelRuntime`,
`modelCommit`, `continuation`, `store`, `targetDataset`, `approval`, `proposal` und
`decision`. Fortsetzungsplan und neuer Entscheidungsstore müssen physisch innerhalb
der eigenen Kopie liegen. Die unveränderte Modellruntime wird über Commit und
sauberen Codezustand geprüft; ihre eigenen Bindungs-/Storegrenzen gelten weiter.
Neue Beta-Dateien verändern deren Vertragsfingerprint nicht. Vorhandene alte
Lieferungen werden nicht umgebogen. `import` ruft ausschließlich den bestehenden
gepinnten Importweg auf und berechnet danach die getrennte Beta-Auswertung neu.
Keine Provideranbindung und keine echten Modellaufrufe gehören zu diesen Befehlen.

`START.html` zeigt die operative Trennung, Methode/Herkunft, sichtbaren kopierbaren
UTF-8-Stand und einen Eingang. `BETA.json` ist der konkrete Auswertungsnachweis.
Die Auswertung gilt zum angegebenen Beobachtungszeitpunkt; spätere Änderungen
verlangen eine neue Prüfung. Die bereits beobachtete mehrminütige lokale
Gesamt-Neuberechnung bleibt bewusst erhalten und wird über `elapsedMs` dokumentiert.
Dieser Auftrag enthält keine breite Performance-, CI- oder WebKit-Optimierung.

Synthetische positive und negative Regressionen sind technische Proben, keine
empirischen Modellprüfungen oder echten Nutzerannahmen. Nach unabhängiger Review
folgt separat der Integrations-/Darstellungscheck des 15er-Betapakets. Betafreigabe
ist keine Livebetriebs-, Zuverlässigkeits-, Auswahl- oder Veröffentlichungsfreigabe.
