#!/usr/bin/env python3
"""tools/signature.py -- numeric "motion-signature" gate for rendered motion-graphics films.

Style-independent craft metrics on a rendered MP4, ported from the ad-hoc analysers in
the original reference-analysis scripts (motion-refs/analysis/: _signature.py, _eventshape.py, _audio.py,
_tools/{base,compare,hits,flow,rhythm}.py, _tools_R04-R06/{compare,core}.py). Those scripts produced
the numbers already published in WHY_BETTER.md / TEMPLATE_PLAN.md / R0x/SPEC.md; this tool re-derives
them from a single CLI so any new render (ours or reference) can be scored the same way and gated
against named target profiles.

CLI:
  python tools/signature.py <video.mp4> [--beats out/beats.json] [--bpm 120 --offset-s 0.07 | --auto-grid]
         [--profile reference_class | --targets targets.json] [--out out/signature.json] [--label NAME]
         [--fast] [--strict]

Exit code is always 0 unless --strict is given and at least one check FAILs (then exit 1).
"""
import argparse
import json
import os
import subprocess
import sys

import numpy as np
import cv2

# ---------------------------------------------------------------------------
# ffmpeg / ffprobe plumbing
# ---------------------------------------------------------------------------

def ffprobe_video(video):
    pr = json.loads(subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'v:0',
         '-show_entries', 'stream=r_frame_rate,width,height,nb_frames',
         '-show_entries', 'format=duration', '-of', 'json', video],
        capture_output=True, text=True, check=True).stdout)
    v = pr['streams'][0]
    n, d = v['r_frame_rate'].split('/')
    fps = float(n) / float(d)
    W, H = int(v['width']), int(v['height'])
    dur = float(pr['format']['duration'])
    return fps, W, H, dur


def has_audio_stream(video):
    pr = json.loads(subprocess.run(
        ['ffprobe', '-v', 'error', '-select_streams', 'a', '-show_entries', 'stream=index',
         '-of', 'json', video], capture_output=True, text=True, check=True).stdout)
    return len(pr.get('streams', [])) > 0


def decode_gray_320(video, fps):
    """320x180 grey proxy at NATIVE fps, ffmpeg's own (luma-weighted) gray conversion, -vsync 0.
    Exactly the proxy used by _signature.py / _eventshape.py -- this is the backbone 'd30' signal."""
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', video, '-vf', 'scale=320:180:flags=area,format=gray',
         '-vsync', '0', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    G = np.frombuffer(raw, np.uint8).reshape(-1, 180, 320)
    return G


def decode_rgb_192(video, fps, W, H):
    """192-wide colour proxy at NATIVE fps, vsync passthrough (VFR-safe), as _tools/base.py.
    Used for the burst-energy signal (unweighted-mean grey, matching base.py's g=fr.mean(3))
    and for mean_saturation (HSV S channel)."""
    pw = 192
    ph = int(round(pw * H / W / 2) * 2)
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', video, '-vsync', 'passthrough',
         '-vf', f'scale={pw}:{ph}:flags=area', '-pix_fmt', 'rgb24', '-f', 'rawvideo', '-'],
        capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, ph, pw, 3)
    return fr


def decode_gray_480(video, fps, W, H):
    """480-wide grey proxy at NATIVE fps, vsync passthrough, as _tools/flow.py (camera pass)."""
    pw = 480
    ph = int(round(pw * H / W / 2) * 2)
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', video, '-vsync', 'passthrough',
         '-vf', f'scale={pw}:{ph}:flags=area,format=gray', '-f', 'rawvideo', '-'],
        capture_output=True, check=True).stdout
    fr = np.frombuffer(raw, np.uint8).reshape(-1, ph, pw)
    return fr, pw, ph


def scene_cuts(video, fps, thr=0.25, merge_frames=3):
    """ffmpeg scene-change detection, frames merged within `merge_frames`. As _tools/*/core.py."""
    log = subprocess.run(
        ['ffmpeg', '-i', video, '-vf', f"select='gt(scene,{thr})',showinfo", '-an', '-f', 'null', '-'],
        capture_output=True, text=True).stderr
    import re
    times = [float(x) for x in re.findall(r'pts_time:([0-9.]+)', log)]
    frames = sorted(round(t * fps) for t in times)
    merged = []
    for f in frames:
        if not merged or f - merged[-1] > merge_frames:
            merged.append(f)
    return merged


