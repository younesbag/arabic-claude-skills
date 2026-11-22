# python tools/splice_audit.py <original.wav> <edited.wav> <t1> [t2 ...]   (take time, seconds)
# Audits every edit point of a voice file: 5 ms envelope around the edit, the largest sample step there versus the
# take's own p99.99 (a step above it = a click), pauses (runs below −45 dB ≥ 60 ms) in ±1.2 s, and the pitch
# contour (pYIN, 5 ms) across the edit. Use after tools/voice_repair.py. Machines can't hear "a different read" —
# a human listens to every edit point after this passes.
import sys
import numpy as np, soundfile as sf, librosa

o, sr = sf.read(sys.argv[1], dtype='float32')
e, _ = sf.read(sys.argv[2], dtype='float32')
if o.ndim > 1: o = o.mean(1)
if e.ndim > 1: e = e.mean(1)
p9999 = float(np.percentile(np.abs(np.diff(o)), 99.99))
def env(y, a, b, hop=0.005):
    n = int(0.005 * sr)
    return [round(20 * np.log10(np.sqrt(np.mean(y[int(t * sr):int(t * sr) + n] ** 2)) + 1e-9)) for t in np.arange(a, b, hop)]
def pauses(y, a, b):
    d = np.array(env(y, a, b)) < -45
    out, i = [], 0
    while i < len(d):
        if d[i]:
            j = i
            while j < len(d) and d[j]: j += 1
            if (j - i) * 5 >= 60: out.append((round(a + i * 0.005, 2), (j - i) * 5))
            i = j
        else: i += 1
    return out
def f0(y, a, b):
    s = librosa.resample(y[int(a * sr):int(b * sr)], orig_sr=sr, target_sr=16000)
    f, v, _ = librosa.pyin(s, fmin=70, fmax=320, sr=16000, frame_length=512, hop_length=80)
    return [round(float(x)) if vv else '.' for x, vv in zip(f, v)]
for t in map(float, sys.argv[3:]):
    a, b = int((t - 0.05) * sr), int((t + 0.08) * sr)
    step = float(np.max(np.abs(np.diff(e[a:b]))))
    print(f'\n== edit @ {t:.3f}s · max step {step:.4f} (take p99.99 {p9999:.4f}){"  << CLICK?" if step > p9999 else ""}')
    print('   env orig  ', env(o, t - 0.04, t + 0.08))
    print('   env edited', env(e, t - 0.04, t + 0.08))
    print('   pauses orig  ', pauses(o, t - 1.2, t + 1.2))
    print('   pauses edited', pauses(e, t - 1.2, t + 1.2))
    print('   F0 edited (5 ms)', f0(e, t - 0.15, t + 0.2))
