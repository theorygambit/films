"""Narration analysis helpers (sentence split by silence + word-length, word times snapped to energy dips)."""
import re, subprocess
import numpy as np
SR = 44100; ZW = "\u200c"

def load(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768

def envelope(x, hop=0.01):
    n = int(SR * hop); m = len(x) // n; e = np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(axis=1) + 1e-12)
    return e, hop

def segments(x, nsent, wts=None):
    """Speech segments -> one [start, end] per sentence. Boundaries are chosen among the silences so that each sentence
    length matches its word count (wts) and the silence is as long as possible; falls back to the longest silences."""
    e, hop = envelope(x); db = 20 * np.log10(e + 1e-9); speech = db > -38
    raw = []; i = 0
    while i < len(speech):
        if speech[i]:
            j = i
            while j < len(speech) and speech[j]: j += 1
            raw.append([i * hop, j * hop]); i = j
        else: i += 1
    # fuse micro gaps (< 0.12 s) that are only consonant closures
    segs = []
    for r in raw:
        if segs and r[0] - segs[-1][1] < 0.12: segs[-1][1] = r[1]
        else: segs.append(list(r))
    if len(segs) < nsent: raise SystemExit(f"found only {len(segs)} speech segments, expected {nsent}")
    if nsent == 1: return [[segs[0][0], segs[-1][1]]]
    if not wts or len(wts) != nsent: wts = [1] * nsent
    a0, a1 = segs[0][0], segs[-1][1]; tot = float(sum(wts)); exp = list(np.cumsum(wts)[:-1] / tot)
    gaps = [(k, segs[k + 1][0] - segs[k][1], (segs[k][1] + segs[k + 1][0]) / 2) for k in range(len(segs) - 1)]
    def cost(k, g):  # boundary k (0-based) placed at silence g
        return ((((g[2] - a0) / (a1 - a0)) - exp[k]) * 12) ** 2 - 5 * g[1]
    n = nsent - 1; INF = 1e18; best = [[INF] * len(gaps) for _ in range(n)]; back = [[-1] * len(gaps) for _ in range(n)]
    for gi, g in enumerate(gaps): best[0][gi] = cost(0, g)
    for k in range(1, n):
        for gi, g in enumerate(gaps):
            for pj in range(gi):
                if best[k - 1][pj] < INF and best[k - 1][pj] + cost(k, g) < best[k][gi]: best[k][gi] = best[k - 1][pj] + cost(k, g); back[k][gi] = pj
    gi = int(np.argmin(best[n - 1])); cut = [gi]
    for k in range(n - 1, 0, -1): gi = back[k][gi]; cut.append(gi)
    cut = sorted(cut); out = []; start = 0
    for c in cut: out.append([segs[start][0], segs[c][1]]); start = c + 1
    out.append([segs[start][0], segs[-1][1]]); return out

def weight(w):
    t = re.sub(r"[^\w]", "", w.replace(ZW, ""))
    return max(1.0, len(t) + .6 * sum(c in "اآویو" for c in t))

def word_times(x, a, b, words):
    e, hop = envelope(x); sm = np.convolve(e, np.ones(3) / 3, "same"); sp = sm[int(a / hop):int(b / hop)]
    med = np.median(sp[sp > 0]) if len(sp) else 1
    mins = [k * hop for k in range(int(a / hop) + 2, int(b / hop) - 2) if sm[k] < sm[k - 1] and sm[k] <= sm[k + 1] and sm[k] < .45 * med]
    w = np.array([weight(t) for t in words]); cum = np.cumsum(w) / w.sum(); bounds = [a]
    for c in cum[:-1]:
        ideal = a + c * (b - a); near = [m for m in mins if abs(m - ideal) < .13 and m > bounds[-1] + .08]
        bounds.append(min(near, key=lambda m: abs(m - ideal)) if near else max(ideal, bounds[-1] + .08))
    bounds.append(b); return bounds

