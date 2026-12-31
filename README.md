# hospital-elizabeth
## Der Vorfilm

Alles bis zum Zaun ist ein fertiger Film (`film/vorher.mp4`, Untertitel und Kapitel in `film/vorher.json`). Er ist aus diesem Code aufgenommen: Mit `?film` in der Adresse baut das Spiel Kneipe, Straße und Auto auf (`film.js`, `kulisse.js`, `data/film.bin`, `data/film2.bin`), im normalen Spiel wird davon nichts geladen.

- Stimmen im Spiel und im Labor (`snd/stimmen.mp3`, `snd/labor.mp3`): vom Autor mit ElevenLabs erzeugt. Bei wenigen kurzen Rufen noch Qwen3-TTS (Apache 2.0).
- Wache und Patient (`mon/wache*`, `mon/patient*`): vom Autor mit Meshy erzeugt.
- Bewegungen (`mon/moves.json`): The data used in this project was obtained from mocap.cs.cmu.edu. The database was created with funding from NSF EIA-0196217.
- Einrichtung der Sets: Poly Haven (CC0). Figuren (`mon/f_*`): Nico vom Autor mit Meshy erzeugt, die anderen daraus abgeleitet (`figuren/leute.py`, Skelett und Mund: `figuren/binden.py`).
