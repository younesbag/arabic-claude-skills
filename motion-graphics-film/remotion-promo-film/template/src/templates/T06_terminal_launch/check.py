#!/usr/bin/env python3
"""T06 acceptance checks that tools/signature.py does not measure (TEMPLATE_PLAN §b T06 "Acceptance"):
typing cadence (22.5 ± 1 units/s, 3 on / 1 off), snap zoom ×1.5 ± 0.05 in 16 ± 2 f, whip ×3.6 in 10 ± 2 f, ≥ 5
hinges within ±1.1 f of a beat, ≥ 4 transition families, mean luma ≤ 30, ≥ 2 hard silences of 250–400 ms each
ending on a declared reveal, the final fade length — plus the signature.py targets when its JSON is given.

  python src/templates/T06_terminal_launch/check.py --beats out/t06_beats.json --video out/t06.mp4 \
         --signature out/t06_signature.json --targets src/templates/T06_terminal_launch/targets.json
"""
import argparse
import json
import subprocess
import sys

import numpy as np

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

ap = argparse.ArgumentParser()
ap.add_argument('--beats', required=True)
ap.add_argument('--video')
ap.add_argument('--signature')
ap.add_argument('--targets', required=True)
ap.add_argument('--out')
a = ap.parse_args()
B = json.load(open(a.beats, encoding='utf-8'))
TG = json.load(open(a.targets, encoding='utf-8'))
T = TG['_t06']
fps = B['fps']
rows = []


def check(name, value, ok, target):
    rows.append({'check': name, 'value': value, 'target': target, 'pass': bool(ok)})


# hinges
bpm = B['grid']['bpm']
off = B['grid'].get('offsetF', 0)
per = 60 * fps / bpm
errs = [abs(h['f'] - (off + round((h['f'] - off) / per) * per)) for h in B['hinges']]
n_ok = sum(e <= T['hinge_tol_f'] for e in errs)
check('hinges within ±1.1 f of a beat', f'{n_ok}/{len(errs)} (max {max(errs):.2f} f)', n_ok >= T['hinges_on_beat_min'] and n_ok == len(errs), f">= {T['hinges_on_beat_min']}, all")

# typing cadence (Latin captions only: word-mode Arabic is 1 word / 8 f by design)
gaps = []
for c in B['typing']:
    if c['word']:
        continue
    for arr in (c['appear'], c['appear2']):
        g = np.diff(arr)
        gaps += [int(x) for x in g if x <= 4]  # pauses after sentence ends are excluded
if gaps:
    cps = 60 * len(gaps) / sum(gaps)
    k = fps // 30
    # the pattern: runs of (2k, 2k, 4k·… ) — every third inter-unit gap is the 1-frame (@30) hold
    pattern = sum(1 for x in gaps if x == k) / len(gaps)
    check('typing cadence (units/s)', round(cps, 2), T['typing_cps'][0] <= cps <= T['typing_cps'][1], T['typing_cps'])
    check('3-on/1-off pattern (share of 1-frame@30 gaps ≈ 0.67)', round(pattern, 3), 0.6 <= pattern <= 0.72, '0.60–0.72')

# snap / whip from the declared camera tracks
for tr in B['tracks']:
    v = np.array(tr['values'])
    a0 = tr['at'] - tr['f0']
    fin = v[-1] if 'snap' in tr['id'] else v.max()
    reach = int(np.argmax(v >= tr['to'] * 0.995)) - a0
    if 'snap' in tr['id']:
        check('snap zoom factor', round(float(v[a0 + reach]), 3), T['snap_factor'][0] <= v[a0 + reach] <= T['snap_factor'][1], T['snap_factor'])
        check('snap zoom frames', reach, T['snap_frames'][0] <= reach <= T['snap_frames'][1], T['snap_frames'])
    if 'whip' in tr['id']:
        check('whip zoom factor', round(float(fin), 3), T['whip_factor'][0] <= fin <= T['whip_factor'][1], T['whip_factor'])
        check('whip zoom frames', reach, T['whip_frames'][0] <= reach <= T['whip_frames'][1], T['whip_frames'])
        # accelerating: the last frame moves more than the first half together
        d = np.diff(np.log(v[a0:a0 + reach + 1]))
        check('whip accelerates (last-frame share of travel)', round(float(d[-1] / d.sum()), 2), d[-1] / d.sum() > 0.3, '> 0.3')

