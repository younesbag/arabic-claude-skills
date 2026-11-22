# python tools/asr_check.py <video_or_audio> [--local] [--model medium] [--diagnose] [--fast] [--keywords-only] [--reuse]
# Intelligibility proxy on the FINAL MIX (voice + music + SFX): faster-whisper WITHOUT the script as prompt →
# word error rate against script/script.json + every substitution. --local: each keyword is re-read in 8 local
# windows around its measured time (src/voice.generated.json, film time) — must be ≥ 7/8.
# Interpreting: a miss in the full pass that reads correctly locally (and on the dry voice) is decoder context bias,
# not a defect. A miss that is local too → check whether an SFX/music transient sits on it (move/cut the cue) and
# whether the dry voice has it (tools/take_eval.py on the voice file) before touching the voice.
# Targets: full WER ≤ 5 % with only known homophone slips; keywords ≥ 7/8 locally.
#
# NARRATION-SPAN TRIMMING (added 2026-09-25, second round of production testing): the full pass used to run
# Whisper over the whole mix, including any silent-voice tail (end card / logo hold under music only). Whisper
# hallucinates there with no speech to anchor it ("اشتركوا في القناة" and similar channel-outro stock phrases, or
# it just repeats the last line) — on skilltest-A this alone was several extra words inflating a documented full
# WER of 13.8% for a film whose narration is actually clean. Fix: if src/voice.generated.json is present, read
# the first word's start time (first line, first entry of `words`) and the last word's end time (last line, last
# entry of `ends`), pad by ±0.3s, and only transcribe that span for the full-pass WER — the mix is still decoded
# once in full (ffmpeg, same as before), then sliced by sample offset in memory, so --local (below) can keep
# reading its own windows out of the same untrimmed audio at absolute film time — printed to stdout as
# "narration span". Those per-line/per-word timestamps are
# already absolute film-timeline positions in every pipeline observed so far (verified against skilltest-A/B:
# words[0] == the file's top-level `offset` when the take has no lead-in silence, and the last word's end lines
# up with the delivered film's duration minus its end-card tail) — `offset` is effectively already baked in. As
# a guard for a future voice.generated.json that instead stores file-relative word times, if the first word's
# time comes in noticeably below `offset` we add `offset` to both ends before padding. Without the JSON file
# (older projects, or a raw video with no matching src/), the tool falls back to the previous behavior: the
# whole clip, no span printed. --local is unaffected — it already re-reads short windows anchored on measured
# keyword times from the same file and never touched the tail.
#
# NORMALIZATION (extended 2026-09-25): on top of the existing tashkeel/tatweel strip, alef-form unification
# (أإآا -> ا), ta-marbuta (ة -> ه) and alef-maqsura (ى -> ي), `norm()` now also folds Arabic-Indic digits to
# Western (١٤ -> 14) and Arabic number WORDS to digits for 0-100 plus round hundreds/thousands (ثلاثين -> 30,
# سبعة -> 7, مائتان -> 200, ألف -> 1000) so a script number spelled out for the TTS (skilltest-A's script.json
# has «ثلاثين» because Gemini/ElevenLabs TTS reads digits unreliably; the on-screen text is «٣٠») isn't counted
# as a substitution error just because Whisper transcribes speech-to-digit («٣٠»/«30»). Compound elevens-through-
# nineteens ("أحد عشر") and tens-plus-units ("واحد وثلاثين") are merged in a best-effort second pass; only the
# single-word forms (units, round tens, 100, round hundreds/thousands) are exhaustively covered — that's the
# documented scope and what the concrete test case needed.
#
# DIAGNOSE (added 2026-09-26, cold test C): a mix WER that moves between words while the voice is unchanged is
# usually the recogniser, not the film — on test C the SAME voice read 12.2 % alone and 15–23 % in mixes, the slips
# moving as soft SFX 0.5–2 s away were added/removed (music level made no difference); four 10-minute runs to learn
# that. One command now separates the causes:
#   python tools/asr_check.py <master.mp4> --diagnose [--fast]
# decodes three signals built from the stems of the LAST tools/mix.py run (audio/stem_voice|sfx|music.wav, pre-
# loudnorm, same gains as the mix incl. sfx_gain from audio/mix_plan.json): VOICE only · VOICE+SFX (no music) · FULL
# (voice+SFX+music). For each: full-pass WER + every difference, and every keyword's local-window hits, then a table
# and the verdicts:
#   keyword weak on VOICE                 → a voice defect (repair in-take / regenerate the take), not the mix;
#   ok on VOICE, weak with SFX            → an SFX transient masks it: move the cue ≥ 150 ms off the word or cut it;
#   ok with SFX, weak on FULL             → music masks it: dip the score there (mix_plan) or thin the arrangement;
#   full-pass slip ONLY in a mix, keyword windows fine everywhere → decoder context noise; not a defect by itself.
#   Count a mix-only slip as a defect only if it is ALSO weak in the local windows, or a human hears it on a listen.
# The <master.mp4> argument is only checked for being newer than the stems (a stale mix is flagged).
#
# SPEED: --fast = whisper small + the first 4 of the 8 windows (a keyword needs 4/4); --keywords-only skips the
# full pass; --model <name> as before. The header line prints the model/windows used and an estimate; progress and
# elapsed time print per keyword (line-buffered). Default gate (no flags): unchanged — medium, 8 windows, ≥ 7/8.
import difflib, json, math, re, subprocess, sys, os, tempfile, time
import numpy as np, soundfile as sf, librosa
from faster_whisper import WhisperModel

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace', line_buffering=True)
except Exception:
    pass

