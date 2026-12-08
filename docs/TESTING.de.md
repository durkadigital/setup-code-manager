# Teststand und praktische Abnahme

Dieser Teststand trennt lokale Prüfungen von Veröffentlichung und praktischer
Abnahme. **0.1.0b11** ersetzt die Druckansicht durch direkte PDF-Downloads.
**0.1.0b10** speichert Ansichten und Standard zentral pro HA-Konto.
**0.1.0b9** korrigiert das Öffnen nativer Filterauswahlen und ergänzt
Standardansichten. **0.1.0b8** ergänzt das Filter-Dropdown und die Inventarwerkzeuge.
**0.1.0b10** wurde auf HA Core 2026.11.1 installiert und nach Neustart und
vollständigem Neuladen mit erhaltenen Einträgen und zentralen Ansichten geprüft.
Automatisierte Prüfungen verwenden synthetische Daten. Zusätzlich wurden ein
reales QR-Foto lokal und die Fotoaufnahme auf dem Ziel-iPhone geprüft.
Private Fotos und Codeinhalte werden nicht im Repository dokumentiert.
Die vollständige praktische Abnahme steht aus.

## Beta 0.2.0b2 am 8. Dezember 2026

Im iPhone-17-Simulator mit Safari und in macOS-WebKit zeigte **Code fehlt**
für acht aktive Beispielgeräte drei offene Codes. Unter **Nicht verknüpft**
blieb ein Treffer. Nach dem Speichern seines Codes fiel der Zähler auf null.
Beim Schließen der Details erhielt der Schalter den Fokus. Chromium deckte
zusätzlich Suche, Raumfilter, Archiv, gespeicherte Ansichten und 320 Pixel
Breite mit zweistelligen Reiterzählern ab.

Für den Release-Stand bestanden 279 JavaScript- und 534 Python-Tests sowie
die Ruff-Prüfungen. Der isolierte Lauf mit Home Assistant Core 2026.11.0
bestand alle 20 Prüfungen. Die Prüfung dieses Schalters auf einem physischen
iPhone steht aus.

## Beta 0.2.0b1 am 27. November 2026

534 Python-Tests und 276 JavaScript-Tests bestanden. Ruff bestätigte die Code-
und Formatprüfungen. Der isolierte Lauf mit HA Core 2026.11.0 bestand alle 20
Prüfungen, darunter der maskierte Inventarabruf, das gezielte Lesen eines Codes
und das Laden der lokalen OCR- und Backup-Dateien über HTTP. Der Lauf meldete
keinen Fehler der Integration.

WebKit und Chromium wurden mit synthetischen Daten für Fotoerkennung, gezielten
Codeabruf und Wiederherstellung geprüft. Die Prüfung auf dem physischen iPhone
steht aus.

## Lokale Abschlussprüfung von 0.1.0b11 am 10. November 2026

- **473 Python-Tests** und **250 JavaScript-Tests** bestanden.
- Isolierter HA-Core-Lauf: **19 Prüfungen** bestanden. Alle **10** versionierten
  Web-Dateien, einschließlich `pdf.js` anstelle von `print.js`, antworteten mit
  HTTP 200. Keine Integrationsfehler; die Quelldateien blieben während des Laufs
  unverändert. SHA-256 der getesteten Integrationsdateien:
  `b15eccea7b6cece888557157f3fecac9dfb456611d9378bef41c13855902262b`.
- Browserprüfung am Desktop und bei **390 × 844 Pixeln** mit vier echten
  PDF-Downloads bestanden: Einzelkarte ohne Notizen (1 Seite), mit Notizen
  (1 Seite), zwei gefilterte Geräte (2 Seiten) und ein markiertes Gerät (1 Seite).
  Die Dateien wurden mit `pypdf` auf genaue Gerätenamen, Notizumfang, QR-Inhalt und
  manuellen Matter-Code geprüft. Kein Popup, keine Warnungen oder Fehler in der
  Browserkonsole, kein horizontales Überlaufen. Der mobile Dialog passte mit
  erreichbarem Footer in 844 Pixel Höhe; Notizen waren bei jedem neuen Export
  zunächst wieder ausgeschaltet.
- PDF-Tests prüfen echte PDF-Dokumente, getrennten Original-QR und manuellen
  Matter-Code, führende Nullen, eingebettete Unicode-Schriften, Notiz-Opt-in,
  Seitenumbrüche und vollständige lange Codeinhalte. Begrenzte QR-Ressourcen
  erzeugen einen sichtbaren Textrückfall; Ausgabe-, Text- und Seitenlimits liefern
  sichere Fehler statt gekürzter Dokumente.
- Managerprüfungen sichern die genaue Geräteauswahl und Reihenfolge, aktuelle
  HA-Namen und Räume, fehlende IDs ohne Teil- oder Gesamtexport sowie unverändertes
  Inventar ab. Abgebrochene Rendering-Aufträge werden vor dem Entladen beendet;
  Fehlerdiagnostik enthält keine eingereichten Codewerte.
- **22 PDF-Paneltests** prüfen leichte ID-/Namens-Snapshots ohne kopierte Codes,
  genaue Anfrageparameter, Notizen zunächst aus, Doppelklickschutz und Download
  ohne Popup oder Browser-Druckaufruf. Schließen während der Erstellung,
  Disconnect und Kontowechsel verhindern verspätete Downloads und Änderungen an
  einem späteren Entwurf. Inkonsistente Antworten werden nicht heruntergeladen.
- **19 Download-Helfertests** prüfen unter anderem MIME, Dateinamen, Anzahl,
  Base64-/Bytekonsistenz, PDF-Kennung und die begrenzte Lebensdauer der Blob-URL.
  **Download gestartet** wird nicht als dauerhaft gespeicherte Datei ausgegeben.
