# Voice — one take, measured, locked

## Route, before you generate anything
Real ElevenLabs (clone or a chosen stock voice) is the target; it may not be reachable in an unattended session.
Follow the fallback ladder in `references/elevenlabs.md` (API key → MCP → attended: the ONE question — login/key +
cost approval, or a recording → `tools/temp_voice.py`) top to bottom and stop at the first rung that produces a take. `doctor.py` (step 0) and the step-0 smoke test
already tell you which rung you're on before you get here.

## Generate
- Engine: ElevenLabs `eleven_v3` with the user's instant voice clone (consent!) or a chosen stock voice.
  How to drive it (MCP / web Flows / API) and why calls failed before: `references/elevenlabs.md`. If every
  ElevenLabs rung failed and there is no one to record a take, generate the provisional take instead:
  `python tools/temp_voice.py [--voice ar-BH-AliNeural] [--rate +0%] [--out audio/voice/take_provisional.wav]`
  (edge-tts, ONE continuous take built from `script/script.json` in order; `--list [ar]` lists stock voices for a
  language; it never installs anything — if edge-tts is missing it prints the `pip install edge-tts` line and
  stops; it needs network access, no key, no cost). It
  already shortens its own over-long pauses internally (see Pauses below; `--no-tighten` or `--max-pause <s>` to
  change that) and registers itself as PROVISIONAL (`audio/voice/PROVISIONAL.json` + `.txt`) so `mix.py`/
  `deliver.py` label everything built on it. Everything below (Choose, Repair, Lock the timing) applies to it
  exactly the same way; it is still ONE take, never spliced. If you later hand-derive a file from it (outside
  `tighten_pauses.py`, which registers automatically), register that copy too: `python tools/temp_voice.py --mark
  <file.wav>`.
- Send the WHOLE script as one text, lines separated by newlines, a blank line between beats (the model paces
  paragraphs) — each line's `say` if it has one, else its `text` (see Respell below). Keep `…` and `:` — they
  become the pauses the picture needs. Diacritise names it may misread (in `say`).
- Generate **3–4 full takes** in one go (same text, same settings). Estimate the cost first
  (≈ 0.78 USD for 4 × 480 characters in one real run). Download at 44.1/48 kHz; convert everything to 48 kHz WAV
  mono (`ffmpeg -i take.mp3 -ar 48000 -ac 1 take.wav`) — mixed sample rates break every later tool.
- **Non-ElevenLabs engines insert extra silence.** A stock TTS engine such as edge-tts inserts ≈ 1 s of silence
  after every sentence/ellipsis — a 72-word script that should read in ≈ 34 s (2.1 words/s) can come back at
  55–66 s. That is expected, not a bad take; shorten it (see Pauses below) rather than regenerating repeatedly.

## Pauses — shortening is not splicing
Shortening SILENCE inside one continuous take (`python tools/tighten_pauses.py <in.wav> <out.wav> [max_pause=0.5]
[thresh_db=-42]`) is always allowed and is not the splicing rule below — every silent run longer than `max_pause`
is shortened from its middle only; the speech on both sides stays bit-identical, nothing is moved or replaced.
Use it whenever the engine's own pacing (see the non-ElevenLabs note above) leaves the take slower than the script
budget — `temp_voice.py` already calls it on its own output by default. It changes the take's timing, so re-run
`whisper_words.py`/`voice_from_whisper.py` on the OUTPUT file, never reuse times measured on the input. The one
rule that never bends: never splice or insert WORDS from a different take or a different generation into the
narration — the owner hears "the voice changes" even when every measurement (pitch, spectrum, pause, gap, splice
audit) passes (see Repair below for the only allowed in-take exception).

## Choose (`python tools/take_eval.py audio/voice/take*.wav [--model medium] [--windows 8]`)
- Runtime: ≈ 20 minutes PER TAKE on CPU with the default (medium) whisper model, ≈18 s per whisper call (2 takes ×
  8 keywords × 8 windows ran ~40 min in one session) — this is normal, not a hang; let it finish. It prints an
  up-front time estimate, then live progress with elapsed/ETA per take and keyword, and pads 2 s of silence at
  both ends internally so a keyword window near the start/end of the take never runs past EOF. For faster triage
  across many takes, `--model small` (~3× faster, noisier — confirm the finalists with the default medium model)
  or `--windows 4` (needs ≥ 4/4 instead of ≥ 7/8, same bar rounded up).
- Every keyword in `script.json` must read correctly in ≥ 7/8 LOCAL windows (brand names, product names, the key
  verbs). Full-file misses that read fine locally are decoder context bias (e.g. «معه» → «معك» when «اشترك»
  follows — even on the dry voice), not defects.
- Then fewest substitutions, then pacing close to the budget (≈ 2.1 words/s), then no odd emphasis.
- Real numbers from the proven film: take 1 = 8.0 % WER («نموذر», «مظام», «تؤكدف»), take B = worse («ومسار»,
  «تطبط», «يطور»), take C = best (only «يطور» and known homophones) → C was chosen.
