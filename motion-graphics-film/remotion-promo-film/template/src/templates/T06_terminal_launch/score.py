#!/usr/bin/env python3
"""T06 score + SFX + mix — an ORIGINAL, SYNTHETIC music bed and SFX cue sheet on the film's beat grid (no samples,
no third-party audio, seeded → deterministic). The last rung of the audio ladder (TEMPLATE_PLAN §b "Audio"): use
ElevenLabs music/SFX (explicit BPM prompt, within an authorised spend) or a licensed track the user picks when
available; this script exists so the template always ships with a correct, beat-locked cue sheet.

  node tools/export-beats.mjs --entry src/templates/T06_terminal_launch/rebuild.plan.ts --out out/t06_beats.json
  python src/templates/T06_terminal_launch/score.py --beats out/t06_beats.json --out public/T06/rebuild_mix.wav

What it builds (R06 SPEC §1 audio, re-authored): 112.3 BPM electronic, sub-heavy four-on-the-floor; a quiet intro
(pad + plucked 16ths) until the DROP (the boot glitch); a bright noise crash on every bar downbeat; risers into the
teleport / result / outro reveals; HARD SILENCES (the plan's `silences`, 300–350 ms) right before those reveals,
re-entering ON the reveal beat with an impact; an outro pad + ticking pulse that fades to silence on the last frame.
SFX follow the plan's `cues` (key ticks under typing at −20 dB, CRT zap on/off, decode chatter, whoosh on the whip,
pixel sparkle, glitch bursts, stamp thud, clicks, pops). Mix: −14 LUFS integrated, true peak ≤ −1 dBTP (no-VO
profile) — measured again by ffmpeg ebur128 (tools/signature.py reads the same).
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
from scipy.signal import butter, lfilter, resample_poly, sosfilt

SR = 48000
try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

ap = argparse.ArgumentParser()
ap.add_argument('--beats', default='out/t06_beats.json')
ap.add_argument('--out', default='public/T06/rebuild_mix.wav')
ap.add_argument('--lufs', type=float, default=-14.0)
ap.add_argument('--tp', type=float, default=-1.5)
ap.add_argument('--seed', type=int, default=6)
args = ap.parse_args()
rng = np.random.default_rng(args.seed)

B = json.load(open(args.beats, encoding='utf-8'))
FPS = B['fps']
grid = B['grid']
BPM = grid['bpm']
BEAT = 60.0 / BPM
OFF = grid.get('offsetF', 0) / FPS
TOTAL = B['total'] / FPS
N = int(round(TOTAL * SR))
sections = {s['kind']: s for s in B['sections']}
DROP = sections['boot']['ev']['drop'] / FPS
END = sections['end']
LOGO = END['ev']['logo'] / FPS
OUTRO_COLLAPSE = END['start'] / FPS
SIL = [(a / FPS, b / FPS) for a, b in B['silences']]


def t2i(t):
    return int(round(t * SR))


def beat_t(n):
    return OFF + n * BEAT


def env_exp(n, tau):
    return np.exp(-np.arange(n) / (tau * SR))


def place(buf, t, sig, gain_db=0.0, pan=0.0):
    """add a mono or stereo signal at time t (s)"""
    i = t2i(t)
    if sig.ndim == 1:
        g = 10 ** (gain_db / 20)
        l, r = np.sqrt(0.5 * (1 - pan)), np.sqrt(0.5 * (1 + pan))
        sig = np.stack([sig * l * 1.414, sig * r * 1.414], 1) * g
    else:
        sig = sig * 10 ** (gain_db / 20)
    a, b = max(0, i), min(len(buf), i + len(sig))
    if b > a:
        buf[a:b] += sig[a - i:b - i]


def hp(x, f, order=2):
    return sosfilt(butter(order, f / (SR / 2), 'high', output='sos'), x)


def lp(x, f, order=2):
    return sosfilt(butter(order, min(0.99, f / (SR / 2)), 'low', output='sos'), x)


def bp(x, f1, f2, order=2):
    return sosfilt(butter(order, [f1 / (SR / 2), min(0.99, f2 / (SR / 2))], 'band', output='sos'), x)


def noise(n):
    return rng.standard_normal(n)


def saw(freq, n, detune=0.0):
    t = np.arange(n) / SR
    ph = (freq * (1 + detune)) * t
    return 2 * (ph - np.floor(ph + 0.5))


def midi(m):
    return 440.0 * 2 ** ((m - 69) / 12)


# ───────── instruments ─────────
def kick():
    n = t2i(0.42)
    t = np.arange(n) / SR
    f = 46 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    body = np.sin(ph) * np.exp(-t / 0.2)
    click = hp(noise(n), 2500) * np.exp(-t / 0.004) * 0.35
    return np.tanh(1.6 * (body + click)) * 0.95


def hat(open_=False):
    n = t2i(0.22 if open_ else 0.06)
    x = hp(noise(n), 7000, 4) * env_exp(n, 0.07 if open_ else 0.014)
    return x * (0.5 if open_ else 0.7)


def clap():
    n = t2i(0.25)
    x = bp(noise(n), 900, 5000) * env_exp(n, 0.06)
    for d in (0.0, 0.011, 0.022):
        k = t2i(d)
        x[k:k + t2i(0.004)] *= 1.8
    return x * 0.5


def crash(dur=1.6):
    n = t2i(dur)
    x = hp(noise(n), 3500, 2) * env_exp(n, 0.45)
    shimmer = hp(noise(n), 9000, 2) * env_exp(n, 0.9) * 0.35
    return (x + shimmer) * 0.55


def pluck(freq, dur=0.22):
    n = t2i(dur)
    x = saw(freq, n) + 0.5 * saw(freq * 2, n, 0.003)
    return lp(x, 2600) * env_exp(n, 0.07) * 0.35


def pad_chord(notes, dur, bright=1800):
    n = t2i(dur)
    L = np.zeros(n)
    R = np.zeros(n)
    for m in notes:
        f = midi(m)
        L += saw(f, n, -0.004) + 0.6 * saw(f, n, 0.007)
        R += saw(f, n, 0.004) + 0.6 * saw(f, n, -0.007)
    att = np.minimum(1, np.arange(n) / (0.25 * SR))
    rel = np.minimum(1, (n - np.arange(n)) / (0.35 * SR))
    e = att * rel
    return np.stack([lp(L, bright) * e, lp(R, bright) * e], 1) * (0.09 / max(1, len(notes)) ** 0.5)


def riser(dur):
    """noise swept upward (cross-faded band layers, 400 Hz → 6 kHz) + a pitch-rising tone, ending at t + dur"""
    n = t2i(dur)
    q = np.arange(n) / n
    x = noise(n)
    centres = [400, 800, 1600, 3200, 6400]
    pos = q * (len(centres) - 1)
    out = np.zeros(n)
    for k, fc in enumerate(centres):
        w = np.exp(-((pos - k) ** 2) / 0.5)
        out += bp(x, fc * 0.7, fc * 1.5) * w
    f = 110 * 2 ** (3 * q)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.18
    return (out * 0.9 + tone) * (q ** 2)


def whoosh(dur=0.5, peak=0.8):
    n = t2i(dur)
    q = np.arange(n) / n
    e = np.where(q < peak, (q / peak) ** 2.2, np.exp(-(q - peak) / 0.06))
    return bp(noise(n), 700, 7000) * e * 0.9


def zap(f0, f1, dur):
    n = t2i(dur)
    t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.3 + np.sin(2 * np.pi * np.cumsum(f) / SR)
    return lp(s, 6000) * np.exp(-t / (dur * 0.6)) * 0.5 + hp(noise(n), 4000) * np.exp(-t / 0.015) * 0.3


def tick():
    n = t2i(0.012)
    return bp(noise(n), 2500, 9000) * env_exp(n, 0.0025) * 1.2


def click():
    n = t2i(0.04)
    x = bp(noise(n), 1500, 8000) * env_exp(n, 0.003)
    k = t2i(0.018)
    x[k:] += bp(noise(n - k), 1200, 6000) * env_exp(n - k, 0.003) * 0.6
    return x * 1.1


def chatter(dur):
    n = t2i(dur)
    out = np.zeros(n)
    t = 0
    while t < n:
        ln = t2i(rng.uniform(0.008, 0.02))
        f = rng.choice([1200, 1600, 2100, 2800, 3500, 4200])
        s = np.sign(np.sin(2 * np.pi * f * np.arange(ln) / SR)) * env_exp(ln, 0.006)
        out[t:t + ln] += s[: max(0, min(ln, n - t))] * rng.uniform(0.3, 1)
        t += ln + t2i(rng.uniform(0.006, 0.03))
    return hp(out, 900) * 0.35


def glitch(dur):
    n = t2i(dur)
    t = np.arange(n) / SR
    x = noise(n)
    # bit/sample-rate crush
    step = 7
    x = np.repeat(x[::step], step)[:n]
    x = np.round(x * 4) / 4
    f = rng.uniform(300, 3000, size=max(1, n // t2i(0.03) + 1))
    fi = np.repeat(f, t2i(0.03))[:n]
    tone = np.sign(np.sin(2 * np.pi * np.cumsum(fi) / SR)) * 0.4
    return (hp(x, 500) * 0.6 + tone) * np.exp(-t / (dur * 0.45)) * 0.55


def impact():
    n = t2i(0.9)
    t = np.arange(n) / SR
    f = 40 + 60 * np.exp(-t / 0.05)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.35)
    body = bp(noise(n), 200, 3000) * np.exp(-t / 0.06) * 0.5
    air = hp(noise(n), 6000) * np.exp(-t / 0.25) * 0.25
    return np.tanh(1.3 * (boom + body + air))


def sparkle(dur):
    n = t2i(dur)
    out = np.zeros((n, 2))
    k = int(dur * 55)
    for _ in range(k):
        at = int(rng.uniform(0, n - t2i(0.06)))
        f = rng.uniform(3000, 8500)
        ln = t2i(0.05)
        s = np.sin(2 * np.pi * f * np.arange(ln) / SR) * env_exp(ln, 0.012) * rng.uniform(0.15, 0.5)
        p = rng.uniform(-0.8, 0.8)
        out[at:at + ln, 0] += s * np.sqrt(0.5 * (1 - p))
        out[at:at + ln, 1] += s * np.sqrt(0.5 * (1 + p))
    return out


def stamp():
    n = t2i(0.5)
    t = np.arange(n) / SR
    f = 55 + 90 * np.exp(-t / 0.03)
    thud = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.16)
    knock = bp(noise(n), 300, 2500) * np.exp(-t / 0.03) * 0.8
    return np.tanh(1.5 * (thud + knock))


def pop():
    n = t2i(0.08)
    t = np.arange(n) / SR
    f = 900 * np.exp(-t / 0.02) + 250
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.02) * 0.6


def flood():
    n = t2i(0.4)
    t = np.arange(n) / SR
    low = np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.12)
    return low * 0.8 + bp(noise(n), 1500, 9000) * np.exp(-t / 0.08) * 0.5


# ───────── music ─────────
music = np.zeros((N, 2))
PROG = [(42, [54, 57, 61, 66]), (42, [54, 57, 61, 64]), (38, [50, 54, 57, 62]), (40, [52, 56, 59, 64])]  # F#m F#m7 D E
first_bar = 0
nbars = int(np.ceil((TOTAL - OFF) / (4 * BEAT))) + 1
groove_on = lambda t: DROP - 0.01 <= t < OUTRO_COLLAPSE + BEAT * 0.9  # the groove runs from the drop to the outro collapse

for bar in range(nbars):
    t0 = beat_t(bar * 4)
    if t0 >= TOTAL:
        break
    root, chord = PROG[bar % 4]
    # pad: intro quiet, groove moderate, outro handled below
    if t0 < LOGO - 0.01:
        level = -6 if t0 < DROP else 0
        place(music, t0, pad_chord(chord, 4 * BEAT + 0.3, 1400 if t0 < DROP else 2200), level)
    for b in range(4):
        tb = beat_t(bar * 4 + b)
        if tb >= TOTAL:
            break
        if groove_on(tb):
            place(music, tb, kick(), -1)
            if b in (1, 3):
                place(music, tb, clap(), -9, 0.1)
            # rolling off-beat bass (8ths) + sub
            for e8 in (0.5,):
                n = t2i(BEAT * 0.45)
                f = midi(root - 12 + 12)
                bs = lp(saw(f, n) + 0.8 * np.sin(2 * np.pi * f / 2 * np.arange(n) / SR), 420) * env_exp(n, 0.18)
                place(music, tb + e8 * BEAT, bs, -7)
            for s16 in range(4):
                vel = [0.28, 0.16, 1.0, 0.2][s16]
                place(music, tb + s16 * BEAT / 4, hat(open_=(s16 == 2 and b % 2 == 1)), -13 + 20 * np.log10(vel), rng.uniform(-0.4, 0.4))
        elif tb < DROP:
            # intro: plucked 16ths (arp of the chord), quiet
            for s16 in range(4):
                m = chord[(b * 4 + s16) % len(chord)] + 12
                place(music, tb + s16 * BEAT / 4, pluck(midi(m)), -17, rng.uniform(-0.5, 0.5))
    if groove_on(t0 + 0.001) and t0 >= DROP - 0.01:
        place(music, t0, crash(), -6, rng.uniform(-0.3, 0.3))

# sidechain duck of pads/bass under the kick (four on the floor pump)
duck = np.ones(N)
for k in range(int(TOTAL / BEAT) + 2):
    tb = beat_t(k)
    if groove_on(tb):
        i = t2i(tb)
        n = t2i(BEAT)
        d = 1 - 0.55 * np.exp(-np.arange(n) / (0.09 * SR))
        a, b = max(0, i), min(N, i + n)
        if b > a:
            duck[a:b] = np.minimum(duck[a:b], d[: b - a])
music *= duck[:, None] ** 0.6

# outro: pad + ticking pulse from the logo decode to the end (fade)
out_n = N - t2i(LOGO)
if out_n > 0:
    place(music, LOGO, pad_chord([54, 57, 61, 64, 68], TOTAL - LOGO + 0.5, 2600), 2)
    k = 0
    while LOGO + k * BEAT / 2 < TOTAL:
        place(music, LOGO + k * BEAT / 2, hat(), -8 if k % 2 == 0 else -12, 0.2 if k % 2 else -0.2)
        place(music, LOGO + k * BEAT / 2, tick(), -10)
        if k % 2 == 0:
            n = t2i(0.25)
            place(music, LOGO + k * BEAT / 2, np.sin(2 * np.pi * midi(30) * np.arange(n) / SR) * env_exp(n, 0.1), -6)
        k += 1

# ───────── SFX from the plan's cue sheet ─────────
sfx = np.zeros((N, 2))
for c in B['cues']:
    t = c['f'] / FPS
    g = c.get('gain') or 0.0
    dur = c.get('dur')
    kind = c['kind']
    if kind == 'tick':
        place(sfx, t, tick(), g + 2, rng.uniform(-0.3, 0.3))
    elif kind == 'chatter':
        place(sfx, t, chatter(dur or 0.3), g + 4)
    elif kind == 'drop':
        place(sfx, t, impact(), -2)
    elif kind == 'glitch':
        place(sfx, t - 0.02, glitch(dur or 0.3), g + 2)
    elif kind == 'crtOff':
        place(sfx, t, zap(1800, 60, 0.2), g + 2)
    elif kind == 'crtOn':
        place(sfx, t, zap(90, 1600, 0.12), g + 2)
    elif kind == 'swish':
        place(sfx, t - 0.2, whoosh(0.3, 0.7), g + 4)
    elif kind == 'whoosh':
        place(sfx, t - (dur or 0.5) * 0.8, whoosh(dur or 0.5, 0.8), g + 4)
        place(sfx, t, impact(), -10)
    elif kind == 'click':
        place(sfx, t, click(), g + 4)
    elif kind == 'pop':
        place(sfx, t, pop(), g + 6)
    elif kind == 'flood':
        place(sfx, t, flood(), g + 3)
    elif kind == 'sparkle':
        place(sfx, t, sparkle(dur or 1.5), g + 6)
    elif kind == 'impact':
        place(sfx, t, impact(), g)
    elif kind == 'riser':
        place(music, t, riser(dur or 1.0), g + 2)
    elif kind == 'stamp':
        place(sfx, t, stamp(), g)

mix = music + sfx * 0.9

# ───────── hard silences before reveals (music AND sfx), 3 ms edges ─────────
mask = np.ones(N)
for a, b in SIL:
    ia, ib = t2i(a), t2i(b)
    mask[ia:ib] = 0
    r = t2i(0.003)
    mask[max(0, ia - r):ia] = np.linspace(1, 0, min(r, ia))
mix *= mask[:, None]

# final fade to silence with the picture (last 1.1 s, cubic)
fade_n = t2i(1.1)
q = np.linspace(1, 0, fade_n) ** 2
mix[-fade_n:] *= q[:, None]
mix[:t2i(0.01)] *= np.linspace(0, 1, t2i(0.01))[:, None]


# ───────── loudness (BS.1770) + true-peak limiter ─────────
def k_weight(x):
    b1, a1 = [1.53512485958697, -2.69169618940638, 1.19839281085285], [1.0, -1.69065929318241, 0.73248077421585]
    b2, a2 = [1.0, -2.0, 1.0], [1.0, -1.99004745483398, 0.99007225036621]
    return lfilter(b2, a2, lfilter(b1, a1, x, axis=0), axis=0)


def lufs(x):
    y = k_weight(x)
    blk, hop = t2i(0.4), t2i(0.1)
    zs = np.array([np.mean(y[i:i + blk] ** 2, axis=0).sum() for i in range(0, len(y) - blk, hop)])
    L = -0.691 + 10 * np.log10(zs + 1e-12)
    g = zs[L > -70]
    rel = -0.691 + 10 * np.log10(g.mean()) - 10
    g2 = zs[(L > -70) & (L > rel)]
    return -0.691 + 10 * np.log10(g2.mean())


def true_peak_db(x):
    up = resample_poly(x, 4, 1, axis=0)
    return 20 * np.log10(np.abs(up).max() + 1e-12)


def limit(x, thr_db):
    thr = 10 ** (thr_db / 20)
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(axis=1)
    pk = up.reshape(-1, 4).max(axis=1)[: len(x)]
    if len(pk) < len(x):
        pk = np.pad(pk, (0, len(x) - len(pk)))
    look = t2i(0.002)
    # peak envelope over a look-ahead window
    from scipy.ndimage import maximum_filter1d
    env = maximum_filter1d(pk, size=2 * look + 1)
    g = np.minimum(1.0, thr / np.maximum(env, 1e-9))
    # smooth: instant attack (min filter already looks ahead), 60 ms release
    rel = np.exp(-1 / (0.06 * SR))
    out = np.empty_like(g)
    cur = 1.0
    for i in range(len(g)):
        cur = g[i] if g[i] < cur else cur * rel + g[i] * (1 - rel)
        out[i] = cur
    return x * out[:, None]


for it in range(4):
    L0 = lufs(mix)
    mix *= 10 ** ((args.lufs - L0) / 20)
    mix = limit(mix, args.tp)
L1 = lufs(mix)
TP = true_peak_db(mix)
os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
import soundfile as sf

sf.write(args.out, mix.astype(np.float32), SR, subtype='PCM_24')
eb = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', args.out, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
tail = eb[eb.rfind('Summary:'):]
print(f'wrote {args.out}  ({TOTAL:.2f} s, {BPM} BPM, drop {DROP:.3f} s, silences {[(round(a, 3), round(b, 3)) for a, b in SIL]})')
print(f'internal: {L1:.2f} LUFS, true peak {TP:.2f} dBTP')
print(tail)
json.dump({'file': args.out, 'synthetic': True, 'seed': args.seed, 'bpm': BPM, 'lufs_internal': round(L1, 2), 'tp_internal': round(TP, 2), 'silences_s': SIL, 'drop_s': DROP},
          open(os.path.splitext(args.out)[0] + '.json', 'w'), indent=1)