src = sys.argv[1]
DIAG = '--diagnose' in sys.argv
FAST = '--fast' in sys.argv
LOCAL = '--local' in sys.argv or DIAG
KW_ONLY = '--keywords-only' in sys.argv
MODEL = sys.argv[sys.argv.index('--model') + 1] if '--model' in sys.argv else ('small' if FAST else 'medium')
model = MODEL
NWIN = 4 if FAST else 8
NEED = math.ceil(NWIN * 7 / 8)
PROGRESS = FAST or KW_ONLY
S = json.load(open('script/script.json', encoding='utf-8'))
LANG = S.get('language', 'ar')
tmp = os.path.join(tempfile.gettempdir(), 'asr_mix.wav')
SR16 = 16000

VOICE_JSON_PATH = os.path.join('src', 'voice.generated.json')


def narration_span():
    """(start, end) in seconds, ±0.3s padded, from src/voice.generated.json's first/last word — or None
    if that file isn't there (older projects, or a bare audio/video with no matching src/)."""
    if not os.path.exists(VOICE_JSON_PATH):
        return None
    try:
        V = json.load(open(VOICE_JSON_PATH, encoding='utf-8'))
        lines = V.get('lines') or []
        if not lines:
            return None
        offset = float(V.get('offset', 0.0))
        first, last = lines[0], lines[-1]
        w0 = (first.get('words') or [None])[0]
        wN = (last.get('ends') or [None])[-1]
        if w0 is None:
            w0 = first.get('start')
        if wN is None:
            wN = last.get('end')
        if w0 is None or wN is None:
            return None
        w0, wN = float(w0), float(wN)
        if w0 < offset - 1e-6:  # guard: file-relative timestamps instead of already-absolute ones
            w0 += offset
            wN += offset
        return max(0.0, w0 - 0.3), wN + 0.3
    except Exception:
        return None


span = narration_span()

_AR_DIGITS = str.maketrans('٠١٢٣٤٥٦٧٨٩', '0123456789')