- Accept known homophone slips of the recogniser (e.g. «نموذج» → «نموذة», «أداة» → «أداء», «برومبتات» →
  «برومتات») — confirm by ear once; don't "fix" what isn't broken.

## Respell and regenerate the WHOLE take (the cheapest fix for a misread word)
When a keyword fails `take_eval` on the DRY take in every take — the engine itself misreads it (cold test D: a two-letter brand name
was misheard in 0/8 takes; «الشراكات» heard «الشركات») — change how the engine is told to SAY it, not the take:
1. Write 3–4 spellings of the short phrase around the word: a sukun or a pause mark after it («<الكلمة>ْ،»), full
   diacritics («الشَّرَاكَات»), a clarifying ḍamma/shadda («شُغُل», «شَغِّلْ»), a comma to separate it from the next
   word.
2. Test them IN ISOLATION first — free and seconds each on the stock engine:
   `python tools/temp_voice.py --try "<spelling 1>" "<spelling 2>" …` reads each variant alone and prints what
   whisper (medium, unprompted) hears; nothing is registered, the take is untouched. On a paid engine, test with
   the shortest phrase generation (a few characters each) after the cost estimate. Re-run a close call 2–3 times.
3. Put the winner in that line's `"say"` in `script/script.json` — the text the engine READS. `"text"` stays the
   display text (on screen, subtitles, ASR reference). `say` respells word for word (same word count —
   `temp_voice.py` refuses otherwise, because the timing maps 1:1 onto the display words); a wording change is a
   script change and goes into `text` (and `docs/SCRIPT.md`).
4. Regenerate the WHOLE take (every line, one generation) and choose again with `take_eval.py`. Never splice the
   tested phrase into the old take (the one-take rule below). In test D two such rounds took that brand name 0/8 → 8/8 and
   every keyword to 8/8. If 4–5 spellings all fail, it is an engine limit: keep the best, list it as a listen point.
Subtitles (`tools/srt.py`) and on-screen words (`grid.ts` `words()`) read `text`, so pronunciation hints never
leak there; a sukun that slipped into `text` is stripped from the SRT with a warning.

## Repair (only inside the chosen take)
**Never splice phrases from another generation into the narration.** Three patched phrases in the proven film
passed pitch (±1.5 st), spectrum (±1 dB/octave), pause and gap matching, a splice audit and an independent
reviewer — and the owner heard "the voice changes three times" on the first listen. Each generation is a
different read. Allowed, from the SAME take (`tools/voice_repair.py`, plan-driven):
- **swap_release** — a consonant released wrong (2nd «ق» of «حقيقية» heard «ط», 0/4 → 8/8 windows): take the same
  consonant's release from elsewhere in the take (best: the same word, same following vowel, same pitch), aligned
  on the release peak (strongest 1 ms above 2.5 kHz), 36 ms replaced, crossfades in closure + early vowel.
- **insert** — an elided syllable («يتطوّر» said «يطّوّر»: one merged 96 ms closure, 1/4 → 8/8): take the syllable
  from the same syllable elsewhere in the take (prefer the same line — a short unstressed vowel that decays into
  its own closure), shift pitch to meet the neighbours (±3 st, formant-preserving, re-aligned on its release), set
  its level at the speaker's own ratio in the donor word, insert it inside the merged closure, and remove the same
  length from a silent pause later so everything after stays sample-identical. Shift the moved words' times in
  `src/voice.generated.json`.
- Verify: `tools/splice_audit.py` (max sample step < the take's p99.99, pauses kept, F0 smooth), 8/8 local
  windows, report % samples bit-identical to the take (99.77 % in the proven fix), then the user listens there.
- If a word can't be repaired from inside the take: regenerate the WHOLE take and choose again.

## Lock the timing
1. `python tools/whisper_words.py audio/voice/take.wav audio/voice/take.words.json` (unprompted). If the
   unprompted pass DROPS words (step 2 then reports a count mismatch — cold test D lost the first two words of a
   take), re-run it with `--prompt` (biases spelling toward the script) — allowed on an untouched take, and only
   for timing, never on an edited/repaired one (prompted whisper hallucinates there, `pitfalls.md` › 6).
2. `python tools/voice_from_whisper.py audio/voice/take.words.json audio/voice/take.wav <offset>` — the words must
   map 1:1 to the script tokens (fix the JSON by hand if ASR split «و» from its word; never proceed misaligned).
3. Offset: place the TURN word on a bar line (e.g. `offset = barF(4)/60 − take-time of «طيب…»`); the proven film
   used +0.74 s so «طيب…» landed on the drop at bar 4 (9.6 s).
4. Every later timing change → `node tools/export-cues.mjs`, re-check stills at the moved shots, re-render.
