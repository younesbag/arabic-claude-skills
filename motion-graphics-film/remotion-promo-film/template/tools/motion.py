# Reference mode (unchanged):  python tools/motion.py <a.mp4> [b.mp4 ...] [--persec N]
#   Frame-to-frame motion on a 160×90 grey proxy at 30 fps: median and mean abs-diff, share of near-still frames
#   (diff < 0.5), hard cuts (ffmpeg scene score > 0.2); --persec N adds the mean diff for each of the first N seconds.
#   Targets vs the reference: near-still within ±3 points; mean ≥ reference; the hook's per-second curve close to the
#   reference's. Caveat (paid): camera moves over a smooth stage barely register — lighting ramps, content changes,
#   surging fields and dives do. Don't chase the number with decoration; use it to find dead seconds.
#
# Single-film mode (no reference needed):
#   python tools/motion.py <film.mp4> --profile calm|balanced|high [--beats out/beats.json] [--persec 7] [--json out/motion.json]
#   Same metric definitions/functions as reference mode (same 160×90@30fps proxy, same near-still<0.5 threshold,
#   same per-second averaging) so numbers stay comparable across modes. Profile targets (used as gates for
#   "high"; shown as INFO context for "balanced"/"calm" — see GATING below):
#     high      near-still 15-28%  mean >=3.5  median >=1.3  hook s0-5 max >=7.0  min >=1.0  hook s0-4 avg >=2.3  longest still run <=1.5s
#     balanced  near-still 22-38%  mean 2.2-5.0 median >=0.8 hook s0-5 max >=4.5  min >=0.8  hook s0-4 avg >=1.5  longest still run <=1.5s  [ESTIMATE]
#     calm      near-still 30-55%  mean 0.9-3.0 median >=0.4 hook s0-5 max >=2.0  min >=0.5  hook s0-4 avg >=0.8  longest still run <=2.5s  [ESTIMATE]
#   "high" is calibrated on two measured films (a reference ad: near-still 23.0%, mean 3.70, median 1.83,
#   per-second 0-5 3.4/1.1/3.3/3.0/7.1/11.7; a reviewed film: 24.2%, 4.08, 1.35, 2.5/2.0/2.7/2.8/2.8/8.4, hook
#   s0-4 avg 2.56 — a real promo master reviewed 2026-09-25, which PASSed hook s0-4 avg at 2.56 >= 2.3).
#
#   GATING (added 2026-09-25, second round of production testing): pixel motion depends heavily on style, not just
#   quality — a snap-and-hold Swiss film (skilltest-A, "loop-keeper" cadence style, declared balanced) was judged
#   ABOVE the "high" calibration film yet measured near-still ≈65% (its moves are short, small-area type masks
#   followed by legible holds); a flat-vector explainer (skilltest-B, declared balanced) measured near-still 29.3%,
#   mean 1.88, median 0.64 on its master — both would FAIL the "balanced" ranges above despite being good films.
#   So: for --profile high, near-still %/mean/median/hook max/hook min/hook s0-4 avg stay hard PASS/FAIL gates
#   exactly as before (that profile is independently calibrated on real films). For --profile balanced or calm,
#   those same six rows are printed as INFO only — value + the target band for context + a note citing whichever
#   of the two measured reference points above applies to that metric — and do NOT affect the overall PASS/FAIL
#   or get added to `fails`. Rows that stay a hard gate for EVERY profile (including balanced/calm): the longest
#   still run outside holds (below), and — when --beats is given — every non-hold beat's mean >= the profile
#   floor. Energy ordering stays a WARN (never a FAIL) for every profile. The JSON output's `rows` object marks
#   `"gated": true/false` per metric so a downstream reader never has to guess which numbers were enforced.
#   "hook s0-4 avg" is the mean of the first 5 per-second values (seconds 0,1,2,3,4) — a steadier read on the
#   opening than "hook s0-5 max/min" (which is just the single loudest/quietest second of the first 6), added
#   2026-09-25 because a judge found max/min alone let a hook with one busy second and four dead ones pass.
#
#   Beats mode (--beats out/beats.json): {"fps": 60, "beats": [{"id","start","end","energy","hold"}, ...]} in seconds.
#   Per beat: mean, near-still %, longest still run. Checks: every non-hold beat's mean >= the profile floor
#   (high 1.2 / balanced 0.8 / calm 0.4) — this is a hard gate for every profile, per GATING above; energy
#   ordering avg(energy 3) > avg(energy 2) > avg(energy 1) is a WARN, not a FAIL, if violated. Frames inside a
#   hold beat are excluded from the "longest still run" check (holds are allowed to sit still; only non-hold dead
#   time counts against the film).
#   Without --beats, the last END_CARD_HOLD_S (4.5s) of the film is treated as an implicit declared hold for the
#   same "longest still run" check — added 2026-09-25 after a judge flagged a real promo master's 3.17s
#   end-card run as a FAIL: an end card is SUPPOSED to sit still, and beats.json (built from the film's cut list)
#   isn't always available when checking a raw render. With --beats given, that beat map is authoritative instead
#   and this implicit hold is not applied (an explicit hold beat covering the end card does the same job).
#   --json writes every computed number, plus a `rows` object per metric with {value, target, gated, pass}.
import json, os, re, subprocess, sys
import numpy as np

