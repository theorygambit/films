import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30
# Fonts are shared by every project: <repo>/assets/fonts (override with FONTS_DIR)
FONTS = os.environ.get("FONTS_DIR") or os.path.normpath(os.path.join(ROOT, "..", "..", "..", "assets", "fonts"))
FILES = ("engine.js", "scenes_a.js", "scenes_b.js", "scenes_c.js", "scenes_main.js")
def page_html():
    tl = open(f"{ROOT}/out/timeline.json", encoding="utf8").read(); js = ""
    for f in FILES:
        p = f"{ROOT}/src/{f}"
        if os.path.exists(p): js += open(p, encoding="utf8").read() + "\n"
    fonts = "".join(f"@font-face{{font-family:Vazirmatn;font-weight:{w};src:url('file://{FONTS}/Vazirmatn-{n}.woff')}}" for n, w in (("Regular", 400), ("Medium", 500), ("SemiBold", 600), ("Bold", 700)))
    return f"<!doctype html><meta charset=utf8><style>{fonts}html,body{{margin:0;background:#08090b}}canvas{{width:720px;height:1280px;display:block}}</style><canvas id=c></canvas><script>window.TL={tl};</script><script>{js}</script>"
def open_page(pw, tag="p"):
    br = pw.chromium.launch(); pg = br.new_page(viewport={"width": 720, "height": 1280}, device_scale_factor=1)
    pg.on("pageerror", lambda e: print("PAGEERROR", e)); pg.on("console", lambda m: print("console", m.text) if m.type in ("error", "warning") else None)
    path = f"{ROOT}/out/page_{tag}.html"; open(path, "w", encoding="utf8").write(page_html()); pg.goto(f"file://{path}")
    pg.evaluate("document.fonts.load('600 40px Vazirmatn').then(()=>document.fonts.load('400 20px Vazirmatn')).then(()=>document.fonts.load('italic 400 30px Cardo')).then(()=>document.fonts.ready)"); pg.wait_for_timeout(500)
    return br, pg
def grab(pg, t, q=0.92):
    import base64
    d = pg.evaluate("t=>{frame(t);return document.getElementById('c').toDataURL('image/jpeg',%s)}" % q, t)
    return base64.b64decode(d.split(",")[1])
if __name__ == "__main__":
    a = sys.argv[1:]
    with sync_playwright() as pw:
        br, pg = open_page(pw, "s" if a[0] == "--stills" else "r")
        if a[0] == "--stills":
            for t in a[1:]: open(f"{ROOT}/out/still_{float(t):06.2f}.jpg", "wb").write(grab(pg, float(t), .9))
        elif a[0] == "--range":
            t0, t1, d = float(a[1]), float(a[2]), a[3]; os.makedirs(d, exist_ok=True)
            for f in range(round(t0 * FPS), round(t1 * FPS)): open(f"{d}/f{f:05d}.jpg", "wb").write(grab(pg, f / FPS))
        br.close()
