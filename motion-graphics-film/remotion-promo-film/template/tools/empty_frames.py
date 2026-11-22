# python tools/empty_frames.py <video.mp4> [--std 2.0] [--flash-max N] [--bg-min-run N] [--allow a-b[,c-d,...]]
# Gate from review D1: no frame inside the film may be a near-uniform plate (luma std-dev < threshold on a
# 192×108 grey proxy), and no isolated white flash (mean > 243 and std < 8 while neighbours are not).
# --flash-max N (frames, default 0): a run of uniform frames of length <= N is a declared flash (allowed) — real
# whip/impact flashes are usually 1-3 frames; anything longer is a stuck/blank plate.
# --allow a-b[,c-d,...] (seconds): whitelist specific uniform runs by film time (e.g. an intentional black hold) —
# also covers --bg-min-run background-only runs below.
# Exit code 1 if any uniform run OR background-only run (see below) remains that isn't covered by --flash-max
# (uniform only), --bg-min-run (background-only only) or --allow (both).
#
# --bg-min-run N (frames, default 6): a SEPARATE detector from the "uniform"/"content-free(top 70%)" checks above.
# Those two miss a real case: a smooth-gradient background (vignette, colour wash) WITH faint low-contrast outline
# text still varies enough in std-dev and top-70%-gradient to read as "has content" even though nothing on screen
# is actually legible — verified 2026-09-25 on a real promo master, where 24 frames of navy background at
# 40.78-41.17s (faint outline words only, no bold/legible text) passed both existing checks (uniform: std 15-20,
# well above the std<5 threshold; content-free(top70%): gradient stayed >0.6) yet a viewer sees an empty screen.
# Method: per frame, box-blur a strongly-blurred copy (BG_BLUR_K=15px kernel on the 192x108 proxy — wide enough to
# erase word-scale strokes but not scene-scale gradients/vignettes), take abs(frame - blurred) as a per-pixel
# "detail" map, and measure the FRACTION of pixels in the top BG_TOP_FRAC=85% of the frame (bottom strip excluded
# — end-card logos/CTAs sometimes sit there) whose detail exceeds BG_CONTRAST_THRESH=14 (0..255 luma). A frame is
# background-only if that fraction is below BG_DETAIL_FRAC_THRESH=0.005. Calibrated by extracting and reading
# actual frames (ffmpeg -ss + Read): the target 40.78-41.15s navy/faint-outline run measured 0.0000-0.0011
# (max), while a single bold word on a plain white background at 15.2-15.6s (must NOT be flagged) measured
# 0.0093-0.0284 — a >8x gap, so the 0.005 cutoff has wide margin either way. A run of >= --bg-min-run consecutive
# background-only frames fails the tool; shorter blips (e.g. a 1-2 frame flash mid-transition) are ignored as
# noise. Re-verify (extract + Read frames) if a new film's word/logo scale differs a lot from this one.
import subprocess, sys
import numpy as np

vid = sys.argv[1]
thr = float(sys.argv[sys.argv.index('--std') + 1]) if '--std' in sys.argv else 5.0  # tightened after review D2
flash_max = int(sys.argv[sys.argv.index('--flash-max') + 1]) if '--flash-max' in sys.argv else 0
bg_min_run = int(sys.argv[sys.argv.index('--bg-min-run') + 1]) if '--bg-min-run' in sys.argv else 6

BG_BLUR_K = 15
BG_TOP_FRAC = 0.85
BG_CONTRAST_THRESH = 14.0
BG_DETAIL_FRAC_THRESH = 0.005


def parse_allow(s):
    out = []
    if not s:
        return out
    for part in s.split(','):
        a, b = part.split('-')
        out.append((float(a), float(b)))
    return out


allow = parse_allow(sys.argv[sys.argv.index('--allow') + 1] if '--allow' in sys.argv else None)

raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', vid, '-vf', 'scale=192:108,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, 108, 192).astype(np.float32)
fps = 60.0
std = fr.std(axis=(1, 2))
mean = fr.mean(axis=(1, 2))
flat = np.where(std < thr)[0]
white = np.where((mean > 243) & (std < 8))[0]
# review D4: a bottom colour wash (teal horizon) lifts the whole-frame std above the threshold even when the frame
# holds NO content — 6 background-only frames at 25.47–25.55 slipped through. So also measure structure (mean
# absolute gradient) in the top 70 % of the frame only: smooth stage backgrounds score < 0.6, any text or card > 0.6.
top = fr[:, :76, :]
grad = np.abs(np.diff(top, axis=2)).mean(axis=(1, 2)) + np.abs(np.diff(top, axis=1)).mean(axis=(1, 2))
empty = np.where(grad < 0.6)[0]


