# Future Gravity: backward induction in five levels (1080x1920, 30 fps, 2:09)

Kinetic-typography film on extensive-form games with perfect information: the ultimatum game, backward induction,
a first-mover advantage with a Cournot/Stackelberg example, and credible commitment. Five levels, each its own scene,
drawn frame by frame on one canvas. Farsi narration, looped music with ducking, synthesised hits.

## Run (from this folder)

    bash src/build.sh                                          # audio, render in two parallel halves, mux -> out/video_1080p.mp4 + video_720p.mp4

Single frames for review (seconds):

    mkdir -p out && cd out && python3 ../src/render.py stills 3 40 90

Check for overlapping text (the 4 hits on level 4 are the falling block, which is clipped below the text):

    python3 src/render.py check

Needs python3 (numpy, scipy, playwright + chromium) and ffmpeg. About 1 GB of free disk while rendering.

## Layout

| Path | What |
|---|---|
| `src/scenes.js` | all visuals, timings and on-screen text |
| `src/scene.html` | canvas page and fonts |
| `src/render.py` | frame renderer, stills, overlap check |
| `src/audio.py` | narration, looped music, ducking and sound effects |
| `src/build.sh` | the whole build |
| `narration/slide-01.mp3` … `slide-05.mp3` | voice-over |
| `audio/music.mp3` | background music |

Scene start times are set in both `scenes.js` (`N`, `ST`) and `audio.py` (`ST`, `HITS`). Change them together.

Fonts are not stored here. They live once for every project in `<repo>/assets/fonts`
(Vazirmatn, Anton, Crimson Text, DM Sans, with their OFL licences); `scene.html` loads them through `../../../../assets/fonts`.
Check that you have the right to share the music and narration before publishing.
