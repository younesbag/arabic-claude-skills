# python tools/fake_timing.py [offset=0.5] [rate_wps from script.json]
# PLACEHOLDER word timings from script/script.json so shots can be built and rendered BEFORE the voice exists.
# Word length ∝ letters, pauses at punctuation (، 0.18 s · … 0.35 s · . ؟ ! : 0.45 s). Replace with measured timings
# (tools/whisper_words.py + tools/voice_from_whisper.py) as soon as the chosen take exists — the picture follows.
import json, re, sys

S = json.load(open('script/script.json', encoding='utf-8'))
off = float(sys.argv[1]) if len(sys.argv) > 1 else 0.5
rate = float(S.get('rate_wps', 2.1))
words_all = [w for l in S['lines'] for w in l['text'].split()]
letters = lambda w: len(re.sub(r'[^\w]', '', w)) or 1
avg = sum(letters(w) for w in words_all) / len(words_all)
t = off
lines = []
for l in S['lines']:
    ws, we = [], []
    for w in l['text'].split():
        d = (1.0 / rate) * (0.55 + 0.45 * letters(w) / avg)
        ws.append(round(t, 3))
        t += d
        we.append(round(t, 3))
        if re.search(r'[.؟?!:]$', w):
            t += 0.45
        elif w.endswith('…') or w.endswith('...'):
            t += 0.35
        elif re.search(r'[،,]$', w):
            t += 0.18
    lines.append({'id': l['id'], 'start': ws[0], 'end': we[-1], 'words': ws, 'ends': we})
json.dump({'source': None, 'placeholder': True, 'offset': off, 'duration': round(t, 3), 'lines': lines}, open('src/voice.generated.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(f'placeholder timing · {len(words_all)} words · speech ends {lines[-1]["end"]:.2f}s')
