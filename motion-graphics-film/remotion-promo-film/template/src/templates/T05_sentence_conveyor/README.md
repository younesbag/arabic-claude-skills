# T05 · sentence_conveyor — a kinetic-type TECHNIQUE KIT (technique of R05)

**A kit of 14 reusable blocks + a short demo film. Never R05's sequence.** R05's studio published an objection to people
copying their work for commercial promotion (analysis/R05/SPEC.md §7.3): a film may use **at most 3 SIGNATURE blocks**, in
**its own order**, with **its own palette, type and narrative**. The composer enforces it (`checkSignatureBudget` throws
when a non-kit film uses > 3 signature blocks); the `T05-Kit` gallery (every block once, kit mode) is an internal
instrument check and is **never published**. The acceptance rebuild re-orders the blocks and uses placeholder copy.

Single flat ground, one accent + ink, colour spent as **state** (new = accent → ink in 19–25 f; pressed = second state
colour), size driven by the **camera** not by font-size changes, tokens (words, pills, icons) that pop onto a sentence
which conveyors sideways, click physics, hero hand-offs, a focus-rail list. 1 cut in 25 s; restarts 0.8 / 10 s.

> **Status: code-only, not rendered, not acceptance-tested.** `npx tsc --noEmit` passes; nothing has been looked at.

## When to use
Kinetic single-line copy on a flat ground: a feature sentence that builds token by token, a stepping list of use-cases, a
delete-and-retype turn, a hero object handed from one beat to the next. Use 1–3 blocks plus the generic ones for a 10–25 s
film. Not for UI-proof films (T07), camera journeys (T04) or anything needing more than 3 signature moves.

## Blocks (`params.ts › BlockSpec`; durations @60, R05's measured ×2)
| block | signature? | frames | what it does (SPEC §2/§4/§8) |
|---|---|---|---|
| `opener` | generic | 60 | word A enters from +8 %W quartOut 50 f; word B alpha-sweep 16 f from f8; accent → ink 38 f; close-up camera (text ≈ 18 %H); block re-centres quartOut 25 f |
| `pullBack` | generic | 56 | camera 1 → 0.34 `camInOut` bezier(.83,0,.17,1) 56 f; the first pill pops at f12 (attack 12 f to **1.22×**, release 24 f to 1.0) |
| `conveyor` | **sig** | ≥ 132 | a token pops every 24–54 f; the row re-centres on measured widths (sine.inOut moves that overlap) so it never parks; new words dry accent → ink 38 f |
| `handOff` | generic | 24 | siblings −20 %W inCubic 24 f + blur 0 → 10 px (isotropic) + fade 16 f; the hero scales ×2.8 to centre on {80,10,0.5} 22 f |
| `click` | **sig** | 80 | cursor overdamped 38 f (y 91 → 57 %H); press 20 f inCubic to 0.7; **state flip on a downbeat**; release spring → peak ≈ 1.1; bloom 0 → 18 %H in 28 f (+21 %) |
| `burst` | **sig** | 110 | camera tilts (disc sinks +35 %H, soft spring 44 f); ≈ 25 icons on 3 dashed rings expo.out 48 f, ring stagger 0/6/12 f; counter expo.out 44 f; exit blur + fade 10 f |
| `focusRail` | **sig** | 400 (8 steps) | rows step past a fixed dotted rail: 36 f `listStep` bezier(.7,0,.3,1), dwell 10–20 f; pitch 10.9 %H; opacity [1, .5, .25, .08] by distance; chip swaps at the step midpoint (+18 f) with an 8 f cross-fade; **rail start = hinge** |
| `planeToTile` | **sig** | 106 | the ONE declared hard cut to a full-bleed accent plane + word; plane → tile (w 98 → 22.5 %W, h 99 → 62 %H, radius → 4 %W, 58 f); carousel whip +137 %W inCubic 42 f + blur ∝ speed |
| `wreath` | **sig** | 64 | a ring of icon tiles around a word, rotates 25° quad.out 44 f, fades 12 f |
| `gradientQuestion` | **sig** | 138 | radial-gradient disc (accent → tint → ground, 1 px rim) 3 → 49 %H (≈ +18 % overshoot, 104 f); camera 1.04 → 0.30 linear 116 f then a 28 f snap {170,18,0.5} to 0.43 on the pill |
| `retype` | **sig** | ≈ 126–180 | pill collapses; delete 1 unit / 4.6 f (whole words in RTL, grapheme clusters in LTR); caret hold 20 f; new words appear WHOLE 24 f apart; pill grows {150,22,2}; arrow button pops |
| `leanHold` | generic | 68 | the hold accelerates into the next block: camera ×1.176 inCubic (never a frozen frame) |
| `morphToMark` | **sig** | 70 | pill blobs + circle merge as goo (GooLayer/gooMorph on SPRING.GOO, +26 % wobble) then become YOUR mark path; **goo start = hinge** |
| `lockup` | generic | 128 | mark ×0.33 sine.inOut 42 f, x → 30 %W (RTL 70 %W) bezier(.65,0,.35,1) 46 f; wordmark revealed by one alpha sweep (Arabic-safe); the end hold pushes +0.5 %/s (R05 froze 1.3 s — this never does) |

