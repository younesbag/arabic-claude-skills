# python tools/take_eval.py <take1.wav> [take2.wav ...] [--model medium] [--windows 8]
# Chooses between FULL narration takes (never between patches). For each take:
#   1. unprompted full-file ASR → word diff against script/script.json (every substitution listed);
#   2. every keyword in script.json → 8 LOCAL windows around it (different lengths/offsets); a keyword must read
#      correctly in ≥ 7/8. A full-file miss that reads fine locally = decoder context bias (e.g. «معه» → «معك» when
#      «اشترك» follows, even on the dry voice) — not a pronunciation defect;
#   3. duration and words/second (target ≈ script.json rate_wps).
# Pick: all keywords ≥ 7/8 → fewest substitutions → best pacing. Then a HUMAN listens to the winner.
#
# Runtime (paid, cold test 2026-09-25): whisper medium on CPU ≈ 18 s per call; one take = 1 + 8 × keywords calls
# (2 takes × 8 keywords ran ~40 min). The tool prints an up-front estimate, then progress per take/keyword with
# elapsed time and a refined estimate; output is line-buffered (visible live even when redirected to a file).
# Faster triage: --model small (≈3× faster, noisier — confirm the finalists with medium) or --windows 4 (the first 4
# windows; a keyword then needs ≥ 4/4 — same ≥ 7/8 bar rounded up).
# The take is padded with 2 s of silence at both ends internally, so windows around the first/last word never run
# past the file (a final word cut off by the end of file used to read as a miss). Times printed are take times.
import difflib, json, math, re, sys, time
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except Exception:
    pass

argv = sys.argv[1:]
def opt(k, d):
    if k in argv:
        i = argv.index(k)
        v = argv[i + 1]
        del argv[i:i + 2]
        return v
    return d
MODEL = opt('--model', 'medium')
NWIN = max(1, min(8, int(opt('--windows', '8'))))
NEED = math.ceil(NWIN * 7 / 8)
takes = [a for a in argv if not a.startswith('--')]
if not takes:
    raise SystemExit('usage: python tools/take_eval.py <take1.wav> [take2.wav ...] [--model medium] [--windows 8]')

S = json.load(open('script/script.json', encoding='utf-8'))
LANG = S.get('language', 'ar')
ref = ' '.join(l['text'] for l in S['lines'])
KW = S.get('keywords', [])
PAD = 2.0

def norm(s):
    s = re.sub(r'[ً-ْٰـ]', '', s)
    s = re.sub(r'[إأآا]', 'ا', s).replace('ى', 'ي').replace('ة', 'ه')
    s = re.sub(r'[^\w\s]', ' ', s)
    return s.split()

PER_CALL = {'medium': 18.0, 'small': 6.0, 'base': 2.5, 'tiny': 1.5, 'large-v3': 45.0}.get(MODEL, 18.0)
calls = len(takes) * (1 + NWIN * len(KW))
print(f'take_eval · {len(takes)} take(s) · {len(KW)} keywords × {NWIN} windows · whisper {MODEL} (CPU int8) · {calls} whisper calls '
      f'≈ {calls * PER_CALL / 60:.0f} min estimated ({PER_CALL:.0f} s/call; refined as it runs)')
T0 = time.time()
m = WhisperModel(MODEL, device='cpu', compute_type='int8')
done = 0

def el():
    return f'{time.time() - T0:5.0f}s'

def eta():
    if not done:
        return ''
    left = (calls - done) * (time.time() - T0) / done
    return f' · ≈{left / 60:.1f} min left'

def transcribe(y, sr, a=None, b=None, words=False):
    global done
    s = y if a is None else y[int(max(0.0, a) * sr):int(min(len(y) / sr, b) * sr)]
    s16 = librosa.resample(s, orig_sr=sr, target_sr=16000)
    segs, _ = m.transcribe(s16, language=LANG, beam_size=5, word_timestamps=words)
    segs = list(segs)
    done += 1
    return segs

for ti, p in enumerate(takes, 1):
    y0, sr = sf.read(p, dtype='float32')
    if y0.ndim > 1:
        y0 = y0.mean(1)
    dur = len(y0) / sr
    pad = np.zeros(int(PAD * sr), np.float32)
    y = np.concatenate([pad, y0, pad])  # take time t ↔ padded time t + PAD
    print(f'[{el()}] take {ti}/{len(takes)} {p}: full-file pass…{eta()}')
    segs = transcribe(y, sr, words=True)
    words = [(w.word.strip(), w.start - PAD, w.end - PAD) for s in segs for w in s.words]
    r, h = norm(ref), norm(' '.join(w for w, _, _ in words))
    ops = [(op, ' '.join(r[a1:a2]), ' '.join(h[b1:b2])) for op, a1, a2, b1, b2 in difflib.SequenceMatcher(a=r, b=h, autojunk=False).get_opcodes() if op != 'equal']
    print(f'\n== {p} · {dur:.2f}s · {len(r) / dur:.2f} words/s · {len(ops)} difference groups')
    for op, a, b in ops:
        print(f'   {op}: {a} -> {b}')
    for ki, kw in enumerate(KW, 1):
        nk = norm(kw)
        if not nk:
            print(f'   keyword «{kw}»: empty after normalisation — skipped')
            continue
        k = nk[0]
        at = next(((s0, e0) for w, s0, e0 in words if norm(w) and (norm(w)[0] == k or norm(w)[0].endswith(k) or k in norm(w)[0])), None)
        if at is None:
            # not found in the full pass: locate by the script position instead (proportional time)
            idx = next((i for i, t in enumerate(r) if k in t), None)
            if idx is None:
                print(f'   keyword «{kw}»: not in the script text — fix script.json keywords')
                continue
            s0 = dur * idx / len(r); e0 = s0 + 0.5
        else:
            s0, e0 = at
        wins = [(s0 - 1.2, e0 + 1.0), (s0 - 2.0, e0 + 2.0), (s0 - 0.6, e0 + 0.6), (s0 - 3.5, e0 + 3.0), (s0 - 1.6, e0 + 2.6), (s0 - 2.6, e0 + 1.2), (s0 - 0.9, e0 + 1.8), (s0 - 4.0, e0 + 4.0)][:NWIN]
        ok = sum(any(k in t for t in norm(' '.join(sg.text for sg in transcribe(y, sr, a + PAD, b + PAD)))) for a, b in wins)
        flag = '' if ok >= NEED else '   << WEAK — listen; repair in-take (tools/voice_repair.py) or regenerate the whole take'
        print(f'   keyword «{kw}» ≈{s0:.2f}s: {ok}/{NWIN} local windows{flag}   [{el()} · take {ti}/{len(takes)} kw {ki}/{len(KW)}{eta()}]')
print(f'\ndone in {(time.time() - T0) / 60:.1f} min · whisper {MODEL}' + ('' if MODEL == 'medium' and NWIN == 8 else ' · TRIAGE settings — confirm the chosen take with the defaults (medium, 8 windows)'))
