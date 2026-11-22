#!/usr/bin/env python3
"""tools/judge_pack.py -- blind A/B pack for an independent judge: reference vs rebuild as X/Y.

  python tools/judge_pack.py <reference.mp4> <rebuild.mp4> <out_dir> [--seed N | --order ref-first|rebuild-first]

Writes <out_dir>/X.mp4 and <out_dir>/Y.mp4 (both 1920x1080, same fps, H.264 CRF 16, AAC 192k, metadata stripped, so
container/resolution/encoder give nothing away) and <out_dir>/../<name>.key.json with the mapping (keep the key OUT
of the judge's folder). The judge gets only the folder path and the rubric; it builds its own frame sheets
(e.g. python tools/ab_sheet.py X.mp4 Y.mp4 sheet.jpg --range a:b --blind).
"""
import argparse
import json
import os
import random
import subprocess


def norm(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-vf', 'scale=1920:1080:flags=lanczos,format=yuv420p',
                    '-c:v', 'libx264', '-preset', 'medium', '-crf', '16', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', dst], check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('reference')
    ap.add_argument('rebuild')
    ap.add_argument('out_dir')
    ap.add_argument('--seed', type=int)
    ap.add_argument('--order', choices=['ref-first', 'rebuild-first'])
    a = ap.parse_args()
    os.makedirs(a.out_dir, exist_ok=True)
    ref_first = a.order == 'ref-first' if a.order else random.Random(a.seed).random() < 0.5
    X, Y = (a.reference, a.rebuild) if ref_first else (a.rebuild, a.reference)
    norm(X, os.path.join(a.out_dir, 'X.mp4'))
    norm(Y, os.path.join(a.out_dir, 'Y.mp4'))
    key = os.path.join(os.path.dirname(os.path.abspath(a.out_dir)), os.path.basename(os.path.abspath(a.out_dir)) + '.key.json')
    json.dump({'X': 'reference' if ref_first else 'rebuild', 'Y': 'rebuild' if ref_first else 'reference', 'reference': os.path.abspath(a.reference), 'rebuild': os.path.abspath(a.rebuild)}, open(key, 'w'), indent=1)
    print(f'{a.out_dir}: X.mp4, Y.mp4 (key -> {key})')


if __name__ == '__main__':
    main()
