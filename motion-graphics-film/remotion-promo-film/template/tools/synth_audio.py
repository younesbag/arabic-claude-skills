# python tools/synth_audio.py [--energy calm|balanced|high] [--bpm N] [--key A] [--mode minor|major]
#                             [--turn L2] [--groove L3] [--resolve <last line>] [--seed 7] [--force] [--no-score] [--no-sfx]
# LAST RUNG of the music/SFX fallback ladder (references/audio.md › Fallback ladder): an ORIGINAL score and a small
# SFX palette synthesised in code (numpy, seeded, no samples, no third-party material) — for an UNATTENDED session
# where ElevenLabs music/SFX failed and nobody can pick a licensed library. Deterministic: same inputs → same files.
# Ported from cold test D (the ElevenLabs MCP failed wholesale all day; the builder wrote a numpy score + 7 SFX that
# passed the sound review as "clean, material-true, resolves under the end card").
#
# It is SYNTHETIC and says so: audio/SYNTHETIC.json records every file it wrote with its content hash, tools/mix.py
# prints "music SYNTHETIC" when audio/score.wav is still that file, and the builder records it in docs/DECISIONS.md
# and docs/VERIFICATION.md so the reviewer scores the sound knowing it is a stand-in score, not a produced one.
#
# Inputs (read, never guessed):
#   BPM       src/film/grid.ts `export const BPM = …` (the bar grid the picture and cues already use) or --bpm;
#   energy    --energy, else docs/STYLE.md "Profile: …", else balanced — sets the arrangement:
#               calm     pads (soft, 2 bars per chord) + sparse plucks on half notes, no drums, soft turn hit;
#               balanced drone + sparse ticks in the hook, sub drop on the turn, pad + sub pulse on beats + 8th
#                        arpeggio from the groove line, off-beat hats 2 bars later (the test-D arrangement);
#               high     denser hook ticks, harder drop, kick on beats + clap on 2/4 + 16th hats from the groove;
#   sections  from src/voice.generated.json (film time): hook = 0 → the bar nearest the --turn line's first word
#             (the voice offset should already put it on a bar, voice.md › Lock the timing); groove from the first bar
#             at/after the --groove line; groove stops on the first bar at/after the --resolve line and a tonic add9
#             chord rings out under the end card (fade over the last 2.2 s). Length = grid.ts TOTAL (last word + 4.2 s).
# Outputs: audio/score.wav (48 kHz stereo) and audio/sfx/{whoosh,click,impact,pop,shimmer,riser,typing,tick,drop}.wav
# (the KnownSfx names of src/film/cues.ts + tick/drop). Existing files are NOT overwritten without --force (a real
# score or a licensed pack may already be there). It prints the ANCHOR values to paste into src/film/cues.ts.
# Timing changed (new take, new offset)? Re-run with --force — the score follows the voice.
import hashlib, json, math, os, re, sys, time

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import numpy as np
import soundfile as sf

argv = sys.argv[1:]
def arg(k, d=None):
    return argv[argv.index(k) + 1] if k in argv and argv.index(k) + 1 < len(argv) else d

FORCE = '--force' in argv
SR = 48000
SEED = int(arg('--seed', '7'))
rng = np.random.default_rng(SEED)

# ── inputs
grid = open('src/film/grid.ts', encoding='utf-8').read() if os.path.exists('src/film/grid.ts') else ''
mb = re.search(r'export const BPM\s*=\s*([0-9.]+)', grid)
BPM = float(arg('--bpm') or (mb.group(1) if mb else 100))
ENERGY = arg('--energy')
if not ENERGY:
    try:
        ms = re.search(r'Profile:\s*\**\s*(calm|balanced|high)', open('docs/STYLE.md', encoding='utf-8').read(), re.I)
        ENERGY = ms.group(1).lower() if ms else 'balanced'
    except OSError:
        ENERGY = 'balanced'
if ENERGY not in ('calm', 'balanced', 'high'):
    raise SystemExit(f'--energy must be calm|balanced|high, got {ENERGY!r}')
