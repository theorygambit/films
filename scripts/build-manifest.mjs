#!/usr/bin/env node
/**
 * Builds the published site (default: ./_site) for the Game Theory films tab.
 *
 *   node scripts/build-manifest.mjs [outDir]
 *
 * Convention (nothing else to register):
 *   output/<id>.mp4                 the finished film                      (required)
 *   projects/<id>/film.json         title, blurb, tags ...                 (required)
 *   projects/<id>/code/**           the source, any depth                  (required)
 *   output/<id>.jpg|png|webp        optional poster override
 *   output/<id>-preview.mp4         optional silent tile preview override
 *   assets/**                       shared by every project (fonts ...)
 *
 * Posters and tile previews are cut from the video with ffmpeg unless overridden.
 * Needs Node 18+ and ffmpeg/ffprobe on PATH.
 */
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { basename, extname, join, relative, resolve } from "node:path";

const root = resolve(new URL("..", import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1"));
const out = resolve(process.argv[2] ?? "_site");
const ID = /^[a-z0-9][a-z0-9-]*$/;
const MAX_VIEWABLE = 300 * 1024;

/** extension → highlighter language (null = shown as plain text) */
const LANG = {
  ".py": "python", ".js": "javascript", ".mjs": "javascript", ".cjs": "javascript", ".jsx": "javascript",
  ".ts": "typescript", ".tsx": "typescript", ".json": "json", ".html": "html", ".htm": "html", ".css": "css",
  ".md": "markdown", ".sh": "shell", ".bash": "shell", ".yml": "yaml", ".yaml": "yaml", ".toml": "plain",
  ".txt": "plain", ".glsl": "glsl", ".frag": "glsl", ".vert": "glsl", ".svg": "html", ".csv": "plain",
};
const IGNORE_DIR = new Set(["__pycache__", "node_modules", ".git", "frames", "stems", ".venv", "venv", "game-theory-repo"]);
const IGNORE_FILE = /^(\.|.*\.pyc$|Thumbs\.db$|page[\w-]*\.html$|still_.*|promo\.html$)/;

const log = (...a) => console.log("•", ...a);
const fail = (msg) => { console.error("✗", msg); process.exit(1); };
const run = (cmd, args) => execFileSync(cmd, args, { stdio: ["ignore", "pipe", "pipe"] }).toString();

function walk(dir, base = dir) {
  const rows = [];
  for (const name of readdirSync(dir).sort()) {
    const p = join(dir, name);
    const s = statSync(p);
    if (s.isDirectory()) { if (!IGNORE_DIR.has(name)) rows.push(...walk(p, base)); }
    else if (!IGNORE_FILE.test(name)) rows.push({ path: relative(base, p).split("\\").join("/"), size: s.size });
  }
  return rows;
}

function probe(file) {
  const j = JSON.parse(run("ffprobe", ["-v", "error", "-print_format", "json", "-show_format", "-show_streams", file]));
  const v = j.streams.find((s) => s.codec_type === "video");
  if (!v) fail(`${file} has no video stream`);
  const [n, d] = String(v.avg_frame_rate || v.r_frame_rate || "30/1").split("/").map(Number);
  return {
    duration: Number(j.format.duration),
    width: v.width,
    height: v.height,
    fps: d ? Math.round((n / d) * 100) / 100 : 30,
    codec: v.codec_name,
  };
}

function pickMain(files, wanted) {
  if (wanted && files.some((f) => f.path === wanted)) return wanted;
  if (wanted) console.warn(`! "main": "${wanted}" not found, choosing automatically`);
  const viewable = files.filter((f) => f.lang && f.lang !== "markdown" && f.lang !== "json" && f.lang !== "plain");
  const prefer = ["src/main.", "main.", "src/index.", "index.", "render.", "src/render."];
  for (const p of prefer) { const hit = viewable.find((f) => f.path.startsWith(p)); if (hit) return hit.path; }
  return (viewable[0] ?? files[0])?.path ?? "";
}

function order(files, main) {
  const rank = (f) => (f.path === main ? 0 : /^readme/i.test(f.path) ? 1 : f.viewable ? 2 : 3);
  return [...files].sort((a, b) => rank(a) - rank(b) || a.path.localeCompare(b.path));
}

// ---------------------------------------------------------------- build
rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const d of ["assets", "output", "projects"]) if (existsSync(join(root, d))) cpSync(join(root, d), join(out, d), { recursive: true });
mkdirSync(join(out, "posters"), { recursive: true });
mkdirSync(join(out, "previews"), { recursive: true });

const projectsDir = join(root, "projects");
const ids = existsSync(projectsDir) ? readdirSync(projectsDir).filter((n) => statSync(join(projectsDir, n)).isDirectory()).sort() : [];
const films = [];

for (const id of ids) {
  if (!ID.test(id)) fail(`projects/${id}: folder names must be lowercase letters, digits and dashes`);
  const video = join(root, "output", `${id}.mp4`);
  const metaFile = join(projectsDir, id, "film.json");
  const codeDir = join(projectsDir, id, "code");
  if (!existsSync(video)) { console.warn(`! skipping "${id}": output/${id}.mp4 is missing`); continue; }
  if (!existsSync(codeDir)) { console.warn(`! skipping "${id}": projects/${id}/code is missing`); continue; }
  let meta = {};
  if (existsSync(metaFile)) {
    try { meta = JSON.parse(readFileSync(metaFile, "utf8")); } catch (e) { fail(`projects/${id}/film.json is not valid JSON: ${e.message}`); }
  } else console.warn(`! projects/${id}/film.json is missing, using defaults`);

  const info = probe(video);
  if (info.codec !== "h264") console.warn(`! output/${id}.mp4 is ${info.codec}: Chrome and Firefox may not play it. Re-encode to H.264 (see README).`);

  // poster
  let poster = null;
  for (const ext of [".jpg", ".jpeg", ".png", ".webp"]) {
    if (existsSync(join(root, "output", id + ext))) { poster = `output/${id}${ext}`; break; }
  }
  if (!poster) {
    const at = Math.min(Number(meta.posterAt ?? Math.min(8, info.duration * 0.15)), Math.max(0, info.duration - 0.5));
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(at), "-i", video, "-frames:v", "1",
      "-vf", "scale=720:720:force_original_aspect_ratio=decrease:force_divisible_by=2", "-q:v", "3", join(out, "posters", `${id}.jpg`)]);
    poster = `posters/${id}.jpg`;
  }

  // silent looping preview for the tile
  let preview = null;
  if (existsSync(join(root, "output", `${id}-preview.mp4`))) preview = `output/${id}-preview.mp4`;
  else {
    const start = Math.min(info.duration * 0.3, Math.max(0, info.duration - 6));
    run("ffmpeg", ["-v", "error", "-y", "-ss", String(start), "-t", "5", "-i", video, "-an",
      "-vf", "scale=480:480:force_original_aspect_ratio=decrease:force_divisible_by=2,fps=24",
      "-c:v", "libx264", "-profile:v", "main", "-pix_fmt", "yuv420p", "-crf", "30", "-preset", "veryfast",
      "-movflags", "+faststart", join(out, "previews", `${id}.mp4`)]);
    preview = `previews/${id}.mp4`;
  }

  // source files
  const files = walk(codeDir).map((f) => {
    const lang = LANG[extname(f.path).toLowerCase()] ?? null;
    return { ...f, lang, viewable: Boolean(lang) && f.size <= MAX_VIEWABLE };
  });
  if (!files.length) { console.warn(`! skipping "${id}": projects/${id}/code is empty`); continue; }
  const main = pickMain(files, meta.main);
  const date = meta.date ?? new Date(statSync(video).mtimeMs).toISOString().slice(0, 10);

  films.push({
    id,
    title: meta.title ?? id.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
    titleEn: meta.titleEn ?? "",
    subtitle: meta.subtitle ?? "",
    date,
    blurb: meta.blurb ?? "",
    tags: meta.tags ?? [],
    specs: meta.specs ?? [],
    run: meta.run ?? "",
    focus: meta.focus ?? 50,
    ...(meta.tile ? { tile: meta.tile } : {}),
    duration: Math.round(info.duration * 100) / 100,
    width: info.width,
    height: info.height,
    fps: info.fps,
    videoBytes: statSync(video).size,
    video: `output/${id}.mp4`,
    poster,
    preview,
    codeRoot: `projects/${id}/code/`,
    main,
    files: order(files, main).map((f) => ({ path: f.path, size: f.size, lang: f.lang, viewable: f.viewable })),
  });
  log(`${id}: ${info.width}x${info.height}, ${info.duration.toFixed(1)} s, ${files.length} source files, main = ${main}`);
}

films.sort((a, b) => b.date.localeCompare(a.date) || a.id.localeCompare(b.id));
writeFileSync(join(out, "manifest.json"), JSON.stringify({ version: 1, generated: new Date().toISOString(), films }, null, 1));
writeFileSync(join(out, ".nojekyll"), "");
log(`wrote ${basename(out)}/manifest.json with ${films.length} film${films.length === 1 ? "" : "s"}`);
