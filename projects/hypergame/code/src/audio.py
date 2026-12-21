# -*- coding: utf-8 -*-
"""Builds stems/music.wav, stems/vfx.wav (100% synthesised here), stems/voice.wav (from timeline.py) and out/mix.wav.
Every effect is generated from oscillators, noise and filters; nothing is sampled from a library."""
import json, os, subprocess, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
TL = json.load(open(f"{ROOT}/out/timeline.json", encoding="utf8")); A = TL["anchors"]; TOTAL = TL["total"]
N = int(TOTAL * SR) + SR; rng = np.random.default_rng(7)
S = {s["id"]: s for s in TL["slides"]}

def t_(n): return np.arange(n) / SR
def bp(x, lo, hi, o=2): return sosfilt(butter(o, [lo, hi], "band", fs=SR, output="sos"), x)
def lp(x, f, o=2): return sosfilt(butter(o, f, "low", fs=SR, output="sos"), x)
def hp(x, f, o=2): return sosfilt(butter(o, f, "high", fs=SR, output="sos"), x)
def noise(n): return rng.standard_normal(n)
def ex(n, tau): return np.exp(-t_(n) / tau)
def swell(n, a, r):  # attack/release shape
    t = t_(n); e = np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, (n / SR - t) / max(r, 1e-3)); return np.clip(e, 0, 1) ** 1.5
def pan(x, p):  # p -1..1
    th = (p + 1) * np.pi / 4; return np.stack([x * np.cos(th), x * np.sin(th)], 1)
def stereo(x): return np.stack([x, x], 1)
def sweep_noise(dur, f0, f1, q=3.0, shape=None):
    n = int(dur * SR); x = noise(n); out = np.zeros(n); B = 4096; hop = B // 2; w = np.hanning(B)
    for s in range(0, n - B, hop):
        f = f0 * (f1 / f0) ** (s / n); lo, hi = max(40, f / (1 + 1 / q)), min(SR / 2 - 100, f * (1 + 1 / q))
        out[s:s + B] += bp(x[s:s + B] * w, lo, hi, 2)
    return out / (np.abs(out).max() + 1e-9)
def sine_sweep(dur, f0, f1, expo=True):
    n = int(dur * SR); t = t_(n); f = f0 * (f1 / f0) ** (t / dur) if expo else f0 + (f1 - f0) * t / dur
    return np.sin(2 * np.pi * np.cumsum(f) / SR)
_IR = {}
def reverb(x, rt=2.6, wet=.35, pre=.02):
    key = rt
    if key not in _IR:
        n = int(rt * 1.6 * SR); t = t_(n); ir = np.stack([noise(n), noise(n)], 1) * np.exp(-t / (rt / 4.6))[:, None]
        ir = np.stack([lp(ir[:, 0], 5200), lp(ir[:, 1], 5200)], 1); ir[:int(pre * SR)] = 0; _IR[key] = ir / np.sqrt((ir ** 2).sum(0).max())
    ir = _IR[key]; y = np.stack([fftconvolve(x[:, 0], ir[:, 0]), fftconvolve(x[:, 1], ir[:, 1])], 1)
    z = np.zeros_like(y); z[:len(x)] = x; return z * (1 - wet * .4) + y * wet * 4.0
def echo(x, d=.28, fb=.45, n=4, pans=(-.6, .6)):
    out = np.zeros((len(x) + int(d * n * SR) + 10, 2)); g = 1.0
    for i in range(n + 1):
        o = int(i * d * SR); p = pans[i % 2] if i else 0; out[o:o + len(x)] += pan(x[:, 0] if x.ndim == 2 else x, p) * g; g *= fb
    return out


# ------------------------------------------------------------------ the sound palette (all synthesised)
def click(f=600, g=1.0, p=0.0):
    n = int(.16 * SR); t = t_(n)
    x = np.sin(2 * np.pi * f * t) * ex(n, .02) + .45 * np.sin(2 * np.pi * f * 2.76 * t) * ex(n, .008) + hp(noise(n), 5000) * ex(n, .003) * .25
    return pan(x * g * .5, p)
