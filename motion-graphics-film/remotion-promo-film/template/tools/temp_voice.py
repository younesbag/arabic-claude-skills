"""python tools/temp_voice.py [--voice ar-BH-AliNeural] [--rate +0%] [--text file.txt] [--out audio/voice/take_provisional.wav]
                            [--max-pause 0.5 | --no-tighten]
   python tools/temp_voice.py --list [ar]          list the stock voices for a language (locale prefix)
   python tools/temp_voice.py --mark <file.wav>    register a file derived from the stand-in voice as PROVISIONAL
   python tools/temp_voice.py --try "<spelling 1>" "<spelling 2>" … [--voice V] [--model medium]
                                                    respelling test: each variant read ALONE, prints what whisper hears

PROVISIONAL stand-in narration when the real voice route (ElevenLabs / your own cloned voice / a recording) is not
available in this session — so the film can still be timed, built, mixed and reviewed, then re-timed by the real take
with no code edits. Free stock TTS (edge-tts: Microsoft's online neural voices, no key). Its commercial-use rights are
NOT cleared and it is not the film's voice: everything built on it is labelled PROVISIONAL and deliver.py refuses to
call it final.

What it does (ONE continuous take of the whole script — never per line, never patched):
  1. text = script/script.json lines joined in order — each line's "say" if it has one, else its "text" — (or --text);
     saved next to the take as <out>.prompt.txt;
  2. edge-tts → <out stem>.raw.mp3 → 48 kHz mono PCM16 wav;
  3. stock engines insert ~1 s after every sentence: pauses longer than --max-pause (default 0.5 s) are shortened
     inside the take, silence only (tools/tighten_pauses.py; --no-tighten keeps the engine's pauses);
  4. registers the take in audio/voice/PROVISIONAL.json (content hash) and writes audio/voice/PROVISIONAL.txt.

Default voice: Arabic → ar-BH-AliNeural (Gulf). In the first cold test six Gulf stock voices were tried (ar-BH-Ali,
ar-QA-Moaz, ar-KW-Fahed, ar-AE-Hamdan, ar-OM-Abdullah, ar-SA-Hamed); Ali was the final pick — fewer weak keywords in
take_eval than the runner-up ar-QA-Moaz (1 vs 3) and fewer full-file ASR differences (5 vs 6). Still run take_eval.py
on it: stock voices misread some words (a final «الجاهز» came out «القاهز» until the CTA was reworded).
English → en-US-AndrewNeural (not evaluated — listen). Other languages: pass --voice (see --list <locale>).

Then (same commands as for the real take):
  python tools/take_eval.py audio/voice/take_provisional.wav
  python tools/whisper_words.py audio/voice/take_provisional.wav audio/voice/take_provisional.words.json
  python tools/voice_from_whisper.py audio/voice/take_provisional.words.json audio/voice/take_provisional.wav <offset>
SWAP later: generate the real take as ONE file (e.g. audio/voice/take.wav) and run the same three commands on it —
src/voice.generated.json is rewritten (provisional: false) and the picture, cues, subtitles and mix follow it."""
import importlib.util, json, os, shutil, subprocess, sys

try:  # Windows cp1252 consoles: the prints below use → · ≈ — never crash mid-write on them
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

import numpy as np
import soundfile as sf

import provisional
from tighten_pauses import tighten

DEFAULT_VOICE = {'ar': 'ar-BH-AliNeural', 'en': 'en-US-AndrewNeural'}
argv = sys.argv[1:]


def arg(k, d=None):
    return argv[argv.index(k) + 1] if k in argv and argv.index(k) + 1 < len(argv) else d


if '-h' in argv or '--help' in argv:
    raise SystemExit(__doc__)
if '--mark' in argv:
    p = arg('--mark')
    if not p or not os.path.exists(p):
        raise SystemExit(f'--mark: file not found: {p}')
    provisional.register(p, engine='derived', voice='(derived from the stand-in voice)', step='manual --mark')
    print(f'{p} registered as PROVISIONAL in {provisional.REG}')
    raise SystemExit(0)

if importlib.util.find_spec('edge_tts') is None:
    print('edge-tts is not installed (the free stock-TTS route for the PROVISIONAL voice). Install it, then re-run:')
    print(f'  "{sys.executable}" -m pip install edge-tts')
    print('It needs network access to Microsoft\'s online TTS service; no key, no cost. Not installed automatically.')
    raise SystemExit(1)

if '--list' in argv:
    loc = arg('--list', 'ar') or 'ar'
    r = subprocess.run([sys.executable, '-m', 'edge_tts', '--list-voices'], capture_output=True, text=True, encoding='utf-8', errors='replace')
    rows = [l for l in r.stdout.splitlines() if l.lower().startswith(loc.lower())]
    print('\n'.join(rows) if rows else r.stdout or r.stderr)
    raise SystemExit(r.returncode)

if not shutil.which('ffmpeg'):
    raise SystemExit('ffmpeg is not on PATH (python tools/doctor.py)')

S = json.load(open('script/script.json', encoding='utf-8'))
lang = S.get('language', 'ar')
voice = arg('--voice') or DEFAULT_VOICE.get(lang)
if not voice:
    raise SystemExit(f'no default stock voice for language {lang!r}: pass --voice (see --list {lang})')
out = arg('--out', 'audio/voice/take_provisional.wav').replace(os.sep, '/')
rate = arg('--rate', '+0%')

