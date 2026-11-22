#!/usr/bin/env python3
"""Blind A/B judge pack (TEMPLATE_PLAN §b acceptance): two films → a folder with X.mp4 / Y.mp4 in random order
(seeded), identical contact sheets for both (2 fps overview, 6 fps dense, audio waveform + spectrogram), and
BRIEF.md for the judge. The mapping goes to a SEPARATE file (never inside the pack). Sheets carry only X/Y and
timestamps — no file names.

  python tools/judge_ab_brief.py <ref.mp4> <candidate.mp4> --out <pack_dir> --map <map.json> [--seed 1] [--angles "..."]
"""
import argparse
import json
import os
import random
import shutil
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

ANGLES = [
    ('attack_physics', 'Attack & physics — how moves start (snap vs ease), land (overshoot/settle), weight and spring feel'),
    ('continuity', 'Continuity — no dead/empty frames, the camera and elements carry motion across boundaries, nothing parks without reason'),
    ('transitions', 'Transitions — how designed, varied and well-executed the boundaries between ideas are'),
    ('optics_depth', 'Optics & depth — motion blur, focus/defocus, glow, layering, parallax, sense of a camera'),
    ('rhythm_sync', 'Rhythm & sync — pacing, holds vs bursts, hits landing on the music/beat, silences, typing cadence'),
    ('overall_motion', 'Overall motion quality — the film as a piece of motion design, craft level'),
]


def probe(v):
    pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'json', v], capture_output=True, text=True, check=True).stdout)
    return float(pr['format']['duration'])


def frames_at(v, fps, w=320, offset=0.0):
    """frames at offset + k/fps (one ffmpeg pass), as (t, image)"""
    import tempfile

    tmp = tempfile.mkdtemp(prefix='jab_')
    subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{offset:.3f}', '-i', v, '-vf', f'fps={fps},scale={w}:-2', os.path.join(tmp, '%05d.png')], check=True)
    out = []
    for i, n in enumerate(sorted(os.listdir(tmp))):
        out.append((offset + i / fps, Image.open(os.path.join(tmp, n)).convert('RGB')))
    shutil.rmtree(tmp, ignore_errors=True)
    return out


def sheet(items, label, path, cols=6):
    if not items:
        return
    w, h = items[0][1].size
    rows = (len(items) + cols - 1) // cols
    S = Image.new('RGB', (cols * (w + 4), rows * (h + 4)), (24, 24, 24))
    d = ImageDraw.Draw(S)
    for i, (t, im) in enumerate(items):
        x, y = (i % cols) * (w + 4), (i // cols) * (h + 4)
        S.paste(im, (x, y))
        d.rectangle([x + w - 92, y + h - 18, x + w, y + h], fill=(0, 0, 0))
        d.text((x + w - 88, y + h - 15), f'{label} {t:6.2f}s', fill=(255, 255, 0))
    S.save(path, quality=88)


def audio_png(v, path, label):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', v, '-filter_complex', f'[0:a]aformat=channel_layouts=mono,showwavespic=s=1600x200:colors=white[w];[0:a]showspectrumpic=s=1600x400:legend=1:scale=log,scale=1600:400[s];[w][s]vstack', '-frames:v', '1', path], check=False)
    if os.path.exists(path):
        im = Image.open(path).convert('RGB')
        ImageDraw.Draw(im).text((8, 8), label, fill=(255, 255, 0))
        im.save(path)


ap = argparse.ArgumentParser()
ap.add_argument('ref')
ap.add_argument('cand')
ap.add_argument('--out', required=True)
ap.add_argument('--map', required=True)
ap.add_argument('--seed', type=int, default=1)
ap.add_argument('--dense-fps', type=float, default=6)
a = ap.parse_args()
os.makedirs(a.out, exist_ok=True)
pair = [('ref', a.ref), ('cand', a.cand)]
random.Random(a.seed).shuffle(pair)
mapping = {'X': pair[0][0], 'Y': pair[1][0], 'seed': a.seed, 'ref': a.ref, 'cand': a.cand}
os.makedirs(os.path.dirname(os.path.abspath(a.map)), exist_ok=True)
json.dump(mapping, open(a.map, 'w'), indent=1)
for lab, (_, src) in zip(['X', 'Y'], pair):
    dst = os.path.join(a.out, f'{lab}.mp4')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-c', 'copy', dst], check=True)
    dur = probe(dst)
    over = frames_at(dst, 2, 320, 0.25)
    for k in range(0, len(over), 36):
        sheet(over[k:k + 36], lab, os.path.join(a.out, f'{lab}_overview_2fps_{k // 36:02d}.jpg'))
    dense = frames_at(dst, a.dense_fps, 320, 0.0)
    for k in range(0, len(dense), 48):
        sheet(dense[k:k + 48], lab, os.path.join(a.out, f'{lab}_dense_{a.dense_fps:g}fps_{k // 48:02d}.jpg'), cols=8)
    audio_png(dst, os.path.join(a.out, f'{lab}_audio.png'), f'{lab} audio: waveform + spectrogram')
    print(lab, dst, f'{dur:.2f}s', len(over), 'overview', len(dense), 'dense')
print('mapping →', a.map, '(keep it away from the judges)')
