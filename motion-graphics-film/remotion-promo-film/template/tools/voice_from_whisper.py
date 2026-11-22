# python tools/voice_from_whisper.py <take.whisper.json> <take.wav> <offsetSec>
# Maps the recognised words 1:1 onto the script tokens (script/script.json) and writes src/voice.generated.json:
# film time of every word = take time + offset. Choose the offset so ONE key word lands on a music bar line
# (e.g. the turn «طيب…» on a downbeat); picture, cues and subtitles all follow this file.
# On a count mismatch it prints both columns and stops: ASR may have split «و» from its word or merged two words —
# fix the whisper JSON by hand (merge/split entries, keep the times), never proceed with a misaligned map.
# The take's provisional status (a stand-in voice registered by tools/temp_voice.py, decided by the audio CONTENT hash)
# is written into the JSON as "provisional": {...} or false — mix.py / deliver.py label their outputs from it. Swapping
# in the real take = run whisper_words.py + this script on the real file; nothing else changes.
import json, os, sys

try:  # Windows cp1252 consoles: the prints below use → · ≈ — never crash mid-write on them
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

import provisional

wj, wav = sys.argv[1], sys.argv[2]
off = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
WJ = json.load(open(wj, encoding='utf-8'))
W = WJ['words']
if WJ.get('audio') and os.path.normcase(os.path.abspath(WJ['audio'])) != os.path.normcase(os.path.abspath(wav)):
    print(f"WARNING: {wj} was measured on {WJ['audio']}, not on {wav} — word times must come from the SAME file")
S = json.load(open('script/script.json', encoding='utf-8'))
toks = [(l['id'], t) for l in S['lines'] for t in l['text'].split() if t]
if len(toks) != len(W):
    print(f'MISMATCH: script has {len(toks)} tokens, ASR has {len(W)} words')
    for i in range(max(len(toks), len(W))):
        a = toks[i][1] if i < len(toks) else '—'
        b = W[i]['w'] if i < len(W) else '—'
        print(f'{i:3d} {a:>16s} | {b}')
    sys.exit(1)
lines = {}
for (lid, _), w in zip(toks, W):
    lines.setdefault(lid, []).append(w)
out = []
for l in S['lines']:
    ws = lines[l['id']]
    out.append({'id': l['id'], 'start': round(ws[0]['start'] + off, 3), 'end': round(ws[-1]['end'] + off, 3), 'words': [round(w['start'] + off, 3) for w in ws], 'ends': [round(w['end'] + off, 3) for w in ws]})
dur = W[-1]['end'] + off
prov = provisional.lookup(wav)
json.dump({'source': wav, 'offset': off, 'duration': round(dur, 3), 'provisional': prov or False, 'lines': out}, open('src/voice.generated.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print('voice timing written ·', len(W), 'words · last word ends', round(dur, 2), 's (film)')
if prov:
    print(f"PROVISIONAL voice ({prov.get('voice', '?')}): the film is timed to a stand-in; deliverables will be labelled PROVISIONAL")
elif os.path.exists(provisional.REG):
    print(f'voice: {wav} is NOT a registered stand-in → treated as the real voice. If it was derived from the provisional take '
          f'(repair/edit), register it: python tools/temp_voice.py --mark {wav}')
