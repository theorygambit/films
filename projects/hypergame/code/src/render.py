# -*- coding: utf-8 -*-
"""Frame renderer. python3 src/render.py --still 30.5 out/a.png | --stills t1 t2 ... | --range a b outdir | --video (see build)"""
import json, os, sys
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); FPS = 30
# Fonts are shared by every project: <repo>/assets/fonts (override with FONTS_DIR)
FONTS = os.environ.get("FONTS_DIR") or os.path.normpath(os.path.join(ROOT, "..", "..", "..", "assets", "fonts"))
def page_html():
    tl = open(f"{ROOT}/out/timeline.json", encoding="utf8").read()
    js = "".join(open(f"{ROOT}/src/{f}", encoding="utf8").read() + "\n" for f in ("engine.js", "slides_a.js", "slides_b.js"))
    fonts = "".join(f"@font-face{{font-family:Vazirmatn;font-weight:{w};src:url('file://{FONTS}/Vazirmatn-{n}.woff')}}" for n, w in (("Regular", 400), ("Medium", 500), ("SemiBold", 600), ("Bold", 700)))
    return f"<!doctype html><meta charset=utf8><style>{fonts}html,body{{margin:0;background:#08090b}}canvas{{width:720px;height:1280px;display:block}}</style><canvas id=c></canvas><script>const TL={tl};</script><script>{js}</script>"
def open_page(pw):
    br = pw.chromium.launch(); pg = br.new_page(viewport={"width": 720, "height": 1280}, device_scale_factor=1.5)
    open(f"{ROOT}/out/page.html", "w", encoding="utf8").write(page_html()); pg.goto(f"file://{ROOT}/out/page.html")
    pg.evaluate("document.fonts.load('500 40px Vazirmatn').then(()=>document.fonts.load('400 20px Vazirmatn')).then(()=>document.fonts.ready)"); pg.wait_for_timeout(400)
    return br, pg
def shot(pg, t, path=None, jpeg=False):
    pg.evaluate("t=>frame(t)", t)
    data = pg.evaluate("()=>document.getElementById('c').toDataURL('image/png')") if not jpeg else None
    return pg.locator("#c").screenshot(path=path, type="png") if path else pg.locator("#c").screenshot(type="jpeg", quality=95)
if __name__ == "__main__":
    with sync_playwright() as pw:
        br, pg = open_page(pw); a = sys.argv[1:]
        if a[0] == "--still": shot(pg, float(a[1]), a[2])
        elif a[0] == "--stills":
            for t in a[1:]: shot(pg, float(t), f"{ROOT}/out/still_{float(t):06.2f}.png")
        elif a[0] == "--range":
            t0, t1, d = float(a[1]), float(a[2]), a[3]; os.makedirs(d, exist_ok=True); f0, f1 = round(t0 * FPS), round(t1 * FPS)
            for f in range(f0, f1):
                open(f"{d}/f{f:05d}.jpg", "wb").write(shot(pg, f / FPS, None, True))
        br.close()
