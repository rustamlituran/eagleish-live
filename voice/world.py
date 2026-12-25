"""Records voice/world.json as MP3s in public/voice/world/{lang}. Skips lines that already exist.
Usage: voice/.venv/bin/python voice/world.py"""
import json, pathlib, re, subprocess
import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
root = pathlib.Path(__file__).parent
VOICE = {'en': ('af_heart', 'en-us'), 'fr': ('ff_siwis', 'fr-fr'), 'es': ('ef_dora', 'es'), 'pt': ('pf_dora', 'pt-br')}
opt = ort.SessionOptions(); opt.intra_op_num_threads = 2
k = Kokoro.from_session(ort.InferenceSession(str(root / 'model/kokoro-v1.0.onnx'), opt, providers=['CPUExecutionProvider']), str(root / 'model/voices-v1.0.bin'))
for lang, lines in json.loads((root / 'world.json').read_text()).items():
    if lang not in VOICE: continue  # German and Turkish have their own scripts
    voice, code = VOICE[lang]
    out = root.parent / 'public/voice/world' / lang
    out.mkdir(parents=True, exist_ok=True)
    for key, text in lines.items():
        f = out / f'{key}.mp3'
        if f.exists(): continue
        clean = re.sub(r'[“”„«»]', '"', text).replace('\u00a0', ' ').replace('" ', '"', 1) if lang == 'fr' else re.sub(r'[“”]', '"', text)
        clean = clean.replace('’', "'")
        if clean[-1].isalnum(): clean += '.'
        wav, rate = k.create(clean, voice=voice, speed=0.95, lang=code)
        loud = np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))
        wav = wav * min(.13 / loud, .95 / np.abs(wav).max())
        wav = np.concatenate([np.zeros(int(rate * .06)), wav, np.zeros(int(rate * .16))]).astype(np.float32)
        tmp = f.with_suffix('.part')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '64k', '-f', 'mp3', str(tmp)], input=wav.tobytes(), check=True)
        tmp.rename(f)
