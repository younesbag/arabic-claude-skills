# Shared helper (imported by temp_voice.py, tighten_pauses.py, voice_from_whisper.py, mix.py, deliver.py):
# which narration files are a PROVISIONAL stand-in voice (free stock TTS, rights not cleared, not the film's voice).
#
# Registry: audio/voice/PROVISIONAL.json = {"files": {"<sha256 of the audio file>": {"path", "engine", "voice", "made"}}}
# keyed by CONTENT hash, not by name — so a real take that later overwrites the same file name (audio/voice/take.wav)
# is automatically NOT provisional, and a copy/rename of the stand-in stays provisional. Files derived from a
# registered take by tools/tighten_pauses.py are registered automatically; anything else derived from it (e.g.
# tools/voice_repair.py output) must be registered by hand: python tools/temp_voice.py --mark <file.wav>.
# audio/voice/PROVISIONAL.txt is the human-readable note (what, why, how to swap). voice_from_whisper.py copies the
# verdict into src/voice.generated.json ("provisional": {...} or false); mix.py and deliver.py label outputs from it.
import datetime, hashlib, json, os

REG = 'audio/voice/PROVISIONAL.json'
NOTE = 'audio/voice/PROVISIONAL.txt'
VOICE_JSON = 'src/voice.generated.json'


def sha(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for b in iter(lambda: f.read(1 << 20), b''):
            h.update(b)
    return h.hexdigest()


def load():
    try:
        return json.load(open(REG, encoding='utf-8'))
    except (OSError, ValueError):
        return {'files': {}}


def register(path, **info):
    R = load()
    R.setdefault('files', {})[sha(path)] = {'path': path.replace('\\', '/'), 'made': datetime.datetime.now().isoformat(timespec='seconds'), **info}
    os.makedirs(os.path.dirname(REG), exist_ok=True)
    json.dump(R, open(REG, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)


def lookup(path):
    """registry entry if this audio file's CONTENT is a registered provisional voice, else None"""
    if not path or not os.path.exists(path) or not os.path.exists(REG):
        return None
    return load().get('files', {}).get(sha(path))


def voice_state():
    """('none' | 'placeholder' | 'provisional' | 'final', detail) for the narration the film is timed to"""
    if not os.path.exists(VOICE_JSON):
        return 'none', f'{VOICE_JSON} missing'
    V = json.load(open(VOICE_JSON, encoding='utf-8'))
    src = V.get('source')
    if not src:
        return 'placeholder', 'placeholder timing (tools/fake_timing.py), no narration file'
    info = V.get('provisional') or lookup(src)
    if info:
        who = info.get('voice', '?') if isinstance(info, dict) else '?'
        return 'provisional', f'{src} = stand-in voice {who} (see {NOTE})'
    return 'final', src
