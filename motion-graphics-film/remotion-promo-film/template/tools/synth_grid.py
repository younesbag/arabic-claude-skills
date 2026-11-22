# python tools/synth_grid.py <cues.json> [--out audio/<name>] [--seed 7] [--lufs -14] [--tp -1.5] [--mux <picture.mp4> <out.mp4>]
# NO-VO music + SFX synthesised ON THE BEAT GRID of a motion template (the last rung of the audio ladder — use
# ElevenLabs Music/SFX or a licensed track first: references/templates.md › audio, references/elevenlabs.md).
# Input: the template's cue sheet (tools/export-grid-cues.mjs) — {fps, bpm, offsetF, total, music: {key, mode, intro,
# drop, plateau, silence, impact, outro}, hits: [{f, kind, gain, len?}]}. Every hit is placed at its frame / fps:
# whoosh → its PEAK on the frame, riser → its END on the frame, everything else → its onset on the frame.
# Music (seeded, original, no samples): intro = sparse plucks on the 8ths + a soft kick per beat; DROP = kick 4/4, clap
# 2/4, off-beat + 16th hats, side-chained sub + detuned bass, supersaw pad (i–VI–III–VII); plateau = pad filtered down;
# a hard SILENCE window before the final impact; outro = the tonic chord ringing under the end card.
# Master: glue compression → lookahead limiter → gain to --lufs (measured with ffmpeg ebur128, 2 passes) → true-peak
# ceiling --tp. Writes <out>/music.wav, <out>/sfx.wav, <out>/mix.wav (48 kHz stereo) + <out>/SYNTHETIC.json (hashes)
# and prints LUFS / LRA / true peak. --mux muxes mix.wav (AAC 256k) onto a silent picture render.
import hashlib, json, math, os, re, subprocess, sys

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import numpy as np
import soundfile as sf
from scipy.signal import butter, sosfilt

argv = sys.argv[1:]
def arg(k, d=None):
    return argv[argv.index(k) + 1] if k in argv and argv.index(k) + 1 < len(argv) else d

if not argv or argv[0].startswith('--'):
    raise SystemExit('usage: python tools/synth_grid.py <cues.json> [--out audio/<name>] [--seed 7] [--lufs -14] [--tp -1.5] [--mux pic.mp4 out.mp4]')
C = json.load(open(argv[0], encoding='utf-8'))
OUT = arg('--out', 'audio/grid')
SEED = int(arg('--seed', '7'))
LUFS = float(arg('--lufs', '-14'))
TP = float(arg('--tp', '-2.0'))
rng = np.random.default_rng(SEED)
SR = 48000
FPS = C['fps']
BPM = C['bpm']
BEAT = 60.0 / BPM
OFF = C.get('offsetF', 0) / FPS
TOTAL = C['total'] / FPS
N = int(math.ceil(TOTAL * SR))
M = C['music']
fs = lambda f: f / FPS  # frame → seconds

# ── dsp helpers
def filt(x, kind, fc, order=2):
    fc = np.atleast_1d(fc)
    sos = butter(order, [min(0.999, c / (SR / 2)) for c in fc] if len(fc) > 1 else min(0.999, fc[0] / (SR / 2)), btype=kind, output='sos')
    return sosfilt(sos, x, axis=-1)
lp = lambda x, fc, o=2: filt(x, 'lowpass', fc, o)
hp = lambda x, fc, o=2: filt(x, 'highpass', fc, o)
bp = lambda x, lo, hi, o=2: filt(x, 'bandpass', [lo, hi], o)
def env(n, a, d, s=0.0):
    t = np.arange(n) / SR
    return np.where(t < a, t / max(a, 1e-5), s + (1 - s) * np.exp(-(t - a) / max(d, 1e-5)))