# Single-word Arabic number forms, keyed by their spelling AFTER the character-level normalization above
# (hamza-alef variants already folded to ا, ة already -> ه, ى already -> ي) — 0-100, round tens, round
# hundreds and round thousands.
_NUM_WORDS = {
    'صفر': '0',
    'واحد': '1', 'واحده': '1', 'احدي': '1',
    'اثنان': '2', 'اثنين': '2', 'اثنتان': '2', 'اثنتين': '2',
    'ثلاثه': '3', 'ثلاث': '3',
    'اربعه': '4', 'اربع': '4',
    'خمسه': '5', 'خمس': '5',
    'سته': '6', 'ست': '6',
    'سبعه': '7', 'سبع': '7',
    'ثمانيه': '8', 'ثماني': '8', 'ثمان': '8',
    'تسعه': '9', 'تسع': '9',
    'عشره': '10', 'عشر': '10',
    'عشرون': '20', 'عشرين': '20',
    'ثلاثون': '30', 'ثلاثين': '30',
    'اربعون': '40', 'اربعين': '40',
    'خمسون': '50', 'خمسين': '50',
    'ستون': '60', 'ستين': '60',
    'سبعون': '70', 'سبعين': '70',
    'ثمانون': '80', 'ثمانين': '80',
    'تسعون': '90', 'تسعين': '90',
    'مائه': '100', 'مئه': '100', 'ميه': '100',
    'مائتان': '200', 'مائتين': '200', 'مئتان': '200', 'مئتين': '200',
    'ثلاثمائه': '300', 'ثلاثمئه': '300',
    'اربعمائه': '400', 'اربعمئه': '400',
    'خمسمائه': '500', 'خمسمئه': '500',
    'ستمائه': '600', 'ستمئه': '600',
    'سبعمائه': '700', 'سبعمئه': '700',
    'ثمانمائه': '800', 'ثمانمئه': '800',
    'تسعمائه': '900', 'تسعمئه': '900',
    'الف': '1000', 'الفين': '2000',
}
# tens words also show up glued to the "و" (and) connector, e.g. "واحد وثلاثين" (31) -> tokens ['واحد', 'وثلاثين']
for _w in ('عشرون', 'عشرين', 'ثلاثون', 'ثلاثين', 'اربعون', 'اربعين', 'خمسون', 'خمسين',
           'ستون', 'ستين', 'سبعون', 'سبعين', 'ثمانون', 'ثمانين', 'تسعون', 'تسعين'):
    _NUM_WORDS['و' + _w] = _NUM_WORDS[_w]

# unit forms used specifically in the "<unit> عشر" eleven-through-nineteen compound (distinct spellings
# from the standalone units above, e.g. eleven is "أحد عشر" not "واحد عشر")
_TEEN_UNIT = {'احد': 1, 'احدي': 1, 'اثنا': 2, 'اثني': 2, 'ثلاثه': 3, 'اربعه': 4, 'خمسه': 5,
              'سته': 6, 'سبعه': 7, 'ثمانيه': 8, 'تسعه': 9}


def _numwordize(tokens):
    out, i = [], 0
    while i < len(tokens):
        t = tokens[i]
        nxt = tokens[i + 1] if i + 1 < len(tokens) else None
        if nxt in ('عشر', 'عشره') and t in _TEEN_UNIT:  # "أحد عشر" -> 11 .. "تسعة عشر" -> 19
            out.append(str(10 + _TEEN_UNIT[t]))
            i += 2
            continue
        if nxt and nxt.startswith('و') and nxt[1:] in _NUM_WORDS and t in _NUM_WORDS \
                and _NUM_WORDS[t].isdigit() and int(_NUM_WORDS[t]) < 10 and int(_NUM_WORDS[nxt[1:]]) % 10 == 0:
            out.append(str(int(_NUM_WORDS[nxt]) + int(_NUM_WORDS[t])))  # "واحد وثلاثين" -> 31
            i += 2
            continue
        out.append(_NUM_WORDS.get(t, t))
        i += 1
    return out


