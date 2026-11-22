#!/usr/bin/env python3
"""tools/cue_synth.py -- ORIGINAL, deterministic score + SFX for a no-VO template, rendered FROM ITS CUE SHEET.

  node tools/export-template-cues.mjs --entry src/templates/T07_proof_pulse/cues.ts --out out/cues_t07.json
  python tools/cue_synth.py out/cues_t07.json out/t07_audio.wav [--key A --seed 7 --lufs -14 --tp -1.2]
  python tools/cue_synth.py out/cues_t07.json out/t07_audio.wav --mux out/picture.mp4 out/film.mp4

The last rung of the no-VO sourcing ladder (references/templates.md > audio): use it when no generated (ElevenLabs
Music/SFX) or licensed track is authorised. Numpy only, seeded, no samples, no third-party material -- and labelled
SYNTHETIC (a <out>.SYNTHETIC.json sidecar records the sha256). Every hit is on the picture's frame: the cue sheet is
generated from the same plan the picture renders.

Sections (from the sheet): intro (plucked minor stabs on the grid + pad + 8th hats), riser (noise riser ENDING on
`to`), pulse (kick on beats, 16th sub-bass, 16th hats, clap on 2/4, sidechain pump), glide (upward pitch glide), swell
(noise swell ending on `to`), lite (half-time groove), silence (hard gap before a hit), drone (sub drone + pad + air),
fade. Cues: pluck whoosh swoosh zap flutter ring check tick type pop impact hit slam shimmer sparkle crackle reverse.

Mix: sum -> gentle bus compression (RMS rider) -> integrated loudness to --lufs via ffmpeg ebur128 -> true-peak safe
brickwall limiter (4x oversampled peak estimate) -> 48 kHz 24-bit stereo. Prints LUFS / LRA / TP of the result.
"""
import argparse
import hashlib
import json
import os
import re
import subprocess
import sys

import numpy as np
from scipy import signal
import soundfile as sf

SR = 48000
NOTE = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5, 'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}


