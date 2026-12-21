"""python3 src/render.py --video out/x.mp4 | --still T out.png | --stills T1 T2 ... | --final (end-state check)"""
import argparse, json, os, subprocess, sys, time
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def open_page(pw):
    br = pw.chromium.launch(); pg = br.new_page(viewport={"width": 1080, "height": 1350})
    pg.on("pageerror", lambda e: print("JS ERROR:", e)); pg.goto("file://" + ROOT + "/src/scene.html"); pg.wait_for_function("window.READY===true"); pg.wait_for_timeout(300); return br, pg
def video(out):
    c = json.load(open(ROOT + "/out/cues.json")); n = int(c["total"] * 30); aud = ROOT + "/out/final_audio.wav"
    ff = subprocess.Popen(["ffmpeg", "-y", "-v", "error", "-f", "image2pipe", "-framerate", "30", "-c:v", "mjpeg", "-i", "-", "-i", aud, "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", "30", "-c:a", "aac", "-b:a", "192k", "-t", f"{c['total']:.3f}", "-movflags", "+faststart", out], stdin=subprocess.PIPE)
    t0 = time.time()
    with sync_playwright() as pw:
        br, pg = open_page(pw)
        for i in range(n):
            pg.evaluate("t=>setT(t)", i / 30); ff.stdin.write(pg.screenshot(type="jpeg", quality=95))
            if i % 300 == 0: print(f"frame {i}/{n} {time.time()-t0:.0f}s", flush=True)
        br.close()
    ff.stdin.close(); ff.wait(); print("wrote", out)
if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("--video"); ap.add_argument("--still", nargs=2); ap.add_argument("--stills", nargs="+"); ap.add_argument("--final", action="store_true"); a = ap.parse_args()
    if a.video: video(a.video)
    with sync_playwright() as pw:
        if a.still: br, pg = open_page(pw); pg.evaluate("t=>setT(t)", float(a.still[0])); pg.screenshot(path=a.still[1]); br.close()
        if a.stills:
            br, pg = open_page(pw)
            for s in a.stills: pg.evaluate("t=>setT(t)", float(s)); pg.screenshot(path=f"{ROOT}/out/still_{float(s):06.2f}.png")
            br.close()
        if a.final:
            c = json.load(open(ROOT + "/out/cues.json")); br, pg = open_page(pw)
            for s in c["slides"]: pg.evaluate("t=>setT(t)", s["t0"] + s["lead"] + s["dur"] - .3); pg.screenshot(path=f"{ROOT}/out/final_{s['n']}.png")
            br.close()