def norm(s):
    s = re.sub(r'[ً-ْٰـ]', '', s)
    s = re.sub(r'[إأآا]', 'ا', s).replace('ى', 'ي').replace('ة', 'ه')
    s = s.translate(_AR_DIGITS)
    s = re.sub(r'[^\w\s]', ' ', s)
    return _numwordize(s.split())


def wer_pass(y):
    """full pass (no prompt) on the narration span of y (16 kHz) → (WER %, ops, n_ref, n_hyp)"""
    if span:
        y = y[max(0, int(round(span[0] * SR16))):min(len(y), int(round(span[1] * SR16)))]
    segs, _ = m.transcribe(y, language=LANG, beam_size=5, vad_filter=False)
    tick()
    hyp = ' '.join(s.text for s in segs)
    r, h = norm(' '.join(l['text'] for l in S['lines'])), norm(hyp)
    D = [[0] * (len(h) + 1) for _ in range(len(r) + 1)]
    for i in range(len(r) + 1): D[i][0] = i
    for j in range(len(h) + 1): D[0][j] = j
    for i in range(1, len(r) + 1):
        for j in range(1, len(h) + 1):
            D[i][j] = min(D[i - 1][j] + 1, D[i][j - 1] + 1, D[i - 1][j - 1] + (r[i - 1] != h[j - 1]))
    ops = [(op, ' '.join(r[a1:a2]), ' '.join(h[b1:b2])) for op, a1, a2, b1, b2 in difflib.SequenceMatcher(a=r, b=h, autojunk=False).get_opcodes() if op != 'equal']
    return D[len(r)][len(h)] / len(r) * 100, ops, len(r), len(h)


def keyword_targets():
    V = json.load(open(VOICE_JSON_PATH, encoding='utf-8'))
    toks = [(l['id'], i, t) for l in S['lines'] for i, t in enumerate(l['text'].split())]
    out = []
    for kw in S.get('keywords', []):
        k = norm(kw)[0]
        hit = next(((lid, i) for lid, i, t in toks if norm(t) and k in norm(t)[0]), None)
        if not hit:
            out.append((kw, k, None, None)); continue
        L = next(l for l in V['lines'] if l['id'] == hit[0])
        out.append((kw, k, L['words'][hit[1]], L['ends'][hit[1]]))
    return out


def keyword_hits(y, label=''):
    """[(kw, s0, hits)] — each keyword re-read in NWIN local windows at its measured film time"""
    res = []
    for kw, k, s0, e0 in KWT:
        if s0 is None:
            print(f'   keyword «{kw}» not in script'); res.append((kw, None, None)); continue
        wins = [(s0 - 1.2, e0 + 1.0), (s0 - 2.0, e0 + 2.0), (s0 - 0.6, e0 + 0.6), (s0 - 3.5, e0 + 3.0), (s0 - 1.6, e0 + 2.6), (s0 - 2.6, e0 + 1.2), (s0 - 0.9, e0 + 1.8), (s0 - 4.0, e0 + 4.0)][:NWIN]
        ok = 0
        for a, b in wins:
            sg, _ = m.transcribe(y[int(max(0, a) * SR16):int(b * SR16)], language=LANG, beam_size=5)
            tick()
            ok += any(k in t for t in norm(' '.join(x.text for x in sg)))
        res.append((kw, s0, ok))
        print(f'   keyword «{kw}» @ {s0:.2f}s: {ok}/{NWIN} local windows' + ('' if ok >= NEED else '  << WEAK') + (f'   [{label}{el()}{eta()}]' if DIAG or PROGRESS else ''))
    return res


def load16(p):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '1', '-ar', str(SR16), tmp], check=True)
    return sf.read(tmp, dtype='float32')[0]