def tone(f, dur, a=.5, r=.8, g=1.0, p=0.0, harm=(1, .33, .14)):
    n = int(dur * SR); t = t_(n); x = sum(h * np.sin(2 * np.pi * f * (k + 1) * t + .3 * k) * (1 + .0015 * np.sin(2 * np.pi * (.3 + k) * t)) for k, h in enumerate(harm))
    return pan(x * swell(n, a, r) * g * .35, p)
def drone(f, dur, g=1.0, a=1.5, r=2.0):
    n = int(dur * SR); t = t_(n); lfo = 1 + .12 * np.sin(2 * np.pi * .21 * t)
    x = np.sin(2 * np.pi * f * t) + .55 * np.sin(2 * np.pi * f * 1.498 * t + 1) + .35 * np.sin(2 * np.pi * f * 2.003 * t + 2) + .2 * np.sin(2 * np.pi * f * 3.01 * t)
    return stereo(x * lfo * swell(n, a, r) * g * .3)
def impact(f=46, dur=3.0, g=1.0, wet=.5):
    n = int(dur * SR); t = t_(n)
    body = np.sin(2 * np.pi * np.cumsum(f + (f * 2.6 - f) * np.exp(-t / .09)) / SR) * np.exp(-t / .75)
    thud = lp(noise(n), 280) * np.exp(-t / .22) * 1.4; tick = hp(noise(n), 1800) * np.exp(-t / .012) * .5
    x = stereo((body + thud + tick) * g * .8)
    return reverb(x, 2.4, wet)
def whoosh(dur=1.0, f0=300, f1=3200, g=1.0, p0=-.6, p1=.6, up=True):
    n = int(dur * SR); x = sweep_noise(dur, f0, f1, 2.2) if up else sweep_noise(dur, f1, f0, 2.2)
    e = swell(n, dur * .55, dur * .45); body = sine_sweep(dur, f0 * .5, f1 * .35) * .12
    m = (x + body) * e * g * .6; pp = np.linspace(p0, p1, n); th = (pp + 1) * np.pi / 4
    return np.stack([m * np.cos(th), m * np.sin(th)], 1)
def rise(dur=2.0, f0=110, f1=880, g=1.0, noisy=.5):
    n = int(dur * SR); sw = sine_sweep(dur, f0, f1); x = sw + .5 * sine_sweep(dur, f0 * 2.003, f1 * 2.003) + .3 * sine_sweep(dur, f0 * 1.5, f1 * 1.5)
    x = x * .4 + sweep_noise(dur, f0 * 3, f1 * 5, 1.6) * noisy; e = (np.linspace(0, 1, n) ** 2.2)
    return stereo(x * e * g * .55)
def metallic(f, dur=5.0, g=1.0):
    n = int(dur * SR); t = t_(n); x = 0
    for r, a, tau in [(1, 1, 2.8), (2.76, .6, 1.8), (5.4, .38, 1.2), (8.93, .25, .8), (13.3, .15, .5)]:
        x = x + a * np.sin(2 * np.pi * f * r * t + r) * np.exp(-t / tau)
    return reverb(stereo(x * g * .25), 3.0, .55)
def inflate(dur=1.7, g=1.0, up=True):
    n = int(dur * SR); t = t_(n); prog = (t / dur) if up else (1 - t / dur)
    base = sweep_noise(dur, 380, 1500, 2.6) if up else sweep_noise(dur, 1500, 380, 2.6)
    puff = (.55 + .45 * np.sin(2 * np.pi * (5 + 4 * prog) * t)) ** 2
    squeak = np.zeros(n)
    for k in range(6):
        c = int((.12 + k * .26 * dur / 1.7 + rng.random() * .08) * SR); L = int(.09 * SR)
        if c + L < n: tt = t_(L); squeak[c:c + L] += np.sin(2 * np.pi * np.cumsum(420 + 280 * prog[c] + 160 * np.sin(2 * np.pi * 9 * tt)) / SR) * np.hanning(L) * .18
    x = (base * puff * .8 + squeak) * (swell(n, dur * .25, dur * .3))
    low = lp(noise(n), 160) * (.3 + .7 * prog) * swell(n, dur * .3, dur * .3) * .5
    return reverb(stereo((x + low) * g * .55), 1.2, .18)