Block boundaries are **velocity-carried cuts** (grammar `carryCut`): the outgoing block accelerates out over its last 16 f
(blur + fade), the next enters moving over 14 f, alternating a vertical and a horizontal carry — except after `handOff` and
`morphToMark` (continuity already exists) and before `planeToTile` (the declared hard cut). The 3–4 hinge blocks (`click`
flip, `focusRail` start, `morphToMark`) are shifted onto the next beat by **holding the previous block**.

## Files
| file | role |
|---|---|
| `params.ts` | `T05Props`, `BlockSpec`, `Tok`, `SIGNATURE` (+ budget 3), `T05_DEFAULTS` (Arabic RTL demo), `T05_REBUILD` (Latin LTR demo), `T05_KIT` (gallery), palettes |
| `plan.ts` | THE timing: measured springs/eases (`popScale`, `RELEASE`, `BLOOM`, `HERO`, `QSNAP`, `PILL_GROW`, `SINK`, `gradEase`), `railStarts`, `conveyorPops`, `retypeTimes`, `blockDur`, `makePlan(props)` (beat-aware layout, hinge holds), `declarePlan()` |
| `ctx.tsx` / `ui.tsx` | props/plan/font context (FontFace + delayRender) · `CamBox` (the one camera), `layoutRow` (measured widths), `TokenView`, `Glyph` (PLACEHOLDER icons — licensed icons replace it), `dry` (colour-as-state), `sweepMask` |
| `blocks/` | `Type` (Opener, PullBack, LeanHold, GradientQuestion, Retype, Lockup) · `Row` (Conveyor, HandOff) · `Physics` (Click, Burst) · `Lists` (FocusRail, PlaneToTile, Wreath) · `Morph` · `index` (dispatcher) |
| `index.tsx` | the composer (`SentenceConveyor`), `checkSignatureBudget`, `T05_META` |
| `cues.ts` · `targets.json` | the no-VO cue sheet (T07 vocabulary) · numeric gate |

## Props (`T05Props`)
`bpm` (R05 90–110; default 100) · `offsetF` · `dir` `'rtl'|'ltr'` · `palette` {bg, ink, accent, state2 (pressed), tint, onAccent,
mute} · `fonts.sans` (Tajawal ships in `public/fonts`) · **`blocks: BlockSpec[]`** — the ordered film · `kit` (gallery mode, no
budget) · `mark` (SVG path in a 100×100 box, or `'placeholder'`) · `footer` · `demoLabel` · `music`.
`Tok` = `{kind:'word',text}` | `{kind:'pill',text}` | `{kind:'icon',glyph}` | `{kind:'plus'}`; per-block params are on the
`BlockSpec` union (e.g. `conveyor: {tokens, every?}`, `focusRail: {rows, chips, steps?}`, `retype: {old, typed[], pill}`).
`T05_META` = `{id, name, reference, width, height, fps, durationInFrames (demo), calcDuration(props), defaultProps,
rebuildProps, kitProps, targets, plan}` — duration depends on the block list, so use `calcDuration` as `calculateMetadata`.

## Demo film (`T05` / `T05-Rebuild`) — 3 signature blocks in a NEW order
`opener → pullBack → focusRail(4 steps) → conveyor → handOff → retype → leanHold → lockup` (≈ 14 s). Signature blocks used:
focusRail, conveyor, retype (= 3). R05's own order was conveyor → click → burst → list → red card → wreath → question → retype →
logo; the demo shares none of it beyond the technique names.

