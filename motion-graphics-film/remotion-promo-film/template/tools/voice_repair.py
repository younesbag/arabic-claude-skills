# python tools/voice_repair.py <plan.json>
# IN-TAKE repair of a weak word — material from the SAME take only.
# NEVER splice phrases from another generation into a continuous narration: every generation is a different "read"
# and a human hears it at once, even when pitch, spectrum and gaps are matched (paid lesson: three such patches passed
# every measurement and an independent reviewer; the owner heard "the voice changes three times" on first listen).
# If a weak word cannot be repaired from inside the take, regenerate the WHOLE take.
#
# plan.json example:
# {"take": "audio/voice/take.wav", "out": "audio/voice/take_fixed.wav",
#  "ops": [
#   {"op": "swap_release", "donor": [31.544, 31.562], "target": [31.708, 31.724], "pre": 0.016, "post": 0.020},
#   {"op": "insert", "donor": [41.394, 41.458], "at": 43.044, "gap": [43.76, 43.824], "semitones": -3,
#    "ratio_ref": {"donor_vowel": [41.426, 41.452], "donor_next": [41.528, 41.588], "target_next": [43.108, 43.168]}}]}
#
# swap_release — a consonant released wrongly (e.g. the 2nd «ق» of «حقيقية» sounding «ط»): replace its release
#   (+ the first ~9 ms of the following vowel) with the same consonant's release from elsewhere in the take (best:
#   the same word), aligned on the release peak (strongest 1 ms frame above 2.5 kHz found inside donor/target spans);
#   crossfades sit in the closure (3 ms) and early in the vowel (6 ms). First check both vowel onsets share pitch.
# insert — an elided syllable (e.g. «يتطوّر» said «يطّوّر»: one merged ~96 ms closure): insert the missing syllable
#   (release + short vowel) taken from the same syllable elsewhere in the take, INSIDE the merged closure; shift its
#   pitch (formant-preserving rubberband on a wider window, re-aligned on its release) to meet the neighbours; level
#   it at the speaker's own ratio in the donor word (ratio_ref); remove the same length from a SILENT pause later
#   (gap, −55 dB or lower) so everything after the gap stays sample-identical. Words between `at` and `gap` move by
#   the inserted length: shift their times in src/voice.generated.json (the script prints what to shift).
# After every repair: tools/splice_audit.py, 8 local ASR windows per repaired word (take_eval.py), the % of samples
# bit-identical to the take, and a HUMAN listening pass at each repair.
import json, os, subprocess, sys, tempfile
import numpy as np, soundfile as sf
from scipy.signal import butter, sosfilt

P = json.load(open(sys.argv[1], encoding='utf-8'))
y, SR = sf.read(P['take'], dtype='float32')
if y.ndim > 1:
    y = y.mean(1)
HP = lambda s: sosfilt(butter(4, 2500, 'hp', fs=SR, output='sos'), s)
hp = HP(y)
up = lambda n: 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
rms = lambda s: float(np.sqrt(np.mean(s ** 2)) + 1e-12)
span = lambda a, b: y[int(a * SR):int(b * SR)]

def release(t0, t1, sig=None, base=0.0):
    sig = hp if sig is None else sig
    k = int(0.001 * SR)
    i0, i1 = int((t0 - base) * SR), int((t1 - base) * SR)
    return base + max(range(i0, i1, k), key=lambda i: np.sqrt(np.mean(sig[i:i + k] ** 2))) / SR

out = y.copy()
shifts = []
for op in P['ops']:
    if op['op'] == 'swap_release':
        b1, b2 = release(*op['donor']), release(*op['target'])
        pre, post = op.get('pre', 0.016), op.get('post', 0.020)
        d0, t0, n = int((b1 - pre) * SR), int((b2 - pre) * SR), int((pre + post) * SR)
        seg = y[d0:d0 + n].copy()
        tgt = out[t0:t0 + n]
        fi, fo = int(0.003 * SR), int(0.006 * SR)
        seg[:fi] = seg[:fi] * up(fi) + tgt[:fi] * (1 - up(fi))
        seg[-fo:] = seg[-fo:] * (1 - up(fo)) + tgt[-fo:] * up(fo)
        out[t0:t0 + n] = seg
        print(f'swap_release: {b1:.4f}s → {b2:.4f}s · {n / SR * 1000:.0f} ms · max step {np.max(np.abs(np.diff(out[t0 - 200:t0 + n + 200]))):.4f}')
    elif op['op'] == 'insert':
        D0, D1 = op['donor']
        rel0 = release(D0 - 0.002, D0 + 0.014)
        don = y[int(D0 * SR):int(D1 * SR)].copy()
        st = op.get('semitones', 0)
        if st:
            W0, W1 = D0 - 0.12, D1 + 0.14
            tmp = tempfile.mkdtemp()
            a_, b_ = os.path.join(tmp, 'a.wav'), os.path.join(tmp, 'b.wav')
            sf.write(a_, y[int(W0 * SR):int(W1 * SR)], SR)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', a_, '-af', f'rubberband=pitch={2 ** (st / 12):.6f}:formant=preserved', b_], check=True)
            w_, _ = sf.read(b_, dtype='float32')
            r = release(rel0 - 0.006, rel0 + 0.006, HP(w_), base=W0)
            s0 = int((r - W0 - (rel0 - D0)) * SR)
            don = w_[s0:s0 + int((D1 - D0) * SR)].copy()
        rr = op.get('ratio_ref')
        if rr:
            ratio = rms(span(*rr['donor_vowel'])) / rms(span(*rr['donor_next']))
            core = don[int(0.032 * SR):int(0.058 * SR)]
            don *= min(2.0, ratio * rms(span(*rr['target_next'])) / rms(core))
        fi, fo = int(0.002 * SR), int(0.012 * SR)
        don[:fi] *= up(fi)
        don[-fo:] *= 1 - up(fo)
        c = int(op['at'] * SR)
        g0, g1 = int(op['gap'][0] * SR), int(op['gap'][1] * SR)
        if g1 - g0 != len(don):
            sys.exit(f'gap must equal the donor length: {g1 - g0} vs {len(don)} samples')
        xf = int(0.010 * SR)
        tail = out[g1:].copy()
        tail[:xf] = tail[:xf] * up(xf) + out[g0:g0 + xf] * (1 - up(xf))
        out = np.concatenate([out[:c], don, out[c:g0], tail])
        shifts.append({'words_after': op['at'], 'until': op['gap'][0], 'shift_s': round(len(don) / SR, 4)})
        print(f'insert: {len(don) / SR * 1000:.0f} ms at {op["at"]:.3f}s ({st:+.1f} st) · removed from pause {op["gap"]} · max step {np.max(np.abs(np.diff(out[c - 200:c + len(don) + 200]))):.4f}')
sf.write(P['out'], out, SR, subtype='PCM_16')
same = 100.0 * np.mean(np.abs(out[:len(y)] - y) < 1e-4) if len(out) == len(y) else float('nan')
print(f'→ {P["out"]} · samples identical in place: {same:.2f}% (shifted spans count as different here)')
print('word timings to shift in src/voice.generated.json (take time + offset):', shifts or 'none')
