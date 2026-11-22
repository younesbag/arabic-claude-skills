# python tools/cuts.py <film.mp4> [--voice src/voice.generated.json] [--grid src/film/grid.ts] [--dry take.wav] [--allow a-b[,c-d,...]]
# Hard-cut detector that does not need a reference: flags a frame transition only when THREE signals agree —
# (1) a frame-diff spike clearly above its local neighbourhood (ratio, not an absolute threshold, so it survives
# loud/quiet stretches), (2) a large luma-histogram change (a real cut swaps the whole picture), AND (3) the spike
# decays to near-nothing on the VERY NEXT frame (a genuine hard cut is a one-frame event: the new picture is
# momentarily static right after the swap). Verified on real footage (a real promo master, 2026-09-25, 16 raw
# candidates): (1)+(2) alone still fired on non-cuts — a UI element easing in (diff ~5, decays over ~6 frames), a
# button micro-interaction, and multi-frame wipes/flash-reveals (diff ~10-75, decaying over 5-10 frames, e.g. the
# logo-reveal wipe at 12.9s and the radial "اشترك" flash at 44.9s) — all of them kept diff[i+1] >= ~0.7*diff[i].
# The 8 confirmed real cuts (instant scene swaps, verified by extracting and reading the frames) all had
# diff[i+1] <= ~0.4*diff[i]. DECAY_RATIO_MAX below sits in the wide gap between those two groups; if a new film's
# transitions don't fit this shape, re-verify the same way (extract frames around each candidate, Read them).
#
# Word/pause classification, two modes:
#   ASR-only (no --dry): a cut is "candidate (ASR bounds): inside-word" if it lands inside a spoken word (word
#   start+0.04s .. end-0.04s, using the film-time values voice.generated.json already carries), else "pause" or
#   "before-first-word". Labelled "candidate" because ASR word boundaries alone are not reliable enough to fail a
#   cut on — see below. This mode is a fallback for when no dry take is available.
#   Acoustic (--dry take.wav): re-checks each cut against the ACTUAL voice audio instead of trusting ASR word
#   bounds. Root cause found 2026-09-25 reviewing a real promo master: ASR word ends swallow the comma/full-stop
#   pause after them, and word starts run 40-80ms late — so ASR "inside-word" routinely just means "in the pause
#   next to a word", not an actual mid-word edit. Verified against the dry take (takeC_fixed.wav, the film's own
#   offset from voice.generated.json maps take-time -> film-time): of the 8 real cuts, ASR flagged 4 as
#   inside-word, but the dry take's RMS showed all 4 sitting in near-silence (the ASR-swallowed pause), not inside
#   voiced audio. Method: 10ms-hop RMS envelope of the dry take, silence threshold = 20th-percentile RMS * 2
#   (0.0053 on takeC_fixed.wav — separates a measured silence floor of ~0.001-0.003 from voiced frames >= 0.006;
#   re-derive per take, don't hardcode). At each cut time (mapped to take-time via the voice JSON's "offset"):
#     - RMS at the cut < threshold                                -> "pause" (the common case: 6/8 on the master)
#     - RMS at the cut >= threshold (voiced) and the nearest acoustic onset before it (silence->voice transition)
#       is <= 80ms earlier                                        -> "word onset (OK)" (1/8 on the master, exactly
#       an 80ms-old onset — ASR word starts run late, so a cut here still plays clean)
#     - voiced at the cut AND the onset is > 80ms earlier (sustained voiced energy, not a fresh onset)
#                                                                  -> "mid-word" (the only failing class; 0/8 on
#       the master — this is what should stay rare after the ASR fix)
#   Exit 1 if any cut is acoustically "mid-word" (--dry given) or ASR "inside-word" (no --dry), unless allowed.
# Distance to the nearest music bar (grid.ts BPM, bar n at n*4*60/BPM s) and beat, in ms and frames, unaffected.
# Summary (--dry): "N cuts · M mid-word (acoustic) · P word-onset · Q pause · K on a bar (±2 frames)"
# Summary (no --dry): "N cuts · M inside words (ASR candidates) · K on a bar (±2 frames)"
import json, os, re, subprocess, sys
import numpy as np

