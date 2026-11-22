"""python tools/tighten_pauses.py <in.wav> <out.wav> [max_pause=0.5] [thresh_db=-42]

In-take pause tightening — SILENCE ONLY, inside ONE continuous take. Every silent run longer than max_pause is
shortened to max_pause by removing samples from its MIDDLE; the speech on both sides and the first/last part of each
pause stay bit-identical (a 5 ms fade to zero sits on each side of the cut, inside the silence, so the cut can't
click). Leading silence is trimmed to 0.1 s and trailing silence to 0.3 s. Prints every edit.

Why: stock TTS engines (the provisional route, tools/temp_voice.py) insert ~1 s after every sentence/ellipsis, which
stretched a 72-word script from ~40 s to 55–66 s. Shortening those pauses keeps ONE read — the voice, pitch and
breath of the take are untouched; only the gaps get shorter.

Limits (read before using it on anything else):
- Never a splice tool. It never moves, repeats or joins speech from two takes — patching phrases from another
  generation into a narration is heard at once as "the voice changes" (references/voice.md). One input file = one take.
- "Silence" = every 10 ms frame whose PEAK is below thresh_db. A breath, a soft trailing consonant or a room-tone
  bed above that level is not silence and is kept; a breath BELOW it is treated as silence and may be shortened.
  On a noisy recording raise thresh_db only after listening; on a clean TTS take the default is right.
- It changes the take's timing: run tools/whisper_words.py + tools/voice_from_whisper.py on the OUTPUT (never reuse
  word times measured on the input).
- Pauses are delivery. Below ~0.35 s sentence pauses sound breathless; the CTA and the turn often want MORE than
  max_pause — to keep a specific pause long, tighten with a larger max_pause or edit that one gap by hand.
- On a real (ElevenLabs / recorded) take, prefer regenerating with the pacing you want; use this only when the take
  is otherwise the chosen one and its pauses are plainly too long.
If the input is registered as a provisional voice (audio/voice/PROVISIONAL.json), the output is registered too."""
import sys

try:  # Windows cp1252 consoles: the prints below use → · ≈ — never crash mid-write on them
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import numpy as np
import soundfile as sf


def tighten(y, sr, max_pause=0.5, thresh_db=-42.0, lead=0.1, tail=0.3, fade=0.005):
    """returns (tightened audio, [(output t of the cut, old pause s, new pause s), ...])"""
    th = 10 ** (thresh_db / 20)
    mono = np.abs(y) if y.ndim == 1 else np.abs(y).max(axis=1)
    win = max(1, int(0.01 * sr))
    n = len(mono) // win
    quiet = mono[:n * win].reshape(n, win).max(axis=1) < th
    runs, i = [], 0
    while i < n:
        if quiet[i]:
            j = i
            while j < n and quiet[j]:
                j += 1
            runs.append((i * win, j * win))
            i = j
        else:
            i += 1
    keep, cur, removed, edits = [], 0, 0, []
    fl = max(1, int(fade * sr))
    for a, b in runs:
        if a == 0 or b >= len(y) - win:
            continue  # leading / trailing silence handled below
        L = (b - a) / sr
        if L <= max_pause:
            continue
        cut = int(round((L - max_pause) * sr))
        mid = (a + b) // 2
        c0, c1 = mid - cut // 2, mid - cut // 2 + cut
        left = y[cur:c0].copy()
        k = min(fl, len(left))
        if k:
            ramp = np.linspace(1, 0, k)
            left[-k:] *= ramp if y.ndim == 1 else ramp[:, None]
        keep.append(left)
        edits.append((round((c0 - removed) / sr, 3), round(L, 3), round(max_pause, 3)))
        removed += cut
        cur = c1
        k = min(fl, len(y) - c1)
        if k:
            seg = y[c1:c1 + k].copy()
            ramp = np.linspace(0, 1, k)
            seg *= ramp if y.ndim == 1 else ramp[:, None]
            keep.append(seg)
            cur = c1 + k
    keep.append(y[cur:])
    z = np.concatenate(keep)
    # leading silence → `lead` s, trailing silence → `tail` s (measured on the output)
    zm = np.abs(z) if z.ndim == 1 else np.abs(z).max(axis=1)
    loud = np.nonzero(zm >= th)[0]
    if len(loud):
        z = z[max(0, loud[0] - int(lead * sr)):min(len(z), loud[-1] + int(tail * sr))]
    return z, edits


if __name__ == '__main__':
    if len(sys.argv) < 3:
        raise SystemExit(__doc__)
    src, dst = sys.argv[1], sys.argv[2]
    maxp = float(sys.argv[3]) if len(sys.argv) > 3 else 0.5
    thdb = float(sys.argv[4]) if len(sys.argv) > 4 else -42.0
    y, sr = sf.read(src, dtype='float32')
    z, edits = tighten(y, sr, maxp, thdb)
    sf.write(dst, z, sr, subtype='PCM_16')
    print(f'{src}: {len(y) / sr:.2f}s -> {len(z) / sr:.2f}s · {len(edits)} pauses shortened to {maxp}s')
    for e in edits:
        print('  pause at output t≈%.2fs  %.2fs -> %.2fs' % e)
    import provisional
    info = provisional.lookup(src)
    if info:
        provisional.register(dst, **{k: v for k, v in info.items() if k not in ('path', 'made', 'derived_from', 'step')}, derived_from=src.replace('\\', '/'), step='tighten_pauses')
        print(f'  PROVISIONAL voice (input is registered) → {dst} registered in {provisional.REG}')
    print('  next: re-measure the word times on THIS file (tools/whisper_words.py → tools/voice_from_whisper.py)')
