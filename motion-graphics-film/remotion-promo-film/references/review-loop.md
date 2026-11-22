# Independent adversarial review — the loop that closes the gap

The builder is blind to its own film. What moved the calibration film from 5.5 to 8.5/10 was a reviewer in a FRESH
context (an agent that did not build it) after every significant build, with the same method each round. The
reviewer judges against the film's own `docs/STYLE.md` + `docs/BOARD.md` and the fixed bar in
`references/quality-bar.md` — plus the reference video if the user gave one. No reference is needed.

## Protocol
1. Spawn the reviewer once (Agent tool; a strong model — Opus/Fable, high effort) with `docs/REVIEW_BRIEF.md`
   (template in `template/docs/` — its `<SKILL_DIR>` placeholder must already be filled by
   `python tools/doctor.py --fill-brief` at step 0; if it still reads `<SKILL_DIR>`, run that now — never send the
   brief with the placeholder, the reviewer would guess which copy of the bar to read).
   Keep the SAME reviewer across rounds (SendMessage) — it calibrates round to round. If you cannot spawn agents in
   your environment, stop at this step and hand the brief + file paths to whoever runs you, then continue with the
   returned review.
2. Round 1 (after the style frames or the first draft): the reviewer also judges the style bible itself — is the
   chosen family right for the brand/message, is it concrete, is it original (not the Gallery/case-study look)?
3. Each round send: the file (draft for early rounds, the MASTER from the first master on), what changed since the
   last round **as claims to verify or refute**, your gate numbers, and the ask: re-run its checks, status of every
   previous item, new defects (timestamp · dimension · severity · evidence · exact fix), the 10-dimension score
   table, verdict ship / ship pending listen / ship pending voice / close / below (exact rules in `quality-bar.md` ›
   Verdict; "ship pending voice" = PROVISIONAL voice AND the mean of the nine non-sound dimensions ≥ 8.5 with each
   of them ≥ 8, Sound excluded, no blocker/major — the reviewer reports the picture-only mean and the overall mean).
   It writes `docs/REVIEW_Dn.md` and saves partial findings as it goes (network drops kill long reviews).
   **ASR once, not twice:** your last `asr_check.py` run on the file you send saved its report to
   `out/asr_last.json`; tell the reviewer to run `python tools/asr_check.py <file> --local --reuse` — it prints that
   report when the decoded audio, script, word timing and settings hash identically (else it runs in full), and
   the reviewer spot-checks with `--fast --keywords-only` (≈ 1–3 min) instead of repeating a 17-minute run. If the
   sound score is failing on intelligibility, the reviewer can run `python tools/asr_check.py --diagnose` itself to
   see whether the loss is in the voice or the mix (`qa-gates.md` › "When the mix fails intelligibility").
   Give the reviewer the film and its intent docs only; never write review scores into STYLE/BOARD/DECISIONS
   (a later judge reading them is anchored) — scores live in `docs/REVIEW_Dn.md` and `docs/VERIFICATION.md`.
4. **Accept the report only when it is complete:** `grep -nE "PLACEHOLDER|TODO|TBD|XXX" docs/REVIEW_Dn.md` must
   print nothing, and the verdict line + the 10-row score table must be there (cold test D: two saved reports kept
   "KW_PLACEHOLDER"/"ASR_PLACEHOLDER" after a long tool run was cut off). Otherwise send it back to the SAME
   reviewer: fill every placeholder with the measured value or "not measured" and why.
   Then fix every blocker/major, fix cheap minors, answer each item (fixed / refuted with evidence / accepted with a
   reason). Re-run the gates and the self-audit, then the next round.
5. Stop at "ship" with no blocker/major (with a PROVISIONAL stand-in voice: at "ship pending voice" — the real take
   then needs one more round, `template/README.md` › "Swapping in the ElevenLabs voice"). Then the human headphone
   listen.

## Dimensions (0–10, anchors in `quality-bar.md`)
Message & story · Style coherence & originality · Composition & hierarchy · Typography · Motion craft ·
Transitions & continuity · Rhythm, sync & energy · Sound · Truth & brand · Technical finish.

## What the rounds found in the calibration film (the classes repeat in every style)
- D1 (5.5): ghosting motion blur, empty frames at cuts, soft unreadable proof UI, text crops, voice too fast.
- D2 (6.2): residual blur on every hold, flat colour frames at fills, white frames.
- D3 (7.3): audible voice patches; dead hook seconds; a sliver of the next scene; a caption 4 px outside the margin.
- D4 (7.6): background-only frames between two stations; a stack sliding under a header; blur hiding a named item.
- D5 (8.4): at the bar on everything measurable — pending a human listen.
- Human listen: "the voice changes about three times" (phrases from other generations) → one-take rebuild → D6 8.5.

## Reviewer brief essentials
Role: independent, adversarial, did not build the film; a senior motion designer, a brand-safety reviewer and a
sound editor. Every finding cites a timestamp and an exact fix; no praise. It may run the project's tools
(motion, cuts, sharpness, empty_frames, style_lint, asr_check, contact, splice_audit), ffmpeg/ffprobe and stills.
It says plainly what it cannot judge (it cannot hear) and what needs a human listen.
