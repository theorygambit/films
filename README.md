# Films · theorygambit/films

Videos made with code, plus the code that made them. The **Films** tab of
[the Game Theory site](https://theorygambit.github.io/gameTheory/#/films) reads everything from here at run time,
so a new film needs no change to the website.

Published with GitHub Pages: `https://theorygambit.github.io/films/`

## Layout

```
films/
├─ assets/
│  └─ fonts/                    shared by every project (Vazirmatn). Added once.
├─ output/
│  └─ <id>.mp4                  every finished video, one folder, named after its project
├─ projects/
│  └─ <id>/
│     ├─ film.json              title, blurb, tags ... (small)
│     └─ code/                  the project's source, any structure
├─ scripts/build-manifest.mjs   builds manifest + posters + tile previews (run by the workflow)
└─ .github/workflows/pages.yml  publishes on every push to main
```

`<id>` is lowercase letters, digits and dashes, and is the link: `…/gameTheory/#/films/<id>`.

## Add a film

1. `output/<id>.mp4`: the finished video.
2. `projects/<id>/code/`: the source. Fonts are **not** copied here; reference `assets/fonts` (from `projects/<id>/code`
   that is `../../../assets/fonts`).
3. `projects/<id>/film.json`:

```json
{
  "title": "هایپرگیم",
  "titleEn": "Hypergame",
  "subtitle": "…",
  "date": "2026-12-20",
  "blurb": "One or two sentences.",
  "tags": ["نظریه بازی", "Canvas"],
  "specs": [{ "label": "ابزار", "value": "Canvas 2D, Playwright, Python, FFmpeg" }],
  "run": "python3 src/render.py …",
  "main": "src/slides_a.js",
  "posterAt": 45
}
```

Only `title` matters. `date` orders the wall (newest first). `main` is the file shown first. `posterAt` is the second
of the video used as the poster. Size, duration, frame rate and the file list are read automatically.

Push to `main`. The workflow cuts a poster and a short silent preview from each video, writes `manifest.json`,
and publishes. Optional overrides: `output/<id>.jpg` (poster), `output/<id>-preview.mp4` (tile preview).

## Rules of thumb

- **Encode videos as H.264 + AAC, yuv420p, `-movflags +faststart`.** HEVC does not play in Chrome/Firefox everywhere.
  `ffmpeg -i in.mp4 -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a aac -b:a 128k -movflags +faststart output/<id>.mp4`
- A file over 100 MB cannot be pushed to GitHub normally. Compress it, or use Git LFS and set `lfs: true` on the
  checkout step of the workflow.
- Text files up to 300 KB open in the viewer; audio, images and larger files are listed and open in a new tab.

## Preview locally

```bash
node scripts/build-manifest.mjs _site        # needs Node 18+ and ffmpeg
npx http-server _site --cors -p 8080
# website dev server: http://localhost:5173/?filmsBase=http://localhost:8080/#/films
```

## One-time setup

Repo → Settings → Pages → Source: **GitHub Actions**. Then push.
