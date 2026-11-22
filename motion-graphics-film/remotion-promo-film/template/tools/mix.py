# python tools/mix.py <picture.mp4> <out.mp4>
# Mix = narration (src/voice.generated.json → source, at its offset) + score (audio/score.wav) ducked under the voice
# + SFX cue sheet (audio/cues.json, files in audio/sfx/<name>.<mp3|wav|ogg|flac|m4a|aac|opus> — found by name, any
# of these extensions; a cue whose file is missing is listed as a WARNING), then two-pass EBU R128 loudnorm + limiter,
# AAC 256k, faststart, muxed onto the picture. Settings in audio/mix_plan.json (all optional):
# {"music_db": -7, "duck_db": -14, "cta_line": "<last line id>", "cta_dip_db": -5, "cta_dip_from": null,
#  "last_word_dip_db": -7, "sfx_gain": 0.9, "lufs": -16, "tp": -1.2}
# cta_dip_from: film second where the CTA dip starts (default: CTA line start − 0.3). Start it under the previous
# line's LAST word if that word ends softly (a trailing «ه» was masked by the rising score).
# Checks after: python tools/asr_check.py <out> --local  ·  EBU R128 printed below. A PROVISIONAL stand-in voice
# (tools/temp_voice.py) is named in the summary line — deliver.py labels the deliverables from the same check — and so
# is SYNTHETIC music/SFX (tools/synth_audio.py, audio/SYNTHETIC.json, by content hash).
import json, os, re, subprocess, sys, tempfile

try:  # Windows cp1252 consoles: the prints below use → · ≈ — never crash mid-write on them
    sys.stdout.reconfigure(encoding='utf-8', errors='replace')
except Exception:
    pass
import numpy as np, librosa, soundfile as sf

import provisional

SFX_EXT = ('.mp3', '.wav', '.ogg', '.flac', '.m4a', '.aac', '.opus')

pic, out = sys.argv[1], sys.argv[2]
P = json.load(open('audio/mix_plan.json', encoding='utf-8')) if os.path.exists('audio/mix_plan.json') else {}
SR = 48000
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', pic], capture_output=True, text=True).stdout.strip())
N = int(round(dur * SR))
V = json.load(open('src/voice.generated.json', encoding='utf-8'))
C = json.load(open('audio/cues.json', encoding='utf-8')) if os.path.exists('audio/cues.json') else {'cues': [], 'anchor': {}, 'trim': {}}

