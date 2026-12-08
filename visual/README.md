# Grafische Abnahme der Villa Kreta

[Die zehn Bildvergleiche öffnen](https://kingragnar85.github.io/3D-Hausf-hrung-Codex/visual/)

## Ausgangslage

Die Vorher-Aufnahmen stammen vom Commit `2c54824`. Im Browser luden die damaligen Texturen. Drei Befunde bestimmten die Reihenfolge der Überarbeitung.

1. Das freie Kopfteil versperrte im Hauptschlafzimmer die Sicht vom Eingang zum Bett und Balkon. Decken bestanden aus gerundeten Quadern. Der zweite Schlafraum nutzte dieselbe Bettkonstruktion.
2. Im Wohnraum fehlten Kontaktverschattung und sichtbare Abstufungen zwischen Fenstern und Raumecken. Eiche, Textilien und Putz verwendeten einheitliche Rauheit. Dem Renderer fehlte eine spiegelnde Lichtumgebung.
3. Der Poolshader zeichnete ein deckendes Wellenmuster. Im Garten bestanden die niedrigen Pflanzen aus Kegeln. Die beweglichen Öffnungen, der Grundriss und das Navigationssystem lieferten eine brauchbare Grundlage.

## Ausführung

Der Maßstab beträgt einen Meter pro Welteinheit. Der gemeinsame Balkon erhielt ein überstehendes Dach und steinerne Seitenwangen. Neue Schwellen, Schienen, Sockel, Laibungsdetails und einzelne Torlamellen sitzen an den bestehenden Durchgängen. Die oberen Betten stehen mit dem Kopfteil an der Wand. Die Schrankfronten besitzen Schattenfugen. Bezüge, Kissen, Vorhänge und Bettdecken haben eigene Oberflächengeometrien. Die Bäder enthalten ausgeschnittene Waschtischplatten, modellierte Becken, beleuchtete Duschnischen und eine eigenständige Wannengeometrie. Armaturen, Spiegel und Duschglas liegen auf getrennten Ebenen.

Holz, Travertin, Kies, Rinde und Kalkputz verwenden eigene Farb-, Normalen- und Rauheitskarten. Der Travertinverband hat 60,5 × 121 cm große Platten. Eiche und Teak folgen auf den Quaderflächen der jeweils längeren Bauteilachse. Der Plattenverband nutzt 1536 Pixel, das Mauerwerk und die Gewebedaten 1024 Pixel. Kleine Einzelmaterialien und die Pflanzenausschnitte sind geringer aufgelöst. Die Holz- und Steinreliefs sind aus den Bildvorlagen abgeleitet. Quellen und Lizenzangaben werden mit dem Webbuild und der Offline-ZIP ausgeliefert. [Assetverzeichnis](../public/licenses/villa-assets.txt)

Die Nachtbeleuchtung verwendet warmes Licht an Garage, Toren, Balkon, Pergola, Bäumen und in den Innenräumen. Blender berechnet aus den festen Dreiecken der Villa einen räumlichen Lichtatlas mit 360.000 Messpunkten im Abstand von 25 cm. Er enthält Sichtbarkeit des Himmels, Verschattung im Nahbereich und den Lichtbeitrag sichtbarer Leuchten. Eine zusätzliche Bodenkarte mit 5 cm Rasterweite erfasst den Kontakt zu Bettgestellen, Sockeln, Stuhlbeinen und Pflanzstämmen. Ein gerichtetes Schattenlicht berücksichtigt bewegliche Türen, Fenster und Tore. Drei dynamische Punktlichter ergänzen die Vorberechnung in Kameranähe. Das Wasser zeigt eine perspektivische Spiegelung der laufenden Szene über dem durchsichtigen, beleuchteten Becken. Die beiden Spiegel eines Doppelwaschtischs teilen sich eine Aufnahme.

## Qualitätsstufen

Three.js r180 verwendet WebGL 2, Multisampling am Hauptbild, ACES-Filmic-Tonemapping und sRGB-Ausgabe. Die Lichtberechnung erfolgt linear. Das bereits belichtete Küstenpanorama wird als Hintergrund in sRGB ausgegeben. Farbbilder tragen die sRGB-Kennzeichnung. Datenkarten werden linear gelesen. Texturen erhalten bis zu achtfache anisotrope Filterung innerhalb der Gerätegrenze.

| Stufe | Maximale Pixeldichte | Sonnenschatten | Spiegelung je Seite | Mindestabstand der Aktualisierungen |
| --- | ---: | ---: | ---: | ---: |
| Standard | 0,85 | 1024 px | 320 px | 160 ms |
| Hoch, Startwert | 1,6 | 2048 px | 512 px | 80 ms |
| Ultra | 2,0 | 4096 px | 1024 px | 40 ms |
| Sparsam | 0,52 | 1024 px | 192 px | 260 ms |

Die Gerätepixeldichte bildet die Obergrenze. Der Modus **Automatisch** nutzt die Schatten und Spiegelungen der Stufe Hoch und passt die Auflösung in Abhängigkeit von der Bilddauer an. Reflexionen werden bei Bewegung, veränderter Beleuchtung oder bewegter Tür aktualisiert. Spiegel im jeweils anderen Bad und verschachtelte Reflexionen entfallen. Zweiggruppen und Blüten sind instanziert. Die ergänzende Blattschicht verkleinert sich zwischen 16 und 26 m, die übrige Baumkrone bleibt sichtbar.

## Vergleich wiederholen

Die Positions- und Zielvektoren in `cameras.json` verwenden die Reihenfolge X, Y, Z. Jede Aufnahme speichert vertikalen Bildwinkel, Lichtszene und Referenznummer. Das Vergleichsformat beträgt 960 × 540 Pixel bei Gerätepixeldichte 1. Vorher wurde die automatische Auflösung auf einen Renderpixel je Ausgabepixel fixiert. Nachher gilt **Hoch**. Die beiden Poolmotive verwenden dieselbe Kamera. Für die Abendaufnahme dient die Nachtlichtszene.

Die Nachher-Aufnahmen entstehen im statischen Webbuild über die Fragmente `#motiv=01` bis `#motiv=10`. **Rundgang öffnen** führt daraus zur regulären Bedienung zurück. Beim Fotografieren wird dieser Link ausgeblendet. Die JPEG-Dateien zeigen die WebGL-Szene. Die PNG-Referenzen sind für die Gegenüberstellung auf dieselbe Größe verkleinert.

```sh
python3 visual/capture.py nachher --url http://127.0.0.1:4174/villa/
python3 visual/benchmark.py
```

Der zweite Befehl nutzt den laufenden Vite-Entwicklungsserver. Zum Wiederholen der Vorher-Aufnahmen das aktuelle Aufnahmeskript mit `vorher --url URL` gegen den Entwicklungsserver des Ausgangscommits ausführen.

Nach Änderungen am Grundriss, der Einrichtung oder den festen Leuchten kann der Lichtatlas neu berechnet werden. Der Zwischenordner muss existieren. Benötigt werden Node.js, Blender mit Python und Pillow.

```sh
mkdir -p /tmp/villa-bake
node visual/bake-geometry.mjs /tmp/villa-bake
blender -b -t 2 --python visual/bake-light.py -- /tmp/villa-bake
python3 visual/pack-light.py /tmp/villa-bake
```


## Interaktion und Leistung

Die fünf Geometrie- und Navigationstests liefen erfolgreich. Die Browserprüfung übte Drehen, Verschieben, Zoomen, Gehen per rechter Maustaste, Bildschirmtasten, Bodenziele und Bestätigungsdialoge aus. Sie prüfte beide Etagen, sämtliche Raumstandpunkte, Garage und Balkon. Alle 22 beweglichen Teile wurden aus sichtbaren Positionen mit der Maus geöffnet und geschlossen. Die Demo erreichte Station 18 und kehrte zur Übersicht zurück. Abbrüche wurden an drei weiteren Stationen geprüft. Vollbild, Tageszeit und die technischen Parameter von Standard, Hoch und Ultra wurden ebenfalls geprüft.

Vier Bildfolgen verfolgen das Öffnen des Garagentors mit Annäherung, den Durchgang durch die Terrassentür, eine Bewegung am nächtlichen Beckenrand und einen seitlichen Schritt am Balkongeländer. Die Glasflächen gaben den Blick in den Wohnraum beziehungsweise zum Becken frei. In diesen Stichproben blieben Kamera und feste Geometrie getrennt. Feine Blattkanten können bei starkem Kontrast auf dieser Auflösung weiter unruhig erscheinen. [Aufnahmen der vier Bewegungen](bewegung.jpg)

Die Messung verwendet **Chromium 156.0.8078.79** unter Linux mit **ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device (Subzero) (0x0000C0DE)), SwiftShader driver)**. Der Cloud-Rechner meldete AMD EPYC 9V74 mit einem CPU-Kontingent von vier Kernen. Das Browserfenster maß 1100 × 740 CSS-Pixel, die WebGL-Zeichenfläche **1100 × 481 Pixel**, die Gerätepixeldichte **1**. Alle fünf Abschnitte liefen auf **Hoch**. Nach jeweils acht Aufwärmbildern wurden 24 aufeinanderfolgende Bildschirmintervalle erfasst. In der Übersicht dreht sich die Kamera um das Anwesen. An den anderen Standorten erfolgen ein Schwenk und kurze kollisionsgeprüfte Schritte. Ladezeiten und Standortsprünge liegen außerhalb der Stichprobe.