NOTE = {'C': 0, 'C#': 1, 'DB': 1, 'D': 2, 'D#': 3, 'EB': 3, 'E': 4, 'F': 5, 'F#': 6, 'GB': 6, 'G': 7, 'G#': 8, 'AB': 8, 'A': 9, 'A#': 10, 'BB': 10, 'B': 11}
KEY = arg('--key', 'A').upper()
if KEY not in NOTE:
    raise SystemExit(f'--key: one of {sorted(NOTE)}')
MODE = arg('--mode', 'minor')
ROOT = 57 + (NOTE[KEY] - 9)  # the key's root in the octave around A3 (midi 57)
if ROOT < 52:
    ROOT += 12
# chord roots (semitones from the key root) and qualities: minor i–VI–III–VII · major I–V–vi–IV
PROG = [(0, 'm'), (8, 'M'), (3, 'M'), (10, 'M')] if MODE == 'minor' else [(0, 'M'), (7, 'M'), (9, 'm'), (5, 'M')]
TRI = {'m': (0, 3, 7), 'M': (0, 4, 7)}
CHORDS = [[ROOT + r + i - (12 if r > 6 else 0) for i in TRI[q]] for r, q in PROG]
TONIC_ADD9 = [ROOT - 12, ROOT, ROOT + TRI[PROG[0][1]][1], ROOT + 7, ROOT + 14]

V = json.load(open('src/voice.generated.json', encoding='utf-8'))
LINES = V['lines']
L = {l['id']: l for l in LINES}
TOTAL = math.ceil((LINES[-1]['end'] + 4.2) * 10) / 10
BEAT = 60.0 / BPM
BAR = 4 * BEAT
N = int(TOTAL * SR)

def line_start(lid, default):
    if lid is None:
        return default
    if lid not in L:
        raise SystemExit(f'line {lid!r} not in src/voice.generated.json ({", ".join(L)})')
    return L[lid]['start']

ids = [l['id'] for l in LINES]
t_turn = round(line_start(arg('--turn', ids[1] if len(ids) > 1 else None), 0.0) / BAR) * BAR
t_groove = max(t_turn, math.ceil(line_start(arg('--groove', ids[2] if len(ids) > 2 else (ids[1] if len(ids) > 1 else None)), t_turn) / BAR - 1e-6) * BAR)
t_end = math.ceil(line_start(arg('--resolve', ids[-1]), TOTAL - 4) / BAR - 1e-6) * BAR
t_end = min(t_end, max(t_groove, TOTAL - 2.0))
t_end = max(t_end, t_turn)

# ── building blocks
def hz(n):
    return 440.0 * 2 ** ((n - 69) / 12)

def lp(x, fc):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / fc) ** 4), len(x))

