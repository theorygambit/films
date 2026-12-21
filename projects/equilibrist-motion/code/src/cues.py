"""Cue sheet from the supplied narration files. Slide i: lead (silence before the voice), voice, tail. Writes out/cues.json and src/cues.js."""
import json, os, subprocess
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
LEAD = [1.8] + [0.6] * 6; TAIL = 1.4; OUTRO = 2.6
def onsets(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768; k = int(SR * .01); m = len(x) // k
    db = 20 * np.log10(np.sqrt((x[:m * k].reshape(m, k) ** 2).mean(1) + 1e-12) + 1e-9); sp = db > -38; segs = []; i = 0
    while i < m:
        if sp[i]:
            j = i
            while j < m and sp[j]: j += 1
            segs.append([i * .01, j * .01]); i = j
        else: i += 1
    mg = [segs[0]]
    for a in segs[1:]:
        if a[0] - mg[-1][1] < .3: mg[-1][1] = a[1]
        else: mg.append(a)
    return len(x) / SR, mg
def build():
    t = 0; slides = []
    for n in range(1, 8):
        p = f"narration/slide-0{n}.mp3"; d, mg = onsets(f"{ROOT}/{p}"); lead = LEAD[n - 1]; L = lead + d + TAIL
        slides.append({"n": n, "t0": t, "lead": lead, "dur": d, "L": L, "audio": p, "segs": [[round(a, 2), round(b, 2)] for a, b in mg]}); t += L
    c = {"fps": 30, "total": t + OUTRO, "slides": slides}
    os.makedirs(f"{ROOT}/out", exist_ok=True); json.dump(c, open(f"{ROOT}/out/cues.json", "w"), indent=1)
    open(f"{ROOT}/src/cues.js", "w").write("window.CUES=" + json.dumps(c) + ";"); print("total", round(c["total"], 1), [round(s["t0"], 1) for s in slides]); return c
if __name__ == "__main__": build()
