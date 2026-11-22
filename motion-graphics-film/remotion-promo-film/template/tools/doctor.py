# python tools/doctor.py [--fill-brief] — environment check before starting (Windows/macOS/Linux)
# Node + npm, ffmpeg (with the rubberband filter for voice repair), Python packages, fonts, node_modules,
# free disk space on the project's drive (plus a NOTE when Remotion's first render will still download Chrome Headless
# Shell, ≈113 MB). Everything gates READY except free disk space, which only WARNs
# (added 2026-09-25 after a second production ran a Windows C: drive down to ~2.4 GB mid-project — renders
# didn't fail outright but every fresh render/draft risked an out-of-space write mid-encode; a project on a
# near-full drive should still be able to run doctor.py and get a clear heads-up without doctor blocking it
# outright, since disk space can be freed in seconds and isn't a missing tool/dependency).
#
# VOICE ROUTE (added 2026-09-26, cold test C: every ElevenLabs generation call failed in-session after the whole
# script was written). Advisory — PASS or WARN with the next action, never blocks READY:
#   - ELEVENLABS_API_KEY in the environment or in ./.env → a FREE call (GET /v1/user/subscription, no credits) checks
#     the key and prints the remaining characters against this script × 4 takes (≈1,000–1,500 chars per take for a
#     60–90 s film). The key is never printed.
#   - no key → the route is an MCP/connector or a recording: smoke-test it with ONE tiny generation BEFORE any script
#     work; if it fails, build on the provisional stand-in (python tools/temp_voice.py) and swap later.
#   - whether the provisional route is ready (edge-tts installed).
#
# SKILL_DIR: the absolute path of the installed skill (its references/ are the review bar). Resolved from, in order:
# env REMOTION_PROMO_FILM_SKILL_DIR · a one-line file ./.skill_dir (write it when you copy the template:
# the absolute path of the skill folder) · the usual install locations (~/.claude/skills, ./.claude/skills,
# ./.skills, parents). Several different copies → WARN (pin one with .skill_dir). --fill-brief replaces the literal
# <SKILL_DIR> in docs/REVIEW_BRIEF.md with the resolved path (UTF-8 safe).
import hashlib, importlib, importlib.util, json, os, shutil, subprocess, sys, urllib.error, urllib.request

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

ok = True
def check(name, cond, fix=''):
    global ok
    print(f'{"OK " if cond else "MISSING"}  {name}' + ('' if cond else f'   → {fix}'))
    ok &= bool(cond)

for exe in ['node', 'npm', 'ffmpeg', 'ffprobe', 'curl']:
    check(exe, shutil.which(exe), 'install it and put it on PATH')
if shutil.which('ffmpeg'):
    f = subprocess.run(['ffmpeg', '-hide_banner', '-filters'], capture_output=True, text=True).stdout
    check('ffmpeg filter rubberband (voice repair, time-fit)', 'rubberband' in f, 'use a full ffmpeg build (gyan.dev full / brew ffmpeg)')
    check('ffmpeg filter loudnorm (mix)', 'loudnorm' in f, 'use a full ffmpeg build')
for mod, pipn in [('numpy', 'numpy'), ('scipy', 'scipy'), ('soundfile', 'soundfile'), ('librosa', 'librosa'), ('faster_whisper', 'faster-whisper'), ('PIL', 'pillow')]:
    try:
        importlib.import_module(mod); check(f'python: {mod}', True)
    except Exception:
        check(f'python: {mod}', False, f'{sys.executable} -m pip install {pipn}')
check('fonts in public/fonts', os.path.isdir('public/fonts') and any(n.endswith('.woff2') for n in os.listdir('public/fonts')), 'copy the brand font files (woff2) and edit src/brand.ts')
check('node_modules', os.path.isdir('node_modules'), 'npm install  (≈1 min)')

DISK_WARN_GB = 5
try:
    total, used, free = shutil.disk_usage(os.getcwd())
    free_gb = free / (1024 ** 3)
    disk_ok = free_gb >= DISK_WARN_GB
    print(f'{"OK " if disk_ok else "WARN"}  free disk on this drive: {free_gb:.1f} GB' + ('' if disk_ok else f'   → below {DISK_WARN_GB} GB: delete stale out/draft* renders before rendering a master'))
    # disk space is advisory only — never lets a WARN drag READY down to "fix the MISSING items first"
    # Remotion's first stills/render silently downloads Chrome Headless Shell (≈113 MB download, ≈270 MB unpacked
    # in node_modules/.remotion, ≈2 min — cold test D on a 6.9 GB drive) — count it in the budget
    if not os.path.isdir(os.path.join('node_modules', '.remotion', 'chrome-headless-shell')):
        print('NOTE  first stills/render will download Chrome Headless Shell (≈113 MB, ≈270 MB on disk, ≈2 min) into node_modules/.remotion'
              + ('' if free_gb >= DISK_WARN_GB + 0.3 else ' — free space for it first'))
except OSError as e:
    print(f'WARN  free disk on this drive: could not check ({e})')


# ── voice route (advisory)
def env_key(name):
    v = os.environ.get(name)
    if v:
        return v.strip(), 'environment'
    if os.path.exists('.env'):
        for line in open('.env', encoding='utf-8', errors='replace'):
            line = line.strip()
            if line.startswith('export '):
                line = line[7:]
            if line.startswith(name + '='):
                return line.split('=', 1)[1].strip().strip('"').strip("'"), '.env'
    return None, None


def script_chars():
    try:
        S = json.load(open('script/script.json', encoding='utf-8'))
        return sum(len(l.get('say') or l['text']) for l in S['lines']) + len(S['lines'])  # what the engine reads
    except Exception:
        return None