# transition families
FAM = {'crt': 'crt line', 'decode': 'glyph decode', 'pixel': 'pixel teleport', 'glitch': 'rgb/matrix glitch', 'whip': 'whip zoom', 'morph': 'whip zoom', 'zoomFade': 'zoom fade'}
fams = sorted({FAM.get(t['kind'], t['kind']) for t in B['transitions']})
check('transition families', f'{len(fams)}: {", ".join(fams)}', len(fams) >= T['transition_families_min'], f">= {T['transition_families_min']}")

if a.video:
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-vf', 'scale=320:180:flags=area,format=gray', '-vsync', '0', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    G = np.frombuffer(raw, np.uint8).reshape(-1, 180, 320).astype(np.float32)
    luma = G.mean(axis=(1, 2))
    check('mean luma', round(float(luma.mean()), 1), luma.mean() <= T['mean_luma_max'], f"<= {T['mean_luma_max']}")
    # final fade: a cubic-in fade of D frames drops 10 % → 90 % between q = 0.464 and 0.965, i.e. over 0.501·D
    tail = luma[-150:]
    ref = np.median(luma[-240:-150])
    t10 = next((i for i in range(len(tail)) if tail[i] < ref * 0.9 and all(tail[j] <= tail[j - 1] + 0.3 for j in range(i + 1, len(tail)))), None)
    t90 = next((i for i in range(len(tail)) if tail[i] < ref * 0.1), None)
    fade = round((t90 - t10) / 0.501) if t10 is not None and t90 is not None else 0
    check('final fade length (frames)', fade, T['fade_frames'][0] <= fade <= T['fade_frames'][1], T['fade_frames'])
    # hard silences in the film's audio
    pcm = subprocess.run(['ffmpeg', '-v', 'error', '-i', a.video, '-ac', '1', '-ar', '48000', '-f', 'f32le', '-'], capture_output=True).stdout
    y = np.frombuffer(pcm, np.float32)
    if len(y):
        w = 480
        rms = np.sqrt(np.convolve(y ** 2, np.ones(w) / w, 'same')[::w] + 1e-20)
        db = 20 * np.log10(rms)
        quiet = db < -60
        runs = []
        i = int(1.0 * 100)
        while i < len(quiet):
            if quiet[i]:
                j = i
                while j < len(quiet) and quiet[j]:
                    j += 1
                runs.append((i / 100, j / 100))
                i = j
            else:
                i += 1
        end_s = len(y) / 48000
        runs = [r for r in runs if r[1] < end_s - 0.2]
        reveals = [h['f'] / fps for h in B['hinges'] if h['kind'] in ('reveal', 'glitch')]
        good = [r for r in runs if T['silence_ms'][0] <= (r[1] - r[0]) * 1000 <= T['silence_ms'][1] and any(abs(r[1] - t) <= 2 / fps + 0.011 for t in reveals)]
        check('hard silences 250–400 ms ending on a reveal', f'{len(good)} of {len(runs)} quiet runs: ' + ', '.join(f'{r[0]:.2f}–{r[1]:.2f}s ({(r[1]-r[0])*1000:.0f} ms)' for r in runs), len(good) >= T['silences_min'], f">= {T['silences_min']}")

if a.signature:
    S = json.load(open(a.signature, encoding='utf-8'))
    for c in S.get('checks', []):
        rows.append({'check': f"signature · {c['metric']}", 'value': c['value'], 'target': f"{c['min']}..{c['max']}", 'pass': c['pass']})

w = max(len(r['check']) for r in rows)
for r in rows:
    print(f"{'PASS' if r['pass'] else 'FAIL'}  {r['check']:<{w}}  {r['value']}   [{r['target']}]")
ok = all(r['pass'] for r in rows)
print('\nT06 acceptance (numeric):', 'PASS' if ok else 'FAIL')
if a.out:
    json.dump({'pass': ok, 'checks': rows}, open(a.out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
