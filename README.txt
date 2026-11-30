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
