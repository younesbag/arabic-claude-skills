# Baseline mode (unchanged): python tools/sharpness.py <baseline.mp4> <candidate.mp4> [t1,t2,...]
#   Sharpness gate: 99.7th percentile of |Laplacian| on full-res luma at hold timestamps (default: every 2 s).
#   Baseline = an earlier render judged crisp (or the reference for its own holds). Every hold in the candidate
#   must be >= 0.9x the baseline; a lower ratio is either residual blur (fix the camera blur / dead zone) or a
#   deliberate push-in (scale, not blur — confirm on a full-res still). Never run this gate on a JPEG draft.
#
# Reference-free mode: python tools/sharpness.py <film.mp4> --png-dir DIR
#   For every fNNNNN.png in DIR (a frame rendered at scale 1 by tools/stills.mjs), extracts the SAME frame number
#   from the video (ffmpeg select='eq(n,N)', so no fps/timestamp rounding) and reports the ratio video/png of the
#   same sharpness measure. PASS >= 0.9 (video should be at least as sharp as the still Remotion rendered).
import re, subprocess, sys
import numpy as np


def sharp(img):
    lap = np.abs(img[1:-1, 1:-1] * 4 - img[:-2, 1:-1] - img[2:, 1:-1] - img[1:-1, :-2] - img[1:-1, 2:])
    return float(np.percentile(lap, 99.7))


def frame_at_time(path, t):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-ss', f'{t:.3f}', '-i', path, '-frames:v', '1', '-vf', 'format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(1080, 1920).astype(np.float32)


def frame_by_number(path, n, w, h):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', path, '-vf', f"select='eq(n\\,{n})',scale={w}:{h},format=gray", '-vsync', '0', '-frames:v', '1', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.uint8).reshape(h, w).astype(np.float32)


def load_png_gray(path):
    from PIL import Image
    im = Image.open(path).convert('L')
    w, h = im.size
    return np.array(im).astype(np.float32), w, h


def png_dir_mode(film, png_dir):
    import os
    files = sorted(f for f in os.listdir(png_dir) if re.match(r'^f\d+\.png$', f))
    if not files:
        print(f'no fNNNNN.png files found in {png_dir}')
        sys.exit(2)
    soft = 0
    print(f'{"frame":>7}  {"png":>9}  {"video":>9}  ratio')
    for f in files:
        n = int(re.match(r'^f(\d+)\.png$', f).group(1))
        png_arr, w, h = load_png_gray(os.path.join(png_dir, f))
        vid_arr = frame_by_number(film, n, w, h)
        p, v = sharp(png_arr), sharp(vid_arr)
        r = v / max(1e-6, p)
        soft += r < 0.9
        print(f'{n:7d}  {p:9.1f}  {v:9.1f}  {r:5.2f}{"  << SOFT?" if r < 0.9 else ""}')
    print('PASS' if soft == 0 else f'CHECK {soft} frame(s) below 0.9 ratio (video softer than the reference PNG plate)')
    sys.exit(0 if soft == 0 else 1)


def baseline_mode(base, cand, ts_arg):
    dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', cand], capture_output=True, text=True).stdout.strip())
    ts = [float(x) for x in ts_arg.split(',')] if ts_arg else [round(t, 2) for t in np.arange(1.0, dur - 0.5, 2.0)]
    soft = 0
    print(f'{"t":>6}  {"base":>7}  {"cand":>7}  ratio')
    for t in ts:
        b, c = sharp(frame_at_time(base, t)), sharp(frame_at_time(cand, t))
        r = c / max(1e-6, b)
        soft += r < 0.9
        print(f'{t:6.2f}  {b:7.1f}  {c:7.1f}  {r:5.2f}{"  << SOFT?" if r < 0.9 else ""}')
    print('PASS' if soft == 0 else f'CHECK {soft} holds below 0.9 (blur, or a deliberate push-in: confirm on a full-res still)')
    sys.exit(0 if soft == 0 else 1)


def main():
    argv = sys.argv[1:]
    if '--png-dir' in argv:
        idx = argv.index('--png-dir')
        film = argv[0]
        png_dir = argv[idx + 1]
        png_dir_mode(film, png_dir)
    else:
        base, cand = argv[0], argv[1]
        ts_arg = argv[2] if len(argv) > 2 else None
        baseline_mode(base, cand, ts_arg)


if __name__ == '__main__':
    main()
