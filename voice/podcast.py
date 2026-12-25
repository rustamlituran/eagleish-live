"""Records each episode of src/content/podcasts.txt as one MP3 in public/voice/pod and notes when every line starts
in src/content/podcast-times.json. Skips episodes that exist. Usage: voice/.venv/bin/python voice/podcast.py [part parts]"""
import fcntl, json, pathlib, re, subprocess, sys
import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
root = pathlib.Path(__file__).parent
part, parts = (int(x) for x in (sys.argv[1:3] or (0, 1)))
out = root.parent / 'public/voice/pod'; out.mkdir(parents=True, exist_ok=True)
book = root.parent / 'src/content/podcast-times.json'
opt = ort.SessionOptions(); opt.intra_op_num_threads = 2
k = Kokoro.from_session(ort.InferenceSession(str(root / 'model/kokoro-v1.0.onnx'), opt, providers=['CPUExecutionProvider']), str(root / 'model/voices-v1.0.bin'))
VOICE = {'us': ({'M': 'am_michael', 'F': 'af_heart'}, 'en-us'), 'gb': ({'M': 'bm_george', 'F': 'bf_emma'}, 'en-gb')}
SPEED = {'A1': .82, 'A2': .88, 'B1': .95, 'B2': 1, 'C1': 1}
SAY = {'lives': 'livz', 'live': 'liv', 'M, A, R, S, H': 'M. A. R. S. H'}
RATE = 24000
quiet = lambda s: np.zeros(int(RATE * s), np.float32)
for i, block in enumerate(re.split(r'\n\n+', (root.parent / 'src/content/podcasts.txt').read_text().strip())):
    head, *rest = block.split('\n')
    id, level, _, _, _, accent, _ = head[2:].split(' | ')
    f = out / f'{id}.mp3'
    if i % parts != part or f.exists(): continue
    voices, lang = VOICE[accent]
    wavs, at, now, last = [quiet(.4)], [], .4, None
    for l in rest:
        if not re.match('[MF]: ', l): continue
        who, text = l[0], l[3:].split(' | ')[0].replace('’', "'")
        for a, b in SAY.items(): text = re.sub(rf'(?<!\w){a}(?!\w)', b, text)
        wav, rate = k.create(text, voice=voices[who], speed=SPEED[level], lang=lang)
        assert rate == RATE
        loud = np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))
        wav = (wav * min(.13 / loud, .95 / np.abs(wav).max())).astype(np.float32)
        gap = .5 if who == last else .32
        if level in ('A1', 'A2'): gap += .25  # beginners get a moment to think
        at.append(round(now, 2)); wavs += [wav, quiet(gap)]; now += len(wav) / RATE + gap; last = who
    tmp = f.with_suffix('.part')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(RATE), '-ac', '1', '-i', '-', '-b:a', '64k', '-f', 'mp3', str(tmp)], input=np.concatenate(wavs).tobytes(), check=True)
    with open(book, 'r+') as b:
        fcntl.flock(b, fcntl.LOCK_EX)
        t = json.load(b); t[id] = at + [round(now, 2)]
        b.seek(0); b.truncate(); json.dump(t, b)
    tmp.rename(f); print(id, round(now), 's', flush=True)
