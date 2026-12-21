# Equilibrist motion: study companion (1080x1350, 30 fps, 195 s)

Animated version of the seven-slide study post for *An Introduction to Game Theory* (Martin J. Osborne). Dark, rose accent.
It is built from the post's own DOM and CSS: `src/post.css`, `src/slides.js`. `src/engine.js` reveals each block while the
narration summary plays, and everything is on screen before the voice ends. Blocks are spread over each narration and
snapped to its pauses.

## Run (from this folder)

    python3 src/build.py

which runs, in order:

    python3 src/cues.py                                              # narration -> out/cues.json + src/cues.js
    python3 src/score.py                                             # voice + looped, ducked music + bells -> out/final_audio.wav
    python3 src/render.py --video out/equilibrist-motion.mp4         # frames + audio -> mp4
    python3 src/render.py --still 14 out/equilibrist-motion-cover.png

Single frames for review: `python3 src/render.py --stills 14 60`. Needs python3 (numpy, playwright + chromium) and ffmpeg.

## Layout

| Path | What |
|---|---|
| `src/scene.html`, `src/post.css`, `src/slides.js` | the post, as the page that gets filmed |
| `src/engine.js` | timeline: reveals blocks to the narration (`setT(t)` draws any frame) |
| `src/cues.py`, `src/score.py`, `src/render.py`, `src/build.py` | pipeline |
| `src/cues.js`, `out/cues.json` | generated cue sheet (rebuilt by `cues.py`) |
| `narration/slide-01.mp3` … `slide-07.mp3` | voice-over |
| `audio/music.mp3` | background music (ducked under the voice) |

Fonts are not stored here. They live once for every project in `<repo>/assets/fonts`
(`src/post.css` loads them through `../../../../assets/fonts`).