def ebur128(video):
    """LUFS integrated, LRA, true peak via ffmpeg ebur128 (peak=true)."""
    import re
    eb = subprocess.run(
        ['ffmpeg', '-hide_banner', '-i', video, '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True, errors='ignore').stderr
    tail = eb[eb.rfind('Summary'):]

    def grab(p):
        m = re.search(p, tail)
        return float(m.group(1)) if m else None
    return {
        'lufs_i': grab(r'I:\s+(-?[0-9.]+) LUFS'),
        'lra': grab(r'LRA:\s+([0-9.]+) LU'),
        'true_peak': grab(r'Peak:\s+(-?[0-9.]+) dBFS'),
    }


# ---------------------------------------------------------------------------
# Pass 1: 320x180 grey @ native fps -> d30-family metrics
# ---------------------------------------------------------------------------

def pass1_metrics(G, fps):
    N = len(G)
    Gf = G.astype(np.float32)
    diff = np.r_[0, np.abs(np.diff(Gf, axis=0)).mean(axis=(1, 2))]
    lap = np.array([cv2.Laplacian(g, cv2.CV_64F).var() for g in G])
    luma = Gf.mean(axis=(1, 2))
    d30 = diff * (fps / 30.0)

    thr = np.percentile(d30, 75)
    ev = [i for i in range(2, N - 2) if d30[i] == d30[i - 2:i + 3].max() and d30[i] > max(2.0, thr)]

    # blur usage: frames whose sharpness < 50% of the rolling 2s median
    w = int(fps * 2)
    med = np.array([np.median(lap[max(0, i - w):i + w]) for i in range(N)])
    blur = (lap < 0.5 * med)
    blur_episodes = int(np.sum(np.diff(blur.astype(int)) == 1))

    # flashes: luma > 1.25x the previous 5-frame mean and +8 levels, deduped >=0.3s apart
    fl = [i for i in range(5, N) if luma[i] > 1.25 * luma[i - 5:i].mean() and luma[i] - luma[i - 5:i].mean() > 8]
    fl_ev = [fl[0]] if fl else []
    for i in fl[1:]:
        if i - fl_ev[-1] > fps * 0.3:
            fl_ev.append(i)

    # stills: runs of d30 < 0.5, >= 0.5s
    still = []
    i = 0
    while i < N:
        if d30[i] < 0.5:
            j = i
            while j < N and d30[j] < 0.5:
                j += 1
            if j - i >= fps * 0.5:
                still.append((i, j))
            i = j
        else:
            i += 1
    longest_still = max([b - a for a, b in still], default=0) / fps
    # final hold: trailing run of d30 < 0.5 (no 0.5s minimum -- any trailing calm)
    tail = 0
    for v in (d30 < 0.5)[::-1]:
        if v:
            tail += 1
        else:
            break
    final_hold_s = tail / fps
    # longest still excluding the tail hold
    still_excl = [(a, b) for a, b in still if b < N - tail] if tail > 0 else still
    # also clip a still run that overlaps the tail boundary
    if tail > 0:
        clipped = []
        for a, b in still:
            bb = min(b, N - tail)
            if bb - a >= fps * 0.5:
                clipped.append((a, bb))
        still_excl = clipped
    longest_still_excl_tail = max([b - a for a, b in still_excl], default=0) / fps

    # living holds: 1s windows with low change (mean d30 < 1.2): ECC affine start->end
    holds = []
    L = int(fps)
    for a in range(0, N - L, L):
        if d30[a + 1:a + L].mean() < 1.2:
            A = Gf[a]
            B = Gf[a + L - 1]
            M = np.eye(2, 3, dtype=np.float32)
            try:
                cc, M = cv2.findTransformECC(A, B, M, cv2.MOTION_AFFINE,
                                              (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 100, 1e-6), None, 3)
                s = float(np.sqrt(abs(np.linalg.det(M[:, :2]))))
                t = float(np.hypot(M[0, 2], M[1, 2]) * 6)
                drift = bool(abs(s - 1) > 0.004 or t > 3)
                holds.append({'a': a, 'scale_pct_s': (s - 1) * 100, 'shift_px': t, 'drift': drift})
            except cv2.error:
                pass
    living_hold_pct = round(100 * np.mean([h['drift'] for h in holds]), 0) if holds else None
    if holds:
        rates = [abs(h['scale_pct_s']) for h in holds]
        hold_push_pct_s_median = float(np.median(rates))
        signs = [np.sign(h['scale_pct_s']) for h in holds]
        pairs = list(zip(signs, signs[1:]))
        hold_push_monotonic_share = float(np.mean([a == b and a != 0 for a, b in pairs])) if pairs else None
    else:
        hold_push_pct_s_median = None
        hold_push_monotonic_share = None

    # sharpness_fast_vs_still_proxy (--fast fallback only): d30 top decile vs near-still frames. It does
    # NOT reproduce the published numbers (R01 inverts); the exact metric needs the flow pass -- see
    # pass3_camera (flow speed >= p90 vs <= p39, Laplacian variance at 480 px wide).
    still_mask = d30 < 0.5
    fast_thr = np.percentile(d30, 90)
    fast_mask = d30 >= fast_thr
    fast_med = float(np.median(lap[fast_mask])) if fast_mask.any() else None
    still_med = float(np.median(lap[still_mask])) if still_mask.any() else None
    sharpness_fast_vs_still = (fast_med / still_med) if (fast_med is not None and still_med) else None

    return {
        'N': N, 'd30': d30, 'lap': lap, 'luma': luma,
        'near_still_pct': round(float((d30 < 0.5).mean() * 100), 1),
        'longest_still_s': round(longest_still, 2),
        'longest_still_excl_tail_s': round(longest_still_excl_tail, 2),
        'final_hold_s': round(final_hold_s, 2),
        'visual_events_per_s': round(len(ev) / (N / fps), 2),
        'flash_events': [round(i / fps, 2) for i in fl_ev],
        'flashes': len(fl_ev),
        'blur_frames_pct': round(float(blur.mean() * 100), 1),
        'blur_episodes_per_s': round(blur_episodes / (N / fps), 2),
        'living_hold_pct': living_hold_pct,
        'hold_push_pct_s_median': round(hold_push_pct_s_median, 3) if hold_push_pct_s_median is not None else None,
        'hold_push_monotonic_share': round(hold_push_monotonic_share, 3) if hold_push_monotonic_share is not None else None,
        'sharpness_fast_vs_still_proxy': round(sharpness_fast_vs_still, 3) if sharpness_fast_vs_still is not None else None,
    }


def eventshape_metrics(d30, fps):
    """Ported from _eventshape.py, reusing this tool's d30 (identical formula)."""
    dd = d30
    N = len(dd)
    ev = []
    for i in range(2, N - 2):
        if dd[i] == dd[max(0, i - 6):i + 7].max() and dd[i] > 2.0:
            pk = dd[i]
            a = i
            while a > 0 and dd[a - 1] > 0.1 * pk and i - a < int(fps * 1.5):
                a -= 1
            b = i
            while b < N - 1 and dd[b + 1] > 0.1 * pk and b - i < int(fps * 2):
                b += 1
            seg = dd[i:b + 1]
            bump = any(seg[j] > seg[j - 1] * 1.25 and seg[j] > 0.2 * pk for j in range(2, len(seg)))
            onef = (dd[i - 1] < 0.3 * pk and dd[min(N - 1, i + 1)] < 0.4 * pk)
            ev.append({'f': i, 'attack_ms': round((i - a) * 1000 / fps), 'decay_ms': round((b - i) * 1000 / fps),
                       'secondary_bump': bool(bump), 'one_frame': bool(onef)})
    sm = [e for e in ev if not e['one_frame']]
    return {
        'attack_ms_median': float(np.median([e['attack_ms'] for e in sm])) if sm else None,
        'decay_ms_median': float(np.median([e['decay_ms'] for e in sm])) if sm else None,
        'secondary_bump_pct': round(100 * np.mean([e['secondary_bump'] for e in sm]), 0) if sm else None,
        'one_frame_cuts': sum(e['one_frame'] for e in ev),
    }


# ---------------------------------------------------------------------------
# Pass 2: 192-wide colour @ native fps -> bursts, restarts, saturation
# ---------------------------------------------------------------------------

def pass2_metrics(fr, fps, dur_s):
    N = len(fr)
    g = fr.astype(np.float32).mean(3)  # unweighted mean, as base.py -- deliberately NOT luma-weighted
    e = np.r_[0, np.abs(np.diff(g, axis=0)).mean(axis=(1, 2))]

    # bursts, as _tools/compare.py: smooth to ~33ms, threshold, front-loaded share
    k = max(1, int(round(fps / 30)))
    es = np.convolve(e, np.ones(k) / k, mode='same')
    thr = max(0.6, np.percentile(es, 25) * 3)
    bursts = []
    i = 0
    while i < len(es):
        if es[i] >= thr:
            j = i
            while j < len(es) and es[j] >= thr:
                j += 1
            if j - i >= 2:
                seg = es[i:j]
                pk = int(np.argmax(seg))
                bursts.append({'start': i, 'dur_s': (j - i) / fps, 'attack_frac': pk / max(1, (j - i - 1))})
            i = j
        else:
            i += 1
    att = np.array([b['attack_frac'] for b in bursts]) if bursts else np.array([0.0])

    # saturation: HSV S channel mean, as R04-R06 core.py mean_sat (there computed on a colour decode)
    sats = []
    for f in fr:
        hsv_f = cv2.cvtColor(f, cv2.COLOR_RGB2HSV)
        sats.append(float(hsv_f[..., 1].mean()))
    mean_saturation = float(np.mean(sats))

    return {
        'e': e, 'es': es,
        'motion_bursts_per_s': round(len(bursts) / dur_s, 2),
        'burst_attack_frac_median': round(float(np.median(att)), 2),
        'front_loaded_share': round(float((att < 0.25).mean()), 2),
        'mean_saturation': round(mean_saturation, 1),
    }


def restarts_metric(d30, fps, dur_s):
    """Ported from _tools_R04-R06/compare.py: 'motion onsets' = diff crosses 1.5 upward after >=0.2s
    quiet below 1.0. The original operated on a 160x90 ORB-pass diff column at a similar (d30-like)
    scale; we reuse this tool's own d30 signal (320x180, exactly as _signature.py) since both are the
    same family of mean-abs-diff-normalised-to-30fps proxies and the absolute thresholds (1.0/1.5) were
    picked on that same scale."""
    ev = 0
    quiet = 0
    for x in d30:
        if x < 1.0:
            quiet += 1
        elif x > 1.5 and quiet >= 0.2 * fps:
            ev += 1
            quiet = 0
        elif x >= 1.0:
            quiet = 0
    return round(ev / dur_s * 10, 2)


# ---------------------------------------------------------------------------
# Pass 3 (skipped by --fast): 480-wide grey @ native fps -> camera metrics
# ---------------------------------------------------------------------------

def pass3_camera(video, fps, W, H):
    fr, pw, ph = decode_gray_480(video, fps, W, H)
    N = len(fr)
    prev = None
    fm = np.zeros(N)
    cs = np.zeros(N)
    tr = np.zeros(N)
    lap = np.zeros(N)
    for n in range(N):
        g = fr[n]
        lap[n] = cv2.Laplacian(g, cv2.CV_64F).var()
        if prev is not None:
            flow = cv2.calcOpticalFlowFarneback(prev, g, None, 0.5, 3, 15, 3, 5, 1.2, 0)
            mag = np.hypot(flow[..., 0], flow[..., 1])
            fm[n] = float(mag.mean()) * (1920 / pw) * fps
            pts = cv2.goodFeaturesToTrack(prev, 400, 0.01, 6)
            if pts is not None and len(pts) >= 8:
                nxt, st, _ = cv2.calcOpticalFlowPyrLK(prev, g, pts, None, winSize=(21, 21), maxLevel=3)
                ok = st.ravel() == 1
                if ok.sum() >= 8:
                    M, inl = cv2.estimateAffinePartial2D(pts[ok], nxt[ok], method=cv2.RANSAC, ransacReprojThreshold=1.0)
                    if M is not None:
                        s = float(np.hypot(M[0, 0], M[1, 0]))
                        c = np.array([pw / 2, ph / 2])
                        tc = M[:, :2] @ c + M[:, 2] - c
                        cs[n] = abs(s - 1) * fps
                        tr[n] = float(np.hypot(tc[0], tc[1])) * (1920 / W) * fps
        prev = g
    cam = (cs > 0.024) | (tr > 60)
    still = fm < 3.0
    # sharpness_fast_vs_still -- reconstruction of compare_motionblur_proxy.json (the original script was lost;
    # recovered 2026-09-28 by a grid search over the published per-frame flow CSVs: the fast set = Farneback flow
    # speed (px/s @1920) >= its p90 matches the published fast medians EXACTLY; slow = <= its p39 reproduces the
    # slow medians best -- R01 0.59, R02 0.87, R03 0.18, ours01 0.78, ours02 1.14, ours03 0.98 (p40 gives R02 0.82)).
    # Ratio of the median Laplacian variance of the 480-wide grey frames; < 1 = fast frames are blurrier (motion blur).
    # Measured spread: energetic refs 0.18-0.59 (R03, R07, R08, R01), calm 0.75-0.99 (R05, R02, R06, R04), stop-motion
    # R09 1.68 -- a style-dependent metric, gated per template, not in reference_class.
    sp = fm[1:]
    lp = lap[1:]
    sharp = None
    p90 = None
    if len(sp) > 10:
        p90 = float(np.percentile(sp, 90))
        fast = sp >= p90
        slow = sp <= np.percentile(sp, 39)
        if fast.any() and slow.any() and np.median(lp[slow]) > 0:
            sharp = float(np.median(lp[fast]) / np.median(lp[slow]))

    def lrun(mask):
        b = c = 0
        for v in mask:
            c = c + 1 if v else 0
            b = max(b, c)
        return b
    return {
        'camera_moving_share': round(float(cam[1:].mean()), 3) if N > 1 else None,
        'longest_camera_static_s': round(lrun(~cam[1:]) / fps, 2) if N > 1 else None,
        'sharpness_fast_vs_still': round(sharp, 3) if sharp is not None else None,
        'p90_speed_px_s': round(p90, 1) if p90 is not None else None,
    }


# ---------------------------------------------------------------------------
# Beat alignment (motion PEAKS vs a grid) -- as _tools/hits.py --peak
# ---------------------------------------------------------------------------

def resolve_grid(args, video):
    """Priority: --beats grid.json 'grid' key > --bpm/--offset-s > --auto-grid (librosa on the file's
    own audio) > None (beat metrics skipped)."""
    if args.beats and os.path.exists(args.beats):
        beats = json.load(open(args.beats, encoding='utf-8'))
        g = beats.get('grid')
        if g and g.get('bpm'):
            fps = args.fps_hint
            offset_s = (g.get('offsetF', 0) or 0) / fps if fps else 0.0
            return float(g['bpm']), offset_s, beats
        return None, None, beats
    if args.bpm:
        return float(args.bpm), float(args.offset_s or 0.0), None
    if args.auto_grid:
        if not has_audio_stream(video):
            return None, None, None
        import librosa
        wav = video + '.__grid.wav'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-ac', '1', '-ar', '22050', wav], check=True)
        try:
            y, sr = librosa.load(wav, sr=22050, mono=True)
            tempo, beats_t = librosa.beat.beat_track(y=y, sr=sr, units='time')
            tempo = float(np.atleast_1d(tempo)[0])
            fb = float(beats_t[0]) if len(beats_t) else 0.0
            return tempo, fb, None
        finally:
            if os.path.exists(wav):
                os.remove(wav)
    return None, None, None


def beat_metrics(e, cuts_frames, fps, dur_s, bpm, offset_s):
    """Motion PEAKS (hits.py --peak): onsets where smoothed energy rises through threshold after >=3
    calmer frames, then walk to the local peak within the run. Aligned to grid + cuts alignment."""
    k = max(1, int(round(fps / 30)))
    es = np.convolve(e, np.ones(k) / k, mode='same')
    thr = max(0.6, np.percentile(es, 25) * 3)
    on = []
    i = 3
    while i < len(es):
        if es[i] >= thr and (es[i - 3:i] < thr).all():
            on.append(i)
            i += int(fps * 0.15)
        else:
            i += 1
    pk = []
    for o in on:
        j = o
        while j + 1 < len(es) and es[j + 1] >= thr:
            j += 1
        pk.append(o + int(np.argmax(es[o:j + 1])))
    ev = sorted(set(pk) | set(cuts_frames))
    tol_fr = 2 if fps > 45 else 1
    per = 60.0 / bpm
    fb = offset_s
    beat_fr = per * fps
    rows = []
    for f in ev:
        t = f / fps
        q = (t - fb) / per
        db = (q - round(q)) * per * fps
        q8 = q * 2
        d8 = (q8 - round(q8)) * per / 2 * fps
        rows.append({'f': f, 'is_cut': f in cuts_frames, 'db': db, 'd8': d8})
    n = len(rows)
    hb = sum(abs(r['db']) <= tol_fr for r in rows)
    h8 = sum(abs(r['d8']) <= tol_fr for r in rows)
    chance_b = min(1.0, (2 * tol_fr + 1) / beat_fr) if beat_fr > 0 else None
    beat_peak_share = round(hb / n, 3) if n else None
    beat_chance = round(chance_b, 3) if chance_b is not None else None
    beat_lock_ratio = round(beat_peak_share / beat_chance, 2) if (beat_peak_share is not None and beat_chance) else None
    eighth_peak_share = round(h8 / n, 3) if n else None
    median_offset_8th_f = round(float(np.median([abs(r['d8']) for r in rows])), 2) if n else None
    cut_rows = [r for r in rows if r['is_cut']]
    cuts_on_beat_share = round(sum(abs(r['db']) <= tol_fr for r in cut_rows) / len(cut_rows), 3) if cut_rows else None
    return {
        'beat_peak_share': beat_peak_share, 'beat_chance': beat_chance, 'beat_lock_ratio': beat_lock_ratio,
        'eighth_peak_share': eighth_peak_share, 'median_offset_8th_f': median_offset_8th_f,
        'cuts_on_beat_share': cuts_on_beat_share, 'n_events': n,
    }


# ---------------------------------------------------------------------------
# Audio metrics (lufs/lra/truepeak via ffmpeg; centroid/high-share via librosa, as _audio.py)
# ---------------------------------------------------------------------------

def audio_metrics(video):
    lo = ebur128(video)
    if not has_audio_stream(video):
        return {**lo, 'centroid_hz': None, 'high_share_6k': None}
    import librosa
    wav = video + '.__audio.wav'
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', video, '-ac', '1', '-ar', '22050', wav], check=True)
    try:
        y, sr = librosa.load(wav, sr=22050, mono=True)
        S = np.abs(librosa.stft(y, n_fft=2048, hop_length=512))
        freqs = librosa.fft_frequencies(sr=sr, n_fft=2048)
        tot = S.sum(0) + 1e-9
        high = S[(freqs >= 6000) & (freqs < 11025)].sum(0) / tot
        cent = librosa.feature.spectral_centroid(S=S, sr=sr)[0]
        return {**lo, 'centroid_hz': round(float(np.median(cent)), 0), 'high_share_6k': round(float(high.mean()), 3)}
    finally:
        if os.path.exists(wav):
            os.remove(wav)


# ---------------------------------------------------------------------------
# Declared-data metrics (from the Remotion composition's own beats.json)
# ---------------------------------------------------------------------------

def declared_metrics(beats, fps, dur_frames=None):
    if not beats:
        return None
    out = {}
    grid = beats.get('grid')
    hinges = beats.get('hinges') or []
    if grid and grid.get('bpm') and hinges:
        bpm = float(grid['bpm'])
        offsetF = float(grid.get('offsetF', 0) or 0)
        period_f = 60.0 * fps / bpm
        errs = []
        for h in hinges:
            f = h['f']
            n = round((f - offsetF) / period_f)
            beat_f = offsetF + n * period_f
            errs.append(abs(f - beat_f))
        out['hinge_max_err_f'] = round(max(errs), 2) if errs else None
        out['hinge_within_1f_share'] = round(sum(e <= 1.0 for e in errs) / len(errs), 3) if errs else None
    else:
        out['hinge_max_err_f'] = None
        out['hinge_within_1f_share'] = None

    tracks = beats.get('tracks') or []
    track_res = []
    group_onsets = {}
    for tr in tracks:
        f0 = tr['f0']
        values = np.array(tr['values'], float)
        frm = tr.get('from', values[0])
        to = tr.get('to', values[-1])
        span = to - frm
        if abs(span) < 1e-9:
            continue
        norm = (values - frm) / span  # 0 at 'from', 1 at 'to'
        # overshoot: max excursion past 'to' (norm>1), as % of |to-from|
        over = float(np.max(norm - 1.0)) if (norm.max() > 1.0) else 0.0
        overshoot_pct = round(over * 100, 1)
        at = int(tr.get('at', f0))
        a0 = max(0, at - f0)  # index of the move's start frame in `values`
        if over > 0:
            peak_idx = int(np.argmax(norm))
        else:
            reach = np.where(norm >= 1.0)[0]
            peak_idx = int(reach[0]) if len(reach) else int(np.argmax(norm))
        peak_f = peak_idx - a0  # frames from `at` to the extreme (or to first reaching `to`)
        # settle: frames from `at` to the first frame after which it stays within +-2% of |to-from| around 'to'
        outside = np.where(np.abs(norm - 1.0) > 0.02)[0]
        settle_f = (int(outside[-1]) + 1 - a0) if len(outside) else 0
        # onset: first frame |v-from| > 2% of travel
        onset_idx_arr = np.where(np.abs(norm) > 0.02)[0]
        onset_idx = int(onset_idx_arr[0]) if len(onset_idx_arr) else 0
        travel_first2f_pct = round(float(np.clip(norm[min(a0 + 2, len(norm) - 1)], -10, 10)) * 100, 1)
        rec = {'id': tr['id'], 'group': tr.get('group'), 'overshoot_pct': overshoot_pct,
               'peak_f': peak_f, 'settle_f': settle_f, 'travel_first2f_pct': travel_first2f_pct}
        track_res.append(rec)
        if tr.get('group'):
            group_onsets.setdefault(tr['group'], []).append(f0 + onset_idx)

    out['tracks'] = track_res
    out['track_overshoot_pct_median'] = round(float(np.median([t['overshoot_pct'] for t in track_res])), 1) if track_res else None
    out['track_peak_f_median'] = round(float(np.median([t['peak_f'] for t in track_res])), 1) if track_res else None

    stagger_by_group = {}
    all_gaps = []
    for g, onsets in group_onsets.items():
        onsets = sorted(onsets)
        gaps = np.diff(onsets)
        stagger_by_group[g] = round(float(np.median(gaps)), 1) if len(gaps) else None
        all_gaps.extend(gaps.tolist())
    out['stagger_median_f_by_group'] = stagger_by_group
    # flat aggregate (pooled across all groups) for profile gating
    out['stagger_median_f'] = round(float(np.median(all_gaps)), 1) if all_gaps else None

    transitions = beats.get('transitions') or []
    out['transitions'] = len(transitions)
    kinds = {}
    for t in transitions:
        kinds[t['kind']] = kinds.get(t['kind'], 0) + 1
    out['transition_kinds'] = len(kinds)
    dur_frames_total = beats.get('_dur_frames') or dur_frames  # the rendered video's length
    out['transition_kinds_per_10s'] = None
    if dur_frames_total:
        out['transition_kinds_per_10s'] = round(len(kinds) / (dur_frames_total / fps) * 10, 2)

    out['declared_flashes'] = sum(1 for h in hinges if h.get('kind') == 'flash')

    tr_range = beats.get('typeRange')
    out['type_scale_ratio'] = round(tr_range['maxPx'] / tr_range['minPx'], 2) if tr_range else None

    return out


# ---------------------------------------------------------------------------
# Orchestration
# ---------------------------------------------------------------------------

def run(video, args):
    fps, W, H, dur = ffprobe_video(video)
    args.fps_hint = fps

    G = decode_gray_320(video, fps)
    p1 = pass1_metrics(G, fps)
    N = p1['N']
    dur_s = N / fps
    es_ev = eventshape_metrics(p1['d30'], fps)

    fr192 = decode_rgb_192(video, fps, W, H)
    p2 = pass2_metrics(fr192, fps, dur_s)
    restarts = restarts_metric(p1['d30'], fps, dur_s)

    cuts_frames = scene_cuts(video, fps)
    cuts_n = len(cuts_frames)
    cuts_per_min = round(cuts_n / dur_s * 60, 2)
    bounds = [0] + cuts_frames + [N]
    shots = np.diff(bounds) / fps
    median_shot_s = round(float(np.median(shots)), 2) if len(shots) else None

    metrics = {
        'near_still_pct': p1['near_still_pct'],
        'longest_still_s': p1['longest_still_s'],
        'longest_still_excl_tail_s': p1['longest_still_excl_tail_s'],
        'final_hold_s': p1['final_hold_s'],
        'visual_events_per_s': p1['visual_events_per_s'],
        'flash_events': p1['flash_events'],
        'flashes': p1['flashes'],
        'blur_frames_pct': p1['blur_frames_pct'],
        'blur_episodes_per_s': p1['blur_episodes_per_s'],
        'living_hold_pct': p1['living_hold_pct'],
        'hold_push_pct_s_median': p1['hold_push_pct_s_median'],
        'hold_push_monotonic_share': p1['hold_push_monotonic_share'],
        'sharpness_fast_vs_still_proxy': p1['sharpness_fast_vs_still_proxy'],
        'attack_ms_median': es_ev['attack_ms_median'],
        'decay_ms_median': es_ev['decay_ms_median'],
        'secondary_bump_pct': es_ev['secondary_bump_pct'],
        'one_frame_cuts': es_ev['one_frame_cuts'],
        'motion_bursts_per_s': p2['motion_bursts_per_s'],
        'burst_attack_frac_median': p2['burst_attack_frac_median'],
        'front_loaded_share': p2['front_loaded_share'],
        'mean_saturation': p2['mean_saturation'],
        'restarts_per_10s': restarts,
        'cuts': cuts_n,
        'cuts_per_min': cuts_per_min,
        'median_shot_s': median_shot_s,
    }

    if not args.fast:
        cam = pass3_camera(video, fps, W, H)
        metrics.update(cam)
    else:
        metrics['camera_moving_share'] = None
        metrics['longest_camera_static_s'] = None
        metrics['sharpness_fast_vs_still'] = None  # needs the flow pass (drop --fast)
        metrics['p90_speed_px_s'] = None

    # audio
    metrics.update(audio_metrics(video))

    # beat grid + alignment
    bpm, offset_s, beats_json = resolve_grid(args, video)
    if bpm:
        bm = beat_metrics(p2['e'], cuts_frames, fps, dur_s, bpm, offset_s)
        metrics.update(bm)
    else:
        for k in ('beat_peak_share', 'beat_chance', 'beat_lock_ratio', 'eighth_peak_share',
                   'median_offset_8th_f', 'cuts_on_beat_share'):
            metrics[k] = None

    declared = declared_metrics(beats_json, fps, N) if beats_json else None

    result = {
        'label': args.label or os.path.basename(video),
        'video': video,
        'fps': round(fps, 3),
        'dur_s': round(dur_s, 2),
        'metrics': metrics,
        'declared': declared,
    }

    checks, overall = evaluate(result, args)
    result['checks'] = checks
    result['pass'] = overall
    return result


# ---------------------------------------------------------------------------
# Targets / profiles evaluation
# ---------------------------------------------------------------------------

def load_targets(args):
    if args.targets:
        return json.load(open(args.targets, encoding='utf-8'))
    if args.profile:
        profiles = json.load(open(args.profiles_path, encoding='utf-8'))
        return resolve_profile(profiles, args.profile)
    return None


def resolve_profile(profiles, name, _seen=None):
    _seen = _seen or set()
    if name in _seen:
        raise ValueError(f'circular profile extends: {name}')
    _seen.add(name)
    prof = dict(profiles[name])
    extends = prof.pop('extends', None)
    prof.pop('_notes', None)
    base = {}
    if extends:
        base = resolve_profile(profiles, extends, _seen)
    merged = {**base, **prof}
    return merged


def flat_value(result, metric):
    """Metric may live in result['metrics'] or result['declared'] (dot path 'declared.xxx')."""
    if metric.startswith('declared.'):
        d = result.get('declared') or {}
        key = metric[len('declared.'):]
        # per-track / per-group lookups for template targets:
        #   declared.track:<id>:<field>  (field = overshoot_pct | peak_f | settle_f | travel_first2f_pct)
        #   declared.stagger:<group>     (median onset gap of that group, frames)
        if key.startswith('track:'):
            _, tid, field = key.split(':', 2)
            t = next((t for t in d.get('tracks') or [] if t['id'] == tid), None)
            return t.get(field) if t else None
        if key.startswith('stagger:'):
            return (d.get('stagger_median_f_by_group') or {}).get(key.split(':', 1)[1])
        return d.get(key)
    return result['metrics'].get(metric)


def evaluate(result, args):
    targets = load_targets(args) if (args.targets or args.profile) else None
    if not targets:
        return [], None
    checks = []
    for metric, bounds in targets.items():
        if metric == '_notes':
            continue
        val = flat_value(result, metric)
        skip_if_null = bounds.get('skip_if_null', True)
        if val is None:
            if skip_if_null:
                continue
            checks.append({'metric': metric, 'value': None, 'min': bounds.get('min'), 'max': bounds.get('max'), 'pass': False})
            continue
        lo = bounds.get('min')
        hi = bounds.get('max')
        ok = True
        if lo is not None and val < lo:
            ok = False
        if hi is not None and val > hi:
            ok = False
        checks.append({'metric': metric, 'value': val, 'min': lo, 'max': hi, 'pass': ok})
    overall = all(c['pass'] for c in checks) if checks else None
    return checks, overall


# ---------------------------------------------------------------------------
# CLI / printing
# ---------------------------------------------------------------------------

def print_table(result):
    print(f"\n=== {result['label']} ({result['video']}) ===")
    print(f"fps={result['fps']}  dur_s={result['dur_s']}")
    print(f"{'metric':32}{'value':>14}")
    for k, v in result['metrics'].items():
        if isinstance(v, list):
            v = f'[{len(v)} items]'
        print(f"{k:32}{str(v):>14}")
    if result['declared']:
        print('-- declared --')
        for k, v in result['declared'].items():
            if isinstance(v, (list, dict)):
                v = json.dumps(v, ensure_ascii=False)[:60]
            print(f"{k:32}{str(v):>14}")
    if result['checks']:
        print(f"\n{'metric':32}{'value':>10}{'min':>8}{'max':>8}  PASS/FAIL")
        for c in result['checks']:
            status = 'PASS' if c['pass'] else 'FAIL'
            print(f"{c['metric']:32}{str(c['value']):>10}{str(c['min']):>8}{str(c['max']):>8}  {status}")
        print(f"\noverall: {'PASS' if result['pass'] else 'FAIL'}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('video')
    ap.add_argument('--beats')
    ap.add_argument('--bpm', type=float)
    ap.add_argument('--offset-s', type=float, default=0.0)
    ap.add_argument('--auto-grid', action='store_true')
    ap.add_argument('--profile')
    ap.add_argument('--targets')
    ap.add_argument('--out')
    ap.add_argument('--label')
    ap.add_argument('--fast', action='store_true')
    ap.add_argument('--strict', action='store_true')
    ap.add_argument('--profiles-path', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), 'signature_profiles.json'))
    args = ap.parse_args()

    result = run(args.video, args)
    print_table(result)

    if args.out:
        os.makedirs(os.path.dirname(args.out) or '.', exist_ok=True)
        json.dump(result, open(args.out, 'w', encoding='utf-8'), indent=1, ensure_ascii=False)
        print(f"\nwrote {args.out}")

    if args.strict and result['pass'] is False:
        sys.exit(1)
    sys.exit(0)


if __name__ == '__main__':
    main()