## Audio — no VO (cue sheet `cues.ts`)
R05: a **full-band produced track**, 90–110 BPM (tracker 89.1, alternating 172/86 — uncertain), 80–250 Hz heavy, centroid
≈ 2 kHz, a **breakdown** (top band thins) before the click then full energy. Recommended: music-first + SFX on the hinges — soft pop
per token, click + bloom whoosh (breakdown `lite` section → full energy on the flip), burst shimmer + counter ticks, list tick
per step (+ a soft pop at the chip swap), whip whoosh, typing ticks (delete ticks + type per word), morph "gloop", lockup
whoosh + shimmer; sections `pulse` (whole film) + `lite` before a click + `fade`. Hinges (click flip, rail start, morph) on
downbeats. Mix −14 LUFS, TP ≤ −1, LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %. Sourcing ladder (references/templates.md):
ElevenLabs Music "full-band pop electronic, 100 BPM, 4/4, breakdown for 2 bars then full energy, no vocals" + ElevenLabs SFX
per cue family (authorised spend only) → a licensed track the user picks (`tools/music_analyze.py` → bpm/offsetF) →
`tools/cue_synth.py`.

## Run (nothing here has been run)
```bash
node tools/export-beats.mjs --entry src/templates/T05_sentence_conveyor/plan.ts --out out/beats_t05.json
node tools/export-template-cues.mjs --entry src/templates/T05_sentence_conveyor/cues.ts --out out/cues_t05.json
```
The lead wires `T05_META` into `templates/registry.ts` and `Root.tsx` (compositions `T05`, `T05-Rebuild`, `T05-Kit`).

## Truth + Arabic
Copy is real product copy; icons are licensed logos only when cleared (the placeholder `Glyph` shapes are not brands); counter
numbers are real counts (`demoLabel` on any demo UI). Arabic: the row grows LEFTWARDS and slides RIGHT (`sg`), every token width
comes from `measure()` after the font gate (never estimated), colour-as-state runs on WHOLE words, the wordmark reveal is one
alpha sweep (no letter animation), the retype deletes by whole words (the LTR path uses grapheme clusters), the focus rail is a
right-aligned column with the chip on the LEFT, Eastern Arabic digits in the counter, no letter-spacing on Arabic.

## Not copied from R05
The Replit mark/wordmark; the pill → metaball → logo morph shaped to their mark (the block is the technique, with YOUR path);
#EB2A03 on #F9F4EE with #085EF5 (the palette here is hue-rotated ≥ 90°); their copy; third-party integration logos; and the block
order conveyor → click → burst → list → red card → wreath → question → retype → logo.

## Known limits (code-only, not rendered, not acceptance-tested)
* Nothing has been rendered or viewed: sizes (row/pill proportions, rail positions), blur strengths and every spring are
  unverified by eye; `tsc` proves types only.
* `popScale` is the measured two-stage shape (1.22× at 12 f, 1.0 at 36 f), not the SPEC's {300, 26} spring (overdamped, cannot
  reach 1.22). The click release uses damping **8** (SPEC says 10, which only gives ≈ +20 % of the 0.7 → 1 travel; R05's release
  peaks at ≈ 1.11); the gradient-disc overshoot uses `bezier(0.16, 1.83, 0.3, 1)` whose ≈ +18 % peak was computed by hand,
  not measured on a render. Expect to re-tune against `targets.json` once rendered.
* The SPEC's "row x 0 → −42 %W over 66 f" is realised as overlapping sine.inOut moves that keep the row centre on the frame
  centre (measured widths), not one fixed pan — the total travel depends on the tokens.
* PlaneToTile's neighbour tiles are placeholder squares with placeholder glyphs; the hero handed off to `click` must be a
  `plus`/disc token (the click draws its own disc — it is not carried from the previous block).
* `morphToMark` merges blobs (GooLayer) then cross-fades to the crisp path (no flubber path-to-path morph; flubber is not
  installed and nothing was installed).
* The FocusRail column edge and chip x-positions for RTL (0.70 W / 0.22 W) are a mirrored guess of the SPEC's LTR
  (0.548 W / 0.78 W), not measured.
* Block boundaries assume a block ends in a state the next can enter moving; a hinge hold lengthens the previous block by
  up to one beat (its content stays static apart from the exit carry).
* Icons: `Glyph` is 8 placeholder shapes; a film brings its own licensed icon set.