def bp(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    return np.fft.irfft(X / np.sqrt(1 + (f / hi) ** 4) / np.sqrt(1 + (lo / np.maximum(f, 1)) ** 4), len(x))

def env(n, a, d, sustain=0.0):
    t = np.arange(n) / SR
    return np.where(t < a, t / max(a, 1e-4), sustain + (1 - sustain) * np.exp(-(t - a) / max(d, 1e-4)))

def add(buf, y, t0, g=1.0):
    a = int(round(t0 * SR))
    if a >= buf.shape[-1] or a < 0:
        return
    n = min(len(y), buf.shape[-1] - a)
    buf[..., a:a + n] += y[:n] * g

def sweep_pitch(n, f0, f1, tau):
    t = np.arange(n) / SR
    return np.sin(2 * math.pi * np.cumsum(f1 + (f0 - f1) * np.exp(-t / tau)) / SR)

# ── SFX palette (neutral digital/UI materials; each file = ONE event)
def make_sfx():
    out, anchor = {}, {}
    n = int(0.06 * SR)
    out['tick'] = bp(rng.standard_normal(n), 2200, 6500) * env(n, 0.0005, 0.007) + np.sin(2 * math.pi * 1800 * np.arange(n) / SR) * env(n, 0.0003, 0.004) * 0.4
    anchor['tick'] = 0.0
    n = int(0.12 * SR)
    out['click'] = bp(rng.standard_normal(n), 1500, 5000) * env(n, 0.0005, 0.01) + np.sin(2 * math.pi * 2400 * np.arange(n) / SR) * env(n, 0.0005, 0.006) * 0.5
    anchor['click'] = 0.0
    n = int(0.3 * SR)
    out['impact'] = sweep_pitch(n, 250, 90, 0.05) * env(n, 0.001, 0.08) + bp(rng.standard_normal(n), 300, 1800) * env(n, 0.0005, 0.012) * 0.5
    anchor['impact'] = 0.0
    n = int(0.14 * SR); t = np.arange(n) / SR
    out['pop'] = (np.sin(2 * math.pi * np.cumsum(900 + 500 * np.exp(-t / 0.02)) / SR) + 0.25 * np.sin(2 * math.pi * 2640 * t)) * env(n, 0.001, 0.035)
    anchor['pop'] = 0.0
    n = int(1.4 * SR); t = np.arange(n) / SR
    out['shimmer'] = sum(a * np.sin(2 * math.pi * f * t) * np.exp(-t / d) for f, a, d in [(1760, 1, 0.6), (2640, 0.5, 0.35), (3520, 0.3, 0.22), (5280, 0.12, 0.12)]) * np.clip(t / 0.002, 0, 1) * 0.6
    anchor['shimmer'] = 0.0
    n = int(0.6 * SR); t = np.arange(n) / SR; noise = rng.standard_normal(n); w = np.zeros(n)
    for k, (lo, hi) in enumerate([(300, 900), (700, 2000), (1500, 4200), (3000, 8000)]):  # a band rising to its peak at 0.30 s
        w += bp(noise, lo, hi) * np.exp(-((t - (0.12 + k * 0.06)) / 0.09) ** 2)
    out['whoosh'] = w * np.clip(1 - np.maximum(t - 0.34, 0) / 0.2, 0, 1)
    anchor['whoosh'] = 0.30
    n = int(1.3 * SR); t = np.arange(n) / SR
    r = lp(rng.standard_normal(n), 900) * (t / 1.3) ** 2.2 + np.sin(2 * math.pi * (55 + 25 * t / 1.3) * t) * (t / 1.3) ** 2 * 0.6
    out['riser'] = r * np.clip((1.3 - t) / 0.04, 0, 1)
    anchor['riser'] = 1.26  # the end of the build — lands ON the hit/turn
    n = int(1.5 * SR); ty = np.zeros(n); tt = 0.02
    while tt < 1.35:  # ~10 keystrokes, irregular
        m = int(0.05 * SR)
        k = bp(rng.standard_normal(m), 1200, 6000) * env(m, 0.0005, 0.012 + 0.006 * rng.random()) * (0.6 + 0.4 * rng.random())
        add(ty, k, tt)
        tt += 0.09 + 0.08 * rng.random()
    out['typing'] = ty
    anchor['typing'] = 0.02
    n = int(1.6 * SR)
    out['drop'] = sweep_pitch(n, 108, 38, 0.35) * env(n, 0.004, 0.45)
    anchor['drop'] = 0.0
    return out, anchor

# ── score
def pad_note(m, dur, g, calm):
    n = int(dur * SR); t = np.arange(n) / SR; y = np.zeros(n)
    for det in (-0.08, 0.0, 0.08):
        ph = hz(m + det) * t
        y += (2 * np.abs(2 * (ph % 1) - 1) - 1) if calm else (2 * (ph % 1) - 1)  # triangle (calm) / saw
    y = lp(y, 700 if calm else 900)
    return y * np.clip(t / 0.35, 0, 1) * np.clip((dur - t) / 0.35, 0, 1) * g

def pluck(m, g):
    n = int(0.5 * SR); t = np.arange(n) / SR
    return sum(a * np.sin(2 * math.pi * hz(m) * h * t) for h, a in [(1, 1), (2, 0.4), (3, 0.18), (4, 0.08)]) * env(n, 0.003, 0.18) * g

def make_score():
    S = np.zeros((2, N))
    calm, high = ENERGY == 'calm', ENERGY == 'high'
    t = np.arange(N) / SR
    # hook: low drone (not calm) + seeded ticks rising in density + a swell into the turn
    if t_turn > 0.2:
        if not calm:
            dr = (np.sin(2 * math.pi * hz(ROOT - 24) * t) + 0.5 * np.sin(2 * math.pi * hz(ROOT - 17) * t)) * (0.6 + 0.4 * np.sin(2 * math.pi * 0.5 * t))
            S += dr * np.clip(t / 0.4, 0, 1) * np.clip((t_turn + 0.05 - t) / 0.12, 0, 1) * 0.22
            step, k = BEAT / 4, 0
            while k * step < t_turn - 0.05:
                t0 = k * step
                if rng.random() < (0.45 if high else 0.3) + 0.5 * min(1.0, t0 / t_turn):
                    m = int(0.03 * SR)
                    y = bp(rng.standard_normal(m), 3000, 9000) * env(m, 0.0003, 0.006) * (0.05 + 0.04 * rng.random())
                    p = rng.random()
                    add(S[0], y * (1 - p) * 2, t0); add(S[1], y * p * 2, t0)
                k += 1
        else:
            for m in CHORDS[0]:
                add(S, pad_note(m, t_turn + 0.3, 0.02, True), 0.0)
        s0 = max(0.0, t_turn - min(2.5, t_turn))
        n = int((t_turn - s0) * SR)
        if n > SR // 10:
            ts = np.arange(n) / SR
            add(S, lp(rng.standard_normal(n), 1400) * (ts / ts[-1]) ** 1.8 * (0.06 if calm else 0.14 if high else 0.1), s0)
    # the turn: a sub drop (soft hit for calm, drop + noise impact for high)
    n = int(1.6 * SR); ts = np.arange(n) / SR
    drop = sweep_pitch(n, 108, 38, 0.35) * env(n, 0.004, 0.5) * (0.18 if calm else 0.45 if high else 0.35)
    add(S, drop, t_turn)
    if high:
        m = int(0.4 * SR)
        add(S, lp(rng.standard_normal(m), 3000) * env(m, 0.001, 0.09) * 0.25, t_turn)
    # pad: turn → resolve, chord per bar (calm: per 2 bars)
    per = 2 if calm else 1
    b, i = t_turn, 0
    while b < t_end - 1e-6:
        dur = min(per * BAR, t_end - b) + 0.35
        for m in CHORDS[i % 4]:
            y = pad_note(m, dur, 0.022 if calm else 0.028, calm)
            add(S[0], y, b); add(S[1], y * 0.92, b)
        b += per * BAR; i += 1
    # groove: groove → resolve
    b, bi = t_groove, 0
    while b < t_end - 1e-6:
        ci = int((b - t_turn) / (per * BAR) + 1e-6) % 4
        chord = CHORDS[ci]
        if calm:
            if bi % 2 == 0:  # plucks on half notes
                m = chord[(bi // 2) % 3] + 12
                y = pluck(m, 0.05)
                add(S[0], y * 1.1, b); add(S[1], y * 0.9, b)
        else:
            m_ = int(0.35 * SR); tk = np.arange(m_) / SR
            kick = np.sin(2 * math.pi * np.cumsum(110 * np.exp(-tk / 0.03) + hz(chord[0] - 24)) / SR) * env(m_, 0.002, 0.16) * (0.45 if high else 0.34)
            add(S, kick, b)
            if high and bi % 2 == 1:  # clap on 2 and 4
                m_ = int(0.15 * SR)
                add(S, bp(rng.standard_normal(m_), 900, 5000) * env(m_, 0.001, 0.04) * 0.12, b)
            for half in (0, 1):
                tp = b + half * BEAT / 2
                idx = bi * 2 + half
                m = chord[idx % 3] + (12 if (idx // 3) % 2 else 0) + 12
                pan = 0.35 + 0.3 * ((idx % 4) / 3)
                y = pluck(m, 0.07)
                add(S[0], y * (1 - pan) * 2, tp); add(S[1], y * pan * 2, tp)
            hats_from = t_groove if high else t_groove + 2 * BAR
            subs = (0.25, 0.5, 0.75) if high else (0.5,)
            for q in subs:
                tp = b + q * BEAT
                if tp >= hats_from:
                    m_ = int(0.05 * SR)
                    h = bp(rng.standard_normal(m_), 6000, 12000) * env(m_, 0.0005, 0.012) * (0.045 if q == 0.5 else 0.025)
                    add(S[0], h, tp); add(S[1], h * 0.8, tp)
        b += BEAT; bi += 1
    # resolve: tonic add9 rings under the end card, one low hit on the resolve bar
    if t_end < TOTAL - 0.5:
        for m in TONIC_ADD9:
            y = pad_note(m, TOTAL - t_end, 0.03, calm)
            y *= np.clip((TOTAL - t_end - np.arange(len(y)) / SR) / 2.2, 0, 1)
            add(S, y, t_end)
        add(S, drop * 0.8, t_end)
    S /= np.max(np.abs(S)) + 1e-9
    return (S * 0.89).T

def sha(p):
    return hashlib.sha256(open(p, 'rb').read()).hexdigest()

reg_path = 'audio/SYNTHETIC.json'
reg = json.load(open(reg_path, encoding='utf-8')) if os.path.exists(reg_path) else {'files': {}}
wrote, skipped = [], []
print(f'synth_audio · {ENERGY} · {BPM:g} BPM (bar {BAR:.3f} s) · {KEY} {MODE} · seed {SEED} · {TOTAL:.1f} s')
print(f'  sections: hook 0–{t_turn:.2f} s · turn {t_turn:.2f} · groove {t_groove:.2f} · resolve {t_end:.2f} · end {TOTAL:.1f}')
if '--no-sfx' not in argv:
    os.makedirs('audio/sfx', exist_ok=True)
    sfx, _ = make_sfx()
    for k, y in sfx.items():
        p = f'audio/sfx/{k}.wav'
        # another file with the same name (whoosh.mp3 …) would shadow or be shadowed in mix.py's lookup → never write
        others = [q for q in os.listdir('audio/sfx') if os.path.splitext(q)[0] == k and q != f'{k}.wav']
        if others or (os.path.exists(p) and reg['files'].get(p) != sha(p) and not FORCE):
            skipped.append(f'audio/sfx/{others[0]}' if others else p)
            continue
        y = y / (np.max(np.abs(y)) + 1e-9) * 0.9
        sf.write(p, np.stack([y, y], 1).astype(np.float32), SR, subtype='PCM_24')
        reg['files'][p] = sha(p); wrote.append(p)
    def measured(k, y):  # same rule as tools/sfx_anchor.py: whoosh/riser → the peak, the rest → the first onset
        n = int(0.01 * SR)
        e = np.array([np.sqrt(np.mean(y[i:i + n] ** 2)) + 1e-9 for i in range(0, len(y) - n, n)])
        db = 20 * np.log10(e)
        pk = int(np.argmax(e))
        return round((pk if k in ('whoosh', 'riser') else int(np.argmax(db > db[pk] - 12))) * 0.01, 2)
    print('  ANCHOR for src/film/cues.ts: {' + ', '.join(f'{k}: {measured(k, y)}' for k, y in sfx.items()) + '}')
if '--no-score' not in argv:
    p = 'audio/score.wav'
    if os.path.exists(p) and reg['files'].get(p) != sha(p) and not FORCE:
        skipped.append(p)
    else:
        sf.write(p, make_score().astype(np.float32), SR, subtype='PCM_24')
        reg['files'][p] = sha(p); wrote.append(p)
reg.update(tool='tools/synth_audio.py', note='SYNTHETIC stand-in audio (original, generated in code, no third-party material) — '
           'the last rung of the audio fallback ladder; record it in docs/DECISIONS.md and docs/VERIFICATION.md',
           created=time.strftime('%Y-%m-%d %H:%M'), seed=SEED, bpm=BPM, energy=ENERGY, key=KEY, mode=MODE,
           sections={'turn': round(t_turn, 3), 'groove': round(t_groove, 3), 'resolve': round(t_end, 3), 'total': TOTAL})
json.dump(reg, open(reg_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
for p in wrote:
    print(f'  wrote {p}')
for p in skipped:
    print(f'  kept  {p} (not written by this tool — --force replaces a same-named .wav; another extension: remove it first)')
print(f'SYNTHETIC audio registered in {reg_path}. Next: set ANCHOR in src/film/cues.ts, node tools/export-cues.mjs, mix, listen to every section.')
