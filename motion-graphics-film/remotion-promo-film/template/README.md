# Motion-graphics film project (from the remotion-promo-film skill template)

Remotion 4.0.522 · 1920×1080 · 60 fps · live Arabic (RTL) or LTR type. Compositions: `Film` (this film, in its
own style), `Gallery` (the neutral instrument catalogue) and `Grammar` (the measured motion grammar — every
primitive once on a 120 BPM grid; the skill's `references/grammar.md`).

**The engine has no look of its own.** Every colour, backdrop, type size, easing, text entry/exit, camera
blur/drift, grain, stepping and transition vocabulary is read from `src/style.ts`. Write the film's style in
`docs/STYLE.md` first (`references/creative-direction.md`), transcribe it into `STYLE`, give it a name — until then
the Film shows a «STYLE UNSET» tag on every frame and `tools/render.mjs` refuses to render it.

## Map
| Path | Role |
|---|---|
| `src/brand.ts` | identity only: FPS, W, H, DIR, font files (FONT, FILES, loadFonts, FONT_PROBES), BRAND_COLORS (raw, from the product's sources), LOGO |
| `src/style.ts` | `Style` type, `NEUTRAL` (Gallery grey) and `STYLE` — THIS film's look (palette roles, accentRamp, backdrops, type, motion, texture, shape, transitions, flashMaxFrames) |
| `src/engine/style-context.tsx` | `StyleProvider`, `useStyle()`, `useStepped(n?)`, `shadowOf`, `familyOf`, `monoOf` (optional `type.monoFamily` for code/prompt text) |
| `src/engine/ease.ts` | `E` easings (+ `ease(name)`), `pr`, `kf`, `clamp`, `lerp`, `backOut`, `rnd`, `toAr`, `hasArabic`, `mix`, `mixA`, `alpha`, `contrast` |
| `src/engine/core.tsx` | KLine (measured kinetic type: entries rise/mask/pop/slide/fade/stamp/wipe/blur/zoom/none, exits up/down/fade/mask/scale/blow/none, `letters`, accent settle, reflow), Cam (keyframed camera + velocity blur), `worldToScreen`, Backdrop (solid/linear/radial/mesh/paper), Counter, PillRoll, typed/scrambled/Caret, Cursor, Sheen, Glow, Fade, FontGate, measure, bidi, `sp` (spring) — re-exports ease + style-context |
| `src/engine/transitions.tsx` | Wipe (linear/iris/diamond/blinds/clock), Push, ZoomThrough, ShapeCarry, Flash (declared), matchRect |
| `src/engine/grammar/` | the MEASURED motion grammar (re-exported by core): SPRING presets + snapSpring, EG easings, carryCut, MoBlur/PoseLayer/focusPull, makeGrid + hinge/declare*, TypeLine (Arabic-safe), stagger, ambientPush, Rig (never parks), DepthStack/Plane/CardWall, 18 transition kinds, FX, Glass/Goo/Lens, counters, paper kit, misc — `__check__.ts` = its numeric self-check |
| `src/engine/shapes.tsx` | DrawPath, MorphPath, Blob/blobPath, Particles, Grain, squash, ShapePath + makeCircle/Rect/Triangle/Star/Polygon, smoothClosed |
| `src/engine/ui.tsx` | Card, Btn, Field (typed + caret), Chip, Notice, DemoTag — neutral scaffolds; rebuild the REAL product UI with its real tokens |
| `src/engine/effects.tsx` | optional devices: TexWord, OutlineField (beat-surging), CarryField, SpokenPills, evolveW, pillIdx |
| `src/engine/tex.ts` | textTexture (lines woven inside giant words; `color` required) |
| `src/gallery/Gallery.tsx` | 56 labelled ~2 s segments, one instrument each — learn motion here, never copy its grey |
| `src/gallery/grammar/` | composition `Grammar`: 13 screens × 4 tiles + a composed finale; `plan.ts` declares its hinges/tracks/transitions |
| `src/film/grid.ts` | the ONLY timing source: spoken words (ws/we/ls/le, words(id)), the beat grid `G` (barF/beatF, hinges), SHOT, ENERGY, HOLDS, TOTAL; re-exports `declared` |
| `src/film/cues.ts` | SFX cue sheet on the same grid (CUES, ANCHOR, TRIM) |
| `src/film/Film.tsx` + `shots/` | the film: LIST of shots with tails; scaffold = `Open` (L1) → iris Wipe → `Close` (L2…CTA hold) |
| `script/script.json` | the narration text (single source) + keywords |
| `docs/` | STYLE, BOARD, REFERENCE, SCRIPT (claims), SOURCES (UI strings), REVIEW_BRIEF, VERIFICATION templates |
| `audio/` | voice/ (takes), music/ (generated track), sfx/ (palette); score_plan.json, mix_plan.json |
| `reference/` | the reference video (ref.mp4, optional) + analysis; product captures in reference/product/ |

## Build
```bash
echo "<absolute path of the skill folder>" > .skill_dir   # once, when the template is copied
python tools/doctor.py --fill-brief && npm install && npx tsc --noEmit   # fills <SKILL_DIR> in docs/REVIEW_BRIEF.md
node tools/render.mjs out/gallery.mp4 --draft --comp Gallery   # watch the instruments once
python tools/fake_timing.py                                   # placeholder timings until the voice exists
# style: docs/STYLE.md → src/style.ts (name it), ENERGY/HOLDS in grid.ts, then one shot per beat of docs/BOARD.md
node tools/stills.mjs out/st 0,120,240 0.5 && python tools/sheet.py out/st out/st.jpg
node tools/stills.mjs out/gal 40,160 0.5 --comp Gallery       # any composition (Film | Gallery | Grammar)
node tools/grammar-check.mjs                                   # the grammar's measured defaults still hold
# voice locked:
python tools/take_eval.py audio/voice/take*.wav               # choose ONE take
python tools/whisper_words.py audio/voice/take.wav audio/voice/take.words.json
python tools/voice_from_whisper.py audio/voice/take.words.json audio/voice/take.wav <offset>
# music & sfx:
python tools/music_analyze.py audio/music/<track> && python tools/score_cut.py && python tools/sfx_anchor.py
# (no generated/licensed music and nobody to pick one → python tools/synth_audio.py: original score + SFX, labelled SYNTHETIC)
node tools/export-cues.mjs                                    # audio/cues.json
node tools/export-beats.mjs                                   # out/beats.json {fps, beats, grid, hinges, tracks, transitions}
# render, mix, check:
node tools/render.mjs out/draft.mp4 --draft && python tools/mix.py out/draft.mp4 out/draft_mix.mp4
python tools/style_lint.py && python tools/empty_frames.py out/draft.mp4 --flash-max <STYLE.flashMaxFrames>
python tools/cuts.py out/draft.mp4 && python tools/motion.py out/draft.mp4 --profile <STYLE.energy> --beats out/beats.json --persec 7
python tools/energy_probe.py <shot-id>                        # one beat's energy without a full draft (≈ 40 s)
python tools/asr_check.py out/draft_mix.mp4 --local && python tools/contact.py out/draft_mix.mp4 out/c 1
python tools/signature.py out/draft.mp4 --beats out/beats.json --profile no_vo_film   # HOW it moves vs the references
# only if a reference video was given: python tools/motion.py reference/ref.mp4 out/draft.mp4 --persec 7
# master:
node tools/render.mjs out/master_pic.mp4 && python tools/deliver.py out/master_pic.mp4
```
`render.mjs` flags: `--draft` · `--from N --to M` (inclusive range; the log reports the range length) ·
`--comp Film|Gallery|Grammar` (default Film) · `--allow-unset` (diagnostic render of a Film whose STYLE is still 'UNSET').
`deliver.py` flags: `[poster seconds]` · `--exact` (no nudge to settled frames) · `--posters-only` (re-pick posters
on an already delivered master) · `--entry S` / `--settle S` (poster completeness/settle times). SFX files:
`audio/sfx/<name>` with any of mp3/wav/ogg/flac/m4a/aac/opus. `asr_check.py --reuse`: print the saved report
(`out/asr_last.json`) when the audio, script and timing are unchanged. `temp_voice.py --try "<spelling>" …`: test
respellings of a misread phrase in isolation; a line's `"say"` in `script/script.json` is what the engine reads.

## If this film's narration is PROVISIONAL
Check `audio/voice/PROVISIONAL.txt` (and `deliver/` file names) — if it's there, the voice is a stock TTS take
(`tools/temp_voice.py`), used because every rung of the ElevenLabs fallback ladder failed in that session
(`references/elevenlabs.md` in the skill folder), not the film's intended voice. Its commercial-use rights are
NOT the product owner's — do not publish it as final. The PROVISIONAL status is tracked by content hash
(`audio/voice/PROVISIONAL.json`), not by file name, so it clears itself once step 1 below points the film at a
genuinely different (real) recording — no file to delete by hand.

### Swapping in the ElevenLabs voice
The whole film is keyed off the voice's own word timings (`src/film/grid.ts`), so a new take re-times everything
by itself — you are not re-editing shots, only replacing the audio source and re-deriving the grid from it.
1. Generate ONE whole take of the same script (`script/script.json`) with the real voice — via whichever
   ElevenLabs route is reachable now (`references/elevenlabs.md`; typically `eleven_v3` + the chosen voice_id,
   3–4 full takes so you can choose).
2. Choose it: `python tools/take_eval.py audio/voice/take*.wav` (every script keyword ≥ 7/8 local windows).
3. Lock the timing: `python tools/whisper_words.py audio/voice/take.wav audio/voice/take.words.json` →
   `python tools/voice_from_whisper.py audio/voice/take.words.json audio/voice/take.wav <offset>` (pick the offset
   so the turn word lands on the intended bar, same method as the first take). This step is also what rewrites
   `src/voice.generated.json`'s `provisional` verdict to `false` once the source is no longer the stand-in take.
4. Re-synthesise anything tempo/bar-dependent (score cuts, SFX anchors; a SYNTHETIC score:
   `python tools/synth_audio.py --force`) if the new take's pacing moved the bars,
   then `node tools/export-cues.mjs`.
5. Render the master again (`node tools/render.mjs out/master_pic.mp4`) and re-run every gate in
   `references/qa-gates.md` ON THE NEW MASTER — a re-timed film is a new film for gating purposes.
6. Send it for one more independent review round (`references/review-loop.md`) before calling it "ship" — a
   provisional-voice review never certified the real take's delivery or pacing.
7. Re-run `python tools/deliver.py out/master_pic.mp4` — the PROVISIONAL label clears from the delivered files on
   its own because the new source audio no longer matches the registered stand-in take's content hash.

## Rules the engine enforces or assumes
- Frame-pure: everything derives from the (stepped) frame — no CSS animations/transitions, timers, `Date`,
  `Math.random` (use `rnd`/noise with a seed).
- Arabic is never split into letters (`letters` falls back to whole words for Arabic text); `wipe` is the RTL-safe
  typewriter. Tracking/uppercase apply to non-Arabic text only.
- A fresh word settles through ONE opaque fill (`mixA`), never a two-layer crossfade (ink dips and flickers).
- Camera blur = velocity blur with a soft knee (σ = 0.175·v²/(v+3): drifts sharp, moves streak); push + drift +
  ±0.3 % breathing on both frames; multiplied by the style. Objects blur from their OWN velocity (`MoBlur`).
- `FontGate` wraps every composition before any `measure()`.
- Transitions draw only; the shot owns timing via `pr()` / `at` on a beat hinge. A Flash longer than
  `style.flashMaxFrames` throws (NEUTRAL 2; flashes are 1–2 f punctuation, ≤ 3 per film).