# --dry acoustic classification
DRY_SR = 16000
DRY_HOP_MS = 10.0
# a cut landing this soon after a silence->voice onset still plays clean (ASR word starts run 40-80ms late anyway)
DRY_ONSET_GRACE_S = 0.08
# how far back to search for the nearest preceding onset
DRY_ONSET_LOOKBACK_S = 0.5

W, H = 192, 108
# candidate cut if the diff spike is this many times its local neighbourhood median...
SPIKE_RATIO_MIN = 3.0
# ...and the diff itself clears this floor (ignores tiny spikes during already-busy footage)...
DIFF_FLOOR = 1.2
# ...and the luma histogram actually swaps (not just brightens/dims) by at least this much (0..1, total-variation).
HIST_DIST_MIN = 0.10
# ...and it must be an isolated one-frame event: the diff right after the peak must collapse below this fraction
# of the peak (a wipe/flash/easing UI element instead keeps the diff elevated for several more frames).
DECAY_RATIO_MAX = 0.5


def get_fps(path):
    out = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', path], capture_output=True, text=True, check=True).stdout.strip()
    num, den = out.split('/')
    return float(num) / float(den)


def load_gray(path):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f'scale={W}:{H},format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(-1, H, W).astype(np.float32)


def hist_series(fr):
    # 64-bin normalised luma histogram per frame, then total-variation distance between consecutive frames.
    bins = np.linspace(0, 255, 65)
    H_ = np.array([np.histogram(f, bins=bins)[0] for f in fr], dtype=np.float64)
    H_ = H_ / H_.sum(axis=1, keepdims=True)
    return 0.5 * np.abs(np.diff(H_, axis=0)).sum(axis=1)


def local_baseline(x, i, radius=6, excl=1):
    lo, hi = max(0, i - radius), min(len(x), i + radius + 1)
    idx = [j for j in range(lo, hi) if abs(j - i) > excl]
    return float(np.median(x[idx])) if idx else 0.0


def detect_cuts(path):
    fr = load_gray(path)
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))
    hdist = hist_series(fr)
    n = len(diff)
    candidate = np.zeros(n, dtype=bool)
    for i in range(n):
        base = local_baseline(diff, i)
        ratio = diff[i] / (base + 0.2)
        if ratio >= SPIKE_RATIO_MIN and diff[i] >= DIFF_FLOOR and hdist[i] >= HIST_DIST_MIN:
            candidate[i] = True
    # merge adjacent candidates (gap <= 1 frame) into one cut event, keep the frame with the strongest diff
    events = []
    i = 0
    idxs = np.where(candidate)[0]
    j = 0
    while j < len(idxs):
        k = j
        while k + 1 < len(idxs) and idxs[k + 1] - idxs[k] <= 1:
            k += 1
        group = idxs[j:k + 1]
        best = int(group[np.argmax(diff[group])])
        nxt = float(diff[best + 1]) if best + 1 < len(diff) else 0.0
        if nxt <= DECAY_RATIO_MAX * diff[best]:  # isolated one-frame spike = real cut; a lingering one = a wipe/UI ease
            events.append(best)
        j = k + 1
    return events, diff, hdist


def get_bar_beat(grid_path):
    # grid.ts either exports BPM (bar = 4*60/BPM, beat = 60/BPM) or exports BAR/BEAT directly in seconds.
    if not grid_path or not os.path.isfile(grid_path):
        return None, None
    txt = open(grid_path, encoding='utf-8').read()
    m_bpm = re.search(r'\bBPM\s*=\s*([0-9.]+)', txt)
    if m_bpm:
        bpm = float(m_bpm.group(1))
        return 4 * 60 / bpm, 60 / bpm
    m_bar = re.search(r'\bBAR\s*=\s*([0-9.]+)', txt)
    m_beat = re.search(r'\bBEAT\s*=\s*([0-9.]+)', txt)
    if m_bar and m_beat:
        return float(m_bar.group(1)), float(m_beat.group(1))
    return None, None


