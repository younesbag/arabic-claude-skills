# python tools/ref_analyze.py <reference.mp4> [outDir=reference/analysis]
# One-shot reference study: format, loudness (EBU R128), motion stats + the first 10 s per second, hard-cut times,
# 2 fps contact sheets, and a still run list (≥ 0.5 s under diff 0.5). Write the findings into docs/REFERENCE.md:
# shot count & average shot length, how the hook changes idea (every ~0.6 s in the proven reference), transition
# types (carry / whip / cut-on-drop), type weights and sizes, palette roles, audio (VO? music? SFX density),
# end-card hold. Imitate the LANGUAGE (rhythm, motion, composition, sound–picture relation), never its assets,
# logos, claims or music.
import json, os, re, subprocess, sys
import numpy as np

ref = sys.argv[1]
out = sys.argv[2] if len(sys.argv) > 2 else 'reference/analysis'
os.makedirs(out, exist_ok=True)
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_type,width,height,r_frame_rate:format=duration', '-of', 'json', ref], capture_output=True, text=True).stdout)
print('format:', pr)
eb = subprocess.run(['ffmpeg', '-hide_banner', '-i', ref, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True, text=True).stderr
tail = eb[eb.rfind('Summary'):] if 'Summary' in eb else ''
print('loudness:', ' '.join(re.findall(r'(I:\s+-?[0-9.]+ LUFS|LRA:\s+[0-9.]+ LU|Peak:\s+-?[0-9.]+ dBFS)', tail)) or 'no audio')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', ref, '-vf', 'fps=30,scale=160:90,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
print(f'motion: median {np.median(d):.2f} · mean {d.mean():.2f} · near-still {(d < 0.5).mean() * 100:.1f}%')
print('first 10 s per second:', ' / '.join(f'{d[i * 30:(i + 1) * 30].mean():.1f}' for i in range(10)))
still, i = [], 0
while i < len(d):
    if d[i] < 0.5:
        j = i
        while j < len(d) and d[j] < 0.5: j += 1
        if j - i >= 15: still.append((round(i / 30, 2), round(j / 30, 2)))
        i = j
    else: i += 1
print('still runs ≥ 0.5 s:', still)
log = subprocess.run(['ffmpeg', '-i', ref, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
print('hard cuts at:', [round(float(x), 2) for x in re.findall(r'pts_time:([0-9.]+)', log)])
subprocess.run([sys.executable, os.path.join(os.path.dirname(__file__), 'contact.py'), ref, os.path.join(out, 'sheet'), '2'], check=True)
print('→ read every sheet in', out, 'and write docs/REFERENCE.md')