# ── REUSE (cold test D: every review round re-ran the builder's 17-minute ASR on the very same master). The default
# gate saves its full report to out/asr_last.json keyed by sha256(decoded 16 kHz audio + script.json + voice timing
# + model/windows/flags). `--reuse` prints that report instead of re-running when the key matches exactly — same
# audio content (a metadata-only re-mux still matches), same script, same word timing, same settings — and runs
# normally otherwise. A reviewer uses it to verify the builder's numbers cheaply, then spot-checks with --fast.
REUSE = '--reuse' in sys.argv
CACHE = os.path.join('out', 'asr_last.json')
if not DIAG:
    import hashlib
    y_full = load16(src)
    hh = hashlib.sha256(np.ascontiguousarray(y_full, dtype=np.float32).tobytes())
    for p_ in ('script/script.json', VOICE_JSON_PATH):
        if os.path.exists(p_):
            hh.update(open(p_, 'rb').read())
    hh.update(f'{MODEL}|{NWIN}|{LOCAL}|{KW_ONLY}'.encode())
    CACHE_KEY = hh.hexdigest()
    if REUSE:
        c = json.load(open(CACHE, encoding='utf-8')) if os.path.exists(CACHE) else {}
        if c.get('key') == CACHE_KEY:
            print(f'asr_check · REUSED the run of {c.get("when")} on {c.get("file")} — identical decoded audio, script, word timing, '
                  f'model and windows (key {CACHE_KEY[:12]}); not re-run. Spot-check: --fast --keywords-only')
            print(c.get('output', ''), end='')
            sys.exit(0)
        print(f'asr_check · --reuse: no matching run in {CACHE} (audio, script, timing or settings differ) — running it')


class _Tee:  # keeps a copy of the default gate's report for out/asr_last.json
    def __init__(self, a):
        self.a, self.buf = a, []

    def write(self, x):
        self.buf.append(x)
        return self.a.write(x)

    def flush(self):
        self.a.flush()


if not DIAG:
    sys.stdout = _Tee(sys.stdout)

m = WhisperModel(MODEL, device='cpu', compute_type='int8')
KWT = keyword_targets() if LOCAL else []
nsig = 3 if DIAG else 1
calls = nsig * ((0 if KW_ONLY else 1) + NWIN * len([k for k in KWT if k[2] is not None]))
PER_CALL = {'medium': 16.0, 'small': 5.0, 'base': 2.5, 'tiny': 1.5, 'large-v3': 40.0}.get(MODEL, 16.0)
print(f'asr_check · {"DIAGNOSE (voice · voice+SFX · full) · " if DIAG else ""}whisper {MODEL} (CPU int8) · '
      + (f'{NWIN} windows/keyword (weak < {NEED}) · ' if LOCAL else '') + f'{calls} whisper calls ≈ {calls * PER_CALL / 60:.0f} min estimated'
      + (' · FAST triage: confirm a verdict with the default model' if FAST else ''))
T0 = time.time()
done = 0


def tick():
    global done
    done += 1


def el():
    return f'{time.time() - T0:.0f}s'


def eta():
    return f' · ≈{(calls - done) * (time.time() - T0) / done / 60:.1f} min left' if done else ''


