# Villa Kreta

Eine begehbare mediterrane Villa mit zwei Geschossen, Garage, Poolgarten und gemeinsamem Balkon. Die Besichtigung läuft in einem Browser mit WebGL 2. Die Villa ist als Offline-Download und als statischer Webbuild verfügbar.

## Online besichtigen

[Hausführung auf GitHub Pages öffnen](https://kingragnar85.github.io/3D-Hausf-hrung-Codex/)

[Zehn Browseransichten mit Vorher-Aufnahmen und Referenzbildern vergleichen](https://kingragnar85.github.io/3D-Hausf-hrung-Codex/visual/)

[Grafik, Assetquellen, Qualitätsstufen und Messbedingungen](visual/README.md)

GitHub Pages veröffentlicht den Stammordner von `main`. Seine `index.html` führt zum eingecheckten Produktionsbuild in `dist/`. Der Einstieg für Vite liegt in `src/index.html`. Nach Änderungen an der Anwendung `npm run build` ausführen und den aktualisierten Ordner `dist/` mit einchecken.

## Per Doppelklick starten

[Villa-Kreta-Offline.zip herunterladen](https://github.com/kingragnar85/3D-Hausf-hrung-Codex/raw/refs/heads/main/downloads/Villa-Kreta-Offline.zip), vollständig entpacken und im entpackten Ordner **index.html** per Doppelklick im Browser öffnen. Die HTML-Datei enthält die Anwendung, alle Bilder und Texturen, das Küstenpanorama und die Schriften. Für diese Ausgabe genügt ein Browser mit WebGL 2.

Mit `npm run build:offline` nach `npm ci` lässt sich dieselbe ZIP im Ordner `build/offline/` neu erzeugen.

## Für die Entwicklung starten

Im Projektordner mit Node.js 22.12 oder neuer und npm ausführen.

```sh
npm ci
npm run dev
```

Vite gibt die verwendete Adresse im Terminal aus. Die Standardadresse ist [http://localhost:3000](http://localhost:3000). Die Anwendung startet in der Außenübersicht. Die Vorschaubilder der zehn Vergleichsmotive zeigen die laufende 3D-Szene. **Auf Augenhöhe erkunden** führt vor die Haustür. Über **Ansichten** lassen sich einzelne Standorte direkt ansteuern.

## Bedienung

| Funktion | Bedienung |
| --- | --- |
| Außenübersicht | Links ziehen zum Drehen, rechts ziehen zum Verschieben, Mausrad oder ± zum Zoomen |
| Rundgang | Links ziehen zum Umschauen. Rechts halten zum Gehen und Lenken. Das Mausrad bewegt in kleinen Schritten. Die vier Bildschirmtasten bewegen beim Gedrückthalten. |
| Ziel wählen | Freien Boden anklicken. Ein Ring markiert das Ziel, die Route umgeht Hindernisse. |
| Tür, Tor oder Fenster | Aus der Nähe auf das Bauteil zeigen und die angezeigte Aktion anklicken. |
| Haus und Treppe | Kurz auf das Haus bzw. den Treppenlauf oder oberen Absatz zeigen und den Übergang bestätigen. Offene Durchgänge lassen sich direkt durchqueren. |
| Demo | Oben starten oder jederzeit beenden. Der Rundgang dauert ungefähr vier Minuten. Tag, Nacht und Vollbild bleiben bedienbar. |
| Darstellung | **Steuerung** öffnet die Hilfe und die Grafikqualität. **Hoch** ist voreingestellt. **Standard**, **Hoch** und **Ultra** ändern Renderauflösung, Sonnenschatten und Spiegelungen. Zusätzlich stehen **Automatisch** und **Sparsam** zur Verfügung. |

## Statisch veröffentlichen

```sh
npm test
npm run build
npm run preview
```

Der fertige Build liegt im mitgelieferten Ordner **dist/**. Dessen **Inhalt** auf den Webspace kopieren, sodass beispielsweise `/villa/index.html`, `/villa/assets/`, `/villa/textures/` und `/villa/views/` nebeneinander liegen. Die Besichtigung dann über die HTTP(S)-Adresse mit abschließendem Schrägstrich aufrufen, etwa `https://deine-domain.de/villa/`. Relative Assetpfade unterstützen Unterordner. Der Webserver braucht nur statische Dateien auszuliefern.

## Grundriss und Referenzen

Eine Welteinheit entspricht einem Meter. Das Haupthaus misst 12 × 9,6 m, die Geschosshöhe beträgt 3,25 m. Zur Zufahrt hin liegen links die eingeschossige Garage und daneben der Eingang. Der Pool misst 8 × 4 m. Die Vorderseite des Hauses zeigt im Modell nach +Z.

Wohnraum und Pergola teilen zwei Schiebetüren. Der hintere Querflur erschließt Gästezimmer und Duschbad. Die Verbindungstür aus der Garage mündet vor dem Treppenfuß. Oben erschließt ein gemeinsames Podest die beiden Schlafzimmer und das Familienbad. Beide Schlafzimmer führen auf denselben Balkon. Der manuelle Etagenwechsel nutzt die modellierte Treppe als Ziel und blendet zum freien Absatz über.

Die Nummer vor der Dateiendung bezeichnet den Upload. Für die Modellierung war das sichtbare Motiv maßgeblich.

| PNG-Datei im Projektstamm | Verwendung |
| --- | --- |
| Mediterrane Villa mit Pool auf Kreta-1.png | Baukörper, Garage links, Naturstein, Eingang und Küstenlage |
| Villa im blauen Abendlicht-2.png | Einfahrt, Tore und Fassadenleuchten |
| Villa am Pool mit Pergola-3.png | Pool, vier Liegen und Essplatz unter der Pergola |
| Mediterraner Poolgarten bei Nacht-4.png | Lichtfarbe, Garten und beleuchtetes Wasser |
| Mediterraner Wohnraum mit Poolblick-5.png | Sofa, Essplatz, Eichenküche und Terrassenöffnung |
| Mediterranes Bad mit Eichenwaschtisch-6.png | Duschbad im Erdgeschoss |
| Mediterranes Gästezimmer mit Orangenbaum und Terrasse-7.png | Gästezimmer mit direktem Gartenzugang |
| Hauptschlafzimmer mit Pool- und Meerblick-8.png | Doppelzimmer mit Balkonzugang |
| Zweites Schlafzimmer mit gläsernem Balkon-9.png | Zweibettzimmer mit Schreibtisch |
| Mediterranes Familienbad mit Wanne und Walk-in-Dusche-10.png | Doppelwaschtisch, Wanne, Dusche und WC-Nische |

## Projektstruktur

- `src/architecture.js`, `furniture.js` und `landscape.js` erzeugen Geometrie und Hindernisse mit gemeinsamen Maßen. `world.js` bündelt Materialien und wiederholte Geometrien.
- `openings.js` verwaltet die 22 beweglichen Bauteile mit ihren aktuellen Kollisionsflächen. `navigation.js` prüft freie Flächen, Bewegung und A*-Wege. `controls.js` verarbeitet Maus, Hover und Bildschirmtasten.
- `stations.js` definiert Standpunkte und die Demoroute. `demo.js` steuert die Kamera. `main.js` koordiniert Modus, Etage, Übergänge, Beleuchtung und aktive Dialoge.
- `lighting.js` und `material-light.js` kombinieren Sonnenlicht, nahe Punktlichter und räumlich verteiltes warmes Licht. `ui.js` und `style.css` enthalten die deutsche Oberfläche.
- `public/` enthält lokale Texturen, das Küstenpanorama, Ansichten und Lizenztexte. Die Architektur ist ein räumliches Modell auf Basis der Referenzen. Die Zeichnungen und Maße wurden für den Rundgang abgeleitet.

## Geprüft

`python3 tests/offline_smoke.py` öffnet die HTML-Datei aus der erzeugten ZIP bei abgeschaltetem Netzwerk. Für die Cloud-Prüfung mit gesperrten lokalen Dateiadressen gibt es `--isolated-document`. Dieser Modus lädt denselben Dateiinhalt in einem isolierten Browserdokument ohne Zugriff auf benachbarte Dateien. Geprüft werden 3D-Start, alle 13 Vorschaubilder, eingebettete Schrift, Nachtmodus, Raumwechsel und Demo-Start/-Stopp. Zusätzliche Datei- oder Netzwerkabrufe lassen den Test fehlschlagen.

Fünf Node-Tests prüfen Standpunkte, Durchgänge, Türzustände, Sperrflächen und die vollständige Demoroute. Die Browserprüfung nutzt Chromium 156 mit SwiftShader unter Linux. Geprüft wurden Maus- und Knopfsteuerung, Bodenziele, Ja/Nein-Dialoge, alle 22 Bauteile, alle Raumstandpunkte, beide Treppenübergänge, Demo bis zum Ende sowie Abbrüche an verschiedenen Stationen. Eine eigene Prüfung lädt den statischen Build unter `/villa/`, prüft lokale Ressourcen, Tag/Nacht, Vollbild einschließlich Escape und eine Größenänderung.

Die optionalen Browsertests benötigen Python Playwright und Chromium. `CHROMIUM` kann auf die lokale Browserdatei zeigen.

```sh
# Bei laufendem Entwicklungsserver
python3 tests/browser_smoke.py

# Bei laufendem statischen Server, mit der Adresse des Produktionsbuilds
VILLA_URL=http://localhost:3000/ python3 tests/production_smoke.py
```

Die aktuelle Leistungsmessung verwendet fünf Kamerabewegungen in Außenanlage, Wohnraum und Obergeschoss. Auflösung, Renderer und Einzelwerte stehen im [Messprotokoll](visual/messung.json).
