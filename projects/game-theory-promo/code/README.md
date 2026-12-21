# Game Theory promo (720x1280, 30 fps, 58 s)

Promo for the Game Theory reading app. Every frame is a pure function of its number, locked to the music's beat grid
(124.17 BPM, first beat at 0.2 s). The scenes are built from the app's own design system, so they need a checkout of the site.

## Needs

Node 22+, ffmpeg, Playwright with Chromium (`npm i playwright`), and the site repo inside this folder:

    git clone https://github.com/theorygambit/gameTheory game-theory-repo

(`game-theory-repo/` is git-ignored. Its `src/`, `content/` and `public/fonts` are read by `src/build.mjs`.)

## Run (from this folder)

    node src/build.mjs     # scenes + styles -> out/promo.html
    ./src/run.sh           # renders all frames in 5 parallel chunks
    ./src/mux.sh           # joins the chunks and adds audio/music.mp3 -> out/game-theory-promo.mp4

Preview single frames by beat number: `node src/stills.mjs 10,42.5`.

## Layout

| Path | What |
|---|---|
| `src/build.mjs` | scenes, copy and layout (times are in beats; beat 0 = 0.2 s, 1 beat = 0.483 s) |
| `src/client.js` | animation engine, inlined into the page by `build.mjs` |
| `src/lib.mjs` | loads the site's topics |
| `src/render.mjs` | renders a frame range to an mp4 chunk |
| `src/run.sh`, `src/mux.sh` | parallel render, then join + music |
| `src/stills.mjs` | frame previews |
| `audio/music.mp3` | the track |

A new track means re-fitting `BPM` and `B0` in `build.mjs` and `stills.mjs`.
