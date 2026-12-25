"""Records voice/lines.json as MP3s in public/voice/{us,us-f,gb,gb-f}. Skips lines that already exist.
Usage: voice/.venv/bin/python voice/record.py us|us-f|gb|gb-f [part parts]"""
import json, pathlib, re, subprocess, sys
import numpy as np, onnxruntime as ort
from kokoro_onnx import Kokoro
root = pathlib.Path(__file__).parent
accent, part, parts = sys.argv[1], *(int(x) for x in (sys.argv[2:4] or (0, 1)))
voice, lang = {'us': ('am_michael', 'en-us'), 'us-f': ('af_heart', 'en-us'), 'gb': ('bm_george', 'en-gb'), 'gb-f': ('bf_emma', 'en-gb')}[accent]
out = root.parent / 'public' / 'voice' / accent
out.mkdir(parents=True, exist_ok=True)
opt = ort.SessionOptions(); opt.intra_op_num_threads = 2
k = Kokoro.from_session(ort.InferenceSession(str(root / 'model/kokoro-v1.0.onnx'), opt, providers=['CPUExecutionProvider']), str(root / 'model/voices-v1.0.bin'))
# Spellings the phonemizer would otherwise read wrongly.
SAY = {'Ramses II': 'Ramses the second', 'Artemis III': 'Artemis three', 'Artemis II': 'Artemis two', 'MIT': 'M I T', 'Mr ': 'Mister ',
       # Words with two readings: "lives" is always the verb here, "lead" next to a heart is the metal.
       'lives': 'livz', 'live': 'liv', 'Livesey': 'Livsey', 'Isetnofret': 'Iset nofret', 'of lead': 'of led', 'is lead': 'is led', 'lead heart': 'led heart',
       '^Close': 'Cloze', '^Use': 'Ewes', '^close$': 'cloze', '^use$': 'ewes', '^lead$': 'led', '^bow$': 'bough', '^record$': 'ree cord', '^ii$': 'two', '^iii$': 'three',
       'I read the whole': 'I red the whole', 'I read a book about': 'I red a book about'}
# Lines that no voice has read yet come first, so nothing stays silent for long.
lines = list(json.loads((root / 'lines.json').read_text()).items())
have = {f.stem for f in (root.parent / 'public' / 'voice').glob('*/*.mp3')}
order = sorted(enumerate(lines), key=lambda x: x[1][0] in have)
for i, (key, text) in order:
    f = out / f'{key}.mp3'
    if i % parts != part or f.exists(): continue
    clean = re.sub(r'[“”]', '"', text).replace('’', "'")
    for a, b in SAY.items(): clean = re.sub(rf'(?<!\w){a}(?!\w)' if a[-1] != ' ' else rf'\b{a}', b, clean)
    if clean[-1].isalnum(): clean += '.'  # a lone word needs a falling tone
    wav, rate = k.create(clean, voice=voice, speed=0.95, lang=lang)
    loud = np.sqrt(np.mean(wav[np.abs(wav) > .01] ** 2))
    wav = wav * min(.13 / loud, .95 / np.abs(wav).max())  # same loudness for every line
    wav = np.concatenate([np.zeros(int(rate * .06)), wav, np.zeros(int(rate * .16))]).astype(np.float32)
    tmp = f.with_suffix('.part')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(rate), '-ac', '1', '-i', '-', '-ar', '24000', '-b:a', '64k', '-f', 'mp3', str(tmp)], input=wav.tobytes(), check=True)
    tmp.rename(f)
