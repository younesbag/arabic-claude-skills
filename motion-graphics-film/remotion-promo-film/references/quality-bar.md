# The quality bar — one standard for every style, with or without a reference

The bar is "a motion-graphics film a good studio would ship", in whatever style the film chose. It is judged
against the film's own style bible (`docs/STYLE.md`), its board (`docs/BOARD.md`) and the anchors below — a
reference video, if the user gave one, is an extra comparison, not a requirement. "Ship" sits at or slightly
above the calibration film (see the end of this file).

## Verdict
- **Ship:** mean ≥ 8.5, every dimension ≥ 8, zero blocker/major findings, all gates in `qa-gates.md` pass on the
  MASTER, and the user has listened once on headphones.
- **Ship pending listen:** everything above except the human listen — the normal state at delivery. List the exact
  times to listen at; a weak keyword (< 7/8 local windows) is one of them and becomes a blocker only if the listen
  confirms it (then: a new full take, never a patch).
- **Ship pending voice:** use ONLY when the voice is a provisional stock take (`tools/temp_voice.py`, `voice.md`)
  because every rung of the ElevenLabs fallback ladder failed (`elevenlabs.md`), AND the picture clears the ship bar
  on its own. **The exact rule:** the mean of the NINE non-sound dimensions (1–7, 9, 10) ≥ 8.5, each of those nine
  ≥ 8, the Sound dimension (8) EXCLUDED from both the mean and the floor, zero blocker/major, all picture gates pass
  on the master. The overall 10-dimension mean is reported too but does not decide it (cold test D: picture mean
  8.52 → "ship pending voice" while the overall mean was 8.45). It means: this film is done except swap the real take in
  (`template/README.md` › "Swapping in the ElevenLabs voice" — the timing grid re-times itself, nothing else
  moves). If the sound dimension or the intelligibility gate is failing for reasons beyond the voice being
  provisional (e.g. the mix genuinely fails WER, not just capped by provisionality — `qa-gates.md` › "When the mix
  fails intelligibility"), do NOT use this wording — score and report the normal verdict below and separately
  label the delivery PROVISIONAL voice, so nobody mistakes a picture-only pass for a finished film.
- **Close:** mean ≥ 7.5 and no blocker — fix the majors (or a failing hard gate), run another round. A close verdict
  delivered with a provisional voice is reported as "close (PROVISIONAL voice)" — never rounded up to a "pending"
  wording it didn't earn.
- **Below:** anything else.
Never average away a blocker. Every score cites evidence (timestamps, stills, tool numbers). Reviewers judge from
the film and its intent docs only — review scores never appear in STYLE/BOARD/DECISIONS (they anchor the next judge).

## Severity
- **Blocker:** a false or unsourced claim, wrong CTA/URL, private data on screen, broken/garbled audio, a key
  message unreadable, black/empty frames, a render that doesn't match the script.
- **Major:** a defect a first-time viewer notices: a run of ≥ 6 background-only frames (nothing but the ground and
  faint fields under 1.5:1 contrast) or any uniform frame outside a declared flash; focal text or text ≥ 48 px
  cropped mid-word, hidden under another element, or colliding for ≥ 6 frames (a deliberate macro crop of UI
  texture is not a crop; a designed transition that slices two legible layouts for its own duration is not a
  collision); text the viewer must read to follow the message (narration captions, claims, proof, CTA) too small or
  too briefly on screen (`craft.md` › 1, 4) — secondary illustrative text is exempt; focal text under 3:1 contrast
  (deliberately de-emphasised secondary text may go to 2:1 if its meaning is carried elsewhere); a shot that breaks
  the style bible; a dead segment beyond the profile; a voice glitch or audible edit; picture/voice out of sync
  > 6 frames; the hook failing its rate.
- **Minor:** visible only frame by frame or on repeated viewing (a 4-px margin miss, a slightly soft hold, a
  stagger out of order, an unmotivated hard cut in the middle of a word).

## Dimensions and anchors (score 0–10)
| # | Dimension | 5 = amateur | 7 = competent | 9 = studio |
|---|---|---|---|---|
| 1 | Message & story | the viewer can't say what it is or why it matters | clear, but beats are interchangeable | one idea per beat, each beat earns the next, the payoff lands, the CTA is unmistakable |
| 2 | Style coherence & originality | template or mixed looks; shots feel from different films | consistent palette/type, generic execution | every shot obeys the bible; three signature moves specific to this product/story are recognisable; not a re-skin of the template Gallery or of another film's look unless the brief asks for it |
| 3 | Composition & hierarchy | clutter or emptiness; eye wanders | one focal point mostly; margins mostly kept | every frame a poster: one focal point, scale contrast, depth, deliberate negative space, zero collisions/crops |
| 4 | Typography | too small/too many words; broken shaping; weak contrast | legible, correct shaping, basic hierarchy | expressive yet legible at phone size, key words carry weight/colour, reflow and entries in rhythm with the voice |
| 5 | Motion craft | linear, simultaneous, jittery or ghosting | eased, some stagger, occasional stiffness | eased with intent, overlapping action, arcs, secondary motion, consistent physics, blur only when fast, perfectly sharp holds |
| 6 | Transitions & continuity | plain cuts/fades; empty frames at boundaries | designed transitions, a few flat frames or repeats | every boundary carries or matches something, no empty/flat frame, content rides in with the move, variety within the vocabulary |
| 7 | Rhythm, sync & energy | dead stretches or relentless sameness; visuals ignore the voice | on the voice mostly; hook OK | visual events on spoken items (±4 f), hard cuts in pauses, on word onsets or bars (mid-word only as carries), hook at the profile's rate, a clear energy curve with breaths |
| 8 | Sound | several voice reads, masking SFX, wrong level | one take, clear, adequate music | one take with natural delivery, WER ≤ 5 % (known homophones only — list in `qa-gates.md`), product names ≥ 7/8 local windows, music cut on bars and resolving on the end card, SFX sparse and material-true, −16 LUFS. Without a human headphone listen the Sound score is provisional and capped at 8.5 — that "provisional" is a LISTEN cap, separate from a PROVISIONAL voice (a stock fallback take, `voice.md`): a provisional voice that genuinely fails WER/keyword gates scores on its actual numbers, uncapped and lower, not just capped at 8.5 |
| 9 | Truth & brand | invented UI/claims, wrong logo or colours | sourced but loose (rounded numbers, unlabelled demo data) | every claim/UI string sourced, demo data labelled, real brand assets, nothing implied beyond the product |
| 10 | Technical finish | banding, aliasing, soft master, wrong specs | minor softness or banding somewhere | crisp PNG master, no banding (grain), no shimmer, correct specs, end card held ≥ 4 s |

## Energy (the film declares a profile in `docs/STYLE.md`; `tools/motion.py --profile`)
Pixel motion (mean absolute frame difference on a downscaled grey frame) depends on the style as much as on the
energy: a snap-and-hold style (Swiss ledger, editorial) or a flat-vector explainer moves few pixels even when its
visual events are dense. So:
- **Hard gates for every profile:** no still run outside declared holds longer than 1.5 s (high/balanced) or
  2.5 s (calm); every non-hold beat above its floor (high 1.2 / balanced 0.8 / calm 0.4); the hook's idea-change rate
  (`craft.md` › 7, checked on stills against the board); the end card declared as a hold.
- **Pixel profile — a gate only for "high"** (calibrated): near-still 15–28 %, mean ≥ 3.5, median ≥ 1.3, hook
  s0–5 max ≥ 7.0 / min ≥ 1.0, hook s0–4 average ≥ 2.3 — measured on a reference ad (23.0 % · 3.70 · 1.83 · avg 3.6)
  and the calibration film (24.2 % · 4.08 · 1.35 · avg 2.6).
- **For balanced/calm it is information, not a gate.** Measured on two films judged above the calibration film
  (both declared "balanced"): a Swiss "ledger" snap-and-hold promo — near-still 65.3 %, mean 1.76, median 0.25; a
  flat-vector character explainer — near-still 29.3 %, mean 1.88, median 0.64. Compare yours to its own family, look
  at the flattest seconds, and fix a beat only if it is dead by eye — never add decoration to move a number.
- Energy ordering: energy-3 beats should out-move energy-2 and energy-1 beats on average (WARN = look again).

## Calibration (for judges — not a look to copy)
**Calibration note (2026-09-28): the anchors below are OUR films; they are no longer the ceiling.** Nine
reference films (`motion-refs/R01–R09`, measured in `motion-refs/analysis/R0x/SPEC.md`) beat them on exactly the
motion dimensions this rubric under-weighted: front-loaded attack, measured overshoot, 2–3 f stagger, velocity
carried across cuts, holds that push, per-object blur and depth, beat-locked hinges and a designed transition per
boundary (`motion-refs/WHY_BETTER.md`). A reviewer scoring Motion craft (5), Transitions (6) and Rhythm (7) now
compares against the reference the film/template was built from (or its SPEC numbers) side by side — "matches /
below" per dimension — and reads `out/signature.json` (`tools/signature.py`, `grammar.md` › a17): a signature FAIL
on a motion metric caps that dimension at 7.5 until fixed. "At or above our last film" is not the bar.

Judged blind with this rubric (no reference, no earlier reviews), the case-study film (`case-study.md`, a
product-UI promo whose reviews against its reference ended at 8.5) scored **8.24 — close, 6 majors**: message 8.7 ·
style 8.7 · composition 7.6 (text half-hidden under a panel for a second; a headline cropped mid-word for half a
second) · typography 7.8 (a teal key word at 2.6:1; seams in outline words) · motion 8.5 · transitions 7.6 (two
background-only runs: 24 f and 11 f) · rhythm 7.9 (one phrase held 2.45 s in a "high" hook) · sound 8.2
(provisional) · truth 8.8 · finish 8.6. A film at "ship" is at or above that film, in its own style. Two films made
from scratch with this skill, without a reference, in other styles, were then judged by the same judge: a Swiss
ledger promo 8.55 and a flat-vector explainer 8.62 (no majors; both "ship pending listen") — and the owner, after
watching both, approved them as excellent. That is what a mean ≥ 8.5 with no majors looks like to a real client. Where two judges could
differ by ≥ 1 point: composition, rhythm, sound, transitions — cite frames and numbers there especially.
Neutral instrument Gallery sheets (to judge "not a re-skin of the Gallery"): `references/gallery/`.

## What the rounds of the calibration film found (expect the same classes in any style)
- 5.5: ghosting from multi-sample motion blur; empty frames at cuts; soft, unreadable proof UI; text crops; a
  voice far too fast to read along (5.4 words/s).
- 6.2: residual blur on every hold (breathing applied to one frame only); flat colour frames at fills.
- 7.3: dead hook seconds; a sliver of the next scene in frame; a caption 4 px outside the margin; audible edits.
- 7.6: 6 background-only frames between two stations; a stack sliding under a header; punch blur hiding the named
  item; weak first second.
- 8.4: "at the bar on everything measurable" — then a human heard "the voice changes three times" (phrases from
  other generations) → one-take rebuild → 8.5.
The lesson that transfers: the defects that cost points were continuity (empty/flat frames), legibility, dead
time and audio integrity — not the choice of style.
