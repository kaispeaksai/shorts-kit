# Downloads the free Kokoro voice (about 340 MB) once, into models/
import os, urllib.request
BASE = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
os.makedirs("models", exist_ok=True)
for f in ("kokoro-v1.0.onnx", "voices-v1.0.bin"):
    p = "models/" + f
    if not os.path.exists(p): print("downloading", f, flush=True); urllib.request.urlretrieve(BASE + f, p + ".part"); os.replace(p + ".part", p)
print("voice ready")
