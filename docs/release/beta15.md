# Vollständiger Beta-RC: 15 Fälle

Dieser Branch materialisiert die bereits festgelegten Fassungen auf Basis von main
848d74a77714b1abbce7c439f197ba4cc6992f29. Er deployt und veröffentlicht nichts.
Die normale URL des entpackten Verzeichnisses öffnet die 15er-Auswahl; es ist kein
Katalogparameter nötig. Zehn Singles stehen vor den fünf frei zugänglichen Teilen
von „Sam und das Meer auf dem Küchentisch“: C-08, C-10, C-04, C-13, C-09.
`release-evidence.json` bindet alle 15 konkreten Flavorrevisionen, Präsentationen,
Logik und Freigabearten. C-06 und C-14 verwenden Revision 2; C-14 heißt
„Niemand muss furchtlos sein“. Alle Laufzeitfassungen verwenden dataVersion 3,
unabhängig von der Flavorrevision. Mathematische Identitäten und Lösungen sind
gegen den bestehenden Fallbestand geprüft und unverändert.

## Freigabe und Vertrauensgrenze

`f02b-bound-beta-release-1` ist eine transportable, signierte **Buildattestation**,
kein neuer semantischer Qualifier. Der einmalige private Materialisierungsbefehl
`node scripts/community-release.mjs /ABSOLUTER/EIGENER/KOPIE/BETA-PLAN.json`
führt den vorhandenen `runHumanBeta`-Status erneut aus und verlangt genau 14 echte
Modellqualifikationen und eine menschliche Beta-Annahme bei leeren Arbeitslisten.
Nur auf dieser eigenen Kopie bindet er die vorgeschriebenen Revisionen mit dem
bestehenden Produktionsstore. Er materialisiert mit den vorhandenen Funktionen
und vergleicht Titel, Intro, alle Hinweistexte, Namen und persistierte
Assetzuordnungen exakt mit dem tatsächlich beurteilten öffentlichen Reviewerinput.
Die alte Vorschau ist kein Ersatz für diesen Input: ihre Platzierungs-IDs und
teilweise ihre Startbenennung unterscheiden sich mechanisch vom Produktionsstand.
Die Zuordnung von Asset, Anker und Kartenobjekt bleibt identisch; exportiert werden
die tatsächlich gebundenen Produktions-IDs und deren Reihenfolge.

Die öffentliche Ed25519-Attestation bindet vollständige Präsentationshashes,
Original-Logikhashes und Fingerprints, Revisionsreferenzen, Kontext- und
Belegdigests sowie Methode und Digest des frisch berechneten privaten Berichts.
Der private Schlüssel liegt ausschließlich neben dem privaten Audit. Die
Repo-Autorität wird mit diesem PR ausdrücklich zur Review gestellt: Signaturen
belegen Integrität gegenüber diesem Schlüssel, nicht die semantische Richtigkeit
von Modellantworten. Diese stammt aus dem bestehenden Backend und bleibt anhand
der privaten Belege unabhängig nachprüfbar. Ein neuer Checkout kann die
Attestation, alle öffentlichen Bindungen und das Paket ohne private Stores prüfen.
Ein Wechsel von Schlüssel oder Attestation ist eine neue reviewpflichtige
Releaseübergabe, keine automatische Aufwertung alter Antworten.

C-02 bleibt `modelQualified:false`, `originalOtherConcerns:uncertain` und erhält
allein `humanBetaAccepted:true`. Es gibt kein fingiertes Modell-PASS. Die anderen
14 Fälle verwenden echte Modellqualifikation einschließlich der notwendigen
Ergänzungsnachweise (insbesondere C-15/E05). Historische Methoden und Antworten
werden weder umgeschrieben noch durch diese Buildattestation neu bewertet.
Die Laufzeit enthält weder Attestation/Schlüssel noch Stores, Antwortbytes,
Zielrouten oder persönliche Freigabeunterlagen.

## Bauen und prüfen

Voraussetzungen: Node.js, Python 3 mit Pillow; für Tests `npm ci` und die bestehenden
Playwright-Browser Chromium/WebKit. Vom finalen Commit aus:

```sh
npm run export:community
npm run check:community:release
npm run test:unit
npm run test:content
npm run test:puzzles
npm run test:assets
python3 tests/test_package.py
scripts/package.sh
unzip -q dist/Sams-Gezeitenkarten.zip -d /ABSOLUTER/FRISCHER/PFAD
DEPLOY_ROOT=/ABSOLUTER/FRISCHER/PFAD npx playwright test --config playwright.deployment.config.mjs
shasum -a 256 dist/Sams-Gezeitenkarten.zip
```

`package.sh` ist direkt ausführbar und schreibt ein deterministisches ZIP mit
festen Zeitstempeln, relativen Quellen und `.js`-Modulen. Der Packager prüft die
exakten gebundenen Laufzeit-JSONs einschließlich Inventar und öffentlichem
Assetkatalog, auch bei einer externen Quellkopie mit Communityfällen. Fehlende,
manipulierte oder unvollständige Bindungen verhindern das Ersetzen eines vorherigen
Pakets. Historische Demos bleiben getrennte Repo-Testfixtures; sie gehören nicht
zum Beta-ZIP. Historische lokale B2-Pakete nehmen ihre technischen Fixtures
weiter ausdrücklich auf. Kein Gate wird reduziert.

Der Namensraum bleibt `community:S04-C-v1`. Die Veröffentlichungs-ID ist aus den
finalen Inhaltsbindungen abgeleitet, ohne URL, Verzeichnis, Buildzeit oder Commit.
Ein alternativer URL-Pfad und der bisherige ausdrückliche Communityeinstieg führen
für denselben Bestand zu denselben Feedbackidentitäten. Frühere Datensätze bleiben
lokal erhalten. Die aktuelle Communityansicht und ihr Download enthalten nur
Datensätze dieser Veröffentlichung; vor Abschluss des Katalogladens werden keine
historischen Datensätze versehentlich als aktuelle exportiert. Die allgemeine
Rätselerfahrung und allgemeiner Freitext bleiben wie bisher browserweit gespeichert.
Für den persönlichen Spieltest ein frisches Browserprofil verwenden; es erfolgt
keine automatische Löschung und kein Upload.

## Unabhängige Nachprüfung

1. Gegen main diffen: exakte 15 Referenzen und insbesondere C-06r2/C-14r2,
   Serienreihenfolge, 14+1 und unverändert unsicheres C-02 kontrollieren. Die private
   Materialisierung mit den Originalbelegen abgleichen; Originalablagen nur lesen.
2. Signatur und Präsentations-/Logik-/Assetbindungen prüfen; negative Tests für
   veraltete Texte, Versionen, fehlende/gefälschte und umetikettierte Freigaben lesen.
   Keine zusätzliche mathematische oder erzählerische Redaktion autorisieren.
3. Aus frischem Checkout bauen, tatsächliches ZIP unabhängig inventarisieren und
   mit dem gelieferten SHA vergleichen. Kein privater Schlüssel, Store, Lösung,
   Demo, Prototyp, Generator oder Testwerkzeug darf enthalten sein. Alle lokalen
   Modul-, Puzzle-, Inventar- und Bildreferenzen müssen auflösbar sein.
4. ZIP außerhalb des Checkouts entpacken, normale Start-URL unter Unterpfad testen:
   15 Fälle, reale Karten/Bilder, Namen und Texte, Start/gesperrte Mehrhexflächen,
   Fortsetzen/Rückkehr und tatsächlicher JSON-Download. Bestehende Desktop-/Mobil-
   Chromium-/WebKit-Matrix verwenden. Der Testserver bietet zusätzlich denselben
   Bestand unter einem zweiten Pfad, um identische Datensatzidentitäten zu prüfen.
5. Commitgenaue CI und lokale Prüflogs der Lieferung getrennt bewerten. Historische
   WebKit-Timeouts nicht durch neue Gate-Ausnahmen kaschieren; keine Rerunserie.

Dieser RC ersetzt keinen persönlichen Live-Spieltest. Den vollständigen Spieltest
aller 15 Geschichten führt der Nutzer nach eigenem Deployment durch. Die offene
PR ist bis zu einem späteren Merge nicht main.