def load_voice(voice_path):
    if not voice_path or not os.path.isfile(voice_path):
        return None
    return json.load(open(voice_path, encoding='utf-8'))


def classify_time(V, t):
    lines = V['lines']
    if not lines:
        return 'pause', None
    if t < lines[0]['words'][0]:
        return 'before-first-word', None
    for L in lines:
        for i, (ws_, we_) in enumerate(zip(L['words'], L['ends'])):
            if ws_ + 0.04 <= t <= we_ - 0.04:
                return 'inside-word', f"{L['id']}#{i}"
    return 'pause', None


def load_dry_rms(path, sr=DRY_SR, hop_ms=DRY_HOP_MS):
    # 10ms-hop RMS envelope of a dry (music/SFX-free) voice take, used to check a cut against the actual audio
    # instead of ASR word bounds (see module docstring for why ASR bounds alone are unreliable).
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-ac', '1', '-ar', str(sr), '-f', 's16le', '-'], capture_output=True, check=True).stdout
    pcm = np.frombuffer(raw, np.int16).astype(np.float32) / 32768.0
    hop = int(round(sr * hop_ms / 1000.0))
    n = len(pcm) // hop
    if n == 0:
        return np.zeros(0, dtype=np.float64), hop_ms / 1000.0
    frames = pcm[:n * hop].reshape(n, hop)
    rms = np.sqrt((frames ** 2).mean(axis=1) + 1e-12)
    return rms, hop_ms / 1000.0


def classify_acoustic(t_film, offset, rms, hop_dur, thr):
    # Maps film-time -> take-time via the voice JSON's offset, then classifies against the dry take's RMS.
    t_take = t_film - offset
    idx = int(round(t_take / hop_dur))
    if idx < 0 or idx >= len(rms):
        return 'n/a (outside dry take)'
    if rms[idx] < thr:
        return 'pause'
    # voiced at the cut: find the nearest preceding onset (the start of this voiced run) and time since it
    lookback = max(1, int(round(DRY_ONSET_LOOKBACK_S / hop_dur)))
    onset_idx = idx
    j = idx
    lo = max(0, idx - lookback)
    while j > lo and rms[j - 1] >= thr:
        j -= 1
    onset_idx = j
    # onset_idx is the first frame of the voiced run; if the run already covers the lookback window with no
    # preceding silence found, treat it as "too old" (mid-word) rather than guessing further back.
    if onset_idx == lo and rms[max(0, lo - 1)] >= thr:
        time_since_onset = DRY_ONSET_LOOKBACK_S + 1.0
    else:
        time_since_onset = (idx - onset_idx) * hop_dur
    if time_since_onset <= DRY_ONSET_GRACE_S:
        return 'word onset (OK)'
    return 'mid-word'


def parse_allow(s):
    out = []
    if not s:
        return out
    for part in s.split(','):
        a, b = part.split('-')
        out.append((float(a), float(b)))
    return out


