# QA gates — run on drafts while building, and AGAIN on the master

Targets come from the film's own `docs/STYLE.md` (energy profile, flash allowance, holds) and the fixed bar in
`references/quality-bar.md`. A reference video, if one exists, adds the reference comparison row — it replaces
nothing.

| Gate | Command | Pass |
|---|---|---|
| Disk | `python tools/doctor.py` (free space line) | ≥ 5 GB free before any master render — both test productions of this skill hit a full drive mid-render |
| Types | `npx tsc --noEmit` | 0 errors |
| Style discipline | `python tools/style_lint.py` | STYLE not UNSET; no raw colours / font families / sub-minimum font sizes in shots (except lines marked `// style-ok` with a reason) |
| Boundaries | `node tools/stills.mjs out/b <each SHOT boundary −4…+6, every 2 f> 0.5` + `python tools/sheet.py out/b out/b.jpg` | no empty/flat frame, no crop, no collision, readable; the next scene arrives with the transition |
| Whole film | `python tools/contact.py <film> out/c 1` and READ every sheet | nothing odd at 1 fps; the film looks like ONE style; nothing looks like the Gallery or the case study |
| Blank frames | `python tools/empty_frames.py <pic> --flash-max <STYLE flashMaxFrames>` | 0 uniform frames outside declared flashes; 0 background-only runs ≥ 6 f (`bg-only` — the calibration film had two: 24 f and 11 f); every "content-free top 70 %" flag checked by eye (content only at the bottom is OK; a whip frame is OK) |
| Cuts vs voice | `python tools/cuts.py <pic> --dry audio/voice/<take>.wav [--allow a-b,…]` | 0 "mid-word (acoustic)" — every hard cut in a pause, on a word onset or on a bar; a true mid-word carry/match is noted on the board and passed with `--allow`. Without `--dry` the flags are ASR candidates only |
| Energy | `node tools/export-beats.mjs && python tools/motion.py <pic> --profile <energy> --beats out/beats.json --persec 7` | hard for every profile: longest still run outside holds, every non-hold beat above its floor (high 1.2 / balanced 0.8 / calm 0.4 — `quality-bar.md` › Energy has the numbers), the end card declared in `HOLDS`; the pixel profile (near-still/mean/median/hook) is a gate only for "high" — for balanced/calm it is information (snap-and-hold and flat styles move few pixels; `quality-bar.md` › Energy); energy ordering WARN = look again. A beat under its floor is measured at the SAME 160×90 proxy the tool downscales to — a legible small text entry on a flat ground can still fail it; fix with a story action (`craft.md` › 7 has measured numbers per device), never decoration, and catch this at the board stage (`docs/BOARD.md`) rather than after shots are built. While tuning ONE beat, don't render a whole draft: `python tools/energy_probe.py <shot-id>` renders only that range (`render.mjs --draft --from/--to`) and measures it on the same proxy (within ≈ 0.01 of the full-film number) |
| Grammar self-check | `node tools/grammar-check.mjs` | 27/27 — the measured spring/easing/carry/grid/rig defaults still hold (after touching `engine/grammar`) |
| Motion signature | `node tools/export-beats.mjs && python tools/signature.py <pic> --beats out/beats.json --profile <no_vo_film \| reference_class> --out out/signature.json` (a template: `--targets <its targets.json>`) | every check PASS. It measures HOW things move, calibrated on 9 reference films (`references/grammar.md` › a17): front-loaded bursts ≥ 25 %, restarts ≤ 1.9 / 10 s, near-still ≤ 40 %, longest still (excl. end) ≤ 1.3 s, median attack ≤ 400 ms, bursts ≥ 1 /s, events ≥ 1.3 /s; no-VO: declared hinges 100 % within ±1 f of the beat and the no-VO mix. Drop `--fast` for the exact fast÷slow sharpness (target ≤ 0.6–0.8). A film whose camera never stops (a journey) reads like R04/R05 on attack/front-loading — use its template's targets, not a looser eye |
| Motion vs reference (only with a reference) | `python tools/motion.py reference/ref.mp4 <pic> --persec 7` | near-still within ±3 pts; mean ≥ reference; hook curve in range |
| Sharpness | `node tools/stills.mjs out/sharp <hold frames> 1` then `python tools/sharpness.py <pic> --png-dir out/sharp` | every hold ≥ 0.9× its PNG still (the encode didn't soften it) |
| Loudness | printed by `tools/mix.py` | VO film: −16.0 ± 0.5 LUFS, true peak ≤ −1.0 dBTP. No-VO film: −14.0 ± 0.5 LUFS, TP ≤ −1.0, LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz share ≥ 12 % (`signature.py --profile no_vo_audio`; R03/R07 pass all five) |
| Intelligibility | `python tools/asr_check.py <mix> --local` | WER ≤ 5 % with only known homophone slips; every keyword and product name ≥ 7/8 local windows. Known Arabic slips of the recogniser (faster-whisper): «نموذج»→«نموذة», «أداة»→«أداء», «برومبتات»→«برومتات»; context bias «معه»→«معك» before «اشترك»; Gulf forms «خلّه/خليه» and «خلّ/خلّي»; loanwords spelled freely («إيجنت/أجنت»); numerals vs number words («ثلاثين»/«30»). WER counts only the narration span — the recogniser invents text («اشتركوا في القناة») over a music-only end card. Add the slips you confirm on the dry voice to docs/VERIFICATION.md. Each run saves its report to `out/asr_last.json` (keyed by the decoded audio + script + word timing + settings); the reviewer verifies it with `--reuse` instead of re-running (`review-loop.md` › 3) |
| Voice integrity | `python tools/splice_audit.py` at every in-take repair | max step < the take's p99.99, sentence pauses ≥ 250 ms, F0 smooth, one take (bit-identity %) |
| Truth | `docs/SOURCES.md`, `docs/SCRIPT.md` | every UI string / claim sourced or signed off |
| End card | stills over the last 4.5 s | the product's exact CTA + URL/logo fully visible ≥ 4 s |

## When the mix fails intelligibility but the dry voice passes
`asr_check` runs are slow (≈ 10 min per pass on CPU) and mix-only slips are noisy: on one film the SAME voice
measured WER 12.2 % alone and 15–23 % once mixed, with the slips moving between different words as soft SFX 0.5–2 s
away were added or removed, while music level made no difference. Chasing that for hours by re-mixing is the wrong
move. Instead run `python tools/asr_check.py <mix.mp4> --diagnose` (voice-only vs voice+SFX vs full mix, one
command; it decodes the stems `audio/stem_voice|sfx|music.wav` written by the LAST `tools/mix.py` run, so mix
first) to localise WHERE the loss is coming from — it prints a per-keyword verdict (voice defect / SFX masks it /
music masks it / ok). For triage add `--fast` (whisper small, 4 windows, needs 4/4 — confirm with the default
before acting) or `--keywords-only` (skip the full-pass WER). Then budget **≤ 30 minutes** of listening, not re-mixing, to resolve it:
- **A keyword fails in voice-only** (the dry take, before any mix): that's a real defect in the take — re-take or
  rewrite the line (the reference film changed «الجاهز» to «الجاهز الحين» and the keyword went 1/8 → 8/8).
- **Voice-only passes but full-mix slips appear near SFX** (not a transient on the word itself — a slip 0.5–2 s
  away from a soft SFX event): that is recogniser noise, not a defect. Confirm by an attentive listen of the
  flagged windows and the SFX spacing around the keyword; if it sounds clean by ear, accept it and record the slip
  in `docs/VERIFICATION.md` rather than re-mixing.

## Self-audit before sending a master to review (each item once caught a defect a reviewer had missed)
- 5 ms envelope at every voice edit: no fragment of a neighbouring word, no blip.
- Every colour settle on a word: the ink never dips (one opaque layer).
- Every texture or mask effect at full resolution (an SVG anchor bug once showed a 1–2-letter column).
- Every station change inside a shot: the next content rides in with the move (no background-only frames).
- Every fill/carry transition's LAST frame: not a flat plate.
- Every Arabic string on screen: joined correctly, not letter-spaced, Latin runs isolated.
- The hook's first frame: already meaningful.

## Interpreting numbers honestly
- Motion per second barely moves for camera drifts over smooth backgrounds; it moves for content changes, lighting
  ramps, surging fields and dives. Use it to find dead seconds, never to justify decoration.
- The balanced/calm profile numbers are estimates. If a calm number fails but the beat is right, show the reviewer
  the beat — don't add decoration to pass.
- ASR full-pass misses that read correctly in local windows (and on the dry voice) are context bias.
- Machines don't hear "a different read", room tone changes or odd emphasis — the user listens on headphones at
  every voice edit before sign-off.
