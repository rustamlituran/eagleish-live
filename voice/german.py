"""Records the German lines of voice/world.json with the Piper voice "thorsten" (CC0). Skips lines that already exist.
Usage: voice/.venv/bin/python voice/german.py"""
import json, pathlib, re, subprocess, unicodedata
import numpy as np, onnxruntime as ort, phonemizer
from kokoro_onnx.tokenizer import Tokenizer
root = pathlib.Path(__file__).parent
Tokenizer()  # points phonemizer at the bundled espeak-ng
model = root / 'model/thorsten/de_DE-thorsten-medium.onnx'
conf = json.loads(model.with_suffix('.onnx.json').read_text())
ids, inf, rate = conf['phoneme_id_map'], conf['inference'], conf['audio']['sample_rate']
opt = ort.SessionOptions(); opt.intra_op_num_threads = 2
net = ort.InferenceSession(str(model), opt, providers=['CPUExecutionProvider'])
out = root.parent / 'public/voice/world/de'
out.mkdir(parents=True, exist_ok=True)

def say(text):
    ipa = phonemizer.phonemize(text, 'de', preserve_punctuation=True, with_stress=True).strip()
    ipa = unicodedata.normalize('NFD', re.sub(r'\([a-z-]+\)', '', ipa))  # drop language switch marks
    unknown = {c for c in ipa if c not in ids}
    if unknown: print('skipped sounds', unknown, 'in', text)
    seq = ids['^'] + ids['_'] + [i for c in ipa if c in ids for i in ids[c] + ids['_']] + ids['$']
    wav = net.run(None, {'input': np.array([seq], np.int64), 'input_lengths': np.array([len(seq)], np.int64),
                         'scales': np.array([inf['noise_scale'], 1.08, inf['noise_w']], np.float32)})[0]
    return wav.squeeze()

for key, text in json.loads((root / 'world.json').read_text())['de'].items():
    f = out / f'{key}.mp3'
    if f.exists(): continue
    clean = re.sub(r'[„“]', '', text).replace('!,', '!')
    if clean[-1].isalnum(): clean += '.'
    parts = [x for s in re.split(r'(?<=[.!?])\s+', clean) for x in (say(s), np.zeros(int(rate * .25)))][:-1]
    wav = np.concatenate(parts)
    loud = np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))
    wav = wav * min(.13 / loud, .95 / np.abs(wav).max())
    wav = np.concatenate([np.zeros(int(rate * .06)), wav, np.zeros(int(rate * .16))]).astype(np.float32)
    tmp = f.with_suffix('.part')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '64k', '-f', 'mp3', str(tmp)], input=wav.tobytes(), check=True)
    tmp.rename(f)