key, where = env_key('ELEVENLABS_API_KEY')
sc = script_chars()
need = max(sc or 0, 1500) * 4  # 4 whole takes; a 60–90 s script ≈ 1,000–1,500 chars (the template script is shorter)
if key:
    try:
        req = urllib.request.Request('https://api.elevenlabs.io/v1/user/subscription', headers={'xi-api-key': key, 'accept': 'application/json'})
        d = json.load(urllib.request.urlopen(req, timeout=15))
        left = int(d.get('character_limit', 0)) - int(d.get('character_count', 0))
        tier = d.get('tier', '?')
        good = left >= need
        print(f'{"OK " if good else "WARN"}  voice: ElevenLabs key valid (from {where}) · plan {tier} · {left:,} characters left · '
              f'need ≈ {need:,} for 4 whole takes of {"this script (" + str(sc) + " chars; min 1,500 assumed)" if sc else "a 60–90 s script"}'
              + ('' if good else '   → top up / pick a cheaper model, or build on the provisional voice (tools/temp_voice.py) and swap later'))
        print('      a valid key is not a working generation: still run ONE tiny generation before any script work')
    except urllib.error.HTTPError as e:
        try:
            det = json.loads(e.read().decode('utf-8', 'replace')).get('detail', {})
            status = det.get('status', '') if isinstance(det, dict) else ''
        except Exception:
            status = ''
        if e.code == 401 and 'permission' in status:
            print(f'WARN  voice: the ElevenLabs key (from {where}) lacks the user_read permission, so the free check can\'t read the balance'
                  '   → smoke-test ONE tiny generation before any script work')
        else:
            print(f'WARN  voice: ElevenLabs refused the key from {where} (HTTP {e.code} {status})   → fix the key, or use the MCP route / '
                  'the provisional voice (python tools/temp_voice.py)')
    except Exception as e:
        print(f'WARN  voice: could not reach api.elevenlabs.io ({type(e).__name__})   → check the network; smoke-test ONE tiny generation before any script work')
else:
    print('WARN  voice: no ELEVENLABS_API_KEY (environment or ./.env) → the voice comes from an MCP/connector or a recording.\n'
          '      BEFORE any script work, smoke-test that route with ONE tiny generation (a 5-word line). If it fails, don\'t stall:\n'
          '      build on the PROVISIONAL stand-in (python tools/temp_voice.py) — the film re-times itself when the real take lands.')
edge = importlib.util.find_spec('edge_tts') is not None
print(f'{"OK " if edge else "INFO"}  provisional voice route (edge-tts): ' + ('installed' if edge else f'not installed → only if needed: "{sys.executable}" -m pip install edge-tts'))


# ── skill dir
def skill_candidates():
    c = []
    e = os.environ.get('REMOTION_PROMO_FILM_SKILL_DIR')
    if e:
        c.append(('env REMOTION_PROMO_FILM_SKILL_DIR', e))
    if os.path.exists('.skill_dir'):
        c.append(('.skill_dir', open('.skill_dir', encoding='utf-8').read().strip()))
    here = os.path.abspath('.')
    roots, p = [], here  # project-local installs first (most specific), then the user-level one
    for _ in range(6):
        roots += [os.path.join(p, '.claude', 'skills'), os.path.join(p, '.skills'), p]
        p = os.path.dirname(p)
    roots.append(os.path.join(os.path.expanduser('~'), '.claude', 'skills'))
    for r in roots:
        c.append(('search', os.path.join(r, 'remotion-promo-film')))
    return c


def is_skill(p):
    return p and os.path.isfile(os.path.join(p, 'SKILL.md')) and os.path.isdir(os.path.join(p, 'references'))


found, seen = [], set()
for how, p in skill_candidates():
    ap = os.path.normcase(os.path.abspath(p))
    if ap not in seen and is_skill(p):
        seen.add(ap)
        found.append((how, os.path.abspath(p)))
if found:
    how, SKILL_DIR = found[0]
    print(f'OK   SKILL_DIR = {SKILL_DIR}   (from {how})')
    digest = lambda p: hashlib.sha256(open(os.path.join(p, 'SKILL.md'), 'rb').read()).hexdigest()
    others = [p for h, p in found[1:] if digest(p) != digest(SKILL_DIR)]
    if others and how == 'search':
        print('WARN  several DIFFERENT copies of the skill: ' + ' · '.join(others) + '\n'
              f'      → pin the one you are using: write its absolute path into ./.skill_dir (the reviewer must read THAT bar)')
    brief = os.path.join('docs', 'REVIEW_BRIEF.md')
    if os.path.exists(brief):
        txt = open(brief, encoding='utf-8', newline='').read()
        if '<SKILL_DIR>' in txt:
            if '--fill-brief' in sys.argv:
                open(brief, 'w', encoding='utf-8', newline='').write(txt.replace('<SKILL_DIR>', SKILL_DIR.replace('\\', '/')))
                print(f'      docs/REVIEW_BRIEF.md: <SKILL_DIR> → {SKILL_DIR}')
            else:
                print('      docs/REVIEW_BRIEF.md still has <SKILL_DIR> → python tools/doctor.py --fill-brief')
else:
    print('WARN  SKILL_DIR: skill folder not found (env REMOTION_PROMO_FILM_SKILL_DIR, ./.skill_dir, ~/.claude/skills, ./.claude/skills, ./.skills)\n'
          '      → write the absolute path of the skill folder (the one holding SKILL.md) into ./.skill_dir')

print('\nREADY' if ok else '\nfix the MISSING items first')
if os.name == 'nt':
    print('Windows: run python with PYTHONIOENCODING=utf-8 when printing Arabic; never rewrite Arabic source files with PowerShell Get-Content/Set-Content.')