- Der Loopback-Vorschau-Server bestand **13 HTTP-Prüfungen** mit synthetischen
  Daten und echter PDF-Erzeugung: Host-/Origin-Grenzen, 4-MiB-Anfragelimit,
  Ablehnung von Chunked-Requests, generische Fehler, `no-store`, keine CORS-Freigabe
  und keine Request-/Inhaltslogs. Dabei wurde Home Assistant nicht gestartet.

Die Vorschau verwendet denselben Renderer wie die Integration. Der Ablauf für
reproduzierbare synthetische PDFs und Raster-/QR-Prüfungen steht im
[Entwicklungsleitfaden](../PROJECT.md#oberflächenvorschau). Das erzeugte
Beispieldokument umfasst **3 Seiten und 49.117 Bytes**; die drei gerasterten
Matter-, HomeKit- und Z-Wave-QRs wurden exakt auf ihren Originalinhalt zurückgelesen.
ReportLab- und Bitstream-Vera-Lizenztexte werden unverändert mitgeliefert; siehe
[Herkunft](PROVENANCE.md#pdf-generation-and-fonts).

Die iOS-Unterstützung für Download und Teilen ist anhand der offiziellen
Companion-App-Quellen geprüft; dies ersetzt keinen physischen PDF-Downloadtest.
Beta 11 ist noch nicht veröffentlicht oder im Zielsystem installiert.
PDF-Speichern/Teilen auf dem physischen Ziel-iPhone und PDF-Download auf Android,
Livekamera und vollständiger HA-Restore bleiben eigene praktische Abnahmen.
[Versionshinweise](releases/0.1.0b11.md) · [Bedienung](USAGE.de.md).

## Lokale Abschlussprüfung von 0.1.0b10 am 10. November 2026

- **425 Python-Tests** und **242 JavaScript-Tests** bestanden.
- Isolierter Lauf mit echtem **HA Core 2026.11.0 / Frontend 20261028.4**:
  **17 Prüfungen** bestanden; alle **10** versionierten Web-Dateien antworteten
  mit HTTP 200, keine Integrationsfehler. Abschluss des nach der Formatierung
  wiederholten Laufs: **10. November 2026, 15:49:59 UTC**. Die Quelldateien blieben
  während des Laufs unverändert. SHA-256 der getesteten Integrationsdateien:
  `9ffe361bba4f4d0dfc8872e1bce17a006616b80762eac520a71971da30368d94`.
- Browserprüfung in der lokalen Demo am Desktop und bei **390 × 844 Pixeln**:
  Ansicht erstellen, Standard setzen und aufheben sowie nach Neuladen anwenden
  bestanden. Ein vorübergehender Flur-Filter blieb bei einer Aktualisierung
  erhalten. Verfügbare und gesperrte Speicheraktionen, Schließen per **Fertig**
  und Escape sowie Darstellung ohne horizontales Überlaufen geprüft. Keine
  Warnungen oder Fehler in der Browserkonsole. Die Demo simuliert den zentralen
  Speicher mit synthetischen Daten.
- Zwei unabhängige Panelinstanzen mit getrennten Browser-Speichern und einem
  gemeinsamen Testserver prüfen denselben Ansichtskatalog und Standard pro Konto.
  Andere Konten und HA-Instanzen bleiben getrennt. Alte Revisionen werden nicht
  angewendet; Konflikte laden den aktuellen Katalog ohne Überschreibungsversuch.
- Kontoübergänge sind abgesichert: Sofortiges Leeren des bisherigen Katalogs und
  Sperren der Speicheraktionen, Zurücksetzen von Filtern und Suche sowie Ablehnen
  verspäteter Speicherantworten. Ein Konto ohne Standard startet mit den normalen
  Listeneinstellungen.
- Migrationstests prüfen die vollständige Übernahme vorhandener lokaler v1-
  Ansichten samt Standard nur bei zentraler Revision 0 und leerem Katalog.
  Parallele Erstübernahmen lesen den Gewinner; ein bewusst geleerter zentraler
  Katalog wird nicht wieder gefüllt. Die lokale Sicherung bleibt unverändert.
  Zusätzliche lokale Ansichten werden nur ausdrücklich übernommen; der zentrale
  Standard bleibt dabei bestehen.
- Backendprüfungen decken die private, atomar geschriebene Einstellungsdatei,
  Kontozugriff, Revisionen, Schreibfehler und die Trennung vom Inventar ab.
  Die gespeicherten Auswahlwerte enthalten weder Suchtexte noch Codeinhalte.

Die Einstellungsdatei `.storage/setup_code_manager_preferences` wird mit der
HA-Konfiguration gesichert; Inventar und JSON-/CSV-Austauschformat bleiben
unverändert. Beta 10 wurde veröffentlicht und auf **HA Core 2026.11.1** installiert.
Nach Neustart und vollständigem Neuladen waren **13 Einträge** erhalten; alle
waren als **Code gespeichert** gekennzeichnet. Die Ansicht **Home** wurde aus dem
Browser zentral übernommen.
Zwei getrennte Browser-Sitzungen unter unterschiedlichen HA-Adressen prüften
denselben Kontokatalog; dies ist keine Abnahme auf dem physischen iPhone.
Physischer iPhone-Nachtest und vollständiger HA-Restore bleiben offen.
[Versionshinweise](releases/0.1.0b10.md) · [Bedienung](USAGE.de.md).

## Lokale Abschlussprüfung von 0.1.0b9 am 10. November 2026

- **319 Python-Tests** und **218 JavaScript-Tests** bestanden, einschließlich
  der Sprachwechsel- und ARIA-Prüfung.
- Isolierter Lauf mit echtem **HA Core 2026.11.0**: **14 Prüfungen** bestanden;
  alle **10** versionierten Web-Dateien antworteten mit HTTP 200. Keine
  Integrationsfehler. SHA-256 der getesteten Integrationsdateien:
  `d4cbbc0b585383ffd4be38801cf295ffbf4f9f061dffba38ae03bf5bf383f1f8`.
- Browserprüfung mit synthetischen Daten am Desktop und bei **390 × 844 Pixeln**
  bestanden: Standard setzen und aufheben, nach Neuladen automatisch anwenden
  sowie zwischenzeitlich geänderte Filter bei einer HA-Aktualisierung behalten.
  Mobile Filter öffnen ohne Select-Autofokus; Gerätedetails schließen erreichbar;
  kein horizontales Überlaufen und keine Anwendungsfehler in der Browserkonsole.

Die automatisierten Paneltests prüfen, dass **Filter** kein natives Auswahlfeld
automatisch fokussiert. Raum- und Etagenänderungen aktualisieren die Treffer,
während Filterbereich und Auswahlfelder als dieselben DOM-Elemente verbunden
bleiben. Der Desktop-Popover bleibt dabei ohne erneutes Schließen und Öffnen offen.
Dies sichert die gemeldeten mobilen Fehler ab: sofort geöffnete Raumauswahl und
erneutes Öffnen nach einer Auswahl. Ein Nachtest auf dem physischen iPhone bleibt
eine getrennte Abnahme.

Tests für Standardansichten prüfen das erstmalige Anwenden nach Auflösung von
HA-Instanz und Konto, den Erhalt vorübergehender Filter bei späteren HA-Updates
sowie den Wechsel zu einem anderen Konto. Setzen, Aufheben und Löschen eines
Standards sind einschließlich Speicherfehlern geprüft. Vorhandene Ansichten im
bisherigen Speicherformat bleiben erhalten; der Standard gilt browserlokal pro
HA-Instanz und Konto. Suchtexte und Codeinhalte werden weiterhin nicht gespeichert.

Das Inventar- und Austauschformat bleibt unverändert. Die bisherige v1-Hülle für
Ansichten erhält nur eine optionale Standard-ID; bestehende Ansichten bleiben
ohne Migration erhalten. Beta 9 wurde veröffentlicht und auf **HA Core 2026.11.1**
installiert. Nach Neustart und vollständigem Neuladen waren alle **13 Einträge**
weiterhin mit HA verknüpft und als **Code gespeichert** gekennzeichnet. Die
Browser-Standardansicht **Home** wurde nach Neuladen geladen. Die Abnahme auf dem
physischen iPhone steht weiterhin aus.
[Versionshinweise](releases/0.1.0b9.md) · [Bedienung](USAGE.de.md).

## Lokale Abschlussprüfung von 0.1.0b8 am 10. November 2026

- **319 Python-Tests** und **196 JavaScript-Tests** bestanden; Ruff-Code-, Format-
  und Whitespaceprüfung bestanden.
- Isolierter echter HA-Core-Lauf: **14 Prüfungen**, alle **10** versionierten
  Web-Dateien mit HTTP 200 erreichbar, keine Integrationsfehler. Adminschutz,
  ausgewählter JSON-/CSV-Export, Ablehnung entfernter IDs und Rechteprüfung auch
  bei ausgewählten IDs bestanden.
- Backendtests prüfen aktuelle HA-Bereiche, Etagen und direkte Gerätelabels,
  Aktualisierung durch Registry-Ereignisse und rein abgeleitete Metadaten.
  Die Daten erscheinen weder dauerhaft im Store noch im Austauschformat.
- Browserprüfung mit synthetischen Daten bei Desktopbreite und **390 × 844 Pixeln**:
  Filter öffnen/schließen, sichtbare aktive Bedingungen, aufklappbare weitere Filter,
  Etage plus Label, Sortierung, Raumgruppen und deren Ein-/Ausklappen.
  Dropdown bleibt im sichtbaren Fenster; mobil kein horizontales Überlaufen.
- Gespeicherte Ansicht nach Neuladen angewendet. Unit-Tests prüfen Isolation pro
  HA-Instanz/Konto, defekten/gesperrten Browser-Speicher und fehlende Geheimnisse
  oder Suchtexte in gespeicherten Auswahlwerten.
- Auswahl-Export im Browser heruntergeladen und geprüft: genau der eine markierte
  synthetische Eintrag. Serverseitige JSON-/CSV-Roundtrips prüfen zusätzlich
  Teilbestände einschließlich Archiv und unveränderte Inventardaten.
- Geführte Erfassung im Browser: unberührten Schritt überspringen, synthetischen
  Matter-Code speichern und erst danach den nächsten Eintrag öffnen. Regressionen
  prüfen falsche QR-Familie, Save-/Refreshfehler und Antworten nach erneutem Verbinden.
- Ein reproduzierter Race zwischen der Aktualisierung nach dem Speichern und einem
  automatischen Update ist abgesichert: überholte Abfragen warten auf die neueste
  laufende Abfrage, unabhängig von der Antwortreihenfolge.
- Druck: Bestätigung und Notiz-Opt-in im Browser geprüft; dieselbe generierte
  Dokumentansicht mit synthetischen Daten am Desktop und mobil gerendert. Original-
  QR und abgeleiteter Matter-Code sind getrennt dargestellt. Tests lesen die
  generierten Matter-, HomeKit- und Z-Wave-QRs mit dem echten Decoder zurück und
  prüfen lokale Ressourcen, sichere Texte und den Lebenszyklus des Druckfensters.
- Keine Anwendungsfehler in der lokalen Browserkonsole. Screenshots enthalten nur
  Beispieldaten; echte Gerätecodes oder private Betriebshinweise werden nicht veröffentlicht.

Dieser Stand ist lokal geprüft. Die Installation von Beta 8 im Zielsystem und ein
physischer Druck beziehungsweise PDF-Export im tatsächlichen Zielbrowser sind
getrennte Abnahmen. iPhone-Livekamera und vollständiger HA-Restore bleiben offen.
[Versionshinweise](releases/0.1.0b8.md) · [Bedienung](USAGE.de.md).

## Abschlussprüfung von 0.1.0b7 am 10. November 2026

- **299 Python-Tests** und **104 JavaScript-Tests** bestanden, einschließlich
  22 neuer Prüfungen für Such- und Filterlogik, Panelanbindung und Fokus.
- Ruff-Code-, Format- und Whitespace-Prüfung bestanden.
- Browserprüfung mit synthetischen Daten: Notizsuche, wörtliche `MT:`-Suche und
  Suche des abgeleiteten manuellen Codes mit Leerzeichen; kombinierte Auswahl
  **Wohnzimmer + Matter + Code fehlt / Code vorhanden** und Zurücksetzen.
- Desktop und **390 × 844 Pixel** mit simuliertem iPhone-Sicherheitsabstand:
  alle Filter bedienbar, Auswahlfelder mindestens 44 px hoch, kein horizontales
  Überlaufen. Details öffnen und schließen; Zurücksetzen fokussiert die Suche.
- Isolierter echter HA-Core-Lauf: **13 Prüfungen** bestanden, alle acht
  versionsbezogenen Web-Dateien mit HTTP 200 erreichbar, keine Integrationsfehler.
  Einrichtung, Adminschutz, Speichern, Export und Neuladen bestanden.
- Versionsbezogene Einbindung der neuen Datei `filters.js` einschließlich
  Cacheinvalidierung ist durch die Integrationstests abgedeckt.

Diese Browserprüfung verwendet die lokale Vorschau. Installation und Abnahme
im Zielsystem werden getrennt dokumentiert.

## Abschlussprüfung von 0.1.0b6 am 10. November 2026

- **299 Python-Tests** und **82 JavaScript-Tests** bestanden.
- Ruff-Code- und Formatprüfung bestanden.
- Isolierter HA-Core-Lauf: **13 Prüfungen** bestanden, alle sieben
  versionsbezogenen Web-Dateien erreichbar, keine Fehler der Integration.
- Lokale Browserprüfung mit Beispieldaten: Übersicht → Details → Schließen →
  Importieren. Der Übernahmehinweis und **Originaldaten prüfen** erscheinen
  weder in der Übersicht noch im Importdialog.
- Desktopansicht und mobile Darstellung bei **390 × 844 Pixeln** geprüft.
  Die maskierten Original- und manuellen Matter-Codes bleiben getrennt sichtbar;
  der Detailbereich lässt sich schließen. Keine Anwendungsfehler in der Konsole.
- Aktuelle öffentliche [Screenshots](screenshots/) enthalten ausschließlich
  Beispieldaten; keine privaten Geräte oder realen Einrichtungscodes.

Diese Prüfungen sind kein physischer iPhone-Kameratest und kein vollständiger
HA-Backup-Restore. Installation im Zielsystem wird getrennt dokumentiert.

## Lokaler Entwicklungsstand 0.1.0b5

Nach der Installation von Beta 4 konnte Safari ein neues Panel mit einer älteren,
unversioniert importierten Übersetzungsdatei kombinieren. Dadurch erschien etwa
`codeStored` statt **Code gespeichert**. Ein frischer Abruf der Übersetzungsdatei
enthielt den korrekten Text; die gespeicherten Codes waren weiterhin vorhanden.

Beta 5 verwendet einen gemeinsamen versionsbezogenen Pfad für das Panel und
alle nachgeladenen JavaScript-, CSS- und Decoderdateien, einschließlich
verschachtelter Importe. Die Korrektur betrifft das Laden der Oberfläche;
Speicherformat, Inventar und Codes bleiben unverändert.

**Abschlussprüfung am 10. November 2026:** 299 Python- und 82 JavaScript-Tests
bestanden. Ein Regressionstest ändert nur eine Übersetzungsdatei und prüft, dass
alle sieben tatsächlich referenzierten JS-/CSS-/Decoderadressen wechseln; vor
der Korrektur blieb dieser Test rot. Ein weiterer Test prüft die stabile Basis
bei erneutem Einrichten. Ruff, Format- und Whitespace-Prüfung bestanden.

Der isolierte Lauf mit echtem HA Core bestand 13 Prüfungen. Alle sieben Assets
antworteten unter der tatsächlich registrierten Versionsbasis mit HTTP 200;
Adminschutz, Speichern, Export und Neuladen bestanden, ohne Integrationsfehler.
Die anschließende Installation und Oberflächenprüfung im Zielsystem ist unten
gesondert dokumentiert.
[Versionshinweise](releases/0.1.0b5.md).

## Lokale Prüfung von 0.1.0b4 am 10. November 2026

Die Beta ergänzt drei zusammengehörige Funktionen:

- Zu gültigen gespeicherten `MT:`-QRs automatisch den manuellen Matter-Code mit
  11 oder 21 Ziffern ableiten. Original und Zifferncode bleiben unabhängig maskiert,
  anzeigbar und kopierbar; auch ältere Einträge benötigen keinen erneuten Scan.
- Vorhandene Codes grün als **Code gespeichert** kennzeichnen. Der separate
  Online-/Offline-Status beschreibt weiterhin die Erreichbarkeit des HA-Geräts.
- Namen und Räume vorhandener verknüpfter HA-Geräte automatisch übernehmen,
  einschließlich späterer Umbenennungen und Raumänderungen. Diese Felder sind im
  Panel schreibgeschützt. Mehrere Verknüpfungen ergeben eindeutige, sortierte Namen
  und Räume. Ohne vorhandene HA-Verknüpfung sind manuelle Angaben möglich;
  Notizen bleiben immer bearbeitbar.

Die Matter-Ableitung erfolgt nur zur Laufzeit. Es entsteht kein zweiter
gespeicherter Code; JSON, CSV und HA-Backups behalten den Original-QR. Nach Import
oder Wiederherstellung wird der manuelle Code erneut berechnet. Beim Entfernen
des letzten verknüpften HA-Geräts bleiben die zuletzt bekannten Namen und Räume
sowie die Codes erhalten. Eine Migration des Speicherformats ist nicht erforderlich.

Die Referenz für die Umrechnung sind die
[offiziellen Matter-Testvektoren](https://github.com/project-chip/connectedhomeip/blob/master/src/setup_payload/tests/run_python_setup_payload_test.py)
und der [offizielle Generator](https://github.com/project-chip/connectedhomeip/blob/master/src/setup_payload/ManualSetupPayloadGenerator.cpp).
Standard-Flow ergibt 11 Ziffern, User-Intent- und Custom-Flow jeweils 21, einschließlich
Verhoeff-Prüfziffer. Führende Nullen bleiben erhalten.

**Abschlussprüfung am 10. November 2026:** 297 Python- und 82 JavaScript-Tests
bestanden. Ruff, Format-, Syntax- und Whitespace-Prüfungen bestanden. Die Tests
prüfen zusätzlich die offiziellen Matter-Referenzvektoren, reine Laufzeitdaten,
HA-Identität bei Speichern/Import/Umbenennen/Entfernen sowie schreibgeschützte
HA-Angaben und getrennte Code-/Erreichbarkeitsanzeigen.

Die lokale Browserprüfung bei 390 × 844 Pixeln bestätigt den zusätzlichen
maskierten Matter-Code, die formatierte Ziffernanzeige und das Kopieren ohne
Trennzeichen durch anschließendes Einfügen in einen verworfenen Testentwurf.
Verknüpfte Namen/Räume sind Textanzeigen; die eigene Notiz bleibt editierbar.
Grüne Speicherkennzeichnungen sind auch bei einem nicht erreichbaren Testgerät
sichtbar. Alle Browserdaten sind synthetisch. Die Zahlen in den folgenden
Abschnitten beziehen sich ausdrücklich auf frühere Betas.

Für die praktische Abnahme im Zielsystem sind zusätzlich zu den bisherigen Fällen
zu prüfen: bestehender Matter-QR ohne neuen Scan, getrenntes Anzeigen und Kopieren,
grüner Speicherstatus bei einem Offline-Gerät, HA-Umbenennung und Raumwechsel,
mehrere Verknüpfungen sowie Datenerhalt nach Entfernen der letzten Verknüpfung.
[Versionshinweise](releases/0.1.0b4.md).

## Lokale Prüfung von 0.1.0b3 am 7. November 2026

Die Gerätedetails besitzen einen festen Kopf mit sicherem Bildschirmabstand und
einen separat scrollbaren Inhalt. Lange Titel sind auf zwei Zeilen begrenzt;
Standort, Modell und weitere Angaben stehen im Scrollbereich. Die Scrollposition bleibt beim Anzeigen eines
Codes und beim Aktualisieren desselben Geräts erhalten. Schließen per Schaltfläche
oder Escape maskiert aufgedeckte Codes und gibt den Fokus an den zugehörigen
Listeneintrag zurück; fehlt dieser in der gefilterten Liste, erhält die Suche den
Fokus. Ein anderes oder erneut geöffnetes Gerät beginnt oben.

- **270 Python-Tests und 48 Node-Tests bestanden.** 15 neue Verhaltenstests
  prüfen Scrollposition, Fokus und Schließen; die 33 früheren Node-Tests bleiben enthalten.
- Browserprüfung mit 390 × 844 Pixeln und simuliertem oberen Sicherheitsabstand
  von 59 px: Zuvor war die Detailansicht 1001 px hoch und besaß keinen nutzbaren
  eigenen Scrollbereich. Die Schließen-Schaltfläche begann bei 18 px hinter der
  Statusleiste. Nach der Korrektur ist die Ansicht 844 px hoch; die Schaltfläche
  beginnt bei 71 px und der Inhalt ist bis zum Ende erreichbar.
- Scrollen bis zum unteren Inhalt und anschließendes Schließen wurden in der
  lokalen Browserprüfung erfolgreich ausgeführt.
- Querformat mit 844 × 390 Pixeln und seitlichen Sicherheitsabständen von je
  44 px: Scrollbereich und untere Aktionen erreichbar, Schließen bei 20 px.
- Ein 1024 px breites Fenster mit 235 px HA-Seitenleiste lässt dem Panel 789 px;
  die schmale Detailansicht greift auch bei dieser Containerbreite. Bei 1440 px
  bleiben Geräteliste und Detailansicht nebeneinander sichtbar.
- Ein Grenzfall mit jeweils 256 Zeichen in Name, Standort und Modell, 30 Zeilen
  Notizen und drei Codes bleibt mit begrenztem Titel und scrollbarem Inhalt bedienbar.

Diese Messung mit simulierten Insets ersetzt keine Abnahme in der iPhone-
Companion-App. Installation und der spätere WebKit-Test am laufenden HA-System
sind unten gesondert dokumentiert; die ausdrückliche Bestätigung auf dem
physischen iPhone steht noch aus.
[Versionshinweise](releases/0.1.0b3.md).

## Lokale Prüfung von 0.1.0b2 am 7. November 2026

Diese Beta ergänzt:

- **Foto aufnehmen** über den Systemdialog bei HTTP-Aufrufen sowie eine separate
  Auswahl vorhandener Fotos. Der Livevideo-Zugriff benötigt weiterhin einen sicheren
  Browserkontext und eine Kamerafreigabe.
- QR-Erkennung mit mehreren Bildauflösungen und begrenzten Erkennungsversuchen.
- Abstände mobiler Vollbilddialoge unter Berücksichtigung der HA-/Companion-App-Insets.

Die Bildvorbereitung verwendet zuerst ein HTML-Bildelement; `ImageBitmap` dient
nur als Rückfall beim Öffnungsfehler. Für die QR-Erkennung werden Bildgrößen mit
maximal 2400, 1200 und 600 Pixeln Kantenlänge geprüft. Damit wird das Originalfoto
auch im Safari-Panel korrekt verarbeitet.

Abgeschlossen wurden:

- **270 Python-Tests** und **33 Node-Tests** bestanden; darunter 20 Scanner- und
  13 Paneltests.
- Ruff-Codeprüfung, Ruff-Formatprüfung, JavaScript-Syntaxprüfung und
  Git-Whitespace-Prüfung bestanden.
- Reales Original-JPEG in der produktiven Panelkomponente der lokalen Safari-Vorschau
  ausgewählt: **Matter-Code erkannt**, maskiertes Codefeld gefüllt. Der Entwurf
  wurde ohne Speichern verworfen.

Der lokale Fototest belegt die Erkennung im Safari-Panel. Die anschließende
Prüfung auf dem Ziel-iPhone ist unten getrennt dokumentiert. Die unten genannten
**12 Node-Tests** bleiben als früherer Teststand erhalten.

## Automatisierte Prüfungen

Die Python-Tests laufen gegen Home Assistant 2026.11.0 auf Python 3.14.4. Sie
prüfen Codevalidierung, Inventar-/Austauschformate, atomare Dateispeicherung,
Geräteverwaltung, Administratorrechte und Integration-Lebenszyklus. Die Node-Tests
verwenden den tatsächlich mitgelieferten QR-Decoder und erzeugte QR-Pixelbilder.

Besonders abgedeckt:

- Matter-, HomeKit- und Z-Wave-Format-/Prüfsummenprüfung; führende Nullen.
- JSON-/CSV-Rundlauf einschließlich Unicode, Notizen, leeren Codes und Archiv.
- Ungültige, doppelte und unbekannte Daten; sichere CSV-Zellen; wiederholter Import.
- HA-Geräte entfernen, offline halten und explizit löschen; Codes bleiben erhalten.
- Gleiche HA-ID mit mehreren Protokollen; keine Zusammenführung nach Namen oder Seriennummer.
- Veraltete Bearbeitung, verschwundene Auswahl, belegte Verknüpfungen und Importkonflikte.
- Schreibfehler, beschädigte Dateien, Abbruch während Dateischreiben und Integration-Neuladen.
- Adminschutz aller API-Befehle; Fehler und Änderungsereignisse ohne Codeinhalte.
- QR-Pixeldaten einschließlich invertierter/gedrehter Bilder; Kamera-/Fotoressourcen nach Abbruch freigeben.

Die lokalen Befehle stehen im [Entwicklungsleitfaden](../PROJECT.md#lokale-entwicklung). Auf GitHub sind auch die
[Tests](https://github.com/durkadigital/setup-code-manager/actions/runs/42364597060)
und [Hassfest](https://github.com/durkadigital/setup-code-manager/actions/runs/42364597053)
für den veröffentlichten Entwicklungsstand `d9a70e6` bestanden. Die HACS-Validierung
prüft Repository-Voraussetzungen; sie bedeutet keine Aufnahme in den HACS-Katalog.
Diese CI-Nachweise beziehen sich auf den genannten Entwicklungscommit und sind
von den oben dokumentierten lokalen Läufen für die nachfolgenden Betas zu unterscheiden.

## Isolierter Lauf mit echtem Home Assistant

`dev/smoke_ha.py` startet Home Assistant Core 2026.11.0 mit dem dazugehörigen
Frontend 20261028.4 und temporärer Konfiguration auf `127.0.0.1`. Der Test verwendet
synthetische Administrator-/Standardbenutzer und einen automatisch gewählten Port.
Er nutzt weder eine vorhandene HA-Konfiguration noch echte Zugangsdaten. Zusätzliche
Pakete werden während dieses Laufs nicht automatisch nachinstalliert.

Der für **0.1.0b1** erneuerte Lauf am 7. November 2026 bestand **13 Prüfungen**: Integration und Frontend
normal einrichten, Config-Flow abschließen, sieben Web-Dateien per HTTP abrufen,
anonymen sowie unberechtigten API-Zugriff abweisen, als Administrator speichern und
exportieren, Daten beim Entladen/Neuladen behalten und eine zweite Einrichtung
verhindern. Anschließend wurden HA beendet, die temporären Dateien entfernt und
der geschlossene Port geprüft. Es gab keine Fehlerprotokolle unserer Integration.

Der [Ergebnisbericht](testing/runtime-smoke-2026-11-07.json) enthält Versionen,
Prüfergebnisse und einen Hash der getesteten Integrationsdateien. In der minimalen
Python-Testumgebung fehlen Abhängigkeiten einiger fremder optionaler HA-Komponenten,
etwa Kamera, Sprachassistent und Analytics; deren Startfehler stehen ausdrücklich
im Bericht. Unsere Integration sowie HTTP, Frontend und API wurden erfolgreich geladen.
Dieser Test ist keine HA-OS-, Smartphone-, Geräte- oder vollständige Restore-Abnahme.

Installation und Aufruf stehen im [Entwicklungsleitfaden](../PROJECT.md#isolierter-ha-lauf). Der zusätzliche
Frontend-Download gehört nur zur optionalen `requirements-runtime-test.txt`, nicht
zur normalen Unit-Testumgebung.

## Oberfläche

`dev/index.html` lädt dieselbe produktive Web-Komponente mit einer simulierten
HA-Verbindung. Ein sichtbarer Hinweis kennzeichnet Beispieldaten. Diese Vorschau
testet Darstellung und Interaktion; sie ersetzt keine Installation in Home Assistant.
Die Beispieldaten werden beim Neuladen zurückgesetzt.

## Frühere Installationsprüfung von 0.1.0b1 auf Home Assistant OS

Am 7. November 2026 auf **HA OS 18.4 / Core 2026.11.0 / Frontend 20261028.4** geprüft:

- Marketplace-Installation von **Setup Code Manager 0.1.0b1**, Autor `durkadigital`,
  Installationsverzeichnis `setup_code_manager`.
- Einrichtung über den Config-Flow erfolgreich; das Administrator-Panel zeigte
  automatisch erkannte, verknüpfte Geräte.
- Ein echter HA-Neustart wurde abgeschlossen; danach waren die Einträge weiterhin sichtbar.
- Geräteerfassung, manuelle Eingabe und HA-Geräteauswahl mit dem voreingestellten
  Filter **Ohne Matter-Code** wurden ohne Speichern geprüft.

In diesem Lauf wurden keine Codes gespeichert und weder Migration noch Import ausgeführt.
Dieser Installationsnachweis belegt deshalb noch keine Codepersistenz nach Neustart,
Export-/Import-Abnahme, echten Companion-App-Scan oder vollständige Wiederherstellung.

## Prüfung von 0.1.0b2 auf dem Ziel-iPhone

Am 7. November 2026 wurde **0.1.0b2** auf dem HA-OS-Zielsystem installiert. Der Nutzer
bestätigte die Fotoaufnahme in der iPhone-Companion-App über den HTTP-Zugang.
Der anschließend übermittelte Screenshot zeigt den erkannten und gespeicherten
realen Gerätecode. Private Bilder und Codewerte werden nicht übernommen.

Dieser Fototest allein prüfte noch keine Neustartpersistenz. Der spätere Neustart
mit `0.1.0b3` ist im folgenden Abschnitt dokumentiert. Weitere Geräte, Abbruchfälle
und der Livevideo-Test über HTTPS bleiben offen.

## Installation und WebKit-Prüfung von 0.1.0b3 auf Home Assistant OS

Am 7. November 2026 wurde die veröffentlichte **0.1.0b3** über den Marketplace auf
dem Zielsystem installiert und Home Assistant neu gestartet. Danach zeigte das
Panel weiterhin die vorhandenen Geräte einschließlich gespeicherter Codes.

Die tatsächliche HA-Oberfläche wurde anschließend in Safari/WebKit mit einer
Darstellungsgröße von **390 × 844 Pixeln** geprüft: Detailinhalt bis zum Ende
scrollbar, Schließen-Schaltfläche erreichbar und Rückkehr zur Liste erfolgreich.
Dies ist ein Browsertest am laufenden HA-System; die ausdrückliche Bestätigung
des korrigierten Layouts auf dem physischen iPhone steht noch aus.

## Installation und Prüfung von 0.1.0b4 auf Home Assistant OS

Am 10. November 2026 wurde vor dem Update eine **verschlüsselte lokale HA-Sicherung**
erstellt. Anschließend wurde **0.1.0b4** auf dem Zielsystem mit
**HA Core 2026.11.1** installiert und Home Assistant neu gestartet. Danach waren
die vorhandenen Geräte einschließlich gespeicherter Codes sichtbar. Die verknüpften
Geräte zeigten die übernommenen aktuellen Namen und Räume aus Home Assistant.

In Safari erschien jedoch `codeStored` statt **Code gespeichert**: Das neue Panel
verwendete noch eine zwischengespeicherte ältere Übersetzungsdatei. Ein frischer
Abruf dieser Datei enthielt die korrekten Texte. Dieser Befund begrenzt die
Oberflächenabnahme von Beta 4 und ist Anlass für die Cachekorrektur in Beta 5.

Die Sicherung wurde erstellt, aber nicht wiederhergestellt. Dieser Lauf belegt
keinen vollständigen Restore und ersetzt nicht die übrigen noch offenen
Funktions- und Smartphone-Tests. Private Adressen, Gerätenamen, Codewerte und
Sicherungsgeheimnisse werden nicht dokumentiert.

## Installation und Prüfung von 0.1.0b5 auf Home Assistant OS

Am 10. November 2026 wurde **0.1.0b5** auf HA Core **2026.11.1** installiert und
Home Assistant anschließend neu gestartet. In der laufenden Installation wurden
die korrekten Übersetzungen einschließlich **Code gespeichert**, der zusätzliche
maskierte manuelle Matter-Code, schreibgeschützte verknüpfte Namen und Räume,
bearbeitbare Notizen und die grüne Speicherkennzeichnung geprüft. Vorhandene
Inventareinträge und Codes blieben erhalten.

HTTPS-Zugang, Anmeldung und die Auswahl der Scanmethoden wurden ebenfalls
geprüft. Diese Browserprüfung belegt noch keine Livekamera-Aufnahme auf dem
physischen iPhone. Export/Import im Zielsystem, vollständige Wiederherstellung und
die übrigen unten aufgeführten Fälle bleiben offen.

## Direktscan und HTTP

Für die Livekamera muss Home Assistant tatsächlich über HTTPS geöffnet sein.
Eine weiterhin verwendete interne HTTP-Adresse stellt keinen sicheren
Browserkontext her. HTTPS-Anmeldung und Scannerauswahl sind im Zielsystem geprüft;
die Livekamera-Abnahme auf dem physischen iPhone steht noch aus.

Die vorhandene Browser-Livekamera benötigt HTTPS bzw. einen sicheren Kontext.
Über HTTP bleibt die bestätigte System-Fotoaufnahme verfügbar. Im geprüften
Frontend **20261028.4** und iOS **2026.10.3** bietet Home Assistant keinen unterstützten
öffentlichen Ladeweg zum nativen Scanner für Custom Panels: Die vorhandene
Scanner-Komponente wird nach Bedarf geladen, ihre Ergebnisverteilung ist intern.
Ein allgemeines `show-dialog`-Ereignis lädt sie nicht selbstständig.
Siehe [Scanner-Komponente](https://github.com/home-assistant/frontend/blob/20261028.4/src/components/ha-qr-scanner.ts),
[Ergebnisverteilung](https://github.com/home-assistant/frontend/blob/20261028.4/src/external_app/external_app_entrypoint.ts)
und [Dialogmanager](https://github.com/home-assistant/frontend/blob/20261028.4/src/dialogs/make-dialog-manager.ts).
Die Integration ersetzt keine HA-Nachrichtenhandler. Netzwerkeinstellungen wurden
nicht geändert.

## Noch erforderliche Abnahme im Zielsystem

1. Zugriff als normaler Benutzer im Zielsystem prüfen: Es darf kein Zugriff auf
   die Codes bestehen. Für weitere Installationen gilt die
   [Installationsanleitung](INSTALLATION.de.md); die ursprüngliche Integration
   und ihre Daten bleiben erhalten.
2. Geräte mit Matter und HomeKit sowie ein offline geschaltetes Gerät vorbereiten.
   Bei Matter-Erfassung muss ein Gerät mit gespeichertem HomeKit-Code und fehlendem
   Matter-Code auswählbar bleiben; Speichern ergänzt denselben Inventareintrag.
3. Den Original-QR eines eigenen Geräts per Smartphone-Kamera und Bildauswahl
   erfassen. Safari/iOS, Android und gegebenenfalls die HA-Companion-App getrennt
   prüfen. Die erste Fotoaufnahme auf dem Ziel-iPhone mit `0.1.0b2` ist bestätigt;
   **Foto aufnehmen** und **Foto auswählen** über HTTP weiterhin getrennt prüfen,
   einschließlich Rückkehr aus dem Systemdialog, Abbruch,
   erneuter Auswahl desselben Fotos und Wechsel zu manueller Eingabe. Livevideo
   über HTTPS sowie Kameraverweigerung gesondert prüfen. Titel und Schließen-Schaltfläche
   müssen auch auf Geräten mit oberem Bildschirmausschnitt erreichbar bleiben.
   Bei `0.1.0b3` zusätzlich lange Gerätedetails bis zum Ende scrollen, einen Code
   anzeigen und die erhaltene Scrollposition sowie Schließen und Rückkehr zur Liste prüfen.
4. Gerät ausschließlich aus HA entfernen. Inventar, Standort, Notizen und Codes
   müssen erhalten bleiben; Status wechselt zu Nicht verknüpft. Ein Offline-Gerät
   muss hingegen verknüpft bleiben.
5. Archivieren, neuladen, wiederherstellen und nach ausdrücklicher Bestätigung
   löschen. Ein gelöschter Inventareintrag darf nicht beim nächsten Scan automatisch
   wieder auftauchen; das vorhandene HA-Gerät bleibt im Auswahlfenster verfügbar.
6. JSON und CSV exportieren, unverändert importieren und erneut importieren.
   Anschließend bewusst einen Konflikt erzeugen, vorhandene Daten behalten bzw.
   ausdrücklich ersetzen. Einen Import in einer frischen Installation getrennt prüfen.
7. Die alte Integration gegebenenfalls parallel installiert lassen und prüfen,
   dass ihre Daten unverändert bleiben. Seit 0.1.0b6 sind ihre Übernahmehinweise
   und -Buttons aus der Oberfläche entfernt.
8. Einzelne, gefilterte und markierte Geräte direkt als PDF herunterladen, zunächst
   ohne und danach mit Notizen. Auf dem iPhone Download und **Teilen → In Dateien
   sichern** prüfen, die gesicherte Datei öffnen und Original-QR sowie manuellen
   Matter-Code vergleichen. Abbruch während der Erstellung und erneuten Versuch
   testen. Ein gestarteter Download allein belegt keine dauerhaft gespeicherte Datei.
9. Vollständigen HA-Backup-/Restore-Test gemäß [Sicherungsanleitung](BACKUP.de.md)
   durchführen. Die Ergebnisse der Vorabversion entscheiden über weitere Betas
   und eine spätere stabile Veröffentlichung.

Offen sind Export/Import im Zielsystem, ein vollständiger HA-Restore und die
weiteren Smartphone-/Companion-App-Abnahmen
einschließlich HTTPS-Livekamera, Detail-Layout und verbleibender Funktionen aus
`0.1.0b4` auf dem physischen iPhone. Ein automatisierter
Decoder-Test belegt die Erkennung der Testbilder, nicht die Qualität aller realen
Kameras, Ausdrucke und Lichtverhältnisse.

## Ergebnis der früheren lokalen Prüfung am 7. November 2026

- **270 Python-Tests bestanden**, einschließlich realer HA-Registry-, API- und
  Lifecycle-Helfer; fünf Warnungen stammen aus HA-Abhängigkeiten.
- **12 Node-Tests bestanden**, darunter echte Pixeldecodierung über den mitgelieferten Decoder.
- Ruff-Codeprüfung, Ruff-Formatprüfung, JavaScript-Syntaxprüfung und Git-Whitespace-Prüfung bestanden.
- Browserprüfung im IAB: Desktop, mobile Breite 390 px, Deutsch/Englisch, Hell/Dunkel;
  keine erfassten Konsolenfehler. Ein Fehler der mobilen Tabellenbreite wurde
  dabei korrigiert und die Korrektur erneut gemessen/visuell geprüft.
- Safari-Vorschau: Foto mit erzeugtem Matter-QR erkannt; Gerät mit bestehendem
  HomeKit-Code bleibt für fehlenden Matter-Code auswählbar; Ergänzung nutzt denselben
  Eintrag und erhält den anderen Code. Archivwahl und Wiederherstellung sowie
  explizite Importkonfliktentscheidung und wiederholter Import geprüft.

[Screenshots der implementierten Oberfläche](design/README.md) zeigen ausschließlich
Beispieldaten. Diese Ergebnisse beziehen sich auf lokale Tests und Vorschau.
- Frische JSON- und CSV-Dateien wurden über die Safari-Oberfläche exportiert und
  anschließend mit dem echten Python-Importer geprüft: jeweils 8 gültige Einträge,
  kein ungültiger Datensatz und 8 semantisch identische Einträge im Formatvergleich.
  Ein dabei entdeckter Fehler ausschließlich in der simulierten Speicherfunktion
  (mitgespeicherte Laufzeitfelder einer HA-Verknüpfung) wurde korrigiert; die
  produktive Speicherung entfernte diese Felder bereits.

Der CSV-Import über die Safari-Dateiauswahl bestätigte anschließend ebenfalls: 8 bereits vorhandene Einträge, keine neuen und keine ungültigen Einträge.