if '--try' in argv:
    # RESPELLING TEST (voice.md › Respell and regenerate): each variant (a short phrase around the weak word) is read
    # ALONE and transcribed unprompted, so you see which spelling the engine + recogniser get right BEFORE spending a
    # whole new take on it. Free on this engine; nothing is registered, the take and its PROVISIONAL notes are untouched.
    skip = {voice, rate, arg('--model'), arg('--out')}
    variants = [a for a in argv[argv.index('--try') + 1:] if not a.startswith('--') and a not in skip]
    if not variants:
        raise SystemExit('usage: python tools/temp_voice.py --try "<spelling 1>" "<spelling 2>" ... [--voice V] [--model medium]')
    from faster_whisper import WhisperModel
    wm = WhisperModel(arg('--model', 'medium'), device='cpu', compute_type='int8')
    os.makedirs('out/voice_try', exist_ok=True)
    for i, v in enumerate(variants, 1):
        pf, mp = f'out/voice_try/try{i}.txt', f'out/voice_try/try{i}.mp3'
        open(pf, 'w', encoding='utf-8').write(v + '\n')
        r = subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', voice, '--rate', rate, '-f', pf, '--write-media', mp],
                           capture_output=True, text=True, encoding='utf-8', errors='replace')
        if r.returncode != 0:
            print(f'  {i}. «{v}» → edge-tts failed: {r.stderr[-300:]}')
            continue
        segs, _ = wm.transcribe(mp, language=lang, beam_size=5, vad_filter=False)
        print(f'  {i}. «{v}» → heard «{" ".join(x.text.strip() for x in segs)}»   ({mp})', flush=True)
    print('Keep the spelling that is heard right (re-run a close call 2–3 times), put it in that line\'s "say" in '
          'script/script.json, then regenerate the WHOLE take — never splice a tested phrase into the old take.')
    raise SystemExit(0)

maxp = None if '--no-tighten' in argv else float(arg('--max-pause', '0.5'))
os.makedirs(os.path.dirname(out) or '.', exist_ok=True)
stem = os.path.splitext(out)[0]

if arg('--text'):
    text = open(arg('--text'), encoding='utf-8').read().strip()
else:
    # one continuous read: lines in order, joined by a space (punctuation carries the pauses). A line's optional "say"
    # (the respelled/diacritised text the engine should READ — voice.md › Respell) replaces its display "text" here and
    # ONLY here; it must respell word for word (same word count): the timing maps 1:1 onto the display words.
    for l in S['lines']:
        if l.get('say') and len(l['say'].split()) != len(l['text'].split()):
            raise SystemExit(f"{l['id']}: \"say\" has {len(l['say'].split())} words, \"text\" has {len(l['text'].split())} — "
                             'respell word for word (a content change goes into "text" itself)')
    text = ' '.join((l.get('say') or l['text']).strip() for l in S['lines'])
prompt = stem + '.prompt.txt'
open(prompt, 'w', encoding='utf-8').write(text + '\n')

raw = stem + '.raw.mp3'
print(f'edge-tts · {voice} · rate {rate} · {len(text)} chars → {raw}', flush=True)
r = subprocess.run([sys.executable, '-m', 'edge_tts', '--voice', voice, '--rate', rate, '-f', prompt, '--write-media', raw],
                   capture_output=True, text=True, encoding='utf-8', errors='replace')
if r.returncode != 0 or not os.path.exists(raw) or os.path.getsize(raw) == 0:
    raise SystemExit(f'edge-tts failed (network? voice name? see --list):\n{r.stderr[-1500:]}')

wav48 = stem + '.raw.wav'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-ac', '1', '-ar', '48000', '-c:a', 'pcm_s16le', wav48], check=True)
y, sr = sf.read(wav48, dtype='float32')
if maxp is not None:
    z, edits = tighten(y, sr, maxp)
    print(f'pauses: {len(edits)} shortened to {maxp}s (silence only, same take) · {len(y) / sr:.2f}s → {len(z) / sr:.2f}s')
else:
    z, edits = y, []
sf.write(out, z, sr, subtype='PCM_16')

info = dict(engine='edge-tts', voice=voice, rate=rate, max_pause=maxp, text=prompt.replace('\\', '/'))
for p in (raw, wav48, out):
    provisional.register(p, **info)
nw = len(text.split())
dur = len(z) / sr
target = S.get('rate_wps')
open(provisional.NOTE, 'w', encoding='utf-8').write(
    'PROVISIONAL VOICE — NOT FOR RELEASE\n'
    f'take: {out}\nengine: edge-tts (free Microsoft online stock voice, commercial-use rights NOT cleared)\nvoice: {voice} · rate {rate} · '
    f'pauses > {maxp}s shortened in-take\n\n'
    'Everything mixed/delivered on this voice is labelled PROVISIONAL (tools/deliver.py). To swap in the real voice:\n'
    '  1. generate ONE continuous take of the same script (script/script.json) with the real route → e.g. audio/voice/take.wav\n'
    '  2. python tools/take_eval.py audio/voice/take.wav\n'
    '  3. python tools/whisper_words.py audio/voice/take.wav audio/voice/take.words.json\n'
    '  4. python tools/voice_from_whisper.py audio/voice/take.words.json audio/voice/take.wav <offset>\n'
    '  5. node tools/export-beats.mjs && node tools/export-cues.mjs, re-check the bar landing/score cut, render, deliver.\n'
    'This file and PROVISIONAL.json may stay: provisional status is decided by the audio CONTENT hash of the take in use.\n')
print(f'{out} · {dur:.2f}s · {nw} words · {nw / dur:.2f} words/s' + (f' (script target {target})' if target else ''))
print(f'PROVISIONAL: registered in {provisional.REG}; note in {provisional.NOTE}')
print('next:')
print(f'  python tools/take_eval.py {out}')
print(f'  python tools/whisper_words.py {out} {stem}.words.json')
print(f'  python tools/voice_from_whisper.py {stem}.words.json {out} <offset>')
