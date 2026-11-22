# python tools/whisper_words.py <audio> <out.json> [model=medium] [--prompt]
# Local word timestamps (faster-whisper, CPU int8). UNPROMPTED by default: a script prompt makes whisper hallucinate
# on edited audio. --prompt biases spelling toward the script (only on an untouched take, only for timing).
import json, sys
from faster_whisper import WhisperModel

args = [a for a in sys.argv[1:] if not a.startswith('--')]
audio, out = args[0], args[1]
model_name = args[2] if len(args) > 2 else 'medium'
S = json.load(open('script/script.json', encoding='utf-8'))
prompt = ' '.join(l['text'] for l in S['lines'])[:600] if '--prompt' in sys.argv else None
m = WhisperModel(model_name, device='cpu', compute_type='int8')
segs, info = m.transcribe(audio, language=S.get('language', 'ar'), word_timestamps=True, initial_prompt=prompt, vad_filter=False, beam_size=5, condition_on_previous_text=prompt is not None)
words = [{'w': w.word.strip(), 'start': round(w.start, 3), 'end': round(w.end, 3), 'p': round(w.probability, 3)} for s in segs for w in s.words]
json.dump({'audio': audio, 'model': model_name, 'duration': info.duration, 'words': words}, open(out, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(words), 'words ·', f'{info.duration:.2f}s ·', out)
print(' '.join(w['w'] for w in words))
