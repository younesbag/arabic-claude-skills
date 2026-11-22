# Music, SFX, mix

## Music follows the style bible
- Derive the music from `docs/STYLE.md` › sound palette and the energy profile, e.g.:
  high → 110–128 BPM, punchy percussion, clear drops; balanced → 90–110 BPM, steady groove; calm → 60–90 BPM or
  free time, pads/piano/strings, few transients; brutalist → dry electronic, glitch percussion; collage/retro →
  warm, playful, organic percussion; minimal premium → sparse piano/strings or no music. Some briefs forbid music
  → voice + SFX only, same gates.
- Ask the generator for an explicit tempo and a structure mapped to the beats (`elevenlabs.md` › prompts).

## Fallback ladder — music and SFX (the voice has its own: `elevenlabs.md`)
An ElevenLabs outage takes music and SFX down with the voice (cold test D: every generation failed all day), so
the audio needs its own ladder. Top to bottom, stop at the first rung that works:
1. **ElevenLabs music + SFX** (`elevenlabs.md` › Route A/B/C, prompts) — the target.
2. **A licensed library/pack the user picks** — only when someone can pick and confirm the licence (attended; ask
   in the same single message as the voice question, `SKILL.md` › Autonomy). Then cut on bars as below.
3. **Brief says no music** → voice + SFX only, same gates (a valid choice, not a fallback).
4. **Unattended, nothing above available → `python tools/synth_audio.py`**: an ORIGINAL score + a 9-sound SFX
   palette synthesised in code (numpy, seeded, no samples → no third-party rights). It reads the film's `BPM`
   (`grid.ts`), the energy profile (`docs/STYLE.md`) and the voice timing, so the score is already cut on the bar
   grid: hook (drone/ticks/swell) → hit on the turn bar → groove from the `--groove` line → tonic chord ringing out
   under the end card (`--turn/--groove/--resolve <line id>`, `--key`, `--mode`, `--seed`). It prints the ANCHOR
   values for `cues.ts`, never overwrites a score/SFX it didn't write (`--force` for its own), and registers every
   file in `audio/SYNTHETIC.json` by content hash — `tools/mix.py` then prints `music SYNTHETIC · sfx SYNTHETIC`.
   It is a stand-in: record it in `docs/DECISIONS.md` and `docs/VERIFICATION.md`, tell the reviewer (the Sound
   dimension is scored knowing the score is synthetic), and name "replace the score/SFX" as an optional upgrade in
   the hand-over. Skip the bar cutting below for it; re-run it with `--force` after any re-time (new take/offset).
   Its materials are neutral digital/UI (tick, click, impact, pop, shimmer, whoosh, riser, typing,
   drop); for a paper/organic style use fewer of them, lower, and say so.

## Cut the score on the bar grid
1. `python tools/music_analyze.py audio/music/<track>` → tempo, beat grid, loudness per second, section bounds.
   Set `BPM` in `src/film/grid.ts` (100 BPM → beat 0.6 s, bar 2.4 s).
2. Write `audio/score_plan.json`: map film spans to source spans so the story gets the right music — e.g. a
   riser → hit ON the turn word (the voice offset puts it on a bar), near-silence under a question, the groove
   entering on the brand name, a lift under the proof, the last bar resolving under the end-card hold. Splices only
   on bar lines of BOTH timelines; equal-power fades; overlap pieces to crossfade.
3. `python tools/score_cut.py` → `audio/score.wav`. Listen to every splice.

## SFX
- Generate a SMALL palette whose MATERIALS match the style: UI (click, pop, soft whoosh), paper (slide, rustle,
  stamp), glass (chime, shimmer), digital (tick, glitch, blip), organic (soft thump, swell). One file per event.
  Name each file for what it is: `audio/sfx/<name>.<mp3|wav|ogg|flac|m4a|aac|opus>` — `Cue['sfx']` (`src/film/cues.ts`) is
  an open name type (`KnownSfx | (string & {})`), not a fixed union, so a name outside the known palette
  (`whoosh/click/impact/pop/shimmer/riser/typing`) is fine; `mix.py` finds the file by name across those
  extensions and warns if a cue's file is missing.
- `python tools/sfx_anchor.py` → set `ANCHOR` (peak for whoosh/riser, first onset for impact/pop/typing/click) and
  `TRIM` in `src/film/cues.ts`; cues key to `ws()/SHOT/barF` so they follow re-timing.
- Density: one sound per visual cause. A 190-cue sheet was cut to 35 and got better; the calibration film used
  74 cues over 52 s, many quiet (−14…−21 dB). Calm styles use far fewer.
- **Never a transient on a key word's first consonant.** Typing under «تكتب» made the recogniser hear «اكتب»; an
  impact tail made a trailing «ه» vanish. Start typing 50–80 ms after the word onset, cut tails with `len`, keep
  whooshes before (not on) spoken items, no click under the spoken CTA.

## Mix (`python tools/mix.py <picture> <out>`; settings in `audio/mix_plan.json`)
- Voice at unity gain; music base −7 dB (calm styles often −10…−12), ducked −14 dB from the voice envelope
  (attack 25 ms, release 380 ms); an extra −5 dB CTA dip (start it under the previous line's last word if that word
  ends softly) and −7 dB under the CTA's last word; SFX × 0.9 and dipped with the CTA.
- Two-pass EBU R128 loudnorm to **−16 LUFS, true peak −1.2 dBTP**, limiter 0.87, AAC 256 k. Stems in `audio/stem_*.wav`.
- Then `python tools/asr_check.py <out> --local`: WER ≤ 5 % with only known homophones; keywords ≥ 7/8 locally.