def static(dur=1.8, g=1.0):
    n = int(dur * SR); x = bp(noise(n), 1400, 5200); gate = np.zeros(n); i = 0
    while i < n: L = int((.03 + rng.random() * .11) * SR); gate[i:i + L] = rng.random() > .38; i += L
    cr = np.zeros(n); idx = rng.integers(0, n, int(dur * 60)); cr[idx] = rng.standard_normal(len(idx)); cr = hp(cr, 2000) * 2
    x = (x * lp(gate, 90) * .6 + cr * .5) * swell(n, .05, dur * .3); return pan(x * g * .5, 0)
def morse(pattern, f=1180, g=1.0, unit=.058, p=0.0):
    out = []; 
    for ch in pattern:
        L = unit * (3 if ch == '-' else 1) if ch in '.-' else unit * 2
        n = int(L * SR); t = t_(n); x = np.sin(2 * np.pi * f * t) * swell(n, .004, .006) if ch in '.-' else np.zeros(n)
        out += [x, np.zeros(int(unit * SR))]
    x = np.concatenate(out); x = np.round(x * 6) / 6 + hp(noise(len(x)), 2500) * .03 * (np.abs(x) > 0)
    return pan(x * g * .22, p)
def crumble(dur=1.6, g=1.0):
    n = int(dur * SR); out = np.zeros(n)
    for k in range(70):
        c = int(rng.random() ** 1.6 * (dur - .12) * SR); L = int((.01 + rng.random() * .05) * SR); f = 250 + rng.random() * 1800 * (1 - c / n * .6)
        out[c:c + L] += bp(noise(L), f * .8, f * 1.25, 1) * np.hanning(L) * (1 - c / n) * (.4 + rng.random())
    return reverb(stereo(out * g * .55), 1.6, .3)
def split_sweeps(dur=1.5, g=1.0):
    n = int(dur * SR); a = sine_sweep(dur, 220, 262); b = sine_sweep(dur, 220, 196); e = swell(n, .4, .8)
    c = sine_sweep(dur, 440, 530) * .4; d = sine_sweep(dur, 440, 392) * .4
    return np.stack([(a + c) * e, (b + d) * e], 1) * g * .22
def pulse(f=260, g=1.0, p=0.0):
    return echo(tone(f, .5, .01, .45, g, 0, (1, .25))[:, 0], .24, .5, 3, (-.7, .7) if p == 0 else (p, -p))

# ------------------------------------------------------------------ the schedule: same anchors as the visuals
buf = np.zeros((N, 2))
def put(t, x, db=0.0):
    i = int(t * SR); x = x / (np.abs(x).max() + 1e-9) * 10 ** (db / 20)   # db = peak level of this effect
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); buf[i:j] += x[:j - i]
a = lambda k: A[k]
pent = [392, 440, 523, 587, 659, 784, 880, 1047]