| Bewegung | Median | 95. Perzentil | Längstes Intervall |
| --- | ---: | ---: | ---: |
| Außenanlage | 2574,9 ms | 2749,9 ms | 2783,2 ms |
| Poolterrasse | 2708,2 ms | 3549,8 ms | 6199,7 ms |
| Wohnraum | 2583,3 ms | 2783,2 ms | 3049,9 ms |
| Balkonverglasung | 2058,2 ms | 2349,8 ms | 3183,2 ms |
| Pool bei Nacht | 2733,2 ms | 3033,3 ms | 4316,5 ms |

Über die 120 Bilder betrug der Median 2583,2 ms. Die Bewegung ruckelte auf diesem Software-Renderer durchgehend. Das längste gemessene Intervall betrug 6,2 Sekunden. Hardwarebeschleunigte Desktop- und Mobil-GPUs sowie Firefox wurden in dieser Umgebung nicht vermessen. [Alle Einzelintervalle](messung.json)

Eine zusätzliche Messung am fertigen Webbuild über den Projekt-Einstieg ergab in der ruhenden Außenübersicht 2016,6 ms Median über 15 Bildintervalle. Dabei lief Chromium mit einem 1280 × 720 großen Fenster, einer Zeichenfläche von 1280 × 463 Pixeln und der Startqualität Hoch.

## Verbleibende Unterschiede

Die Villa hat eine breitere, kompaktere Front als die Referenz. Vom Wohnraum-Vergleichspunkt liegt die Küche links. Die vier Liegen stehen an einer Poolseite. In den Schlafzimmern bleiben Stofffalten und Nähte regelmäßiger als in den Vorlagen. Olivenholz und Zweige sind räumlich modelliert, die dichten Blattgruppen verwenden ausgeschnittene Bildflächen. Die ferne Küste ist ein Panorama hinter modelliertem Gelände. Das Wasser nutzt eine ebene Echtzeitspiegelung mit verzerrter Oberfläche. Fenster und Duschglas beziehen Glanzlichter aus der HDR-Umgebung. Der Lichtatlas löst Einzelheiten unterhalb seiner Rasterweite nur angenähert auf.