def put(buf, y, t0, g=1.0, pan=0.0):
    a = int(round(t0 * SR))
    if y.ndim == 1:
        y = np.vstack([y * math.cos((pan + 1) * math.pi / 4) * 1.41, y * math.sin((pan + 1) * math.pi / 4) * 1.41])
    if a < 0:
        y = y[:, -a:]
        a = 0
    if a >= buf.shape[1]:
        return
    n = min(y.shape[1], buf.shape[1] - a)
    buf[:, a:a + n] += y[:, :n] * g
def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)
def noise(n):
    return rng.standard_normal(n)
def saw(f, n, ph=0.0):
    t = np.arange(n) / SR
    return 2 * ((f * t + ph) % 1) - 1

# ── key / chords (i–VI–III–VII in minor, I–V–vi–IV in major)
NOTE = {'C': 0, 'C#': 1, 'DB': 1, 'D': 2, 'D#': 3, 'EB': 3, 'E': 4, 'F': 5, 'F#': 6, 'GB': 6, 'G': 7, 'G#': 8, 'AB': 8, 'A': 9, 'A#': 10, 'BB': 10, 'B': 11}
ROOT = 48 + NOTE[M.get('key', 'F').upper()]  # C3-based octave
if ROOT > 53:
    ROOT -= 12