# intro: the mark builds from nested frames
put(.15, rise(2.0, 80, 520, 1, .35), -14)
for i, tt in enumerate(np.linspace(.55, 1.62, 8)): put(tt, click(380 * 1.12 ** i, .9, -.5 + i / 7), -9)
put(2.02, impact(44, 3.2, 1, .55), -8)
# slide changes: layers shift in depth
for k in ["s2", "s3", "s4", "s5"]: put(S[k]["t0"] - .98, whoosh(1.15, 260, 3600, 1, -.7, .7), -12)
# slide 1
put(a("s1.classic"), click(523, 1, 0), -9); put(a("s1.classic") + .05, tone(146.8, 2.4, .3, 1.2, 1), -22)
put(a("s1.see") + .1, click(784, .8, -.8), -11); put(a("s1.see") + .28, click(784, .8, .8), -11)
put(a("s1.hyper") - .6, rise(.9, 200, 1200, 1, .4), -15); put(a("s1.hyper"), impact(52, 2.6, .8, .5), -12)
put(a("s1.notso") - .1, split_sweeps(1.6, 1), -10)
for i in range(3): put(a("s1.diff") + .1 + i * .13, click(1175 - i * 90, .7, (-1) ** i * .6), -13)
put(a("s1.mind") + .05, tone(293.7, 1.4, .25, .9, 1), -19)
put(a("s1.both") + .0, tone(392, 1.0, .5, .5, 1, 0, (1, .5, .25)), -17); put(a("s1.both") + .5, click(1568, .8), -12)
put(a("s1.logic") - .05, click(659, 1), -9); put(a("s1.logic"), impact(40, 3.0, .7, .6), -13); put(a("s1.logic"), tone(146.8, 2.6, .1, 1.5, 1), -19)
# slide 2: perfect play on the wrong layer
put(a("s2.danger") - .1, drone(55, 6.5, 1, 1.8, 2.6), -17)
best, doom = a("s2.best"), a("s2.doom")
for k in range(4): put(best + (doom - .9 - best) * k / 3 + .62, click(700 + k * 90, 1, -.3 + k * .2), -10)
put(a("s2.layer"), tone(220, 1.5, .4, .9, 1, 0, (1, .4, .2)), -20)
put(a("s2.unknown"), tone(1480, 2.0, .6, 1.2, 1, .5, (1, .2)), -30)
put(a("s2.above") - .15, whoosh(1.1, 200, 2400, 1, -.2, .2), -13); put(a("s2.above") - .1, rise(1.1, 150, 520, 1, .2), -17)
put(a("s2.bigger") - .5, rise(1.0, 220, 1500, 1, .5), -14); put(a("s2.bigger") + .2, impact(58, 2.8, 1, .55), -9)
for i in range(4): put(a("s2.bigger") + .35 + i * .1, click(900 + i * 130, .6, -.6 + i * .4), -15)
put(doom - .25, rise(.5, 60, 140, 1, .1), -14); put(doom, impact(38, 4.2, 1.2, .65), -5); put(doom + .05, crumble(1.8, 1), -14)
# slide 3: the levels
for key, f in [("s3.l0", 440), ("s3.l1", 523.3), ("s3.l2", 659.3)]: put(a(key), click(f, 1, 0), -9); put(a(key) + .02, tone(f / 2, 2.4, .2, 1.4, 1), -22)
put(a("s3.l1") - .1, split_sweeps(1.3, .8), -16)
put(a("s3.unaware") + .1, pan(sine_sweep(.22, 900, 140) * swell(int(.22 * SR), .005, .15) * .3, .5), -12)
put(a("s3.knows"), tone(880, 1.2, .02, .9, 1, 0, (1, .3)), -17); put(a("s3.knows"), echo(click(1319, 1)[:, 0], .2, .5, 3), -14)
tr = a("s3.knows.end") + .05
for i in range(7): put(tr + .12 + (i * (1.9 - i * .15)) * .15 + i * .1, click(1568 * .8 ** i, .8, (-1) ** i * .5), -14 - i * .6)
put(a("s3.higher") - .1, whoosh(1.5, 180, 3000, 1, -.5, .5), -10); put(a("s3.higher") - .05, rise(1.5, 110, 700, 1, .6), -13)
put(a("s3.higher") + 1.35, impact(50, 3.2, 1, .55), -8)
put(a("s3.power"), metallic(329.6, 3.6, .8), -22); put(a("s3.power") + .05, drone(55, 3.0, 1, .4, 1.4), -18)
# slide 4: the ghost army
put(a("s4.ww2"), tone(110, 3.0, .6, 1.4, 1, 0, (1, .4, .2)), -22); put(a("s4.ww2") + .15, click(900, .8, 0), -15)
put(a("s4.army"), click(523, 1, -.3), -10)
put(a("s4.ghost"), echo(click(660, 1)[:, 0], .17, .62, 6, (-.8, .8)), -9); put(a("s4.ghost"), tone(98, 2.8, .3, 1.5, 1), -20)
put(a("s4.men"), reverb(stereo(sweep_noise(1.5, 3000, 9000, 1.5) * swell(int(1.5 * SR), .9, .5) * .25), 1.5, .2), -18)
for i in range(6): put(a("s4.men") + .15 + i * .2, click(1500 + i * 70, .5, -.7 + i * .28), -19)
put(a("s4.artists"), reverb(pan(bp(noise(int(1.3 * SR)), 2500, 7500) * (.5 + .5 * np.sin(2 * np.pi * 14 * t_(int(1.3 * SR)))) ** 3 * swell(int(1.3 * SR), .1, .4) * .3, .6), 1.0, .15), -18)
put(a("s4.tank") - .1, inflate(1.8, 1, True), -9); put(a("s4.tank") + 1.55, impact(70, 1.8, .6, .3), -17)
for i in range(3): put(a("s4.tank") + .15 + i * .5, impact(62, 1.0, .4, .1), -20)
put(a("s4.sound"), pulse(196, 1, -.8), -13); put(a("s4.sound") + .75, pulse(262, .8, -.8), -15)
put(a("s4.radio") - .05, static(2.4, 1), -14); put(a("s4.radio") + .2, morse(".-.. --. .-. .-", 1180, 1, .058, .7), -15)
mu = a("s4.mult"); put(mu - .1, whoosh(1.2, 300, 5000, 1, -.4, .4), -13)
tt = mu
for i in range(36):
    tt += .06 + .11 * np.exp(-i / 9)   # accelerating cascade
    put(tt, click(pent[i % 8] * (1 + (i // 8) * .5), .6, np.sin(i * 1.7) * .9), -13 - (i * .12))
put(mu + .15, inflate(.9, .6, False), -16)
sv = a("s4.save"); put(sv - .25, rise(1.0, 200, 560, 1, .15), -16)
put(sv, drone(65.4, 4.5, 1, .8, 2.2), -18); put(sv + .02, tone(261.6, 3.8, .6, 1.8, 1, 0, (1, .5, .3, .15)), -21); put(sv + .02, tone(392, 3.8, .8, 1.8, 1, 0, (1, .5, .2)), -23)
for i in range(15): put(sv + .08 + i * .075, click(1200 + i * 25, .4, np.sin(i) * .6), -22)
sd = a("s4.saved"); put(sd, tone(523, 2.0, .05, 1.4, 1, 0, (1, .6, .3)), -17); put(sd, impact(60, 2.4, .7, .5), -15)
nv = a("s4.never"); put(nv - .35, whoosh(1.0, 3600, 240, 1, .6, -.6, up=False), -13)
put(nv + .1, click(1760, .7), -13); put(nv + .1, reverb(stereo(sweep_noise(2.4, 500, 120, 1.5) * swell(int(2.4 * SR), .1, 1.8) * .3), 2.0, .3), -17)
# slide 5
put(a("s5.weak"), impact(55, 1.8, .45, .3), -20)
pf = a("s5.perfect")
for i in range(5): put(pf + .1 + i * .36, click(587 * 1.122 ** i, .9, -.4 + i * .2), -10 - (4 - i) * .0)
put(a("s5.wrong") - .05, np.stack([sine_sweep(1.7, 440, 392) * swell(int(1.7 * SR), .3, 1.0), sine_sweep(1.7, 440, 466) * swell(int(1.7 * SR), .3, 1.0)], 1) * .22, -13)
put(a("s5.layer"), tone(220, 1.6, .15, 1.0, 1), -20); put(a("s5.skill"), rise(1.5, 150, 600, 1, .3), -16)
tl = a("s5.tool")
for i in range(5): put(tl + i * .1 + .1, click(700 + i * 130, .8, -.6 + i * .3), -12)
put(tl, whoosh(.9, 200, 2800, 1, -.3, .3), -15)
st = a("s5.strategy"); put(st - .15, rise(1.9, 70, 330, 1, .3), -11)
fin = S["s5"]["t1"] + .3
put(fin, impact(36, 5.5, 1.3, .7), -4); put(fin, metallic(110, 5.2, 1), -17); put(fin + .02, drone(36.7, 5.2, 1.0, .1, 3.0), -11); put(fin, tone(73.4, 4.8, .05, 3.0, 1, 0, (1, .3, .15)), -17)
buf = np.clip(buf, -4, 4)
vfx = buf[:int(TOTAL * SR)].copy()

# ------------------------------------------------------------------ music: uploaded track, looped from the beginning
def load_stereo(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "2", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).reshape(-1, 2).astype(np.float64)
m = load_stereo(f"{ROOT}/audio/music_src.mp3"); L = int(52.0 * SR); xf = len(m) - L
mus = np.zeros((L + len(m) + SR, 2)); mus[:len(m)] += m
th = np.linspace(0, np.pi / 2, xf); mus[L:L + xf] = m[L:L + xf] * np.cos(th)[:, None] + m[:xf] * np.sin(th)[:, None]
mus[L + xf:L + len(m)] = m[xf:]
mus = mus[:int(TOTAL * SR)]
n = len(mus); tt = t_(n)
mus *= np.minimum(1, tt / 1.2)[:, None]
voice = np.zeros(n); 
with wave.open(f"{ROOT}/stems/voice.wav") as w: v = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float64) / 32768
voice[:min(n, len(v))] = v[:n]
# sidechain: smooth voice envelope -> duck
win = int(.05 * SR); env = np.sqrt(np.convolve(voice ** 2, np.ones(win) / win, "same"))
duck = np.clip((env - .012) / .05, 0, 1); k_a, k_r = np.exp(-1 / (.12 * SR)), np.exp(-1 / (.55 * SR)); sm = np.zeros(n); c = 0.0
for i in range(0, n, 1):
    c = duck[i] + (c - duck[i]) * (k_a if duck[i] > c else k_r); sm[i] = c
sm = sm[::1]
auto_pts = [(0, -1), (12, 1), (36, 0), (53, -1), (62, 0), (68, 1), (81, -1), (TOTAL - 5.2, -1.5), (TOTAL - 0.6, -30)]
auto = np.interp(tt, [p[0] for p in auto_pts], [p[1] for p in auto_pts])
gain = 10 ** ((-6 + auto - 9 * sm) / 20)
music = mus * gain[:, None]
# ------------------------------------------------------------------ write stems + mix
def wr(path, x):
    x = np.clip(x, -1, 1); 
    with wave.open(path, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x * 32767).astype(np.int16).tobytes())
voice_st = stereo(voice)
vfx_fade = np.minimum(1, (TOTAL - tt) / 1.0).clip(0, 1)[:, None]
vfx = vfx[:n] * vfx_fade * (10 ** ((-9.5 - 5 * sm) / 20))[:, None]   # VFX are accents: quieter overall, and they yield to the voice
vfx = np.stack([lp(vfx[:, 0], 8000), lp(vfx[:, 1], 8000)], 1)         # softer top end, less piercing
mix = voice_st * 1.0 + music * 1.0 + vfx * 1.0
wr(f"{ROOT}/stems/voice_stereo.wav", voice_st); wr(f"{ROOT}/stems/music.wav", music); wr(f"{ROOT}/stems/vfx.wav", vfx)
pk = np.abs(mix).max(); mix = mix / max(1, pk) * .98
wr(f"{ROOT}/out/mix_pre.wav", mix)
print("peak", round(float(pk), 2), "dur", round(n / SR, 2))
