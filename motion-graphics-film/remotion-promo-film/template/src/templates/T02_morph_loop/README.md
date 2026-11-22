# T02 · morph_loop — one persistent glass object, 8 UI states, one per bar, seamless loop (technique of R02)

**Status: code-only, not rendered, not acceptance-tested.** `npx tsc --noEmit` is the only check that has run.

960 f = 16.00 s @ 60 fps at 120 BPM (beat 30 f, 8th 15 f, bar 120 f), **1920x1080 with a centred hero column** (R02 is
1440x1440 — the geometry lives on the vertical axis through x = 960, about the middle of the frame), **no voice-over**,
Arabic RTL or LTR, **0 cuts**. Compositions (the lead registers them): **`T02`** = `T02_DEFAULTS` (Arabic neutral
placeholders) and **`T02-Rebuild`** = `T02_REBUILD` (Latin LTR, mesh hue-shifted ≥ 90° from R02). Use
`calculateMetadata={calcT02}` — the length is 8 bars, so it follows BPM; `T02_META` carries the rest.

## When to use it
A calm-but-alive product tour with no cuts: a sequence of UI moments (actions, a card, a statement, controls, navigation,
data, search, notifications) that all grow out of one glass object. Not for hard-sell kinetic type (T03) or a story with
scenes (T01).

## What makes it feel like R02 (technique, each with its source)
| move | implementation | source |
|---|---|---|
| ONE persistent object | `Box` {x,y,w,h,r,dark} lerped between chapter geometries (`lerpBox`) — every chapter starts from the previous chapter's end geometry (capsule → card → circle → lens → panel → tiles → pill → tab bar → data card …) | SM1 |
| gooey split / merge / melt | `GooLayer` (metaball SVG filter) + `gooMorph`, used ONLY as the glass body; content stays crisp on top | SM1 |
| house-spring arrivals | birth {257,17.3} 18.6 %, split {658,51}, size {420,34}, tiles {420,30}, word roll {420,32}, lens hop {300,28}/{380,26}, bars/icons `SPRING.HOUSE` {250,18} 9.8 % | SM2, §3 |
| 2.2 f micro-stagger | bars 0,2,5,7,9,11,13 f; icons 4 f; rows 5 f; notification drops 15 f | SM6 |
| refraction lens | opaque light disc + `Lens` (a re-rendered, x1.18 magnified copy of the words with a 1 px chromatic fringe — shaping intact) | SM3 |
| word roll on the beat | out inCubic 10 f + in {420,32}, 18 f total, peak +4 f, through a line mask; +12 % line box for Arabic marks; auto-fit to 86 % of the width | SM4 |
| selection lens that magnifies | hop 8-10 f, x1.2 stretch mid-flight, icons scale by proximity | SM7 |
| key-cast + typing | `typeClock` 1 unit / 3 f (Arabic whole words / 6 f), key chips with drawn SVG arrows (no font dependence) | SM8 |
| vertical smear | one-axis gaussian (`VSmear`) on the chart's exit AND the search field's entry | SM9 |
| living counter | outCubic 50 f + `liveTail` +1..3 / 3 f (opt-out for REAL figures: `chart.liveTail: false`) | SM6 |
| seamless loop | mesh drift on a loop-safe sine (period = film length); the lens shrinks to a point at f947-956 → f959 is empty ≡ f0, where the drop is born at f1 | SM10 |
| metronome HUD | chapter label crossfade 8 f per bar, "0N / 08", 4 beat dots stepping every beat (+ tempo caption); ≈ 20 px, decorative | SM5 |

## Files
| file | role |
|---|---|
| `params.ts` | `T02Props`, the 8 typed state contents, `T02_DEFAULTS` (Arabic), `T02_REBUILD` (Latin), palettes (5 mesh stops + 4 state accents), `R02_STRUCTURE` (reference only) |
| `plan.ts` | THE timing: `makePlan(bpm, offsetF)` → `t.*` events as `E(eighth, physicalOffset)`, the springs `SP`, `BAR_OFFS`; `declarePlan()` declares 29 hinges (all on a beat +-1 f), tracked arrivals (birth, 7 bars, 3 icons, 3 drops) and 20 transitions of 13 kinds for the gate; `PLAN` = 120 BPM |
| `cues.ts` | the no-VO cue sheet (loop-seamless): 808 hit per bar, 8th-note pluck chords, plinks per tap/toggle/tip, swish on the smear, the notification ladder |
| `ctx.tsx` | props/plan/palette/fonts/direction context; loads the prop fonts before anything renders |
| `ui.tsx` | `Box`/`BoxView` (the glass material), `Mesh`, `Hud`, `Glyph`, `Burst`, `VSmear`, `fmtNum` |
| `shots/` | one file per chapter: `Actions` (1) · `Card` (2) · `Refract` (3) · `Control` (4) · `Tabs` (5) · `Chart` (6) · `Search` (7) · `Notifs` (8) |
| `targets.json` | acceptance numbers for `tools/signature.py --targets` |

## Props (T02Props)
`bpm` (100-140) · `offsetF` · `dir` · `loop` (true = the roll-out + point at the end; false = the title stays) · `glass`
'flat'|'backdrop' · `palette` {mesh[5], ink, inkSoft, dark, onDark, lens, accents[4]} · `fonts` {display, body, mono} ·
`hud` {labels[8], bpmLabel} · `demoLabel` · `music` · `states` (fixed order = the morph chain):
`actions` {} · `card` {title, artist, next {title, artist}} · `words` {words[4] — single words, ≤ ~9 letters at 270 px} ·
`grid` {tiles[6] {label}} · `tabs` {labels[4]} · `chart` {title, subtitle, values[7] (REAL, sourced), days[7], unit, liveTail?} ·
`search` {query, key, results[3] {title, sub}} · `notifs` {items[3] {title, sub}, title, subtitle}.