def box_blur_batch(frames, k):
    # vectorised box blur over a stack of (N, H, W) frames via a double integral image, applied per-frame
    # (N is left untouched — only H and W are padded/summed) so this stays fast for a whole film at once.
    if k % 2 == 0:
        k += 1
    r = k // 2
    padded = np.pad(frames, ((0, 0), (r, r), (r, r)), mode='edge')
    csum = np.cumsum(padded, axis=1)
    csum = np.concatenate([np.zeros((frames.shape[0], 1, csum.shape[2]), dtype=csum.dtype), csum], axis=1)
    colsum = csum[:, k:, :] - csum[:, :-k, :]
    csum2 = np.cumsum(colsum, axis=2)
    csum2 = np.concatenate([np.zeros((csum2.shape[0], csum2.shape[1], 1), dtype=csum2.dtype), csum2], axis=2)
    return (csum2[:, :, k:] - csum2[:, :, :-k]) / (k * k)


top_h = int(round(fr.shape[1] * BG_TOP_FRAC))
blurred = box_blur_batch(fr, BG_BLUR_K)
detail = np.abs(fr - blurred)[:, :top_h, :]
bg_detail_frac = (detail > BG_CONTRAST_THRESH).mean(axis=(1, 2))
bg_only = np.where(bg_detail_frac < BG_DETAIL_FRAC_THRESH)[0]


def runs(idx):
    out = []
    for i in idx:
        if out and i == out[-1][1] + 1:
            out[-1][1] = i
        else:
            out.append([i, i])
    return out


def overlaps_allow(ta, tb):
    return any(not (tb < ra or ta > rb) for ra, rb in allow)


bg_runs = [(a, b) for a, b in runs(bg_only) if b - a + 1 >= bg_min_run]

print(f'{vid}: {len(fr)} frames · uniform(<{thr}) {len(flat)} · content-free(top 70%) {len(empty)} · white-flash {len(white)} · background-only(>={bg_min_run}f) {len(bg_runs)}')
for a, b in runs(empty):
    print(f'  empty    frames {a}–{b}  ({a / fps:.2f}–{b / fps:.2f}s)  top-gradient {grad[a]:.2f}')

remaining = 0
for a, b in runs(flat):
    length = b - a + 1
    ta, tb = a / fps, b / fps
    if length <= flash_max:
        print(f'  uniform  frames {a}–{b}  ({ta:.2f}–{tb:.2f}s)  mean {mean[a]:.0f}  declared flash (allowed, {length}<= {flash_max}f)')
    elif overlaps_allow(ta, tb):
        print(f'  uniform  frames {a}–{b}  ({ta:.2f}–{tb:.2f}s)  mean {mean[a]:.0f}  allowed (--allow)')
    else:
        print(f'  uniform  frames {a}–{b}  ({ta:.2f}–{tb:.2f}s)  mean {mean[a]:.0f}')
        remaining += 1
for a, b in runs(white):
    print(f'  white    frames {a}–{b}  ({a / fps:.2f}–{b / fps:.2f}s)  std {std[a]:.1f}')

bg_remaining = 0
for a, b in bg_runs:
    ta, tb = a / fps, b / fps
    max_frac = float(bg_detail_frac[a:b + 1].max())
    if overlaps_allow(ta, tb):
        print(f'  bg-only  frames {a}–{b}  ({ta:.2f}–{tb:.2f}s)  len {b - a + 1}f  detail<= {max_frac:.4f}  allowed (--allow)')
    else:
        print(f'  bg-only  frames {a}–{b}  ({ta:.2f}–{tb:.2f}s)  len {b - a + 1}f  detail<= {max_frac:.4f}')
        bg_remaining += 1

remaining_total = remaining + bg_remaining
msgs = []
if remaining:
    msgs.append(f'{remaining} uniform run(s) not declared as flash or allowed')
if bg_remaining:
    msgs.append(f'{bg_remaining} background-only run(s) (>= {bg_min_run}f) not allowed')
print(('PASS' if remaining_total == 0 else 'FAIL: ' + '; '.join(msgs)))
sys.exit(1 if remaining_total else 0)