def hz(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def env(n, a, d, curve=4.0):
    """attack a samples linear, then exponential decay over d samples (to ~e^-curve)"""
    e = np.ones(n)
    a = max(1, int(a))
    e[:a] = np.linspace(0, 1, a)
    t = np.arange(n - a)
    e[a:] = np.exp(-curve * t / max(1, d))
    return e


def lp(x, fc, order=2):
    b, a = signal.butter(order, min(0.99, fc / (SR / 2)), 'low')
    return signal.lfilter(b, a, x)


def hp(x, fc, order=2):
    b, a = signal.butter(order, min(0.99, fc / (SR / 2)), 'high')
    return signal.lfilter(b, a, x)


def bp(x, lo, hi, order=2):
    b, a = signal.butter(order, [max(1e-4, lo / (SR / 2)), min(0.99, hi / (SR / 2))], 'band')
    return signal.lfilter(b, a, x)


def sweep_bp(x, f0, f1, q=2.5, blocks=64):
    """band-pass whose centre sweeps f0 -> f1 (log) across x, blockwise with crossfade"""
    n = len(x)
    out = np.zeros(n)
    edges = np.linspace(0, n, blocks + 1).astype(int)
    for i in range(blocks):
        a, b = edges[i], edges[i + 1]
        if b <= a:
            continue
        fc = f0 * (f1 / f0) ** ((i + 0.5) / blocks)
        lo, hi = fc / (1 + 1 / q), fc * (1 + 1 / q)
        pad = min(a, 2048)
        seg = bp(x[a - pad:b], lo, min(hi, SR / 2 * 0.98))
        out[a:b] = seg[pad:]
    return out


class Mix:
    def __init__(self, n, rng):
        self.L = np.zeros(n)
        self.R = np.zeros(n)
        self.n = n
        self.rng = rng

    def add(self, y, t0, g=1.0, pan=0.0):
        i0 = int(round(t0 * SR))
        if i0 >= self.n or len(y) == 0:
            return
        if i0 < 0:
            y = y[-i0:]
            i0 = 0
        m = min(len(y), self.n - i0)
        gl = g * np.sqrt(0.5 * (1 - pan))
        gr = g * np.sqrt(0.5 * (1 + pan))
        self.L[i0:i0 + m] += y[:m] * gl
        self.R[i0:i0 + m] += y[:m] * gr

    def noise(self, n):
        return self.rng.standard_normal(n)


# ─────────────── instruments ───────────────
def kick(m):
    n = int(0.42 * SR)
    t = np.arange(n) / SR
    f = 46 + 90 * np.exp(-t * 38)
    ph = 2 * np.pi * np.cumsum(f) / SR
    y = np.sin(ph) * env(n, 24, 0.3 * SR, 5)
    y += 0.4 * hp(m.noise(n), 2500) * env(n, 2, 0.006 * SR, 5)
    return np.tanh(1.6 * y)


def sub(freq, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t)
    return np.tanh(1.3 * y) * env(n, 0.004 * SR, dur * SR * 0.9, 2.2)


def hat(m, open_=False):
    n = int((0.16 if open_ else 0.045) * SR)
    y = hp(m.noise(n), 7000, 3)
    y += 0.5 * hp(m.noise(n), 11000, 2)
    return y * env(n, 2, n * 0.8, 5 if not open_ else 3.5)


def clap(m):
    n = int(0.22 * SR)
    y = bp(m.noise(n), 900, 5200)
    e = np.zeros(n)
    for k, off in enumerate((0, 0.009, 0.018)):
        i = int(off * SR)
        e[i:] += env(n - i, 2, 0.02 * SR if k < 2 else 0.12 * SR, 4)
    return y * e * 0.8


def pluck(freq, dur=0.5, bright=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for h, a in ((1, 1), (2, 0.5), (3, 0.3), (4, 0.18), (6, 0.08)):
        y += a * np.sin(2 * np.pi * freq * h * t) * np.exp(-t * (6 + 5 * h / bright))
    return y * env(n, 0.002 * SR, n, 3)


def pad(freqs, dur, fc=2200):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for f in freqs:
        for det in (-0.12, 0.0, 0.11):
            ff = f * 2 ** (det / 12)
            y += signal.sawtooth(2 * np.pi * ff * t + det * 7) * 0.18
    y = lp(y, fc)
    a = min(n // 3, int(0.25 * SR))
    e = np.ones(n)
    e[:a] = np.linspace(0, 1, a)
    e[-a:] = np.linspace(1, 0, a)
    return y * e


def whoosh(m, dur, f0=400, f1=4200, q=2.2):
    n = int(dur * SR)
    y = sweep_bp(m.noise(n), f0, f1, q)
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 1.6
    return y * e * 2.2


def zap(m, pitch=1.0):
    n = int(0.28 * SR)
    t = np.arange(n) / SR
    f = (3200 * pitch) * np.exp(-t * 14) + 180
    y = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 10, n * 0.6, 4)
    y += 0.5 * hp(m.noise(n), 5000) * env(n, 4, n * 0.4, 5)
    return y


def flutter(m, dur=0.35):
    n = int(dur * SR)
    y = bp(m.noise(n), 1500, 9000)
    t = np.arange(n) / SR
    am = 0.5 + 0.5 * np.sign(np.sin(2 * np.pi * (38 + 30 * t) * t))
    return y * am * env(n, 0.01 * SR, n, 2.5) * 1.4


def ring(freq=1760, dur=0.6):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 2.76 * t) + 0.25 * np.sin(2 * np.pi * freq * 5.4 * t)
    return y * env(n, 0.002 * SR, n * 0.7, 4) * 0.5


def check(pitch=1.0):
    a = ring(1318.5 * pitch, 0.35)
    b = ring(1975.5 * pitch, 0.5)
    y = np.zeros(int(0.07 * SR) + len(b))
    y[:len(a)] += a
    y[int(0.07 * SR):] += b
    return y


def tick(m, pitch=1.0):
    n = int(0.03 * SR)
    t = np.arange(n) / SR
    y = np.sin(2 * np.pi * 2400 * pitch * t) * env(n, 1, n * 0.3, 5) + 0.6 * hp(m.noise(n), 4000) * env(n, 1, n * 0.2, 5)
    return y * 0.6


def keytick(m):
    n = int(0.022 * SR)
    y = bp(m.noise(n), 1800, 9000) * env(n, 1, n * 0.35, 5)
    return y * 0.8


def pop(pitch=1.0):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    f = 900 * pitch * np.exp(-t * 18) + 260 * pitch
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 8, n * 0.5, 4)


