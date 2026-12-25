"""Records the Turkish lines of voice/world.json with the Supertonic 3 voice F1. Skips lines that already exist.
The model's OpenRAIL-M license allows commercial use of the recordings, but the app must say that the voice is computer-made.
Usage: voice/.venv/bin/python voice/turkish.py"""
import json, pathlib, re, subprocess, unicodedata
import numpy as np, onnxruntime as ort
root = pathlib.Path(__file__).parent
home = root / 'model/supertonic'
conf = json.loads((home / 'tts.json').read_text())
index = json.loads((home / 'unicode_indexer.json').read_text())
rate, pack = conf['ae']['sample_rate'], conf['ttl']['chunk_compress_factor']
size, depth = conf['ae']['base_chunk_size'] * pack, conf['ttl']['latent_dim'] * pack
opt = ort.SessionOptions(); opt.intra_op_num_threads = 2
length, encode, denoise, decode = (ort.InferenceSession(str(home / f'{n}.onnx'), opt, providers=['CPUExecutionProvider'])
                                   for n in ('duration_predictor', 'text_encoder', 'vector_estimator', 'vocoder'))
style = json.loads((home / 'F1.json').read_text())
ttl, dp = (np.array(style[k]['data'], np.float32).reshape(style[k]['dims']) for k in ('style_ttl', 'style_dp'))
out = root.parent / 'public/voice/world/tr'
out.mkdir(parents=True, exist_ok=True)
STEPS, SPEED = 12, 0.95

def say(text):
    ids = [index[ord(c)] for c in f"<tr>{unicodedata.normalize('NFKD', text)}</tr>"]
    if min(ids) < 0: print('unknown letter in', text)
    ids = np.array([ids], np.int64); mask = np.ones((1, 1, ids.shape[1]), np.float32)
    seconds = length.run(None, {'text_ids': ids, 'style_dp': dp, 'text_mask': mask})[0] / SPEED
    emb = encode.run(None, {'text_ids': ids, 'style_ttl': ttl, 'text_mask': mask})[0]
    n = int(np.ceil(seconds[0] * rate / size))
    x = np.random.default_rng(7).standard_normal((1, depth, n)).astype(np.float32)
    for i in range(STEPS):
        x = denoise.run(None, {'noisy_latent': x, 'text_emb': emb, 'style_ttl': ttl, 'text_mask': mask, 'latent_mask': np.ones((1, 1, n), np.float32),
                               'current_step': np.array([i], np.float32), 'total_step': np.array([STEPS], np.float32)})[0]
    return decode.run(None, {'latent': x})[0].squeeze()[:int(seconds[0] * rate)]

for key, text in json.loads((root / 'world.json').read_text())['tr'].items():
    f = out / f'{key}.mp3'
    if f.exists(): continue
    clean = re.sub(r'[“”]', '', text).replace('’', "'")
    if clean[-1].isalnum(): clean += '.'
    wav = say(clean)
    loud = np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))
    wav = wav * min(.13 / loud, .95 / np.abs(wav).max())
    wav = np.concatenate([np.zeros(int(rate * .06)), wav, np.zeros(int(rate * .16))]).astype(np.float32)
    tmp = f.with_suffix('.part')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '64k', '-f', 'mp3', str(tmp)], input=wav.tobytes(), check=True)
    tmp.rename(f)