FPS_PROXY = 30
# implicit end-card hold applied to "longest still run" when --beats is not given (see header note)
END_CARD_HOLD_S = 4.5

# Reference points for the six style-dependent rows, printed as context when they run as INFO (balanced/calm) —
# see the GATING note above. Only near-still % has two measured points; the rest have one (the flat-vector film).
REF_NOTES = {
    'near_still_pct': 'ref (masters, independent judge): snap-and-hold Swiss film 65.3% · flat-vector explainer 29.3% — both judged above the calibration film',
    'mean': 'ref: snap-and-hold Swiss film 1.76 · flat-vector explainer 1.88',
    'median': 'ref: snap-and-hold Swiss film 0.25 · flat-vector explainer 0.64',
    'hook_max': 'ref: flat-vector explainer draft ~3.5',
    'hook_min': 'ref: not separately measured on either reference film',
    'hook_avg': 'ref: not separately measured on either reference film',
}

PROFILES = {
    'high': {
        'near_still_pct': (15, 28), 'mean': (3.5, None), 'median': (1.3, None),
        'hook_max': (7.0, None), 'hook_min': (1.0, None), 'hook_avg': (2.3, None), 'still_run_s': (None, 1.5),
        'beat_floor': 1.2, 'estimate': False,
    },
    'balanced': {
        'near_still_pct': (22, 38), 'mean': (2.2, 5.0), 'median': (0.8, None),
        'hook_max': (4.5, None), 'hook_min': (0.8, None), 'hook_avg': (1.5, None), 'still_run_s': (None, 1.5),
        'beat_floor': 0.8, 'estimate': True,
    },
    'calm': {
        'near_still_pct': (30, 55), 'mean': (0.9, 3.0), 'median': (0.4, None),
        'hook_max': (2.0, None), 'hook_min': (0.5, None), 'hook_avg': (0.8, None), 'still_run_s': (None, 2.5),
        'beat_floor': 0.4, 'estimate': True,
    },
}


def frame_diffs(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', 'fps=30,scale=160:90,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
    return np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))


def hard_cuts(path):
    log = subprocess.run(['ffmpeg', '-i', path, '-vf', "select='gt(scene,0.2)',showinfo", '-an', '-f', 'null', '-'], capture_output=True, text=True).stderr
    return [round(float(x), 2) for x in re.findall(r'pts_time:([0-9.]+)', log)]


def persec_series(d, n):
    return [round(float(d[i * 30:(i + 1) * 30].mean()), 1) for i in range(n)] if n else []


def stats(path, persec):
    d = frame_diffs(path)
    cuts = hard_cuts(path)
    ps = persec_series(d, persec)
    return d, cuts, ps


def longest_run(mask):
    best = cur = 0
    for v in mask:
        if v:
            cur += 1
            best = max(best, cur)
        else:
            cur = 0
    return best