def impact(m, big=False):
    dur = 1.6 if big else 0.9
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = (38 if big else 50) + 70 * np.exp(-t * 30)
    y = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * env(n, 12, (1.1 if big else 0.5) * SR, 4)
    crack = hp(m.noise(n), 1200) * env(n, 2, 0.05 * SR, 5)
    tail = lp(m.noise(n), 3000) * env(n, 0.01 * SR, n, 3.5) * 0.25
    return y * 1.1 + crack * 0.9 + tail


def shimmer(m, dur=0.9, pitch=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    rng = np.random.default_rng(int(pitch * 1000))
    for k in range(7):
        f = rng.uniform(3500, 9000) * pitch
        y += np.sin(2 * np.pi * f * t + rng.uniform(0, 6)) * (0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(6, 14) * t))
    y = y / 7 + 0.5 * hp(m.noise(n), 8000)
    return y * env(n, 0.03 * SR, n * 0.8, 3) * 0.8


def sparkle(m):
    a, b = shimmer(m, 0.35, 1.3) * 0.8, ring(3520, 0.35) * 0.4
    n = min(len(a), len(b))
    return a[:n] + b[:n]


def crackle(m, dur):
    n = int(dur * SR)
    y = np.zeros(n)
    rng = np.random.default_rng(99)
    for _ in range(int(dur * 70)):
        i = rng.integers(0, n - 800)
        g = rng.uniform(0.2, 1)
        k = hp(rng.standard_normal(600), 5000) * env(600, 1, 200, 5) * g
        y[i:i + 600] += k
    return y * env(n, 0.02 * SR, n, 1.5) * 0.9


def riser(m, dur):
    n = int(dur * SR)
    y = sweep_bp(m.noise(n), 300, 9000, 3.0)
    t = np.linspace(0, 1, n)
    tone = np.sin(2 * np.pi * np.cumsum(200 + 1600 * t ** 2) / SR) * 0.3
    return (y * 1.8 + tone) * t ** 2.2


def glide(dur, f0=180, f1=720):
    n = int(dur * SR)
    t = np.linspace(0, 1, n)
    f = f0 * (f1 / f0) ** t
    y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * 0.35 + np.sin(2 * np.pi * np.cumsum(f * 2) / SR) * 0.25
    y = lp(y, 3500)
    return y * np.sin(np.pi * t) ** 0.7


def reverse_swell(m, dur):
    y = impact(m, big=False)[:int(dur * SR)]
    w = whoosh(m, dur, 300, 6000, 2.0)
    n = min(len(y), len(w))
    return (y[:n][::-1] * 0.5 + w[:n] * 0.7) * np.linspace(0, 1, n) ** 1.5


