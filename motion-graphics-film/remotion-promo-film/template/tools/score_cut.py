# python tools/score_cut.py [audio/score_plan.json] → audio/score.wav
# Cuts a generated music track onto the film's bar grid. Every splice sits on a bar line of BOTH the film and the
# source, with equal-power fades, so the groove never skips. Generated music ignores the requested length and its
# sections rarely fall where the story turns — analyse it first (tools/music_analyze.py: tempo, beats, sections),
# then map film spans to source spans in the plan:
# {"source": "audio/music/score.mp3", "out": "audio/score.wav",
#  "pieces": [
#    {"film": [0.0, 10.8], "src": 9.6, "gain": [[0.0, 0], [0.03, 1], [9.62, 1], [10.2, 0.62], [10.8, 0]]},
#    {"film": [10.2, 21.6], "src": 29.4, "gain": [[10.2, 0], [10.8, 1], [21.588, 1], [21.6, 0]]}]}
# gain points are (film second, 0–1) — overlapping pieces crossfade. Without a plan: one piece from source 0 with a
# 30 ms fade-in and a 1.5 s fade-out to the film length.
# Typical map: a riser → hit landing on the turn word; near-silence under the question; the groove entering on the
# brand name; a lift under the proof; the last bar resolving under the end-card hold.
import json, math, os, sys
import numpy as np, librosa, soundfile as sf

SR = 48000
plan_path = sys.argv[1] if len(sys.argv) > 1 else 'audio/score_plan.json'
V = json.load(open('src/voice.generated.json', encoding='utf-8'))
TOTAL = math.ceil((V['lines'][-1]['end'] + 4.2) * 10) / 10  # = grid.ts TOTAL_SEC
plan = json.load(open(plan_path, encoding='utf-8')) if os.path.exists(plan_path) else {
    'source': next((os.path.join('audio/music', f) for f in sorted(os.listdir('audio/music')) if f.endswith(('.mp3', '.wav'))), None),
    'out': 'audio/score.wav',
    'pieces': [{'film': [0.0, TOTAL], 'src': 0.0, 'gain': [[0.0, 0], [0.03, 1], [TOTAL - 1.5, 1], [TOTAL, 0]]}],
}
src, _ = librosa.load(plan['source'], sr=SR, mono=False)
if src.ndim == 1:
    src = np.vstack([src, src])
out = np.zeros((2, int(TOTAL * SR)), dtype=np.float32)
for p in plan['pieces']:
    f0, f1 = p['film']
    f1 = min(f1, TOTAL)
    a, b = int(f0 * SR), int(f1 * SR)
    s = int(p['src'] * SR)
    seg = src[:, s:s + (b - a)]
    if seg.shape[1] < b - a:
        seg = np.pad(seg, ((0, 0), (0, b - a - seg.shape[1])))
    t = (np.arange(b - a) + a) / SR
    g = np.interp(t, [q[0] for q in p['gain']], [q[1] for q in p['gain']])
    out[:, a:b] += seg * np.sin(g * np.pi / 2)  # equal-power
sf.write(plan.get('out', 'audio/score.wav'), out.T, SR, subtype='PCM_24')
print(f"{plan.get('out', 'audio/score.wav')} · {TOTAL}s · {len(plan['pieces'])} pieces · peak {20 * np.log10(np.abs(out).max() + 1e-9):.1f} dBFS")
