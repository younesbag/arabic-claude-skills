# python tools/contact.py <video.mp4> <outPrefix> [fps=1] [cols=6]
# Contact sheets of a whole video (fps frames per second, 6×5 tiles of 384×216 per sheet, time-stamped) — the
# fastest end-to-end look at a cut or at a reference. Read every sheet; a 1 fps pass catches empty/flat frames,
# crops, collisions and dead stretches that per-shot stills miss.
import os, subprocess, sys

vid, prefix = sys.argv[1], sys.argv[2]
fps = sys.argv[3] if len(sys.argv) > 3 else '1'
cols = int(sys.argv[4]) if len(sys.argv) > 4 else 6
os.makedirs(os.path.dirname(prefix) or '.', exist_ok=True)
draw = "drawtext=text='%{pts\\:hms}':x=6:y=6:fontsize=18:fontcolor=yellow:box=1:boxcolor=black@0.6"
vf = f'fps={fps},scale=384:216,{draw},tile={cols}x5:padding=4:color=white'
r = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-vf', vf, f'{prefix}_%02d.png'], capture_output=True, text=True)
if r.returncode:
    # drawtext needs a font on some Windows builds — retry without timestamps
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', vid, '-vf', f'fps={fps},scale=384:216,tile={cols}x5:padding=4:color=white', f'{prefix}_%02d.png'], check=True)
print('sheets:', sorted(f for f in os.listdir(os.path.dirname(prefix) or '.') if f.startswith(os.path.basename(prefix))))
