#!/usr/bin/env python3
"""tools/still_map.py -- where a film is still, per second, next to a reference (same d30 proxy as signature.py).

  python tools/still_map.py <film.mp4> [--ref <reference.mp4>] [--thr 0.5]

Prints, for each second: mean d30 (mean |grey diff| of a 320x180 proxy, normalised to 30 fps), the share of
near-still frames (d30 < thr) and the still runs >= 0.5 s with their frame ranges -- so a near-still or
longest-still failure can be traced to the exact hold that needs a push, a drift or a secondary event.
"""
import argparse
import subprocess

import numpy as np


def d30(video):
    pr = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', video], capture_output=True, text=True).stdout.strip()
    n, d = pr.split('/')
    fps = float(n) / float(d)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', 'scale=320:180:flags=area,format=gray', '-vsync', '0', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    G = np.frombuffer(raw, np.uint8).reshape(-1, 180, 320).astype(np.float32)
    diff = np.r_[0, np.abs(np.diff(G, axis=0)).mean(axis=(1, 2))]
    return diff * (fps / 30.0), fps


def runs(mask, fps, minlen=0.5):
    out = []
    i = 0
    while i < len(mask):
        if mask[i]:
            j = i
            while j < len(mask) and mask[j]:
                j += 1
            if j - i >= fps * minlen:
                out.append((i, j - 1))
            i = j
        else:
            i += 1
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('film')
    ap.add_argument('--ref')
    ap.add_argument('--thr', type=float, default=0.5)
    a = ap.parse_args()
    F, fps = d30(a.film)
    R = d30(a.ref)[0] if a.ref else None
    secs = int(np.ceil(len(F) / fps))
    print(f"{'s':>3} {'film d30':>9} {'still%':>7}" + (f" {'ref d30':>9} {'still%':>7}" if R is not None else ''))
    for s in range(secs):
        a0, b0 = int(s * fps), int(min(len(F), (s + 1) * fps))
        line = f'{s:>3} {F[a0:b0].mean():9.2f} {100 * (F[a0:b0] < a.thr).mean():7.0f}'
        if R is not None and a0 < len(R):
            line += f' {R[a0:b0].mean():9.2f} {100 * (R[a0:b0] < a.thr).mean():7.0f}'
        print(line)
    print('film near-still %.1f %%, runs >= 0.5 s:' % (100 * (F < a.thr).mean()), [(x, y, round((y - x + 1) / fps, 2)) for x, y in runs(F < a.thr, fps)])
    if R is not None:
        print('ref  near-still %.1f %%, runs >= 0.5 s:' % (100 * (R < a.thr).mean()), [(x, y, round((y - x + 1) / fps, 2)) for x, y in runs(R < a.thr, fps)])


if __name__ == '__main__':
    main()
