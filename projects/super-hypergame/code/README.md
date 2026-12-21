# Super Hypergame: n-SuperHyperGame (720x1280, 30 fps, 146 s)

Motion-graphics explainer of the **n-SuperHyperGame** ("سوپر هایپرگیم / سوپر اَبَربازی"): the n-level generalisation of
Bennett's Hypergame (levels capped at 3), as introduced by Fujita. Six narrated slides: the core idea, why it matters,
how it differs from Hypergame, Operation Fortitude, Operation Mincemeat, and a summary.

## Run (from this folder)

    python3 src/timeline.py        # narration lengths + caption cues -> out/timeline.json (edit cues and texts here)
    python3 src/audio.py           # voice + looped, ducked music + synthesised VFX -> out/mix_raw.wav
    ffmpeg -y -i out/mix_raw.wav -af "loudnorm=I=-15:TP=-1.5:LRA=9,alimiter=limit=0.95" out/mix.wav
    python3 src/render.py --range 0 73 out/frames          # two processes in parallel
    python3 src/render.py --range 73 145.88 out/frames
    ffmpeg -framerate 30 -i out/frames/f%05d.jpg -i out/mix.wav -vf scale=720:1280:flags=lanczos,format=yuv420p \
      -c:v libx264 -crf 22 -c:a aac -b:a 192k -movflags +faststart out/final.mp4

`python3 src/render.py --stills 5 30 ...` renders single frames for review; `src/contact.py` makes a contact sheet.

Needs python3 (numpy, scipy, pillow, playwright + chromium) and ffmpeg.

## Layout

| Path | What |
|---|---|
| `src/engine.js` | 2.5D vector engine: camera, glass boards, lathe/extrude solids, glow, fog, kinetic type |
| `src/scenes_a.js` | slides 1-2 |
| `src/scenes_b.js` | slides 3-4 and the map kit |
| `src/scenes_c.js` | slides 5-6 and the outro |
| `src/scenes_main.js` | slide transitions and compositing |
| `narration/slide-01.mp3` … `slide-06.mp3` | voice-over |
| `audio/music.mp3` | background music |

Fonts are not stored here. They live once for every project in `<repo>/assets/fonts`
(`render.py` finds them through `../../../assets/fonts`, or set `FONTS_DIR`).
