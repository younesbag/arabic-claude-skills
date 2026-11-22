#!/usr/bin/env python3
"""tools/audio_map.py -- the no-VO mix numbers of a file (or the audio of a film), per half second and overall.

  python tools/audio_map.py <audio.wav|film.mp4> [--ref <reference.mp4>]

Prints momentary loudness (EBU M, 400 ms) every 0.5 s -- where the loudness range comes from -- and the overall
integrated LUFS, LRA, true peak, spectral centroid (median) and > 6 kHz energy share, the same definitions as
tools/signature.py (librosa at 22.05 kHz, n_fft 2048).
"""
import argparse
import re
import subprocess

import numpy as np


def ebur(path):
    s = subprocess.run(['ffmpeg', '-hide_banner', '-i', path, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True, errors='ignore').stderr
    rows = re.findall(r't:\s*([0-9.]+)\s+TARGET.*?M:\s*(-?[0-9.]+|-inf)', s)
    m = {}
    for t, v in rows:
        k = int(float(t) * 2) / 2
        m.setdefault(k, []).append(-70.0 if v == '-inf' else float(v))
    tail = s[s.rfind('Summary'):]
    g = lambda p: float(re.search(p, tail).group(1)) if re.search(p, tail) else None
    return {k: round(float(np.mean(v)), 1) for k, v in m.items()}, g(r'I:\s+(-?[0-9.]+) LUFS'), g(r'LRA:\s+([0-9.]+) LU'), g(r'Peak:\s+(-?[0-9.]+) dBFS')


def spectrum(path):
    import librosa
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vn', '-ac', '1', '-ar', '22050', '-f', 'f32le', '-'], capture_output=True).stdout
    y = np.frombuffer(raw, np.float32)
    S = np.abs(librosa.stft(y, n_fft=2048, hop_length=512))
    fr = librosa.fft_frequencies(sr=22050, n_fft=2048)
    cent = float(np.median(librosa.feature.spectral_centroid(S=S, sr=22050)[0]))
    high = float((S[(fr >= 6000) & (fr < 11025)].sum(0) / (S.sum(0) + 1e-9)).mean())
    return round(cent), round(high, 3)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('path')
    ap.add_argument('--ref')
    a = ap.parse_args()
    for label, p in (('film', a.path), ('ref', a.ref)):
        if not p:
            continue
        m, I, LRA, TP = ebur(p)
        c, h = spectrum(p)
        print(f'[{label}] I {I} LUFS · LRA {LRA} LU · TP {TP} dBTP · centroid {c} Hz · >6 kHz {h}')
        print('   M/0.5s:', ' '.join(f'{v:.0f}' for v in m.values()))


if __name__ == '__main__':
    main()