if not DIAG:
    # ── default gate (unchanged): the given file, full pass (+ --local keyword windows); y_full decoded above
    if span:
        print(f'narration span used: {span[0]:.2f}s - {span[1]:.2f}s (from {VOICE_JSON_PATH}, first/last word ± 0.3s)')
    else:
        print(f'narration span: {VOICE_JSON_PATH} not found — transcribing the whole clip (old behavior)')
    if not KW_ONLY:
        w, ops, nr, nh = wer_pass(y_full)
        print(f'WER {w:.1f}%  ({nr} script words, {nh} heard)')
        for op, a, b in ops:
            print(f'   {op}: {a} -> {b}')
    if LOCAL:
        keyword_hits(y_full)  # full, untrimmed mix — local windows are addressed by absolute film time
    os.makedirs('out', exist_ok=True)
    json.dump({'key': CACHE_KEY, 'file': src, 'when': time.strftime('%Y-%m-%d %H:%M'), 'model': MODEL, 'windows': NWIN,
               'local': LOCAL, 'keywords_only': KW_ONLY, 'output': ''.join(sys.stdout.buf)},
              open(CACHE, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'(report saved to {CACHE} — a reviewer can verify it with --reuse instead of re-running)')
    sys.exit(0)

# ── --diagnose: VOICE · VOICE+SFX · FULL from the stems of the last mix
stems = {n: os.path.join('audio', f'stem_{n}.wav') for n in ('voice', 'sfx', 'music')}
miss = [p for p in stems.values() if not os.path.exists(p)]
if miss:
    raise SystemExit(f'--diagnose needs the stems of a mix: {", ".join(miss)} missing — run python tools/mix.py <picture.mp4> <out.mp4> first')
if os.path.exists(src) and max(os.path.getmtime(p) for p in stems.values()) > os.path.getmtime(src) + 5:
    print(f'NOTE: the stems are newer than {src} — they come from a later mix run than this file (the diagnosis describes the stems).')
P = json.load(open('audio/mix_plan.json', encoding='utf-8')) if os.path.exists('audio/mix_plan.json') else {}
st = {n: load16(p) for n, p in stems.items()}
n = min(len(v) for v in st.values())
voice, sfx, mus = st['voice'][:n], st['sfx'][:n] * P.get('sfx_gain', 0.9), st['music'][:n]
SIGS = [('VOICE', voice), ('VOICE+SFX', voice + sfx), ('FULL', voice + sfx + mus)]
if span:
    print(f'narration span used: {span[0]:.2f}s - {span[1]:.2f}s (from {VOICE_JSON_PATH}, first/last word ± 0.3s)')
table, slips = {}, {}
for name, y in SIGS:
    print(f'\n== {name}')
    if not KW_ONLY:
        w, ops, nr, nh = wer_pass(y)
        slips[name] = {f'{op}: {a} -> {b}' for op, a, b in ops}
        print(f'WER {w:.1f}%  ({nr} script words, {nh} heard)   [{el()}{eta()}]')
        for op, a, b in ops:
            print(f'   {op}: {a} -> {b}')
    table[name] = keyword_hits(y, f'{name} ')

print(f'\n== keyword hits ({NWIN} windows, weak < {NEED})')
names = [nm for nm, _ in SIGS]
print(f'   {"keyword":<18s} {"t":>7s}  ' + '  '.join(f'{nm:>9s}' for nm in names) + '   verdict')
for i, (kw, s0, _) in enumerate(table['VOICE']):
    if s0 is None:
        continue
    h = [table[nm][i][2] for nm in names]
    v, vs, fu = (x >= NEED for x in h)
    verdict = ('VOICE defect — repair in-take / regenerate the take' if not v else
               'SFX masks it — move the cue ≥150 ms off the word or cut it' if not vs else
               'MUSIC masks it — dip/thin the score here' if not fu else 'ok')
    if FAST and verdict != 'ok':
        verdict += ' (FAST triage — confirm with the default model before acting)'
    print(f'   «{kw}»{"":<{max(0, 14 - len(kw))}} {s0:7.2f}  ' + '  '.join(f'{x:>7d}/{NWIN}' for x in h) + f'   {verdict}')
if slips:
    base = slips['VOICE']
    for nm in names[1:]:
        extra = sorted(slips[nm] - base)
        print(f'\n   full-pass slips only in {nm} (not on VOICE): ' + ('none' if not extra else ''))
        for e in extra:
            print(f'      {e}')
    print('   A mix-only slip whose keyword windows are fine everywhere is decoder noise — a defect only if a listener hears it.')
print(f'\ndone in {(time.time() - T0) / 60:.1f} min · whisper {MODEL} · {NWIN} windows')