# ─────────────── render ───────────────
def render(sheet, key='A', seed=7):
    fps = sheet['fps']
    total = sheet['total']
    bpm = sheet['bpm']
    beat = 60.0 / bpm
    off = sheet['offsetF'] / fps
    dur = total / fps
    n = int(round(dur * SR))
    rng = np.random.default_rng(seed)
    M = Mix(n, rng)
    root = 45 + NOTE[key.upper()] - 9  # A2 = 45
    minor = [0, 3, 7, 10, 12, 15]
    prog = [0, -4, 3, -2]  # i - VI - III - VII (in semitones from root)
    secs = sheet['sections']
    fsec = lambda k: [s for s in secs if s['kind'] == k]

    def sec_t(s):
        return s['from'] / fps, s['to'] / fps

    # intro: plucked minor stabs on the grid + pad + 8th hats
    for s in fsec('intro'):
        a, b = sec_t(s)
        motif = [0, None, 7, None, 12, 10, None, 7, 0, None, 3, 7, None, 10, 12, None]
        k = 0
        t = off
        while t < b:
            if t >= a and motif[k % 16] is not None:
                M.add(pluck(hz(root + 24 + motif[k % 16]), 0.45), t, 0.75, pan=0.3 * np.sin(k))
                M.add(sub(hz(root + motif[k % 16] % 12 - 12), beat * 0.45), t, 0.35)
            if t >= a:
                M.add(hat(M), t, 0.18 + 0.1 * (k % 2 == 0), pan=0.4)
            t += beat / 2
            k += 1
        M.add(pad([hz(root + 12), hz(root + 19), hz(root + 24)], b - a + 0.3, 2400), a, 0.34)
    for s in fsec('riser'):
        a, b = sec_t(s)
        M.add(riser(M, b - a), a, 0.55)
    # pulse: kick on beats, 16th sub, 16th hats, clap on 2/4, pump
    pump = np.ones(n)
    for s in fsec('pulse') + fsec('lite'):
        a, b = sec_t(s)
        lite = s['kind'] == 'lite'
        nb = int(np.ceil((b - off) / beat))
        for i in range(nb * 4):
            t = off + i * beat / 4
            if t < a - 1e-6 or t >= b:
                continue
            bar = int((t - off) / (4 * beat))
            chord = prog[bar % 4]
            if i % 4 == 0 and (not lite or i % 8 == 0):
                M.add(kick(M), t, 0.95)
                j = int(t * SR)
                w = int(0.18 * SR)
                if j < n:
                    pump[j:j + w] = np.minimum(pump[j:j + w], 0.45 + 0.55 * np.linspace(0, 1, min(w, n - j)))
            if not lite or i % 2 == 0:
                M.add(sub(hz(root + chord - 12 + (12 if i % 8 == 6 else 0)), beat / 4 * 0.95), t, 0.42)
            M.add(hat(M, open_=(i % 4 == 2)), t, 0.15 if i % 4 == 2 else 0.1 + 0.04 * (i % 2), pan=-0.35 if i % 2 else 0.35)
            if i % 16 in (4, 12) and not lite:
                M.add(clap(M), t, 0.4)
        # pad bed under the groove
        t = a
        while t < b:
            bar = int((t - off) / (4 * beat))
            chord = prog[bar % 4]
            ln = min(4 * beat, b - t)
            M.add(pad([hz(root + 12 + chord), hz(root + 15 + chord), hz(root + 19 + chord)], ln + 0.05, 2600), t, 0.14 if not lite else 0.12)
            t += ln
    for s in fsec('glide'):
        a, b = sec_t(s)
        M.add(glide(b - a), a, 0.35)
    for s in fsec('swell'):
        a, b = sec_t(s)
        M.add(riser(M, b - a) * 1.2, a, 0.6)
    for s in fsec('drone'):
        a, b = sec_t(s)
        ln = b - a
        nn = int(ln * SR)
        t = np.arange(nn) / SR
        dr = np.tanh(1.4 * (np.sin(2 * np.pi * hz(root - 12) * t) + 0.4 * np.sin(2 * np.pi * hz(root) * t))) * np.minimum(1, t / 0.05)
        M.add(dr, a, 0.42)
        M.add(pad([hz(root + 12), hz(root + 19), hz(root + 24), hz(root + 28)], ln, 3200), a, 0.26)
        air = hp(M.noise(nn), 6500, 2) * (0.6 + 0.4 * np.sin(2 * np.pi * 0.5 * t))
        M.add(air, a, 0.07)
        # slow 8th tick of the drone (keeps the end card alive and bright)
        k = 0
        tt = a
        while tt < b - 0.1:
            M.add(hat(M), tt, 0.09 if k % 2 else 0.13, pan=0.5 * (-1) ** k)
            tt += beat / 2
            k += 1
    L = M.L * pump
    R = M.R * pump
    M.L, M.R = L, R
    # cues
    for c in sheet['cues']:
        t = c['f'] / fps
        g = c.get('gain', 1.0)
        p = c.get('pitch', 1.0)
        k = c['kind']
        d = c.get('dur', 12) / fps
        pan = float(np.clip((hash(k + str(c['f'])) % 100 - 50) / 120, -0.4, 0.4))
        if k == 'whoosh':
            M.add(whoosh(M, max(0.25, d + 0.15), 350 * p, 4200 * p), t - 0.08, 0.7 * g, pan)
        elif k == 'swoosh':
            M.add(whoosh(M, 0.26, 900 * p, 8000 * p, 3.0), t - 0.05, 0.8 * g, pan)
        elif k == 'zap':
            M.add(zap(M, p), t, 0.55 * g, pan)
        elif k == 'flutter':
            M.add(flutter(M), t, 0.6 * g, pan)
        elif k == 'ring':
            M.add(ring(1760 * p, 0.7), t, 0.4 * g, pan)
        elif k == 'check':
            M.add(check(p), t, 0.45 * g, pan)
        elif k == 'tick':
            M.add(tick(M, p), t, 0.5 * g, pan)
        elif k == 'type':
            M.add(keytick(M), t, 0.45 * g, pan)
        elif k == 'pop':
            M.add(pop(p), t, 0.55 * g, pan)
        elif k == 'impact':
            M.add(impact(M), t, 0.85 * g)
        elif k == 'hit':
            M.add(impact(M, big=True), t, 0.9 * g)
            M.add(shimmer(M, 1.4, 0.9), t, 0.5 * g)
        elif k == 'slam':
            M.add(impact(M, big=True), t, 1.0 * g)
            M.add(kick(M), t, 0.9 * g)
            M.add(shimmer(M, 2.2, 1.1), t + 0.02, 0.45 * g)
        elif k == 'shimmer':
            M.add(shimmer(M, 0.8, p), t, 0.45 * g, pan)
        elif k == 'sparkle':
            M.add(sparkle(M), t, 0.4 * g, pan)
        elif k == 'crackle':
            M.add(crackle(M, d), t, 0.5 * g)
        elif k == 'reverse':
            M.add(reverse_swell(M, d), t, 0.7 * g)
    L, R = M.L, M.R
    # silences (hard gap before a hit) and the master fade
    for s in fsec('silence'):
        a, b = int(s['from'] / fps * SR), int(s['to'] / fps * SR)
        L[a:b] = 0
        R[a:b] = 0
    for s in fsec('fade'):
        a, b = int(s['from'] / fps * SR), int(s['to'] / fps * SR)
        f = np.linspace(1, 0, b - a) ** 1.5
        L[a:b] *= f
        R[a:b] *= f
        L[b:] = 0
        R[b:] = 0
    return np.stack([L, R], 1)


