# Free offline voice (Kokoro) for story.js: one line per shot. Usage: python voice.py [voice] [speed]
import json, os, subprocess, sys, shutil, tempfile
import numpy as np, soundfile as sf, espeakng_loader
from kokoro_onnx import Kokoro, EspeakConfig
KIT = "models"
data = espeakng_loader.get_data_path()
if len(data) > 100:
    short = os.path.join(tempfile.gettempdir(), "kokoro-espeak-ng-data")
    if not os.path.exists(os.path.join(short, "phontab")): shutil.copytree(data, short, dirs_exist_ok=True)
    data = short
k = Kokoro(KIT + "/kokoro-v1.0.onnx", KIT + "/voices-v1.0.bin", espeak_config=EspeakConfig(lib_path=espeakng_loader.get_library_path(), data_path=data))
voice = sys.argv[1] if len(sys.argv) > 1 else "am_puck"; speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.1
shots = json.loads(subprocess.run(["node", "--input-type=module", "-e", "import s from './story.js'; console.log(JSON.stringify(s.shots.map(x=>({say:x.say||'',dur:x.dur||1.5}))))"], capture_output=True, text=True, check=True, encoding="utf-8").stdout)
vo, audio, SR = [], [], 24000
for s in shots:
    if not s["say"].strip():
        vo.append({"dur": s["dur"], "words": []}); audio.append(np.zeros(int(s["dur"] * SR), dtype=np.float32)); continue
    x, sr = k.create(s["say"].replace("*", ""), voice=voice, speed=speed, lang="en-us")
    i = np.where(np.abs(x) > 0.01)[0]; x = x[max(0, i[0] - 480): i[-1] + 1200]
    n = max(len(x) + int(0.18 * sr), int(1.1 * sr)); pad = np.zeros(n, dtype=np.float32); pad[: len(x)] = x
    ws = s["say"].split(); L = [len(w) + 2 for w in ws]; d = len(x) / sr; t = 0; words = []
    for w, l in zip(ws, L):
        e = t + d * l / sum(L); words.append({"w": w, "s": round(t, 3), "e": round(e, 3)}); t = e
    n_fr = round(n / sr * 30) / 30; pad = np.resize(pad, int(n_fr * sr)) if False else np.pad(pad, (0, max(0, int(n_fr * sr) - len(pad))))[: int(n_fr * sr)]
    vo.append({"dur": n_fr, "words": words}); audio.append(pad)
sf.write("vo.wav", np.concatenate(audio), SR); json.dump(vo, open("vo.json", "w"))
print("voice", round(sum(v["dur"] for v in vo), 1), "seconds")
