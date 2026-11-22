# python tools/energy_probe.py <shot-id | startF-endF> [<shot-id> ...] [--profile calm|balanced|high] [--keep]
# Quick energy check of ONE beat (or a frame range) without a full draft: renders only that range as a draft
# (node tools/render.mjs --draft --from --to) and measures it on the SAME 160×90 grey proxy @30 fps that
# tools/motion.py gates on — per-beat mean vs the profile floor (high 1.2 / balanced 0.8 / calm 0.4), near-still %,
# longest still run, and the mean per 0.5 s so you can see WHERE the beat is dead.
# Why (cold test D): the energy gate cost five full drafts (~10 min each) because nothing showed, before a full
# render, how little a type entry moves the proxy. A 2 s probe took 36 s on a DOM-heavy film.
#   python tools/energy_probe.py d4                 # the beat d4 from out/beats.json (re-exported first)
#   python tools/energy_probe.py d3 d4 --keep       # several beats, one render each; keep out/probe_*.mp4
#   python tools/energy_probe.py 1500-1620          # any inclusive frame range (60 fps film frames)
# Profile: --profile, else docs/STYLE.md "Profile: <…>", else balanced. The numbers match a full-film motion.py run
# to within a few hundredths (same metric; only the first frame of the range has no previous frame to diff).
import json, os, re, subprocess, sys, time

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except Exception:
    pass
import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from motion import FPS_PROXY, PROFILES, frame_diffs, longest_run  # same proxy, same floors

argv = sys.argv[1:]
KEEP = '--keep' in argv
prof_name = argv[argv.index('--profile') + 1] if '--profile' in argv else None
targets = [a for i, a in enumerate(argv) if not a.startswith('--') and not (i > 0 and argv[i - 1] == '--profile')]
if not targets:
    raise SystemExit(__doc__ or 'usage: python tools/energy_probe.py <shot-id | startF-endF> [...] [--profile P] [--keep]')
if not prof_name:
    try:
        m = re.search(r'Profile:\s*\**\s*(calm|balanced|high)', open('docs/STYLE.md', encoding='utf-8').read(), re.I)
        prof_name = m.group(1).lower() if m else 'balanced'
    except OSError:
        prof_name = 'balanced'
if prof_name not in PROFILES:
    raise SystemExit(f'unknown profile {prof_name!r}; choices: {list(PROFILES)}')
floor = PROFILES[prof_name]['beat_floor']

subprocess.run(['node', 'tools/export-beats.mjs'], capture_output=True)
B = json.load(open('out/beats.json', encoding='utf-8')) if os.path.exists('out/beats.json') else {'fps': 60, 'beats': []}
FPS = B.get('fps', 60)
beats = {b['id']: b for b in B['beats']}
print(f'energy_probe · profile {prof_name} (beat floor {floor}) · proxy 160×90 grey @{FPS_PROXY} fps')

rc = 0
for tgt in targets:
    if tgt in beats:
        b = beats[tgt]
        a, e = int(round(b['start'] * FPS)), int(round(b['end'] * FPS)) - 1
        label, hold = tgt, bool(b.get('hold'))
    elif re.fullmatch(r'\d+-\d+', tgt):
        a, e = map(int, tgt.split('-'))
        label, hold = tgt, False
    else:
        print(f'  {tgt}: not a shot id in out/beats.json ({", ".join(beats) or "none"}) nor a startF-endF range')
        rc = 2
        continue
    out = f'out/probe_{label}.mp4'
    t0 = time.time()
    r = subprocess.run(['node', 'tools/render.mjs', out, '--draft', '--from', str(a), '--to', str(e)], capture_output=True, text=True, encoding='utf-8', errors='replace')
    if r.returncode != 0 or not os.path.exists(out):
        print(f'  {label}: render failed\n{(r.stderr or r.stdout)[-1500:]}')
        rc = 2
        continue
    d = frame_diffs(out)
    mean = float(d.mean()) if len(d) else 0.0
    near = float((d < 0.5).mean() * 100) if len(d) else 100.0
    run = longest_run(d < 0.5) / FPS_PROXY
    half = [round(float(d[i:i + FPS_PROXY // 2].mean()), 2) for i in range(0, len(d), FPS_PROXY // 2)]
    verdict = 'hold (floor not applied)' if hold else ('PASS' if mean >= floor else f'FAIL (< floor {floor})')
    if not hold and mean < floor:
        rc = 1
    print(f'  {label:<10} frames {a}–{e} ({(e - a + 1) / FPS:.2f} s) · mean {mean:.2f} · near-still {near:.1f}% · '
          f'longest still {run:.2f} s · {verdict} · render {time.time() - t0:.0f} s')
    print(f'             per 0.5 s: {" / ".join(str(v) for v in half)}')
    if not KEEP:
        os.remove(out)
print('A beat under its floor needs a STORY action the proxy can see (references/craft.md › 7 has measured sizes) —'
      ' never decoration added to move the number.')
sys.exit(rc)
