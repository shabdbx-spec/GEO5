GEO5 – VERSION 3.2
================

Diese Version ist eine vollständige, lokal nutzbare Lern-App als Progressive Web App (PWA).

ENTHALTEN
- Fünf Bereiche: Heute, Entdecken, Suche, Glossar, Mein Wissen
- Drei Lernbereiche mit Gewichtung 40 % / 30 % / 30 %
- 25 Lernmodule mit einfacher Erklärung, fachlicher Vertiefung, Modell/Zusammenhang, Merksatz und Quiz
- 295 Glossarbegriffe mit Teilgebiet, einfacher Erklärung, Alltagsbeispiel, räumlichem Beispiel, fachlicher Erklärung, Modell und Merksatz
- Suche über Lernmodule und Glossar
- Filter nach Lernbereich, Niveau und Glossar-Teilgebiet
- Favoriten, Quiz-Auswertung, Lernfortschritt und Lernserie
- Dunkelmodus
- PWA-Manifest und Service Worker mit Cache-Aktualisierung
- Lernfortschritt wird lokal im Browser gespeichert

WICHTIG – AKTUELLER FUNKTIONSUMFANG
Die Suche durchsucht die mitgelieferte GEO5-Wissenssammlung. Sie ist kein frei formulierender KI-Chat und recherchiert nicht live im Internet. Die Inhalte sind ein kuratierter Startbestand und können in späteren Ausbaustufen erweitert werden. Es wird kein API-Schlüssel benötigt und es entstehen keine KI-API-Kosten.

INSTALLATION / UPDATE AUF CLOUDFLARE PAGES
1. ZIP entpacken.
2. Im GitHub-Repository shabdbx-spec/GEO5 die bisherigen Dateien im Stammverzeichnis durch die Dateien aus diesem ZIP ersetzen.
3. Alle sechs App-Dateien und die README hochladen/committen (index.html, styles.css, content.js, app.js, manifest.webmanifest, icon.svg, sw.js, README.txt).
4. Commit auf dem Branch main ausführen.
5. Cloudflare Pages deployt automatisch. Danach https://geo5-bwg.pages.dev öffnen.
6. Falls noch eine alte Version erscheint: Safari für die Website neu laden. Der neue Service Worker verwendet einen neuen Cache-Namen und löscht alte GEO5-Caches beim Aktivieren.

DATEIEN
- index.html: App-Struktur
- styles.css: Gestaltung und responsive Layout
- content.js: Lernmodule und Glossar-Daten
- app.js: Navigation, Suche, Quiz, Fortschritt, Favoriten
- manifest.webmanifest: PWA-Konfiguration
- sw.js: Offline-Cache und Aktualisierung
- icon.svg: App-Icon

Hinweis: Die App benötigt für den Kernbetrieb keine externen Dienste. Google Fonts werden optional geladen; bei fehlender Verbindung nutzt das Gerät System-Schriftarten.


GLOSSARSTAND VERSION 3.2
Gesamtbestand: 295 eigenständig formulierte Begriffe.
Neu ergänzt in Version 3.4: 155 Begriffe aus Geomorphologie, Hydrologie, Klimatologie, Bodengeografie, Geologie, Agrar-, Stadt- und Wirtschaftsgeografie sowie weiteren Teilgebieten.


Version 3.4: Glossar um 38 neu ausgearbeitete Fachbegriffe erweitert. Gesamtbestand: 333 Begriffe. Inhalte eigenständig formuliert.


NEU IN VERSION 3.4
- Interne Verlinkungen: Fachbegriffe in Lernmodulen und Glossarerklärungen sind anklickbar.
- Automatische Querverweise auf passende Glossarbegriffe.
- Suchtreffer und Glossarvorschauen verlinken ebenfalls auf Einträge.
- Die Verknüpfungen funktionieren innerhalb der App und benötigen keine externe Verbindung.


NEU IN VERSION 3.5
- 12 neue Lernmodule zu Monsun, ENSO, Wüstenbildung, Stadtklima, Gentrifizierung, Global Cities, Demografie, Migration, Wasserkreislauf, Küstenformen, Subduktion und Bodenversiegelung.
- 15 Länderprofile mit eingebetteter OpenStreetMap-Karte.
- Allgemeines Geografie-Quiz mit 10 zufälligen Fragen und vier Antwortmöglichkeiten.
- Prozessketten werden als visuelle Schaubilder dargestellt.


NEU IN VERSION 3.6
- Tagestraining ist jetzt eine 5-Aufgaben-Challenge statt einer einzelnen sehr einfachen Lernmodulfrage.
- Aufgabentypen: anspruchsvolle Transfer-/Fallanalyse, Mehrfachauswahl, Prozessketten und Richtig/Falsch.
- Aufgabenpool mit plausiblen fachlichen Distraktoren aus Klima, Stadt, Hydrologie, Geologie, Migration und weiteren Themen.
- Antwortpositionen werden gemischt; richtige Antworten stehen nicht systematisch an Position A.
- Auch die kurzen Quizfragen in den Lernmodulen mischen die Antwortpositionen.


GEO5 VERSION 3.7 – ERWEITERUNGEN
- Tageschallenge mit 100 Aufgabenvarianten aus mehreren geografischen Teilgebieten und Transferfragen. Die Fragen werden zufällig gemischt; Antwortpositionen wechseln.
- Adaptive Wiederholung: falsche Antworten werden nach einem Tag erneut fällig; bei wiederholt richtigen Antworten verlängern sich die Intervalle schrittweise (1, 3, 7, 14, 30 Tage).
- Neue Atlas-Ansicht mit interaktiver OpenStreetMap-Karte und thematischen Raumzugängen (Welt, Klima, Bevölkerung, Tektonik, Regenwald, Trockengebiete).
- Fortschritt und Wiederholungsdaten werden lokal im Browser gespeichert. Es gibt weiterhin keine geräteübergreifende Synchronisierung.
- Thematische Kartenansichten sind Orientierungseinstiege; OpenStreetMap liefert keine eigenen GEO5-Klimazonen- oder Bevölkerungsdaten.

DEPLOYMENT
Alle Dateien aus dem ZIP in das GitHub-Repository GEO5 hochladen und bestehende Dateien ersetzen. Cloudflare Pages veröffentlicht anschließend automatisch. Bei alter Anzeige ggf. Website-Daten für geo5-bwg.pages.dev löschen bzw. die PWA neu laden.


VERSION 3.8 – THEMATIC ATLAS
- Die Atlasansicht nutzt eine interaktive Leaflet-Karte mit OpenStreetMap-Grundkarte.
- Thematische Overlays: vereinfachte Klimagürtel, ausgewählte Bevölkerungsverdichtungsräume, schematische tektonische Zonen, tropische Regenwaldgebiete und große Trockengebiete.
- Objekte lassen sich anklicken; Pop-ups erklären die dargestellten Räume bzw. Linien.
- WICHTIG: Alle thematischen Flächen und Linien sind didaktische Orientierungsskizzen, keine amtlichen oder maßstabsgetreuen GIS-Datensätze. Bevölkerungspunkte zeigen keine aktuellen Einwohnerzahlen. Die Kartenkacheln und Leaflet werden über das Internet geladen.
