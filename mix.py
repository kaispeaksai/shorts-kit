# mix.py [music.mp3] : voice + soft whooshes on cuts + hits on shakeAt + quiet music -> mix.wav
import json, subprocess, sys
import numpy as np
SR = 48000
def load(p): return np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout, dtype=np.float32).copy()
rms = lambda x: float(np.sqrt((x[np.abs(x) > 0.01] ** 2).mean())) if (np.abs(x) > 0.01).any() else 1.0
vo = load("vo.wav"); vo *= 0.14 / rms(vo); n = len(vo); out = vo.copy()
def put(x, t, gain):
    x = x / np.abs(x).max() * gain; i = max(0, int(t * SR)); x = x[: max(0, n - i)]; out[i:i + len(x)] += x
meta = json.load(open("vo.json"))
shots = json.loads(subprocess.run(["node", "--input-type=module", "-e", "import s from './story.js'; console.log(JSON.stringify(s.shots.map(x=>({shakeAt:x.shakeAt,splash:x.splash}))))"], capture_output=True, text=True, check=True).stdout)
sw, hit, pop = (load(f"sfx/{f}.wav") for f in ("swish", "hit", "pop")); t = 0
for i, (m, s) in enumerate(zip(meta, shots)):
    if i: put(sw, t - 0.13, 0.16)
    for x in np.atleast_1d(s.get("shakeAt") or []): put(hit, t + float(x), 0.4)
    if s.get("splash"): put(hit, t + (0.01 if s["splash"] is True else float(s["splash"])), 0.4)
    t += m["dur"]
if len(sys.argv) > 1:
    mu = load("sfx/" + sys.argv[1]); w = SR // 2; e = np.sqrt((mu[: len(mu) // w * w].reshape(-1, w) ** 2).mean(1))
    mu = mu[int(np.argmax(e > np.median(e))) * w:][:n]
    mu *= 0.14 / rms(mu) * 10 ** (-15 / 20)
    f = int(0.6 * SR); mu[-f:] *= np.linspace(1, 0, f); out[: len(mu)] += mu
out /= max(1, np.abs(out).max() / 0.9)
out.tofile("mix.f32"); subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "mix.f32", "mix.wav"], check=True)
print("mix ok", round(n / SR, 1), "s")
