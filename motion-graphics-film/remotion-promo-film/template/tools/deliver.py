# python tools/deliver.py <final_pic.mp4> [poster seconds, e.g. 3.2,9.8,14.1] [--exact] [--entry S] [--settle S]
# python tools/deliver.py <delivered master.mp4> --posters-only [poster seconds] [--exact]   (re-pick posters only)
# Builds deliver/ from the FINAL picture (PNG frames, CRF 12 — never a draft):
#   master_1080p60.mp4  picture + mix (tools/mix.py), −16 LUFS, AAC 256k
#   X_1080p60.mp4       social copy: CRF 14 with a 20 Mbps cap (never a fixed bitrate). A busy film sits near the cap
#                       (≤ 2.5 MB per second); a dark/mostly static one stays small — the 42 s test-D film: 19 MB
#                       (SSIM Y 0.996 vs the master) where the old fixed 16 Mbps encode made 80 MB from a 28 MB master
#   720p30.mp4          light copy for phones/chat (files > 30 MB may not reach a phone viewer)
#   film.srt            subtitles from the measured word timings and the DISPLAY text (tools/srt.py)
#   poster_*.png        stills on COMPLETE, SETTLED frames (below)
#
# PROVISIONAL voice: if the narration the film is timed to is a registered stand-in (tools/temp_voice.py →
# audio/voice/PROVISIONAL.json, content hash) or there is no narration at all (placeholder timing), every video and
# the SRT get a _PROVISIONAL suffix, the MP4s carry a "PROVISIONAL" metadata comment, deliver/PROVISIONAL.txt says
# why, and the run ends "NOT FINAL". A delivery on the real voice removes deliver/PROVISIONAL.txt and lists any
# stale *_PROVISIONAL* files left from earlier runs (delete them by hand).
#
# POSTERS. "Low motion" is not "complete": in a type-on-voice film a half-typed line moves almost no pixels (cold
# test D: the old picker chose a half-typed lede and a half-typed answer, and no hook frame). A poster frame now has
# to be BOTH:
#   complete — after the beat's build has finished: the ONSET of the last word spoken inside the beat (on-screen
#              words are keyed to onsets, src/voice.generated.json) + the entry time (STYLE.motion.enterFrames from
#              src/style.ts, clamped 0.2–0.8 s, or --entry S);
#   settled  — inside a run of ≥ --settle S (default 0.3 s) proxy frames with no motion (160×90 grey @30 fps, the
#              tools/motion.py proxy; a frame is still when the max diff within ±0.1 s < 0.5); the middle of the
#              longest such run in the beat's complete window is used.
#   Default set (out/beats.json — deliver re-exports it when it can): ONE HOOK frame always (the first beat; a hook
#   over a moving ground may never settle, so it takes the calmest frame after its latest finished phrase), every
#   declared HOLD beat, and the 3 other beats with the longest complete+settled runs. Beats with no complete+settled
#   window are skipped (a beat whose words run right up to its cut has no finished poster frame). No beats.json:
#   25/50/75 % + end − 1 s, nudged. Seconds you pass are nudged FORWARD ≤ 1.5 s into a settled run; --exact uses them
#   as given. Always look at the posters: hook, a signature move, the product proof, the end card.
import glob, json, os, re, shutil, subprocess, sys

try:  # Windows cp1252 consoles: the prints below use → · ≈ — never crash mid-write on them
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import numpy as np

import provisional

argv = sys.argv[1:]
VALUE_FLAGS = ('--entry', '--settle')
args = [x for i, x in enumerate(argv) if not x.startswith('--') and not (i > 0 and argv[i - 1] in VALUE_FLAGS)]
def flag(k, d=None):
    return argv[argv.index(k) + 1] if k in argv and argv.index(k) + 1 < len(argv) else d
EXACT = '--exact' in argv
ONLY_POSTERS = '--posters-only' in argv
pic = args[0]
os.makedirs('deliver', exist_ok=True)
def run(a):
    r = subprocess.run(a, capture_output=True, text=True, encoding='utf-8', errors='replace', env={**os.environ, 'PYTHONIOENCODING': 'utf-8'})
    if r.returncode != 0:
        raise SystemExit(r.stderr[-2000:])
    return r

vs, vd = provisional.voice_state()
PROV = vs != 'final'
SUF = '_PROVISIONAL' if PROV else ''
META = ['-metadata', f'comment=PROVISIONAL — {vd}'] if PROV else []
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', pic], capture_output=True, text=True).stdout.strip())
if ONLY_POSTERS:
    M = pic  # an already delivered master: only the posters are (re)picked, nothing is re-mixed or re-encoded
