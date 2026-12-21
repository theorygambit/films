"""Mix: narration (supplied mp3, unchanged speed) + the supplied music looped, ducked under the voice + tonal bells on slide changes. loudnorm -16 LUFS / -1.5 dBTP."""
import json, os, subprocess, wave
import numpy as np
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SR = 44100
c = json.load(open(f"{ROOT}/out/cues.json")); N = int(c["total"] * SR)
def dec(path, ch, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", path] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", str(ch), "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, dtype=np.float32)
def hz(m): return 440 * 2 ** ((m - 69) / 12)
voice = np.zeros(N, dtype=np.float32)
for s in c["slides"]:
    x = dec(f"{ROOT}/{s['audio']}", 1); i = int((s["t0"] + s["lead"]) * SR); e = min(N, i + len(x)); voice[i:e] += x[:e - i]
m = dec(f"{ROOT}/audio/music.mp3", 2, "equalizer=f=2400:t=q:w=0.9:g=-4,lowpass=f=13000").reshape(-1, 2); body = m[: int(86 * SR)]; XF = int(4 * SR)
fi, fo = np.sin(np.linspace(0, np.pi / 2, XF))[:, None], np.cos(np.linspace(0, np.pi / 2, XF))[:, None]; mus = body.copy()
while len(mus) < N + SR: mus = np.concatenate([mus[:-XF], mus[-XF:] * fo + body[:XF] * fi, body[XF:]])
mus = mus[:N]; t = np.arange(N) / SR
fade = np.minimum(1, t / 1.5) * np.clip((c["total"] - t) / 3.0, 0, 1) ** 1.5; mus = mus * fade[:, None]
nb = N // 44; env = np.abs(voice[:nb * 44]).reshape(nb, 44).max(axis=1); act = np.convolve(env, np.ones(25) / 25, "same") > .02; act = np.convolve(act.astype(float), np.ones(40), "same") > 0
vrms = np.sqrt((voice[:nb * 44][np.repeat(act, 44) & (np.abs(voice[:nb * 44]) > .01)] ** 2).mean()); mrms = np.sqrt((mus ** 2).mean() / max(fade.mean(), .3))
mus *= vrms * 10 ** (-11 / 20) / mrms
g = np.zeros(len(act)); cur = 1.0; tgt = np.where(act, 10 ** (-10 / 20), 1.0)
for i, v in enumerate(tgt):
    k = (1 - np.exp(-1 / (.100 * SR / 44))) if v < cur else (1 - np.exp(-1 / (.700 * SR / 44))); cur += (v - cur) * k; g[i] = cur
gain = np.interp(np.arange(N), np.arange(len(g)) * 44 + 22, g)
def bell(mn, d=1.6, a=.14):
    tt = np.arange(int(d * SR)) / SR
    return sum(cc * np.sin(2 * np.pi * hz(mn) * r * tt) * np.exp(-tt * dc) for r, cc, dc in [(1, 1, 2.2), (2.76, .35, 4), (5.4, .15, 7)]) * a
hits = np.zeros(N)
for i, s in enumerate(c["slides"][1:]):
    for mn in ([69, 76] if i % 2 == 0 else [72, 79]):
        st = int((s["t0"] + .05) * SR); b_ = bell(mn, 1.4, .12); e = min(N, st + len(b_)); hits[st:e] += b_[:e - st]
last = c["slides"][-1]; st = int((last["t0"] + last["lead"] + last["dur"] + .3) * SR)
for mn in [62, 69, 74, 81]:
    b_ = bell(mn, 3.0, .09); e = min(N, st + len(b_))
    if st < N: hits[st:e] += b_[:e - st]
mix = mus * gain[:, None] + (hits * .28)[:, None] + voice[:, None]; mix = np.tanh(mix * 1.1) / np.tanh(1.1); mix = mix / max(np.abs(mix).max(), 1e-9) * .89
rawp = f"{ROOT}/out/mix_raw.wav"
with wave.open(rawp, "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
r = subprocess.run(["ffmpeg", "-v", "info", "-i", rawp, "-af", "loudnorm=I=-16:TP=-1.5:LRA=11:print_format=json", "-f", "null", "-"], capture_output=True, text=True).stderr; j = json.loads(r[r.rindex("{"):])
af = f"loudnorm=I=-16:TP=-1.5:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
subprocess.run(["ffmpeg", "-y", "-v", "error", "-i", rawp, "-af", af, "-ar", "44100", "-ac", "2", f"{ROOT}/out/final_audio.wav"], check=True); print("audio ready")
