# Extensive Games: motion explainer (1080x1350, 30 fps, 2:15)

Kinetic-typography explainer on extensive-form games ("بازی‌های گسترده"): the game tree and perfect information,
plans and strategies, backward induction, then the empty threat against the credible one (Nash equilibrium versus
subgame-perfect equilibrium). Five scenes, rose accent, Farsi narration. Companion to *An Introduction to Game Theory*
(Martin J. Osborne).

## Run (from this folder)

    bash src/build.sh          # five scenes in parallel, audio, mux -> out/extensive-games.mp4

Or step by step:

    python3 src/render.py video 0          # scene 1 -> out/scene1.mp4 + out/sfx1.json (scenes 0..4)
    python3 src/audio.py                   # voice + looped music + synthesised sfx -> out/final_audio.wav
    python3 src/render.py stills 2 12 20   # scene 3, still frames at 12 s and 20 s -> out/
    python3 src/check.py 2 0.25            # text overlap check for scene 3, every 0.25 s

Needs python3 (numpy, playwright + chromium) and ffmpeg.

## Layout

| Path | What |
|---|---|
| `src/scenes.js` | the five scenes: text, timings, camera moves (`NAR` / `LS` are the narration and scene lengths) |
| `src/engine.js` | animation engine: words, board, discs, flashes, `setT(t)` draws any frame |
| `src/pieces.json`, `src/pieces.js` | chess-piece artwork (the same set as an inline script) |
| `src/scene.html` | the page that gets filmed, with fonts and styles |
| `src/render.py`, `src/audio.py`, `src/check.py`, `src/build.sh` | pipeline |
| `narration/slide-01.mp3` … `slide-05.mp3` | voice-over, one file per scene |
| `audio/music.mp3` | background music |

Scene lengths are written in `scenes.js` (`LS`) and in `audio.py` (`LS`). Change them together.

Fonts are not stored here. They live once for every project in `<repo>/assets/fonts`
(`scene.html` loads them through `../../../../assets/fonts`).
