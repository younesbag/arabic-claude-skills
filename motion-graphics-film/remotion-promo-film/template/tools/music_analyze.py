# python tools/music_analyze.py <audio> [out.json]
# Tempo, beat grid, downbeat guess, per-second loudness and a novelty curve, so the score can be cut to the voice timeline.
import json, sys
import numpy as np
import librosa

path = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else None
y, sr = librosa.load(path, sr=22050, mono=True)
dur = len(y) / sr
tempo, beats = librosa.beat.beat_track(y=y, sr=sr, units='time', tightness=100)
tempo = float(np.atleast_1d(tempo)[0])
onset_env = librosa.onset.onset_strength(y=y, sr=sr)
times = librosa.times_like(onset_env, sr=sr)
rms = librosa.feature.rms(y=y, frame_length=2048, hop_length=512)[0]
rt = librosa.times_like(rms, sr=sr, hop_length=512)
per_sec = []
for s in range(int(np.ceil(dur))):
    m = (rt >= s) & (rt < s + 1)
    v = float(np.sqrt(np.mean(rms[m] ** 2))) if m.any() else 0.0
    per_sec.append(round(20 * np.log10(max(v, 1e-6)), 1))
# structural novelty from chroma + mfcc self-similarity (checkerboard kernel)
hop = 512
C = librosa.feature.chroma_cqt(y=y, sr=sr, hop_length=hop)
M = librosa.feature.mfcc(y=y, sr=sr, n_mfcc=13, hop_length=hop)
F = np.vstack([librosa.util.normalize(C, axis=0), librosa.util.normalize(M, axis=0)])
F = librosa.util.sync(F, librosa.time_to_frames(beats, sr=sr, hop_length=hop), aggregate=np.median)
S = np.corrcoef(F.T)
S = np.nan_to_num(S)
k = 8
ker = np.kron(np.array([[1, -1], [-1, 1]]), np.ones((k, k)))
nov = np.zeros(S.shape[0])
for i in range(k, S.shape[0] - k):
    nov[i] = np.sum(S[i - k:i + k, i - k:i + k] * ker)
bt = np.concatenate([[0.0], beats])[: len(nov)]
thr = np.mean(nov) + 0.5 * np.std(nov)
peaks = [i for i in range(4, len(nov) - 4) if nov[i] == nov[i - 4:i + 5].max() and nov[i] > thr]
bounds = [round(float(bt[p]), 2) for p in peaks if p < len(bt)]
print(f'duration {dur:.2f}s · tempo {tempo:.1f} BPM · beats {len(beats)} · first beat {beats[0]:.2f}s')
print('loudness dBFS per second:')
for i in range(0, len(per_sec), 10):
    print(f'  {i:3d}s', ' '.join(f'{v:6.1f}' for v in per_sec[i:i + 10]))
print('structural boundaries (s):', bounds)
if out:
    json.dump({'path': path, 'duration': dur, 'tempo': tempo, 'beats': [round(float(b), 3) for b in beats], 'loud_db': per_sec, 'bounds': bounds}, open(out, 'w'), indent=1)
