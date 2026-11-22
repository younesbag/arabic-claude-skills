# python tools/sfx_anchor.py → for each audio/sfx/* file: duration, FIRST ONSET (first 10 ms within 12 dB of the
# peak) and the PEAK time. ANCHOR in src/film/cues.ts = the time inside the file that must land on the cue's t:
#   whoosh / riser → the peak (the build-up precedes the move)   · impact / pop / shimmer → the onset (≈ peak)
#   typing / click / cards (multi-event files) → the first onset, and TRIM to the events you want (TRIM in cues.ts)
# Listen to each file once: generated SFX sometimes contain two events or a tail you don't want.
import glob, os
import numpy as np, librosa

for p in sorted(glob.glob('audio/sfx/*.mp3')) + sorted(glob.glob('audio/sfx/*.wav')):
    y, sr = librosa.load(p, sr=48000, mono=True)
    n = int(0.01 * sr)
    e = np.array([np.sqrt(np.mean(y[i:i + n] ** 2)) + 1e-9 for i in range(0, len(y) - n, n)])
    db = 20 * np.log10(e)
    pk = int(np.argmax(e))
    onset = int(np.argmax(db > db[pk] - 12))
    print(f'{os.path.basename(p):22s} {len(y) / sr:5.2f}s · first onset {onset * 0.01:.2f}s · peak {pk * 0.01:.2f}s ({db[pk]:.1f} dBFS)')