def rider(x, target_db=-16.0, ratio=3.0, win=0.05):
    """RMS gain rider (bus compression) -- keeps LRA <= 2 LU for a dense social mix"""
    mono = x.mean(1)
    w = int(win * SR)
    rms = np.sqrt(np.convolve(mono ** 2, np.ones(w) / w, mode='same') + 1e-9)
    lvl = 20 * np.log10(rms + 1e-9)
    over = np.maximum(0, lvl - target_db)
    gain_db = -over * (1 - 1 / ratio)
    # smooth attack/release
    g = 10 ** (gain_db / 20)
    g = signal.filtfilt(*signal.butter(1, 8 / (SR / 2)), g)
    return x * g[:, None]


def kweight(y):
    """ITU-R BS.1770 K-weighting at 48 kHz (shelf + high-pass) -- what LUFS/LRA actually listen to"""
    y = signal.lfilter([1.53512485958697, -2.69169618940638, 1.19839281085285], [1, -1.69065929318241, 0.73248077421585], y)
    return signal.lfilter([1.0, -2.0, 1.0], [1, -1.99004745483398, 0.99007225036621], y)


def leveler(x, win=1.0, ratio=10.0):
    """loudness leveller on K-weighted power (1 s window, ratio 10 around the median) -- sections sit at one loudness
    so the short-term loudness range stays <= 2 LU like a social-loud master (R07 LRA 1.6); transients survive
    because the gain moves slowly (3 Hz smoothing)"""
    k = kweight(x.mean(1))
    w = int(win * SR)
    pw = np.convolve(k ** 2, np.ones(w) / w, mode='same') + 1e-12
    lvl = 10 * np.log10(pw)
    act = lvl > np.max(lvl) - 30
    ref = np.median(lvl[act])
    gain_db = np.clip(-(lvl - ref) * (1 - 1 / ratio), -12, 10) * act
    g = 10 ** (gain_db / 20)
    g = signal.filtfilt(*signal.butter(1, 3 / (SR / 2)), g)
    return x * g[:, None]