else:
    if PROV:
        print(f'PROVISIONAL delivery — {vd}')
        open('deliver/PROVISIONAL.txt', 'w', encoding='utf-8').write(
            f'PROVISIONAL — NOT FINAL\nvoice: {vs} · {vd}\n'
            'The picture may be final; the narration is a stand-in (or missing). Swap in the real take (audio/voice/PROVISIONAL.txt), '
            're-time, re-render and re-run tools/deliver.py — the outputs then lose the _PROVISIONAL suffix.\n')
    else:
        if os.path.exists('deliver/PROVISIONAL.txt'):
            os.remove('deliver/PROVISIONAL.txt')
    M = f'deliver/master_1080p60{SUF}.mp4'
    print(run([sys.executable, 'tools/mix.py', pic, M]).stdout.strip())
    if PROV:  # stamp the master too (metadata only, streams copied)
        tmpM = M + '.tmp.mp4'
        run(['ffmpeg', '-v', 'error', '-y', '-i', M, '-map', '0', '-c', 'copy', *META, '-movflags', '+faststart', tmpM])
        os.replace(tmpM, M)
    # X copy: quality-targeted (CRF 14) with a bitrate CAP, never a fixed bitrate — a static film stays small
    run(['ffmpeg', '-v', 'error', '-y', '-i', M, '-c:v', 'libx264', '-preset', 'slow', '-tune', 'animation', '-crf', '14', '-maxrate', '20M', '-bufsize', '32M', '-profile:v', 'high', '-pix_fmt', 'yuv420p', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'copy', *META, '-movflags', '+faststart', f'deliver/X_1080p60{SUF}.mp4'])
    run(['ffmpeg', '-v', 'error', '-y', '-i', M, '-vf', 'fps=30,scale=1280:720:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '160k', *META, '-movflags', '+faststart', f'deliver/720p30{SUF}.mp4'])
    run([sys.executable, 'tools/srt.py', f'deliver/film{SUF}.srt'])

# ── posters on COMPLETE, SETTLED frames (see the header)
FPSP = 30
STILL = 0.5
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', M, '-vf', f'fps={FPSP},scale=160:90,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 90, 160).astype(np.float32)
d = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)) if len(fr) > 1 else np.zeros(1)
d = np.concatenate([[d[0]], d])  # d[i] = change INTO frame i
k = 3  # ±0.1 s
motion = np.array([d[max(0, i - k):i + k + 1].max() for i in range(len(d))])
still = motion < STILL
NS = max(1, int(round(float(flag('--settle', '0.3')) * FPSP)))


def entry_seconds():
    if flag('--entry'):
        return float(flag('--entry'))
    try:  # the film's STYLE is declared after NEUTRAL in src/style.ts → the LAST enterFrames is the film's
        hits = re.findall(r'enterFrames:\s*(\d+)', open('src/style.ts', encoding='utf-8').read())
        return min(0.8, max(0.2, int(hits[-1]) / 60)) if hits else 0.3
    except OSError:
        return 0.3


ENTRY = entry_seconds()
WORDS = []  # (onset, end) of every spoken word, film seconds
if os.path.exists('src/voice.generated.json'):
    for l in json.load(open('src/voice.generated.json', encoding='utf-8')).get('lines', []):
        WORDS += list(zip(l.get('words', []), l.get('ends', [])))
WORDS.sort()


def idx(t):
    return min(len(motion) - 1, max(0, int(round(t * FPSP))))


