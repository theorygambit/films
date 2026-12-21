# -*- coding: utf-8 -*-
"""Places the five narration files on one timeline, finds sentence + word times, resolves named anchors and highlight cues.
Writes out/timeline.json and stems/voice.wav. Run: python3 src/timeline.py"""
import json, os, re, sys, unicodedata, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import vo_align as A
from texts import SLIDES, ANCHORS
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
INTRO, GAP, OUTRO, PRE, POST = 2.3, 1.0, 4.6, 0.12, 0.30   # seconds

def norm(w):
    w = unicodedata.normalize("NFKD", w)
    w = "".join(c for c in w if not unicodedata.combining(c))
    return re.sub(r"[^\w]", "", w.replace(A.ZW, "")).replace("ي", "ی").replace("ك", "ک")

def main():
    voice = []; tl = {"slides": [], "anchors": {}, "highlights": []}; cur = INTRO; report = []
    for s in SLIDES:
        x = A.load(f"{ROOT}/vo_in/{s['id'][1]}.mp3".replace("/s", "/slide") if False else f"{ROOT}/vo_in/slide{s['id'][1]}.mp3")
        wts = [sum(A.weight(w) for w in q.split()) for q in s["sent"]]
        segs = A.segments(x, len(s["sent"]), wts)
        a0, a1 = segs[0][0], segs[-1][1]
        c0 = max(0, a0 - PRE); c1 = min(len(x) / A.SR, a1 + POST)         # trim lead/tail silence
        off = cur - c0                                                     # file time -> timeline time
        sents = []
        for q, (a, z) in zip(s["sent"], segs):
            words = q.split(); bd = A.word_times(x, a, z, words)
            sents.append({"text": q, "t0": a + off, "t1": z + off,
                          "words": [{"w": w, "n": norm(w), "t0": bd[i] + off, "t1": bd[i + 1] + off} for i, w in enumerate(words)]})
        tl["slides"].append({"id": s["id"], "kicker": s["kicker"], "t0": cur, "t1": cur + (c1 - c0), "sentences": sents})
        voice.append((off, x, c0, c1))
        report.append((s["id"], round(cur, 2), round(c1 - c0, 1), [round((q["t1"] - q["t0"]) / len(q["words"]), 2) for q in sents]))
        cur += (c1 - c0) + GAP
    total = cur - GAP + OUTRO; tl["total"] = total
    # phrase lookup
    def find(slide, phrase, nth=0, after=-1):
        S = next(z for z in tl["slides"] if z["id"] == slide)
        toks = [(w["n"], w) for q in S["sentences"] for w in q["words"]]
        pt = [norm(p) for p in phrase.split()]; hits = []
        for i in range(len(toks) - len(pt) + 1):
            if all(toks[i + k][0] == pt[k] or (k == len(pt) - 1 and len(pt[k]) >= 4 and toks[i + k][0].startswith(pt[k])) for k in range(len(pt))): hits.append((toks[i][1], toks[i + len(pt) - 1][1]))
        if len(hits) <= nth: raise SystemExit(f"phrase not found: {slide} {phrase}")
        return hits[nth]
    for k, (sl, ph, which, nth) in ANCHORS.items():
        f, l = find(sl, ph, nth); tl["anchors"][k] = f["t0"] if which == "start" else l["t1"]
        tl["anchors"][k + ".end"] = l["t1"]
    for s in SLIDES:
        for h in s["hl"]:
            f, l = find(s["id"], h); tl["highlights"].append({"slide": s["id"], "text": h, "t0": f["t0"], "t1": l["t1"]})
    json.dump(tl, open(f"{ROOT}/out/timeline.json", "w", encoding="utf8"), ensure_ascii=False, indent=1)
    # voice stem: per-slide level match (RMS -> about -21 dBFS over speech), gentle high-pass
    from scipy.signal import butter, sosfilt
    sos = butter(2, 75, "high", fs=A.SR, output="sos"); out = np.zeros(int(total * A.SR) + A.SR)
    for off, x, c0, c1 in voice:
        clip = sosfilt(sos, x[int(c0 * A.SR):int(c1 * A.SR)]); sp = clip[np.abs(clip) > 0.01]
        g = 10 ** (-21 / 20) / (np.sqrt((sp ** 2).mean()) + 1e-9); g = min(g, 3.0)
        fd = int(0.02 * A.SR); clip[:fd] *= np.linspace(0, 1, fd); clip[-fd:] *= np.linspace(1, 0, fd)
        i = int((off + c0) * A.SR); out[i:i + len(clip)] += clip * g
    out = np.clip(out, -1, 1)
    with wave.open(f"{ROOT}/stems/voice.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(A.SR); w.writeframes((out[:int(total * A.SR)] * 32767).astype(np.int16).tobytes())
    for r in report: print(r)
    print("total", round(total, 2), "anchors", len(tl["anchors"]) // 2, "highlights", len(tl["highlights"]))

if __name__ == "__main__": main()