def limiter(x, ceiling_db=-1.3):
    """true-peak-safe brickwall: 4x oversampled peak -> gain need -> min-filter (+-6 ms) -> moving average (+-3 ms);
    the average of a wider min-filter never exceeds the need, so the ceiling holds without clicks"""
    c = 10 ** (ceiling_db / 20)
    up = signal.resample_poly(x, 4, 1, axis=0)
    pk = np.abs(up).max(1)[: len(x) * 4].reshape(len(x), 4).max(1)
    need = np.minimum(1, c / np.maximum(pk, 1e-9))
    look = int(0.003 * SR)
    g = minfilt(need, 2 * look)
    g = np.convolve(g, np.ones(2 * look + 1) / (2 * look + 1), mode='same')
    return np.clip(x * g[:, None], -c, c)


def minfilt(v, r):
    from scipy.ndimage import minimum_filter1d
    return minimum_filter1d(v, size=2 * r + 1, mode='nearest')


def ebur(path):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, errors='ignore').stderr
    s = s[s.rfind('Summary'):]
    g = lambda p: float(re.search(p, s).group(1)) if re.search(p, s) else None
    return g(r'I:\s+(-?[0-9.]+) LUFS'), g(r'LRA:\s+([0-9.]+) LU'), g(r'Peak:\s+(-?[0-9.]+) dBFS')


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('sheet')
    ap.add_argument('out')
    ap.add_argument('--key', default='A')
    ap.add_argument('--seed', type=int, default=7)
    ap.add_argument('--lufs', type=float, default=-14.0)
    ap.add_argument('--tp', type=float, default=-1.7)
    ap.add_argument('--mux', nargs=2, metavar=('PICTURE', 'OUT'))
    a = ap.parse_args()
    sheet = json.load(open(a.sheet, encoding='utf-8'))
    x = render(sheet, a.key, a.seed)
    x = x / (np.abs(x).max() + 1e-9) * 0.5
    x = rider(x)
    x = leveler(x)
    tmp = a.out + '.tmp.wav'
    for it in range(3):
        y = limiter(x, a.tp)
        sf.write(tmp, y, SR, subtype='PCM_24')
        I, LRA, TP = ebur(tmp)
        print(f'pass {it}: I {I} LUFS  LRA {LRA}  TP {TP}')
        if I is None or abs(I - a.lufs) < 0.15:
            break
        x = x * 10 ** ((a.lufs - I) / 20)
    os.replace(tmp, a.out)
    h = hashlib.sha256(open(a.out, 'rb').read()).hexdigest()
    json.dump({'file': os.path.basename(a.out), 'sha256': h, 'synthetic': True, 'tool': 'tools/cue_synth.py', 'sheet': os.path.basename(a.sheet), 'key': a.key, 'seed': a.seed}, open(a.out + '.SYNTHETIC.json', 'w'), indent=1)
    I, LRA, TP = ebur(a.out)
    print(f'{a.out}: I {I} LUFS · LRA {LRA} LU · TP {TP} dBTP · SYNTHETIC (sha256 {h[:12]})')
    if a.mux:
        pic, out = a.mux
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', pic, '-i', a.out, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '256k', '-shortest', '-movflags', '+faststart', out], check=True)
        print('muxed ->', out)


if __name__ == '__main__':
    main()