MINOR = M.get('mode', 'minor') == 'minor'
PROG = [(0, 'm'), (8, 'M'), (3, 'M'), (10, 'M')] if MINOR else [(0, 'M'), (7, 'M'), (9, 'm'), (5, 'M')]
TRI = {'m': (0, 3, 7), 'M': (0, 4, 7)}
CHORDS = [[ROOT + r + i - (12 if r > 6 else 0) for i in TRI[q]] for r, q in PROG]
BAR = 4 * BEAT
beat_t = lambda n: OFF + n * BEAT
drop_t = fs(M['drop'])
sil0, sil1 = fs(M['silence'][0]), fs(M['silence'][1])
impact_t = fs(M['impact'])
plat0, plat1 = fs(M['plateau'][0]), fs(M['plateau'][1])
nbeats = int(math.ceil((TOTAL - OFF) / BEAT)) + 1
chord_at = lambda t: CHORDS[int(max(0, t - drop_t) // BAR) % 4]

# ── instruments
def kick(g=1.0, click=True):
    n = int(0.42 * SR); t = np.arange(n) / SR
    f = 44 + 120 * np.exp(-t / 0.028)
    y = np.sin(2 * math.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.2)
    y = np.tanh(1.8 * y)
    if click:
        y += hp(noise(n), 2000) * env(n, 0.0003, 0.004) * 0.35
    return y * g
def clap(g=1.0):
    n = int(0.3 * SR); y = np.zeros(n)
    for k, d in enumerate((0, 0.009, 0.018, 0.028)):
        m = n - int(d * SR)
        y[int(d * SR):] += bp(noise(m), 900, 6500) * env(m, 0.0005, 0.012 if k < 3 else 0.09)
    return y * g * 0.5
def hat(g=1.0, open_=False):
    n = int((0.22 if open_ else 0.06) * SR)
    return hp(noise(n), 7500, 4) * env(n, 0.0004, 0.07 if open_ else 0.012) * g
def pluck(m, g=1.0, dur=0.45):
    n = int(dur * SR); t = np.arange(n) / SR
    y = sum(a * np.sin(2 * math.pi * hz(m) * h * t + h) for h, a in [(1, 1), (2, 0.5), (3, 0.25), (4, 0.12), (6, 0.05)])
    return y * env(n, 0.002, 0.11) * g
def supersaw(ms, dur, cutoff, g=1.0):
    n = int(dur * SR)
    L = np.zeros(n); R = np.zeros(n)
    for m in ms:
        for k, det in enumerate((-0.13, -0.06, 0.0, 0.06, 0.13)):
            y = saw(hz(m + det), n, ph=rng.random())
            if k % 2:
                L += y
            else:
                R += y
    t = np.arange(n) / SR
    e = np.clip(t / 0.03, 0, 1) * np.clip((dur - t) / 0.08, 0, 1)
    return np.vstack([lp(L, cutoff, 2), lp(R, cutoff, 2)]) * e * g / (len(ms) * 3)
def subbass(m, dur, g=1.0):
    n = int(dur * SR); t = np.arange(n) / SR
    y = np.sin(2 * math.pi * hz(m) * t) + 0.35 * lp(saw(hz(m), n) + saw(hz(m + 0.08), n), 260, 2)
    return y * np.clip(t / 0.01, 0, 1) * np.clip((dur - t) / 0.02, 0, 1) * g

# ── MUSIC
music = np.zeros((2, N))
side = np.ones(N)  # side-chain gain (kick ducks bass + pad)
kick_times = []
for n in range(nbeats):
    t = beat_t(n)
    if t < 0 or t >= TOTAL:
        continue
    if t < drop_t - 1e-3:
        put(music, kick(0.55, click=False), t)  # intro: a soft kick per beat
        kick_times.append(t)
        for half in (0, 1):  # sparse plucks on the 8ths
            tp = t + half * BEAT / 2
            ch = CHORDS[0]
            m = ch[(n * 2 + half) % 3] + 24
            if rng.random() < 0.85:
                put(music, pluck(m, 0.22), tp, pan=(-0.4 if half else 0.4))
        continue
    if sil0 - 0.02 <= t < impact_t - 1e-3:
        continue
    plateau = plat0 <= t < plat1
    put(music, kick(0.95 if not plateau else 0.8), t)
    kick_times.append(t)
    beat_in_bar = int(round((t - drop_t) / BEAT)) % 4
    if beat_in_bar in (1, 3) and not plateau and t < impact_t:
        put(music, clap(0.55), t)
    for q, g in ((0.5, 0.2), (0.25, 0.06), (0.75, 0.07)):
        put(music, hat(g * (0.7 if plateau else 1), open_=(q == 0.5 and beat_in_bar == 3)), t + q * BEAT, pan=0.25 if q != 0.5 else -0.1)
    for half in (0, 1):  # plucked arp continues on the 8ths
        tp = t + half * BEAT / 2
        ch = chord_at(tp)
        idx = int(round((tp - drop_t) / (BEAT / 2)))
        m = ch[idx % 3] + (36 if (idx // 3) % 2 else 24)
        put(music, pluck(m, 0.12), tp, pan=0.5 if idx % 2 else -0.5)
# side-chain envelope from every kick
for kt in kick_times:
    a = int(kt * SR); n = int(0.22 * SR)
    if a < N:
        e = 1 - 0.75 * np.exp(-np.arange(min(n, N - a)) / (0.07 * SR))
        side[a:a + len(e)] = np.minimum(side[a:a + len(e)], e)
# sustained sub + bass and the pad, bar by bar from the drop
b = drop_t
while b < TOTAL - 1e-3:
    dur = min(BAR, TOTAL - b)
    ch = chord_at(b + 1e-3)
    plateau = plat0 <= b < plat1
    after = b >= impact_t - 1e-3
    if not after:
        put(music, subbass(ch[0] - 24, dur, 0.5), b)
        put(music, supersaw([m + 12 for m in ch], dur + 0.05, 1500 if plateau else 2600, 0.58 if plateau else 0.62), b)
    b += BAR
music *= side
# silence window, then the outro: tonic chord + low hit ringing under the end card
s0, s1 = int(sil0 * SR), int(sil1 * SR)
music[:, s0:s1] = 0
music[:, s1:int(impact_t * SR)] *= 0
od = TOTAL - impact_t
if od > 0.2:
    tonic = [CHORDS[0][0], CHORDS[0][1], CHORDS[0][2], CHORDS[0][0] + 12]
    pad = supersaw([m + 12 for m in tonic], od, 3000, 0.75)
    t = np.arange(pad.shape[1]) / SR
    pad *= 0.55 + 0.45 * np.exp(-t / 1.6)
    put(music, pad, impact_t)
    put(music, subbass(CHORDS[0][0] - 24, od, 0.55) * np.exp(-np.arange(int(od * SR)) / (0.9 * SR)), impact_t)
    for k, m in enumerate(tonic):
        put(music, pluck(m + 24, 0.25, dur=od), impact_t + k * BEAT / 2, pan=(k % 2) * 0.6 - 0.3)
    for k in range(int(od / (BEAT / 2)) + 1):  # the hats keep the pulse alive under the end card
        put(music, hat(0.12), impact_t + BEAT / 2 + k * BEAT / 2, pan=0.2)

# ── SFX palette
def sfx(kind, length_f=None):
    L = lambda s: int(s * SR)
    if kind == 'glitch':
        n = L(0.14); y = np.zeros(n); k = 0
        while k < n:
            m = L(0.004 + 0.012 * rng.random())
            f0 = 200 + 3000 * rng.random()
            seg = np.sign(np.sin(2 * math.pi * f0 * np.arange(m) / SR)) * (0.4 + 0.6 * rng.random())
            y[k:k + m] += seg[: max(0, min(m, n - k))]
            k += m + L(0.004 * rng.random())
        return hp(y, 300) * env(n, 0.001, 0.07) * 0.5, 0.0
    if kind == 'zap':
        n = L(0.26); t = np.arange(n) / SR
        f = 80 + 2400 * np.exp(-t / 0.045)
        y = np.sin(2 * math.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.09) + hp(noise(n), 4000) * env(n, 0.001, 0.02) * 0.3
        return y * 0.7, 0.0
    if kind == 'boom':
        n = L(1.6); t = np.arange(n) / SR
        y = np.tanh(2.2 * np.sin(2 * math.pi * np.cumsum(34 + 70 * np.exp(-t / 0.09)) / SR)) * env(n, 0.002, 0.55)
        y += lp(noise(n), 900) * env(n, 0.001, 0.18) * 0.6 + hp(noise(n), 3000) * env(n, 0.001, 0.05) * 0.4
        return y, 0.0
    if kind == 'impact':
        n = L(1.2); t = np.arange(n) / SR
        y = np.tanh(2.5 * np.sin(2 * math.pi * np.cumsum(40 + 110 * np.exp(-t / 0.04)) / SR)) * env(n, 0.001, 0.35)
        y += bp(noise(n), 200, 5000) * env(n, 0.001, 0.12) * 0.7 + hp(noise(n), 6000) * env(n, 0.001, 0.4) * 0.25
        return y, 0.0
    if kind == 'shimmer':
        n = L(1.3); t = np.arange(n) / SR
        y = sum(a * np.sin(2 * math.pi * f * t + f) * np.exp(-t / d) for f, a, d in [(1397, 1, 0.7), (2093, 0.6, 0.5), (2794, 0.4, 0.35), (4186, 0.25, 0.25), (5588, 0.15, 0.2)])
        y += hp(noise(n), 7000) * np.exp(-t / 0.3) * 0.25
        return y * np.clip(t / 0.003, 0, 1) * 0.35, 0.0
    if kind == 'sparkle':
        n = L(0.5); y = np.zeros(n)
        for k in range(6):
            m = L(0.12); t = np.arange(m) / SR
            tone = np.sin(2 * math.pi * (3000 + 3500 * rng.random()) * t) * np.exp(-t / 0.03)
            a = L(0.05 * k + 0.02 * rng.random())
            y[a:a + m] += tone[: max(0, min(m, n - a))] * (0.6 + 0.4 * rng.random())
        return y * 0.3, 0.0
    if kind in ('whoosh', 'swoosh'):
        dur = (length_f or (18 if kind == 'whoosh' else 14)) / FPS
        pre = max(0.12, dur)
        n = L(pre + 0.25); t = np.arange(n) / SR
        shape = np.where(t < pre, (t / pre) ** 2.2, np.exp(-(t - pre) / 0.06))
        base = noise(n)
        y = np.zeros(n)
        for k, (lo, hi) in enumerate([(250, 900), (600, 2200), (1500, 5500), (3500, 11000)]):
            y += bp(base, lo, hi) * shape ** (1 + 0.4 * (3 - k)) * (0.6 if kind == 'swoosh' else 1)
        return y * 0.55, pre  # the anchor is the PEAK
    if kind == 'riser':
        dur = (length_f or 20) / FPS
        n = L(dur); t = np.arange(n) / SR
        u = t / dur
        y = hp(noise(n), 800) * u ** 2.5 * 0.5 + np.sin(2 * math.pi * np.cumsum(200 + 1600 * u ** 2) / SR) * u ** 2 * 0.35
        return y * np.clip((dur - t) / 0.004, 0, 1), dur  # the anchor is the END
    if kind == 'thump':
        n = L(0.3); t = np.arange(n) / SR
        return np.sin(2 * math.pi * np.cumsum(70 + 90 * np.exp(-t / 0.02)) / SR) * env(n, 0.001, 0.09) + bp(noise(n), 800, 3000) * env(n, 0.0005, 0.006) * 0.25, 0.0
    if kind == 'tick':
        n = L(0.04)
        return bp(noise(n), 2500, 8000) * env(n, 0.0003, 0.005) + np.sin(2 * math.pi * 2200 * np.arange(n) / SR) * env(n, 0.0003, 0.003) * 0.4, 0.0
    if kind == 'pop':
        n = L(0.16); t = np.arange(n) / SR
        return np.sin(2 * math.pi * np.cumsum(500 + 900 * (1 - np.exp(-t / 0.02))) / SR) * env(n, 0.001, 0.04), 0.0
    if kind == 'blip':
        n = L(0.1); t = np.arange(n) / SR
        return np.sin(2 * math.pi * np.cumsum(1200 + 800 * t / 0.1) / SR) * env(n, 0.001, 0.03) * 0.6, 0.0
    if kind == 'click':
        n = L(0.08)
        return bp(noise(n), 1500, 7000) * env(n, 0.0004, 0.008) + np.sin(2 * math.pi * 3200 * np.arange(n) / SR) * env(n, 0.0004, 0.004) * 0.5, 0.0
    raise SystemExit(f'unknown cue kind {kind!r}')

fx = np.zeros((2, N))
for h in C['hits']:
    y, anchor = sfx(h['kind'], h.get('len'))
    pan = (rng.random() - 0.5) * 0.5
    put(fx, y, fs(h['f']) - anchor, h.get('gain', 1.0) * 0.8, pan=pan)
fx[:, int(sil0 * SR):int(sil1 * SR)] = 0  # the silence window is absolute

# ── master: sum → glue compressor → limiter → loudness → true-peak ceiling
def loud_env(x, att=0.003, rel=0.12):
    a = np.exp(-1 / (att * SR)); r = np.exp(-1 / (rel * SR))
    lvl = np.max(np.abs(x), axis=0)
    out = np.zeros_like(lvl); v = 0.0
    for i, s in enumerate(lvl):
        v = a * v + (1 - a) * s if s > v else r * v + (1 - r) * s
        out[i] = v
    return out
def compress(x, thr_db=-18, ratio=3.0, att=0.005, rel=0.15):
    e = loud_env(x, att, rel) + 1e-9
    db = 20 * np.log10(e)
    over = np.maximum(0, db - thr_db)
    g = 10 ** (-(over * (1 - 1 / ratio)) / 20)
    return x * g
def limit(x, ceil_db=-1.5, look=0.004, rel=0.06):
    ceil = 10 ** (ceil_db / 20)
    la = int(look * SR)
    peak = np.max(np.abs(x), axis=0)
    need = np.minimum(1.0, ceil / np.maximum(peak, 1e-9))
    # lookahead: the gain reaches its minimum before the peak (running min over the window), then releases
    from scipy.ndimage import minimum_filter1d
    g = minimum_filter1d(need, size=2 * la + 1, origin=0)
    r = np.exp(-1 / (rel * SR)); out = np.empty_like(g); v = 1.0
    for i, s in enumerate(g):
        v = s if s < v else r * v + (1 - r) * s
        out[i] = v
    return x * out
def level(x, target_rms, win=0.4, smooth=0.6, strength=0.95, lo=0.35, hi=3.2):
    # slow leveller (loudness-range control, R03 LRA 0.9): gain toward a target short-term RMS, smoothed
    from scipy.ndimage import gaussian_filter1d, uniform_filter1d
    p = np.mean(x ** 2, axis=0)
    rms = np.sqrt(uniform_filter1d(p, size=int(win * SR)) + 1e-12)
    g = np.clip((target_rms / rms) ** strength, lo, hi)
    g = gaussian_filter1d(g, sigma=smooth * SR / 2)
    return x * g
def ebur(path):
    e = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, errors='ignore').stderr
    tail = e[e.rfind('Summary'):]
    g = lambda p: float(re.search(p, tail).group(1))
    return g(r'I:\s+(-?[0-9.]+) LUFS'), g(r'LRA:\s+([0-9.]+) LU'), g(r'Peak:\s+(-?[0-9.]+) dBFS')

os.makedirs(OUT, exist_ok=True)
music_bus = compress(music * 0.5, -20, 2.5, 0.01, 0.2)
mix = music_bus + fx * 0.9
mix = mix / (np.max(np.abs(mix)) + 1e-9)
act = np.sqrt(np.mean(mix ** 2, axis=0))
mix = level(mix, float(np.sqrt(np.mean(mix[:, int(drop_t * SR):int(impact_t * SR)] ** 2))))
mix = compress(mix / (np.max(np.abs(mix)) + 1e-9), -14, 3.5, 0.004, 0.12)
mix = limit(mix / (np.max(np.abs(mix)) + 1e-9) * 1.4, TP - 1.0)
tmp = os.path.join(OUT, 'mix.wav')
for it in range(3):
    sf.write(tmp, mix.T.astype(np.float32), SR, subtype='FLOAT')
    I, LRA, TPk = ebur(tmp)
    gain = LUFS - I
    if abs(gain) < 0.15 and TPk <= TP + 0.05:
        break
    mix = limit(mix * 10 ** (gain / 20), TP - 1.0)
sf.write(tmp, mix.T.astype(np.float32), SR, subtype='PCM_24')
sf.write(os.path.join(OUT, 'music.wav'), (music / (np.max(np.abs(music)) + 1e-9) * 0.9).T.astype(np.float32), SR, subtype='PCM_24')
sf.write(os.path.join(OUT, 'sfx.wav'), (fx / (np.max(np.abs(fx)) + 1e-9) * 0.9).T.astype(np.float32), SR, subtype='PCM_24')
I, LRA, TPk = ebur(tmp)
reg = {'generator': 'tools/synth_grid.py', 'synthetic': True, 'seed': SEED, 'cues': argv[0], 'bpm': BPM,
       'files': {f: hashlib.sha256(open(os.path.join(OUT, f), 'rb').read()).hexdigest() for f in ('mix.wav', 'music.wav', 'sfx.wav')},
       'loudness': {'lufs_i': I, 'lra': LRA, 'true_peak': TPk}}
json.dump(reg, open(os.path.join(OUT, 'SYNTHETIC.json'), 'w', encoding='utf-8'), indent=1)
print(f'SYNTHETIC music+SFX · {BPM} BPM · {len(C["hits"])} hits · {TOTAL:.2f} s → {OUT}/mix.wav  ·  I {I} LUFS  LRA {LRA} LU  TP {TPk} dBTP')
if '--mux' in argv:
    i = argv.index('--mux')
    pic, outv = argv[i + 1], argv[i + 2]
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pic, '-i', tmp, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest', '-movflags', '+faststart', outv], check=True)
    print(f'muxed → {outv}')
