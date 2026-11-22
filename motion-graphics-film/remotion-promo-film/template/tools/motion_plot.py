# python tools/motion_plot.py <out.png> <a.mp4> [b.mp4 ...]
# Per-frame motion (mean |Δ| on a 160×90 grey proxy at 30 fps) plotted over time, one lane per video,
# with the near-still threshold (0.5) and detected hard cuts (scene > 0.2) marked.
import subprocess, sys, re
import numpy as np
from PIL import Image, ImageDraw

out = sys.argv[1]
vids = sys.argv[2:]
W, LH = 1800, 220
im = Image.new('RGB', (W, LH * len(vids) + 30), (18, 18, 22))
d = ImageDraw.Draw(im)
for k, p in enumerate(vids):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-vf', 'fps=30,scale=160:90,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
    m = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    log = subprocess.run(['ffmpeg', '-i', p, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    cuts = [float(x) for x in re.findall(r'pts_time:([0-9.]+)', log)]
    T = len(m) / 30
    y0 = k * LH + 20
    d.text((6, y0 - 16), f'{p}  median {np.median(m):.2f}  still {100*(m<0.5).mean():.0f}%  cuts {len(cuts)}  {T:.1f}s', fill=(255, 255, 0))
    top = 12.0
    for i, v in enumerate(m):
        x = int(i / len(m) * (W - 10)) + 5
        h = min(1, v / top) * (LH - 40)
        col = (41, 186, 189) if v >= 0.5 else (200, 80, 80)
        d.line([(x, y0 + LH - 30), (x, y0 + LH - 30 - h)], fill=col)
    yth = y0 + LH - 30 - (0.5 / top) * (LH - 40)
    d.line([(5, yth), (W - 5, yth)], fill=(90, 90, 90))
    for c in cuts:
        x = int(c / T * (W - 10)) + 5
        d.line([(x, y0), (x, y0 + LH - 30)], fill=(255, 255, 255))
    for s in range(0, int(T) + 1, 5):
        x = int(s / T * (W - 10)) + 5
        d.text((x, y0 + LH - 26), f'{s}s', fill=(150, 150, 150))
im.save(out)
print(out)