def eval_profile(path, name, persec_req, beats_path, json_path):
    prof = PROFILES[name]
    gate_soft_rows = (name == 'high')
    n_persec = max(persec_req or 0, 6)
    d = frame_diffs(path)
    ps = persec_series(d, n_persec)
    near_still_pct = float((d < 0.5).mean() * 100)
    mean_v = float(d.mean())
    median_v = float(np.median(d))
    hook = ps[:6]
    hook_max, hook_min = max(hook), min(hook)
    hook_avg = float(np.mean(ps[:5]))

    hold_mask = np.zeros(len(d), dtype=bool)
    beats_data = None
    still_run_label = 'longest still run (s)'
    if beats_path:
        beats_data = json.load(open(beats_path, encoding='utf-8'))
        for b in beats_data['beats']:
            if b.get('hold'):
                i0 = int(round(b['start'] * FPS_PROXY))
                i1 = min(int(round(b['end'] * FPS_PROXY)), len(d))
                hold_mask[i0:i1] = True
        still_run_label += ' outside holds'
    else:
        # no beat map given — treat the trailing END_CARD_HOLD_S as an implicit declared hold (see header note)
        i0 = max(0, len(d) - int(round(END_CARD_HOLD_S * FPS_PROXY)))
        hold_mask[i0:] = True
        still_run_label += f' outside implicit end-card hold (last {END_CARD_HOLD_S}s)'
    still_run_s = longest_run((d < 0.5) & (~hold_mask)) / FPS_PROXY

    fails, warns = [], []
    rows = {}

    def rng_str(lo, hi):
        return f'{lo}-{hi}' if (lo is not None and hi is not None) else (f'>={lo}' if hi is None else f'<={hi}')

    def rep(label, key, value, lo, hi, gated):
        ok = (lo is None or value >= lo) and (hi is None or value <= hi)
        rng = rng_str(lo, hi)
        if gated:
            if not ok:
                fails.append(label)
            tag = '  [estimate]' if prof['estimate'] else ''
            print(f'  {label:<26} {value:>7.2f}  target {rng:<10} {"PASS" if ok else "FAIL"}{tag}')
            rows[key] = {'value': value, 'target': rng, 'gated': True, 'pass': ok}
        else:
            note = REF_NOTES.get(key, '')
            print(f'  {label:<26} {value:>7.2f}  target {rng:<10} INFO (not gated)' + (f'  [{note}]' if note else ''))
            rows[key] = {'value': value, 'target': rng, 'gated': False, 'pass': None}

    print(f'{path}')
    print(f'profile: {name}' + ('  — ESTIMATE, not independently measured (only "high" is calibrated on real films)' if prof['estimate'] else ''))
    if not gate_soft_rows:
        print('  note: near-still %/mean/median/hook rows below are INFO only for this profile — pixel motion')
        print('        varies by style (a snap-and-hold film measured 65% near-still, a flat-vector film 29%,')
        print('        both judged as good films) — only "high" gates on these; see motion.py header for detail.')
    rep('near-still %', 'near_still_pct', near_still_pct, *prof['near_still_pct'], gate_soft_rows)
    rep('mean', 'mean', mean_v, *prof['mean'], gate_soft_rows)
    rep('median', 'median', median_v, *prof['median'], gate_soft_rows)
    rep('hook s0-5 max', 'hook_max', hook_max, *prof['hook_max'], gate_soft_rows)
    rep('hook s0-5 min', 'hook_min', hook_min, *prof['hook_min'], gate_soft_rows)
    rep('hook s0-4 avg', 'hook_avg', hook_avg, *prof['hook_avg'], gate_soft_rows)
    rep(still_run_label, 'still_run_s', still_run_s, *prof['still_run_s'], True)  # hard gate for every profile
    print('  per second:', ' / '.join(f'{v}' for v in ps))

    report = {
        'file': path, 'profile': name, 'estimate': prof['estimate'],
        'near_still_pct': near_still_pct, 'mean': mean_v, 'median': median_v,
        'hook_max': hook_max, 'hook_min': hook_min, 'hook_avg': hook_avg, 'still_run_s': still_run_s,
        'still_run_used_implicit_end_card_hold': beats_data is None,
        'per_second': ps, 'fails': list(fails), 'rows': rows,
    }

    if beats_data:
        beat_report = eval_beats(d, prof, beats_data)
        report['beats'] = beat_report
        fails += beat_report['fails']
        warns += beat_report['warns']

    print(('PASS' if not fails else f'FAIL ({len(fails)}): ' + '; '.join(fails)) + (f'  WARN: {"; ".join(warns)}' if warns else ''))
    report['warns'] = warns
    if json_path:
        d_ = os.path.dirname(json_path)
        if d_:
            os.makedirs(d_, exist_ok=True)
        json.dump(report, open(json_path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(f'wrote {json_path}')
    return 0 if not fails else 1


def eval_beats(d, prof, beats_data):
    fails, warns, per_beat = [], [], []
    for b in beats_data['beats']:
        i0 = int(round(b['start'] * FPS_PROXY))
        i1 = min(int(round(b['end'] * FPS_PROXY)), len(d))
        seg = d[i0:i1]
        if len(seg) == 0:
            continue
        m = float(seg.mean())
        nsp = float((seg < 0.5).mean() * 100)
        run = longest_run(seg < 0.5) / FPS_PROXY
        hold = bool(b.get('hold'))
        ok = None
        if not hold:
            ok = m >= prof['beat_floor']
            if not ok:
                fails.append(f"beat {b['id']} mean {m:.2f} < floor {prof['beat_floor']}")
        per_beat.append({'id': b['id'], 'energy': b.get('energy'), 'hold': hold, 'mean': m, 'near_still_pct': nsp, 'longest_still_run_s': run, 'gated': not hold, 'pass': ok})
        tag = '' if ok is None else ('  PASS' if ok else f"  FAIL (< floor {prof['beat_floor']})")
        print(f"  beat {b['id']:<10} energy={b.get('energy')} hold={hold}  mean {m:5.2f}  near-still {nsp:5.1f}%  still-run {run:.2f}s{tag}")

    energies = {}
    for pb in per_beat:
        e = pb['energy']
        if e is None:
            continue
        energies.setdefault(e, []).append(pb['mean'])
    avgs = {e: sum(v) / len(v) for e, v in energies.items()}
    if all(k in avgs for k in (1, 2, 3)):
        if not (avgs[3] > avgs[2] > avgs[1]):
            msg = f'energy ordering violated: e1={avgs[1]:.2f} e2={avgs[2]:.2f} e3={avgs[3]:.2f} (expected e3>e2>e1)'
            warns.append(msg)
            print(f'  WARN: {msg}')
    return {'per_beat': per_beat, 'energy_avgs': avgs, 'fails': fails, 'warns': warns}


def main():
    argv = sys.argv[1:]
    FLAGS = {'--persec', '--profile', '--beats', '--json'}
    flags, pos, i = {}, [], 0
    while i < len(argv):
        a = argv[i]
        if a in FLAGS and i + 1 < len(argv):
            flags[a] = argv[i + 1]
            i += 2
        else:
            pos.append(a)
            i += 1

    profile = flags.get('--profile')
    persec = int(flags['--persec']) if '--persec' in flags else 0

    if profile:
        if profile not in PROFILES:
            print(f'unknown profile {profile!r}; choices: {list(PROFILES)}')
            sys.exit(2)
        if len(pos) != 1:
            print('single-film mode takes exactly one video path')
            sys.exit(2)
        sys.exit(eval_profile(pos[0], profile, persec, flags.get('--beats'), flags.get('--json')))
    else:
        for p in pos:
            d, cuts, ps = stats(p, persec)
            print(f'{p}: median {np.median(d):.2f} · mean {d.mean():.2f} · near-still {(d < 0.5).mean() * 100:.1f}% · hard cuts {len(cuts)} {cuts[:12]} · {len(d) + 1} frames@30')
            if ps:
                print('   per second:', ' / '.join(f'{v}' for v in ps))


if __name__ == '__main__':
    main()
