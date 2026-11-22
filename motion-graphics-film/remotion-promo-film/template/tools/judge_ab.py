# python tools/judge_ab.py <reference.mp4> <candidate.mp4> --out <packDir> [--windows "20-40:1,100-148:2"] [--overview 12]
#                          [--seed N] [--sbs <sideBySideDir>] [--mapping <file OUTSIDE anything a judge reads>]
# Builds a BLIND A/B pack for motion judges (TEMPLATE_PLAN §b acceptance): both clips re-encoded identically (1080p,
# the candidate's fps, H.264 CRF 16, AAC 192k, metadata stripped) and named X / Y by a seeded coin flip; per clip an
# overview contact sheet (every --overview frames) and one dense sheet per signature window (frames a-b every k), with
# frame numbers burnt in, so a judge can compare the SAME moments. The mapping X/Y → file goes to <packDir>/../
# <pack>_MAPPING.json — OUTSIDE the pack; never give it to a judge. --sbs also writes ref|candidate side-by-side
# sheets per window for the builder's own review (not for judges: they are labelled).
import json, os, random, subprocess, sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont

argv = sys.argv[1:]
def arg(k, d=None):
    return argv[argv.index(k) + 1] if k in argv and argv.index(k) + 1 < len(argv) else d

if len(argv) < 2 or argv[0].startswith('--'):
    raise SystemExit(__doc__ if __doc__ else 'usage: python tools/judge_ab.py <ref.mp4> <cand.mp4> --out <dir> [--windows a-b:k,...]')
REF, CAND = argv[0], argv[1]
OUT = arg('--out', 'out/judge_pack')
WIN = [w for w in (arg('--windows', '') or '').split(',') if w]
OVER = int(arg('--overview', '12'))
SEED = int(arg('--seed', str(random.SystemRandom().randint(1, 10 ** 6))))
SBS = arg('--sbs')
os.makedirs(OUT, exist_ok=True)

def probe(v):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate,nb_frames', '-of', 'json', v], capture_output=True, text=True).stdout)['streams'][0]
    n, d = r['r_frame_rate'].split('/')
    return float(n) / float(d)

fps = probe(CAND)
flip = random.Random(SEED).random() < 0.5
X, Y = (REF, CAND) if flip else (CAND, REF)
mapping = {'X': os.path.abspath(X), 'Y': os.path.abspath(Y), 'reference': 'X' if flip else 'Y', 'candidate': 'Y' if flip else 'X', 'seed': SEED}

def encode(src, dst):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-map_metadata', '-1', '-map_chapters', '-1', '-vf', f'scale=1920:1080:flags=lanczos,fps={fps:g}', '-c:v', 'libx264', '-crf', '16', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-ar', '48000', '-movflags', '+faststart', '-metadata', 'title=', dst], check=True)

def frames(v, idx, w=480):
    h = int(round(w * 9 / 16))
    sel = '+'.join(f'eq(n\\,{i})' for i in idx)
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', v, '-vf', f"select='{sel}',scale={w}:{h}:flags=area", '-vsync', '0', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    arr = np.frombuffer(raw, np.uint8).reshape(-1, h, w, 3)
    return [Image.fromarray(a) for a in arr]

try:
    FONT = ImageFont.truetype('arial.ttf', 18)
except OSError:
    FONT = ImageFont.load_default()

def label(im, text):
    d = ImageDraw.Draw(im)
    d.rectangle([0, 0, 8 + 10 * len(text), 24], fill=(0, 0, 0))
    d.text((4, 2), text, fill=(255, 255, 90), font=FONT)
    return im

def sheet(ims, cols, path):
    w, h = ims[0].size
    rows = (len(ims) + cols - 1) // cols
    S = Image.new('RGB', (cols * w + (cols - 1) * 4, rows * h + (rows - 1) * 4), (255, 255, 255))
    for i, im in enumerate(ims):
        S.paste(im, ((i % cols) * (w + 4), (i // cols) * (h + 4)))
    S.save(path, quality=88)

px, py = os.path.join(OUT, 'X.mp4'), os.path.join(OUT, 'Y.mp4')
encode(X, px)
encode(Y, py)
nX = int(subprocess.run(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames', '-of', 'csv=p=0', px], capture_output=True, text=True).stdout.strip())
sheets = []
for name, v in (('X', px), ('Y', py)):
    idx = list(range(0, nX, OVER))
    ims = [label(im, f'{name} f{i}') for im, i in zip(frames(v, idx, 320), idx)]
    sheet(ims, 10, os.path.join(OUT, f'{name}_overview.jpg'))
    sheets.append(f'{name}_overview.jpg')
    for k, wdef in enumerate(WIN):
        rng, step = (wdef.split(':') + ['1'])[:2]
        a, b = map(int, rng.split('-'))
        idx = list(range(a, b + 1, int(step)))
        ims = [label(im, f'{name} f{i}') for im, i in zip(frames(v, idx, 400), idx)]
        sheet(ims, 8, os.path.join(OUT, f'{name}_win{k + 1}_f{a}-{b}.jpg'))
        sheets.append(f'{name}_win{k + 1}_f{a}-{b}.jpg')
MAP = arg('--mapping') or (os.path.abspath(OUT).rstrip('\\/') + '_MAPPING.json')
json.dump(mapping, open(MAP, 'w'), indent=1)
open(os.path.join(OUT, 'README.txt'), 'w', encoding='utf-8').write(
    'Blind A/B pack. X.mp4 and Y.mp4 are two motion-graphics films of the same structure, re-encoded identically.\n'
    'Sheets: *_overview.jpg (every %d frames) and *_winN_fA-B.jpg (dense windows at the SAME frame numbers in both clips).\n'
    'Frame numbers are burnt into each tile. You may extract any other frames with ffmpeg (e.g. ffmpeg -i X.mp4 -vf "select=eq(n\\,120)" -vframes 1 x120.png).\n' % OVER)
if SBS:
    os.makedirs(SBS, exist_ok=True)
    for k, wdef in enumerate(WIN):
        rng, step = (wdef.split(':') + ['1'])[:2]
        a, b = map(int, rng.split('-'))
        idx = list(range(a, b + 1, int(step)))
        R = frames(REF, idx, 400)
        Cc = frames(CAND, idx, 400)
        ims = []
        for i, r, c in zip(idx, R, Cc):
            ims += [label(r, f'REF f{i}'), label(c, f'NEW f{i}')]
        sheet(ims, 6, os.path.join(SBS, f'sbs_win{k + 1}_f{a}-{b}.jpg'))
print(f'pack → {OUT} ({len(sheets)} sheets, X/Y by seed {SEED}); mapping → {MAP}' + (f'; side-by-side → {SBS}' if SBS else ''))
