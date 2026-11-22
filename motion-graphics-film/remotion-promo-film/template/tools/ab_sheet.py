#!/usr/bin/env python3
"""tools/ab_sheet.py -- side-by-side A/B contact sheets (reference vs rebuild) at matching frames.

  python tools/ab_sheet.py <A.mp4> <B.mp4> <out.jpg> --frames 0,30,60,...      # pairs A|B per row
  python tools/ab_sheet.py <A.mp4> <B.mp4> <out.jpg> --range 474:497 [--step 1] # dense: every frame of a move
  options: --labels REF,CLONE  --cols 2 (pairs per row)  --w 640  --offset-b 0 (B frame = A frame + offset)
           --blind (label X/Y instead of names; for judge packs)

Frames are native-fps indices of each file (both clips must share the fps; the reference is scaled to --w).
Decoding: one ffmpeg call per clip with select=eq(n,...) -- exact frames, no seeking drift.
"""
import argparse
import os
import subprocess
import sys

import numpy as np
import cv2


def grab(video, frames, w):
    h = int(round(w * 9 / 16 / 2) * 2)
    sel = '+'.join(f'eq(n\\,{f})' for f in frames)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', video, '-vf', f"select='{sel}',scale={w}:{h}:flags=area", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'bgr24', '-'], capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    if len(arr) != len(frames):
        sys.stderr.write(f'warning: {video}: got {len(arr)} of {len(frames)} frames\n')
    return list(arr)


def label(img, text):
    img = img.copy()
    cv2.rectangle(img, (0, img.shape[0] - 26), (min(img.shape[1], 12 + 11 * len(text)), img.shape[0]), (0, 0, 0), -1)
    cv2.putText(img, text, (6, img.shape[0] - 8), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (80, 230, 255), 1, cv2.LINE_AA)
    return img


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('a')
    ap.add_argument('b')
    ap.add_argument('out')
    ap.add_argument('--frames')
    ap.add_argument('--range')
    ap.add_argument('--step', type=int, default=1)
    ap.add_argument('--labels', default='REF,CLONE')
    ap.add_argument('--cols', type=int, default=2)
    ap.add_argument('--w', type=int, default=640)
    ap.add_argument('--offset-b', type=int, default=0)
    ap.add_argument('--blind', action='store_true')
    ap.add_argument('--fps', type=float, default=60.0)
    a = ap.parse_args()
    if a.frames:
        frames = [int(x) for x in a.frames.split(',') if x.strip()]
    elif a.range:
        lo, hi = (int(x) for x in a.range.split(':'))
        frames = list(range(lo, hi + 1, a.step))
    else:
        raise SystemExit('--frames or --range')
    la, lb = ('X', 'Y') if a.blind else a.labels.split(',')
    A = grab(a.a, frames, a.w)
    B = grab(a.b, [f + a.offset_b for f in frames], a.w)
    n = min(len(A), len(B))
    tiles = []
    for i in range(n):
        f = frames[i]
        ta = label(A[i], f'{la} f{f} {f / a.fps:.2f}s')
        tb = label(B[i], f'{lb} f{f + a.offset_b}')
        gap = np.full((ta.shape[0], 6, 3), 40, np.uint8)
        tiles.append(np.hstack([ta, gap, tb]))
    cols = max(1, a.cols)
    th, tw = tiles[0].shape[:2]
    rows = (len(tiles) + cols - 1) // cols
    sheet = np.full((rows * (th + 6), cols * (tw + 14), 3), 24, np.uint8)
    for i, t in enumerate(tiles):
        r, c = divmod(i, cols)
        sheet[r * (th + 6): r * (th + 6) + th, c * (tw + 14): c * (tw + 14) + tw] = t
    os.makedirs(os.path.dirname(os.path.abspath(a.out)), exist_ok=True)
    cv2.imwrite(a.out, sheet, [cv2.IMWRITE_JPEG_QUALITY, 88])
    print(f'{a.out} {sheet.shape[1]}x{sheet.shape[0]} ({n} pairs)')


if __name__ == '__main__':
    main()