def load(p):
    try:
        y, _ = librosa.load(p, sr=SR, mono=False)
    except Exception:
        # formats libsndfile can't read (m4a/aac/…): decode with ffmpeg
        t = os.path.join(tempfile.gettempdir(), 'mix_decode.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, '-ac', '2', '-ar', str(SR), t], check=True)
        y = sf.read(t, dtype='float32')[0].T
    if y.ndim == 1:
        y = np.vstack([y, y])
    return y.astype(np.float32)

def put(buf, y, t0, gain=1.0):
    a = int(round(t0 * SR)); b0 = max(0, -a); a = max(0, a)
    n = min(y.shape[1] - b0, N - a)
    if n > 0:
        buf[:, a:a + n] += y[:, b0:b0 + n] * gain

voice = np.zeros((2, N), np.float32)
if V.get('source'):
    put(voice, load(V['source']).mean(axis=0, keepdims=True).repeat(2, axis=0), V['offset'])
# ducking envelope from the voice (20 ms RMS, attack 25 ms, release 380 ms)
hop = int(0.01 * SR)
m = voice[0]
fr = len(m) // hop
rmsv = np.sqrt(np.convolve(m[:fr * hop] ** 2, np.ones(2 * hop) / (2 * hop), 'same')[::hop] + 1e-12)
pres = np.clip((20 * np.log10(rmsv) + 46) / 18, 0, 1)
sm = np.zeros_like(pres)
atk, rel = np.exp(-1 / 2.5), np.exp(-1 / 38)
for i in range(1, len(pres)):
    k = atk if pres[i] > sm[i - 1] else rel
    sm[i] = k * sm[i - 1] + (1 - k) * pres[i]
g = np.pad(np.repeat(10 ** (P.get('duck_db', -14.0) * sm / 20), hop), (0, N), constant_values=1)[:N]
# CTA dips
t = np.arange(N) / SR
cta_id = P.get('cta_line', V['lines'][-1]['id'])
CL = next(l for l in V['lines'] if l['id'] == cta_id)
c0 = P.get('cta_dip_from') or CL['start'] - 0.3
cta = np.interp(t, [c0 - 0.15, c0, CL['end'], CL['end'] + 0.4], [0, 1, 1, 0])
lw = CL['words'][-1]
last = np.interp(t, [lw - 0.12, lw, CL['end'] + 0.22, CL['end'] + 0.34], [0, 1, 1, 0])
cta_g = 10 ** ((P.get('cta_dip_db', -5.0) * cta + P.get('last_word_dip_db', -7.0) * last) / 20)
mus = np.zeros((2, N), np.float32)
if os.path.exists('audio/score.wav'):
    put(mus, load('audio/score.wav'), 0.0)
mus *= g * cta_g * 10 ** (P.get('music_db', -7.0) / 20)
sfx = np.zeros((2, N), np.float32)
cache = {}
missing = {}

def sfx_path(name):
    for ext in SFX_EXT:
        p = os.path.join('audio', 'sfx', name + ext)
        if os.path.exists(p):
            return p
    return None

for c in C['cues']:
    name = c['sfx']
    path = sfx_path(name)
    if not path:
        missing[name] = missing.get(name, 0) + 1
        continue
    if name not in cache:
        cache[name] = load(path)
    y = cache[name]
    tr = C.get('trim', {}).get(name)
    anchor = C.get('anchor', {}).get(name, 0.0)
    if tr:
        y = y[:, int(tr[0] * SR):int(tr[1] * SR)]
        anchor -= tr[0]
    if c.get('len'):
        y = y[:, :int((c['len'] + anchor) * SR)].copy()
        f = min(int(0.08 * SR), y.shape[1])
        y[:, -f:] *= np.linspace(1, 0, f)
    put(sfx, y, c['t'] - max(0.0, anchor), 10 ** (c['g'] / 20))
sfx *= cta_g
mix = voice + mus + sfx * P.get('sfx_gain', 0.9)
os.makedirs('audio', exist_ok=True)
sf.write('audio/_mix.wav', mix.T, SR, subtype='FLOAT')
for nm, x in [('voice', voice), ('music', mus), ('sfx', sfx)]:
    sf.write(f'audio/stem_{nm}.wav', x.T, SR, subtype='PCM_24')

def run(args):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-y', *args], capture_output=True, text=True)
    if r.returncode != 0:
        raise SystemExit(r.stderr[-3000:])
    return r.stderr

LUFS, TP = P.get('lufs', -16.0), P.get('tp', -1.2)
meas = run(['-i', 'audio/_mix.wav', '-af', f'loudnorm=I={LUFS}:TP={TP}:LRA=11:print_format=json', '-f', 'null', '-'])
j = json.loads(meas[meas.rindex('{'): meas.rindex('}') + 1])
ln = f"loudnorm=I={LUFS}:TP={TP}:LRA=11:measured_I={j['input_i']}:measured_TP={j['input_tp']}:measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true"
if 'inf' in str(j['input_i']).lower():  # silent mix (no voice/score/SFX yet): nothing to normalise
    print('WARNING: the mix is silent — loudnorm skipped; this is a placeholder, not a deliverable')
    ln = 'anull'
run(['-i', pic, '-i', 'audio/_mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', f'{ln},alimiter=limit=0.87:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-shortest', out])
chk = run(['-i', out, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
tail = chk[chk.rindex('Summary'):]
I = re.search(r'I:\s+(-?[0-9.]+) LUFS', tail)
Pk = re.search(r'Peak:\s+(-?[0-9.]+) dBFS', tail)
vs, vd = provisional.voice_state()
vtxt = {'final': 'yes', 'provisional': 'PROVISIONAL stand-in', 'placeholder': 'NO (placeholder timing)'}.get(vs, vs)
# SYNTHETIC stand-in audio (tools/synth_audio.py, the last rung of the audio fallback ladder) is named, by content hash
syn_files = {}
if os.path.exists('audio/SYNTHETIC.json'):
    import hashlib
    for sp_, h_ in json.load(open('audio/SYNTHETIC.json', encoding='utf-8')).get('files', {}).items():
        if os.path.exists(sp_) and hashlib.sha256(open(sp_, 'rb').read()).hexdigest() == h_:
            syn_files[sp_] = h_
mtxt = ('SYNTHETIC (tools/synth_audio.py)' if 'audio/score.wav' in syn_files else 'yes') if os.path.exists('audio/score.wav') else 'no'
n_syn_sfx = len([k for k in syn_files if k.startswith('audio/sfx/')])
print(f"{out} · {I.group(1) if I else '?'} LUFS · true peak {Pk.group(1) if Pk else '?'} dBFS · cues {len(C['cues'])} · voice {vtxt} · music {mtxt}"
      + (f' · sfx SYNTHETIC ({n_syn_sfx} files)' if n_syn_sfx else ''))
for nm, k in missing.items():
    print(f"WARNING: SFX '{nm}' ({k} cue{'s' if k > 1 else ''}) has no file audio/sfx/{nm}.<{'|'.join(e[1:] for e in SFX_EXT)}> — those cues are silent")
