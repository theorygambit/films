# Hypergame flagship (1080x1920, 30 fps, 104 s)

Pipeline (run from this folder):

    python3 src/timeline.py   # narration -> sentence/word times, anchors, voice stem
    python3 src/audio.py      # music loop + 100% synthesised VFX + mix, stems/
    python3 src/render.py --range 0 101.05 out/frames   # canvas scene, Vazirmatn; run in chunks
    ffmpeg -framerate 30 -i out/frames/f%05d.jpg -i out/final_audio.wav ...

Visuals and VFX are both keyed to the same named anchors in `out/timeline.json` (`src/texts.py` defines them).
To change a narration file: replace `narration/slide-0N.mp3` and re-run the three steps.

Fonts are not stored here. They live once for every project in `<repo>/assets/fonts`
(`render.py` finds them through `../../../assets/fonts`, or set `FONTS_DIR`).

Needs: python3, numpy, scipy, playwright (chromium), ffmpeg.