def main():
    argv = sys.argv[1:]
    FLAGS = {'--voice', '--grid', '--dry', '--allow'}
    flags, pos, i = {}, [], 0
    while i < len(argv):
        a = argv[i]
        if a in FLAGS and i + 1 < len(argv):
            flags[a] = argv[i + 1]
            i += 2
        else:
            pos.append(a)
            i += 1
    if not pos:
        print('usage: cuts.py <film.mp4> [--voice src/voice.generated.json] [--grid src/film/grid.ts] [--dry take.wav] [--allow a-b,...]')
        sys.exit(2)
    film = pos[0]
    voice_path = flags.get('--voice', 'src/voice.generated.json')
    grid_path = flags.get('--grid', 'src/film/grid.ts')
    dry_path = flags.get('--dry')
    allow = parse_allow(flags.get('--allow'))

    fps = get_fps(film)
    events, diff, hdist = detect_cuts(film)
    V = load_voice(voice_path)
    bar_dur, beat_dur = get_bar_beat(grid_path)

    if V is None:
        print(f'(no voice file at {voice_path} — word/pause classification skipped)')
    if bar_dur is None:
        print(f'(no BPM/BAR+BEAT found at {grid_path} — bar/beat distance skipped)')

    dry_rms, dry_hop, dry_thr, dry_offset = None, None, None, None
    if dry_path:
        if V is None or 'offset' not in V:
            print(f'(--dry given but no usable offset in {voice_path} — falling back to ASR-only classification)')
        elif not os.path.isfile(dry_path):
            print(f'(--dry file not found at {dry_path} — falling back to ASR-only classification)')
        else:
            dry_rms, dry_hop = load_dry_rms(dry_path)
            if len(dry_rms) == 0:
                print(f'(--dry file at {dry_path} decoded to zero frames — falling back to ASR-only classification)')
                dry_rms = None
            else:
                dry_thr = float(np.percentile(dry_rms, 20)) * 2
                dry_offset = V['offset']
                print(f'dry take: {dry_path} · silence threshold {dry_thr:.4f} (20th-pct RMS * 2) · offset {dry_offset:.3f}s')

    inside_word = 0  # ASR-only mode counter (no --dry)
    mid_word = 0      # acoustic mode counter (--dry)
    word_onset = 0
    pause_n = 0
    on_bar = 0
    print(f'{film}: {fps:.3f} fps · {len(diff) + 1} frames')
    for idx in events:
        t = (idx + 1) / fps  # diff[idx] is the transition FROM frame idx TO idx+1 — the cut is frame idx+1
        allowed = any(a <= t <= b for a, b in allow)
        asr_cls, detail = classify_time(V, t) if V is not None else ('n/a', None)

        if dry_rms is not None:
            cls = classify_acoustic(t, dry_offset, dry_rms, dry_hop, dry_thr)
            if cls == 'mid-word':
                if not allowed:
                    mid_word += 1
            elif cls == 'word onset (OK)':
                word_onset += 1
            elif cls == 'pause':
                pause_n += 1
            label = cls + (f' [ASR said {asr_cls}' + (f' ({detail})' if detail else '') + ']' if asr_cls == 'inside-word' else '')
        else:
            if asr_cls == 'inside-word' and not allowed:
                inside_word += 1
            label = f'candidate (ASR bounds): {asr_cls}' + (f' ({detail})' if detail else '')

        line = f'  {t:7.3f}s  frame {idx + 1:5d}  diff {diff[idx]:5.2f}  hist {hdist[idx]:.3f}  {label}'
        if bar_dur:
            near_bar = round(t / bar_dur)
            d_bar = t - near_bar * bar_dur
            near_beat = round(t / beat_dur)
            d_beat = t - near_beat * beat_dur
            bar_fr = d_bar * fps
            beat_fr = d_beat * fps
            tag = '  ON BAR' if abs(bar_fr) <= 2 else ''
            if abs(bar_fr) <= 2:
                on_bar += 1
            line += f'  bar#{near_bar} Δ{d_bar * 1000:+.0f}ms({bar_fr:+.1f}fr)  beat#{near_beat} Δ{d_beat * 1000:+.0f}ms({beat_fr:+.1f}fr){tag}'
        if allowed:
            line += '  [allowed]'
        print(line)

    if dry_rms is not None:
        print(f'{len(events)} cuts · {mid_word} mid-word (acoustic) · {word_onset} word-onset · {pause_n} pause · {on_bar} on a bar (±2 frames)')
        sys.exit(1 if mid_word else 0)
    else:
        print(f'{len(events)} cuts · {inside_word} inside words (ASR candidates) · {on_bar} on a bar (±2 frames)')
        sys.exit(1 if inside_word else 0)


if __name__ == '__main__':
    main()