## Beat sheet (120 BPM; `t.*` in plan.ts, every start on an 8th/beat, peak ≈ +4 f)
| bar | frames | chapter | key events (f) |
|---|---|---|---|
| 1 | 0-119 | MORPH | drop born 1 · split 30 (goo 32-36) · icons 38/42/46 · tap 60 (8 particles + fill) · play → pause 75 · merge 90 · dark capsule 96 |
| 2 | 120-239 | EXPAND | capsule → card 120 · play/pause 136 · track change 180 · blur + desaturate + collapse 205-219 |
| 3 | 240-359 | REFRACT | word rolls 240/270/300/330 (lens hops each) · bend rotateX 0 → 18° from 350 |
| 4 | 360-479 | CONTROL | lens → panel 360 · 2×3 split 366 · toggles 378/386/393/405/435 · melt 450 · squash 196 → 150 from 459 |
| 5 | 480-599 | NAVIGATE | tab bar 480 · icons 486-496 · lens hops 510/534/556 · bar expands 570 |
| 6 | 600-719 | MEASURE | bars 596+ (2.2 f) · counter 600 (+ tail from 660) · glare 612-626 · tooltip 645/660/675 · smear-out 690-700 |
| 7 | 720-839 | SEARCH | field in 703-712 · typing 721 · panel 742 · highlight 765/778/790 · return 795 · collapse to a pill 811-820 |
| 8 | 840-959 | MERGE | drops 825/840/855 · melt 870 · shrink 887 · lens writes the title 905-923 · roll-out 930-950 · point 947-956 |

## Audio cue sheet (no VO)
`cues.ts`: 120 BPM four-on-the-floor (`pulse` section, no intro/drone/fade — the music must loop), an **808 sub hit on
every bar start**, **plucky 8th-note chords** on a 4-chord loop, a glass plink per tap/toggle/tooltip (each on its 8th),
a broadband swish on the chart smear, a soft pop per split/merge/inflate, the **notification ladder** (rising plinks
f811 → f870), tick per bar, `type` per typed unit. Mix: −14 LUFS, TP ≤ −1 dBTP, LRA ≤ 1.5, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %.
Source ladder as in `cues.ts` (ElevenLabs Music within authorised spend → licensed loop → `tools/cue_synth.py`, SYNTHETIC).

## Run (when a render is authorised)
```bash
node tools/export-beats.mjs --entry src/templates/T02_morph_loop/plan.ts --out out/beats_t02.json
node tools/export-template-cues.mjs --entry src/templates/T02_morph_loop/cues.ts --out out/cues_t02.json
node tools/render.mjs out/t02.mp4 --comp T02            # after registering it; T02-Rebuild for the acceptance clone
python tools/signature.py out/t02.mp4 --beats out/beats_t02.json --targets src/templates/T02_morph_loop/targets.json
```
Acceptance script extras (not in signature.py yet): SSIM(f959, f0) ≥ 0.98; render ms/frame ≤ 600 (else switch the
hero glass to the pre-blur fallback in `Glass`, or keep `glass: 'flat'`).

## Truth + Arabic
Values/results/notifications are real or carry `demoLabel` (shown on the card and the chart). No invented counts; the
chart total is the SUM of the real bar values (`liveTail` ticks it upward — turn it off for a sourced figure). Arabic: whole
words only (word roll, typing, title, tabs), no letter-spacing on Arabic (the HUD letter-spaces only Latin labels), line
boxes +12 %/≥ 1.3, horizontal geometry mirrors about the axis (`sg`): buttons, lens hops, tab order, bars, the title write
runs right → left, the search/notification rows are right-aligned. Eastern Arabic numerals in counters, times and "0N / 08".

## Not copied from R02
Apple's Liquid-Glass look as such (own radii, own mesh palette, no SF/Inter clone), the song/app names, the "Liquid Glass"
wordmark and its four words, the exact icon set and the notification texts.

## Known limits
- **Code-only, not rendered, not acceptance-tested** — every number is from the SPEC. Expect a tuning round on overlap at
  hand-offs (e.g. the 2-frame lens/circle swap at f219, the goo → box swaps at f96 and f459) and on Arabic text fit.
- **Fixed morph chain:** the 8 states cannot be reordered — each chapter starts from the previous one's end geometry
  (`CAPSULE`, `CARD`, `CIRCLE`, `lensBox`, `PANEL`, `TABBAR`, `CHART`, `FIELD`, `PILL_TOP`). "STATES[]" of the plan is
  therefore 8 typed slots, not a free list.
- Glass is `flat` (translucent gradient + rim + inner glow + contact shadow, no `backdrop-filter`): over a smooth mesh the
  difference is small and it renders fast. `glass: 'backdrop'` adds the blur but is untested for speed. The `Lens` is a
  magnifying copy with a chromatic fringe, NOT a true barrel refraction (`displace` is off).
- Goo is circles only: the tile-split necks (f366-378) are approximated by circles behind rectangular tiles; the tab bar is
  five circles merged. The tile icons are generic glyphs, not the reference's icons.
- Halved details vs the SPEC: the album art is a gradient square, the waveform is procedural, the toggles' brightness/volume
  fills are simple bottom fills, the notification "pill 4 f → card 6 f" is one size lerp, particles are plain dots.
- Layout is 1920×1080 with the column at x = 960 — not R02's 1:1; a square deliverable needs a re-centre + smaller canvas.
- HUD text is ≈ 20 px mono (decorative); Arabic labels use the body face.
