# python tools/srt.py [out.srt] → subtitles from the measured line timings (src/voice.generated.json) and the DISPLAY
# text of script/script.json — each line's `text` (what the screen shows), never its `say` (the respelled/diacritised
# text a TTS engine reads, voice.md › Respell). Long lines (> 42 chars) split into two rows at the sentence mark
# (؟ ? ! .) or comma/colon nearest the middle, else at the space nearest the middle. RTL lines are wrapped in RLE…PDF
# (U+202B/U+202C) so players keep punctuation on the correct side; UTF-8 with BOM.
# Safety net (cold test D: pronunciation hints typed into `text` leaked into the SRT — «أبنيهْ», «<الكلمة>ْ،» — and were
# cleaned by hand): a sukun (U+0652) is never display text, so it is always stripped here, with a warning naming
# the line; other hints (an added ḍamma, a doubled vowel) can't be told from real spelling — put them in `say`.
import json, sys

try:
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass

out = sys.argv[1] if len(sys.argv) > 1 else 'deliver/film.srt'
V = json.load(open('src/voice.generated.json', encoding='utf-8'))
S = json.load(open('script/script.json', encoding='utf-8'))
rtl = S.get('language', 'ar') in ('ar', 'fa', 'he', 'ur')
SUKUN = 'ْ'
text = {}
for l in S['lines']:
    t = l['text']
    if SUKUN in t:
        print(f"WARNING: {l['id']} has a sukun in its display text — stripped from the SRT; pronunciation hints belong in \"say\"")
        t = t.replace(SUKUN, '')
    text[l['id']] = t


def ts(s):
    ms = int(round(s * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); sec, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{sec:02d},{ms:03d}'


def split2(t):
    mid = len(t) // 2
    for marks in ('؟?!.', '،,:…؛;'):
        c = [k for k, ch in enumerate(t[:-1]) if ch in marks and abs(k - mid) < len(t) * 0.3]
        if c:
            k = min(c, key=lambda k: abs(k - mid)) + 1
            return t[:k].strip() + '\n' + t[k:].strip()
    sp = [k for k, ch in enumerate(t) if ch == ' ']
    if sp:
        k = min(sp, key=lambda k: abs(k - mid))
        return t[:k].strip() + '\n' + t[k:].strip()
    return t


cues = []
L = V['lines']
for i, l in enumerate(L):
    t = text[l['id']]
    start = l['start'] - 0.05
    nxt = L[i + 1]['start'] - 0.08 if i + 1 < len(L) else l['end'] + 2.5
    end = min(max(l['end'] + 0.35, start + 1.2), nxt)
    if len(t) > 42:
        t = split2(t)
    body = '\n'.join(f'‫{row}‬' for row in t.split('\n')) if rtl else t
    cues.append(f'{len(cues) + 1}\n{ts(start)} --> {ts(end)}\n{body}\n')
open(out, 'w', encoding='utf-8-sig').write('\n'.join(cues))
print(out, len(cues), 'cues')
