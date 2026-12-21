# -*- coding: utf-8 -*-
"""voice (6 narrations) + looped music (ducked under voice) + synthesised VFX -> out/mix.wav. Levels: voice > music > vfx."""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
os.makedirs(f"{ROOT}/out", exist_ok=True); os.makedirs(f"{ROOT}/stems", exist_ok=True)
TL = json.load(open(f"{ROOT}/out/timeline.json", encoding="utf8")); TOTAL = TL["total"]; N = int(TOTAL * SR)
rng = np.random.default_rng(11)
def load(path, ch):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "s16le", "-ac", str(ch), "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    x = np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768; return x.reshape(-1, ch) if ch > 1 else x
def sos(kind, f, o=2): return butter(o, f, kind, fs=SR, output="sos")
def rms_db(x): return 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-9)
def put(buf, x, t):
    i = int(t * SR); 
    if i >= len(buf): return
    x = x[:len(buf) - i]; buf[i:i + len(x)] += x
# ---------------- voice
voice = np.zeros(N)
for s in TL["slides"]:
    x = load(f"{ROOT}/narration/slide-0{s['id']}.mp3", 1); x = sosfilt(sos("high", 75), x); sp = x[np.abs(x) > .01]
    g = min(10 ** (-20 / 20) / (np.sqrt((sp ** 2).mean()) + 1e-9), 3.0); x = x * g; fd = int(.02 * SR); x[:fd] *= np.linspace(0, 1, fd); x[-fd:] *= np.linspace(1, 0, fd); put(voice, x, s["t0"])
voice = np.clip(voice, -.98, .98)
# ---------------- music: seamless loop (equal-power crossfade), ducking, fades
m = load(f"{ROOT}/audio/music.mp3", 2); X = int(2.5 * SR); fo, fi = np.cos(np.linspace(0, np.pi / 2, X))[:, None], np.sin(np.linspace(0, np.pi / 2, X))[:, None]
out = m.copy()
while len(out) < N + SR * 5: out = np.concatenate([out[:-X], out[-X:] * fo + m[:X] * fi, m[X:]])
music = out[:N].copy(); music *= 10 ** ((-23 - rms_db(music)) / 20)
env = np.abs(voice); k = int(.05 * SR); env = np.convolve(env, np.ones(k) / k, "same"); env = np.clip(env / .08, 0, 1)
a, r = np.exp(-1 / (.12 * SR)), np.exp(-1 / (.7 * SR)); sm = np.zeros(N); c = 0.0   # attack / release smoothing
for i in range(0, N, 1):
    pass