def settled_run(a, b):
    """longest still run inside [a, b] s → (middle second, run seconds) or None"""
    i0, i1 = idx(a), idx(b)
    best, cur, bi = 0, None, None
    for i in range(i0, i1 + 1):
        if still[i]:
            cur = i if cur is None else cur
            if i - cur + 1 >= best:  # ties → the later run (more of the beat has landed)
                best, bi = i - cur + 1, cur
        else:
            cur = None
    return ((bi + best // 2) / FPSP, best / FPSP) if best else None


def calmest(a, b):
    i0, i1 = idx(a), idx(b)
    return (i0 + int(np.argmin(motion[i0:i1 + 1]))) / FPSP if i1 >= i0 else a


def beat_words(b):
    return [w for w in WORDS if b['start'] <= w[0] < b['end']]


def complete_window(b):
    ws_ = beat_words(b)
    # on-screen words are keyed to their ONSETS (ws()), so the build is complete one entry after the last onset
    done = (max(o for o, _ in ws_) + ENTRY) if ws_ else b['start'] + 0.4 * (b['end'] - b['start'])
    return done, min(b['end'], dur) - 0.1


def pick_beat(b):
    """(seconds, settled run s, note) for a beat, or None when it has no complete+settled frame"""
    a, e = complete_window(b)
    if e - a >= NS / FPSP:
        r = settled_run(a, e)
        if r and r[1] >= NS / FPSP:
            return round(r[0], 2), r[1], f'complete + settled {r[1]:.2f} s'
    return None


def pick_hook(b):
    got = pick_beat(b)
    if got:
        return got
    ws_ = beat_words(b)
    # the latest landed word: word j fully entered (onset + entry), word j+1 not yet started (a moving ground may never
    # settle, so the calmest frame of that span is taken)
    for j in range(len(ws_) - 1, -1, -1):
        a = ws_[j][0] + ENTRY
        e = (ws_[j + 1][0] - 0.05) if j + 1 < len(ws_) else min(b['end'], dur) - 0.1
        if e - a >= 0.15:
            t = calmest(a, e)
            return round(t, 2), 0.0, f'after word {j + 1}/{len(ws_)} landed, calmest frame (a moving hook ground never settles)'
    a, e = b['start'] + 0.4 * (b['end'] - b['start']), min(b['end'], dur) - 0.1
    return round(calmest(a, e), 2), 0.0, 'calmest frame of its later part — check it'


def nudge(t):
    """forward ≤ 1.5 s into a still run of ≥ NS frames (0.1 s inside it); none → keep t (a later 'calm' frame can be
    in the next shot — a hook over a moving ground never settles)"""
    i0 = idx(t)
    i1 = min(len(motion) - 1, i0 + int(1.5 * FPSP))
    n = 0
    for i in range(i0, min(len(motion), i1 + NS)):
        n = n + 1 if still[i] else 0
        if n >= NS:
            return min(i - NS + 4, i) / FPSP, 'settled'
    return t, 'kept (no settled run within 1.5 s — check it)'


picks = []  # (seconds, note)
if args[1:]:
    for x in args[1].split(','):
        t = float(x)
        if EXACT:
            picks.append((t, 'given, exact'))
        else:
            t2, how = nudge(t)
            picks.append((t2, f'given {t:.2f} s → {how}'))
    src_note = 'given' + (', exact' if EXACT else ', nudged into settled runs')
else:
    if shutil.which('node') and os.path.exists('tools/export-beats.mjs'):
        subprocess.run(['node', 'tools/export-beats.mjs'], capture_output=True)
    src_note = ''
    if os.path.exists('out/beats.json'):
        B = sorted(json.load(open('out/beats.json', encoding='utf-8'))['beats'], key=lambda b: b['start'])
        hook = B[0]
        t, _, note = pick_hook(hook)
        picks.append((t, f'{hook["id"]} (hook) · {note}'))
        cand, skipped = [], []
        for b in B[1:]:
            got = pick_beat(b)
            if b.get('hold'):
                if got:
                    picks.append((got[0], f'{b["id"]} (hold) · {got[2]}'))
                else:
                    a, e = complete_window(b)
                    picks.append((round(calmest(min(a, e), e), 2), f'{b["id"]} (hold) · no settled run after its entry — check it'))
            elif got:
                cand.append((got[1], b, got))
            else:
                skipped.append(b['id'])
        for _, b, got in sorted(cand, key=lambda c: c[0], reverse=True)[:3]:
            picks.append((got[0], f'{b["id"]} · {got[2]}'))
        src_note = (f'beats.json: hook + holds + up to 3 beats with the longest complete+settled runs · entry {ENTRY:.2f} s'
                    f' · settle ≥ {NS / FPSP:.2f} s' + (f' · no finished+settled frame in: {", ".join(skipped)}' if skipped else ''))
    if not picks:
        for t in (dur * 0.25, dur * 0.5, dur * 0.75, dur - 1.0):
            t2, how = nudge(t)
            picks.append((t2, f'{t:.2f} s → {how}'))
        src_note = '25/50/75 % + end − 1 s (no out/beats.json)'
picks.sort()
print(f'posters ({src_note}):')
for n in glob.glob('deliver/poster_*.png'):
    os.remove(n)
for i, (t, note) in enumerate(picks):
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t:.3f}', '-i', M, '-frames:v', '1', f'deliver/poster_{i + 1}_{t:.1f}s.png'])
    print(f'   poster_{i + 1}  {t:6.2f} s  motion {motion[idx(t)]:.2f}  {note}')
if not ONLY_POSTERS:
    for f in sorted(os.listdir('deliver')):
        print(f'{f:40s} {os.path.getsize(os.path.join("deliver", f)) / 1e6:8.2f} MB')
    if PROV:
        print('\nNOT FINAL — PROVISIONAL voice. See deliver/PROVISIONAL.txt.')
    else:
        stale = sorted(glob.glob('deliver/*_PROVISIONAL*'))
        if stale:
            print('\nstale provisional files from an earlier run (delete them): ' + ', '.join(stale))
