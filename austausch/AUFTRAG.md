# Auftrag: Hospital Elizabeth besser machen

Du arbeitest an meinem fertigen Browser-Horrorspiel. Es läuft schon. Du sollst es verbessern, nicht neu schreiben.

## Zugang

- Repository: `hdt86b46tt-cpu/hospital-elizabeth`
- Startpunkt ist der Branch `claude/pensive-edison-nzvo2w`. `main` ist veraltet.
- Leg davon einen eigenen Branch an: `chatgpt/verbesserungen`. Ändere die anderen Branches nicht.
- Starten: `python3 -m http.server 8000` im Hauptordner, dann `http://localhost:8000/`. Es gibt keinen Build-Schritt.
- `?dbg` startet ohne Menü und legt alles in `window.G`, `?dbg&touch` testet die Touch-Variante, `?klein=1` und `?klein=2` die Sparstufen fürs Handy, `?film` baut die Filmszenen auf.

## Technik

- Reines JavaScript (ES-Module) und three.js r188. Keine Frameworks, keine Dateien von fremden Servern, nur relative Pfade.
- Figuren: `monster.js`, `leute.js`, `modelle.js`. Bewegung: `move.js`, `moves.js`. Umfallen: `phys.js`. Ton: `sound.js`. Vorgeschichte: `intro.js`, `film.js`, `kulisse.js`. Labor: `labor.js`. Laden und Speicher: `lade.js`.
- Die Spielfiguren liegen in `mon/` als eigenes Format (`.json` + gepackte `.bin` + drei Texturen). Dieselben Figuren als normale GLB liegen in `austausch/modelle/`. `werkzeug/glb_aus.py` zeigt, wie das Format aufgebaut ist.
- Skelett: 21 Knochen plus `jaw` und `gun` (bei manchen Figuren nur `gun`), Meter, Blick nach +Z, Ruhehaltung ohne Drehungen. Pro Hand gibt es nur einen einzigen Fingerknochen (`fingL`, `fingR`).
- `data/groessen.json` enthält die Dateigrößen für den Ladebalken. Nach jeder geänderten Datei, die dort steht, anpassen.

## Feste Regeln

1. Das Spiel muss auf iPhone und iPad im Safari laufen. Das iPhone stürzte früher beim Laden wegen Speichermangel ab. Die Sparstufen in `lade.js` müssen bleiben.
2. Pro Figur höchstens rund 35.000 Dreiecke in der Nähe, dazu zwei kleinere Stufen mit etwa 12.000 und 5.000. Texturen höchstens 2048, auf Touch-Geräten 1024.
3. Die gesprochenen Stimmen und Texte bleiben, wie sie sind.
4. Geschichte, Karte, Rätsel und Steuerung bleiben gleich.
5. Kein realistisches Blut an toten Zombies.
6. Nur Material mit freier Lizenz (am besten CC0). Quelle und Lizenz jeder neuen Datei in `README.md` eintragen.
7. Ton startet erst nach einem Klick, sonst blockiert Safari ihn.

## Was du verbessern sollst, in dieser Reihenfolge

### 1. Geräusche
Von vielen Geräuschen gibt es nur eine einzige Aufnahme, die mit anderer Tonhöhe wiederverwendet wird. Das hört man.
- Schritte: je 6 bis 8 Varianten für Fliesen, Holz, Schutt, Laub, nassen Boden und Metall, getrennt für Gehen und Rennen.
- Monster: je 6 bis 10 Varianten für Knurren, Schreien, Angriff, Treffer und Sterben. Dazu Kriechen und Kratzen über den Boden.
- Waffen: Revolver, Gewehr und Minigun brauchen eigene Schüsse, je mit Nahklang, Nachhall innen und draußen, dazu Nachladen und Hülsen je nach Boden.
- Türen: Holz, Metall und Gitter getrennt, je Öffnen, Schließen, Rütteln und Klinke.
- Körper: Umfallen, Schleifen, Stoff, Treffer auf Stoff und auf Panzerung.
- Räume: leise Grundgeräusche für Flur, Keller, Labor, Fahrstuhl und Wald, dazu seltene ferne Geräusche.
- Echte Aufnahmen nehmen, keine per Code erzeugten Töne. Alle Geräusche gleich laut abmischen, MP3, mono. `sound.js` hat schon Raumhall und 3D-Ton, das weiterbenutzen.

### 2. Figuren
- Hände: richtige Finger mit eigenen Knochen, damit sie Handy, Glas, Lenkrad und Waffen sauber greifen.
- Gesichter: natürlichere Augen, Lider und Lippen, Mund passend zu den Sprachdateien.
- Kragen und Schultern verziehen sich, wenn der Kopf weit gedreht wird. Gewichtung verbessern. Nico hat außerdem eine kleine Fehlstelle an der Achsel.
- Tarek, Flo, der Wirt, die Gäste und Dr. Brandt sind aus Nicos Körper abgeleitet. Gib ihnen unterschiedliche Körper, Haltungen und Gesichter.
- Die übrigen Forscher im Labor benutzen noch das alte Modell `forscher_alt`. Ersetze sie durch Figuren in der Qualität von `dr_brandt`.
- Die Wache und den Patienten nicht neu erfinden, sie sollen genau so aussehen wie in den Originalen.

### 3. Bewegung
- Weichere Übergänge zwischen Stehen, Gehen, Rennen, Treffer und Umfallen. Füße dürfen nicht rutschen.
- Mehr Varianten beim Angreifen und Getroffenwerden.

### 4. Tempo auf iPad und iPhone
- Mit dem Safari-Profiler auf einem echten Gerät messen, wenn du eins hast. Sonst klar sagen, dass nur am Rechner gemessen wurde.
- Alles vorher laden, damit beim ersten Schuss oder ersten Gegner nichts hängt.

### 5. Film am Anfang
`film/vorher.mp4` ist eine fertige Aufnahme. Neue Figuren erscheinen dort erst, wenn der Film neu aufgenommen wird. Die Aufnahme-Skripte liegen in `werkzeug/`, die Pfade darin müssen angepasst werden.

## So arbeitest du

1. Sieh dir zuerst den Code an, starte das Spiel und schreib mir einen kurzen Plan.
2. Fang mit den Geräuschen an. Danach eine einzige Figur komplett, und zeig sie mir, bevor du die anderen machst.
3. Kleine Commits, nach jedem Schritt das Spiel vom Menü bis ins Labor testen, auch mit `?dbg&touch`.
4. Zeig mir Bilder vorher und nachher.
5. Sag ehrlich, was du nicht testen konntest oder nicht hinbekommst. Behaupte nichts, was du nicht geprüft hast.