# vectorised one-pole smoothing with different attack/release via block loop
blk = 441; envb = env[:N // blk * blk].reshape(-1, blk).max(1); gb = np.zeros_like(envb); c = 0.0
for i, e in enumerate(envb):
    coef = np.exp(-blk / (.12 * SR)) if e > c else np.exp(-blk / (.8 * SR)); c = coef * c + (1 - coef) * e; gb[i] = c
duck = 1 - .42 * np.interp(np.arange(N), np.arange(len(gb)) * blk + blk / 2, gb)
music *= duck[:, None]
fin = np.minimum(1, np.arange(N) / (1.5 * SR)); fout = np.clip((N - np.arange(N)) / (4.5 * SR), 0, 1); music *= (fin * fout)[:, None]
# ---------------- VFX (all synthesised)
def t_(n): return np.arange(n) / SR
def noise(n): return rng.standard_normal(n)
def bandnoise(n, lo, hi): return sosfilt(butter(2, [lo, hi], "band", fs=SR, output="sos"), noise(n))
def pan(x, p): th = (p + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
IR = None
def reverb(x, wet=.4, rt=2.2):
    global IR
    if IR is None:
        n = int(rt * 1.5 * SR); tt = t_(n); IR = np.stack([sosfilt(sos("low", 5000), noise(n)) * np.exp(-tt / (rt / 4.6)) for _ in range(2)], 1); IR[:int(.015 * SR)] = 0; IR /= np.sqrt((IR ** 2).sum(0).max())
    y = np.stack([fftconvolve(x[:, 0], IR[:, 0]), fftconvolve(x[:, 1], IR[:, 1])], 1); z = np.zeros_like(y); z[:len(x)] = x; return z * (1 - wet * .3) + y * wet * 3
def ping(f, g=1.0, p=0.0, dur=2.4):
    n = int(dur * SR); tt = t_(n); x = sum(a * np.sin(2 * np.pi * f * r * tt + r) * np.exp(-tt / tau) for r, a, tau in [(1, 1, .9), (2.01, .45, .55), (3.98, .25, .32), (6.1, .12, .2)])
    x[:int(.004 * SR)] *= np.linspace(0, 1, int(.004 * SR)); return reverb(pan(x * g * .3, p), .5, 2.6)
def whoosh(dur=.7, g=1.0, p0=-.7, p1=.7, up=True):
    n = int(dur * SR); x = np.zeros(n); B = 2048; w = np.hanning(B)
    for s0 in range(0, n - B, B // 2):
        q = s0 / n; f = 400 * (6000 / 400) ** (q if up else 1 - q); x[s0:s0 + B] += bandnoise(B, f * .7, min(f * 1.4, 18000)) * w
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6; x = x * e / (np.abs(x).max() + 1e-9) * g * .5; pp = np.linspace(p0, p1, n); th = (pp + 1) * np.pi / 4
    return np.stack([x * np.cos(th), x * np.sin(th)], 1)
def boom(f=48, g=1.0, dur=2.6):
    n = int(dur * SR); tt = t_(n); x = np.sin(2 * np.pi * np.cumsum(f + f * 1.6 * np.exp(-tt / .08)) / SR) * np.exp(-tt / .7) + sosfilt(sos("low", 220), noise(n)) * np.exp(-tt / .18) * .6
    return reverb(np.stack([x, x], 1) * g * .6, .35, 2.4)
def riser(dur=1.3, g=1.0):
    n = int(dur * SR); tt = t_(n); f = 160 * (1800 / 160) ** (tt / dur); x = np.sin(2 * np.pi * np.cumsum(f) / SR) * .35 + bandnoise(n, 1500, 9000) * .5
    return np.stack([x, x], 1) * (np.linspace(0, 1, n) ** 2.2)[:, None] * g * .4
def tick(f=2600, g=1.0, p=0.0):
    n = int(.25 * SR); tt = t_(n); x = (np.sin(2 * np.pi * f * tt) * np.exp(-tt / .03) + .4 * np.sin(2 * np.pi * f * 2.76 * tt) * np.exp(-tt / .015)); return reverb(pan(x * g * .25, p), .3, 1.4)
def gong(f=110, g=1.0, dur=6):
    n = int(dur * SR); tt = t_(n); x = sum(a * np.sin(2 * np.pi * f * r * tt + r) * np.exp(-tt / tau) for r, a, tau in [(1, 1, 3.2), (2.76, .6, 2.2), (5.4, .38, 1.5), (8.93, .22, 1.0), (13.3, .12, .6)])
    return reverb(np.stack([x, x], 1) * g * .3, .5, 3)
vfx = np.zeros((N + 8 * SR, 2)); PENTA = [0, 2, 4, 7, 9]
def add(x, t): put(vfx, x, t)
add(boom(44, 1.0), .15); add(whoosh(1.6, .8, -.8, .8), .5)
for k in range(7): add(tick(2200 + 140 * k, .8, (k - 3) / 4), .4 + k * .27)       # boards landing
ci = 0
for si, s in enumerate(TL["slides"]):
    for j, c in enumerate(s["cues"]):
        f = 440 * 2 ** ((PENTA[(ci * 2 + j) % 5] + 12 * (1 + (ci % 2))) / 12) * .5; ci += 1
        add(whoosh(.62, .9, -.6 + .3 * (j % 5), .6 - .3 * (j % 5)), c["t"] - .5); add(ping(f, .9, ((j % 3) - 1) * .35), c["t"]); 
        if j == 0: add(boom(50 - si * 2, .8), c["t"] - .02)
    if si > 0: add(riser(1.2, 1.0), s["t0"] - 1.6); add(boom(42, .9), s["t0"] - .5)
add(gong(98, 1.0), TL["outro_t0"] + .9); add(ping(880, .8), TL["outro_t0"] + 1.3); add(ping(1318, .6), TL["outro_t0"] + 2.1)
vfx = vfx[:N]; vfx *= 10 ** ((-33 - rms_db(vfx[np.abs(vfx).max(1) > 1e-4])) / 20) if np.abs(vfx).max() > 0 else 1
# ---------------- mix + master
mix = music + vfx + np.stack([voice, voice], 1)
pk = np.abs(mix).max(); print("peak", pk, "voice rms", rms_db(voice[np.abs(voice) > .01]), "music rms", rms_db(music), "vfx rms", rms_db(vfx[np.abs(vfx).max(1) > 1e-4]))
with wave.open(f"{ROOT}/out/mix_raw.wav", "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
for nm, x in (("voice", np.stack([voice, voice], 1)), ("music", music), ("vfx", vfx)):
    with wave.open(f"{ROOT}/stems/{nm}.wav", "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
