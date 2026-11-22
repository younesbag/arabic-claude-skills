# T01 · studio_reel — multi-scene studio reel, every cut on a beat with its velocity carried (technique of R01)

**Status: code-only, not rendered, not acceptance-tested.** `npx tsc --noEmit` is the only check that has run.

Default = the `reel20` preset: 8 scenes x 5 beats at 114.9 BPM = 1253 f ≈ 20.9 s @ 60 fps, 1920x1080, **no
voice-over**, Arabic RTL or LTR. 12 scene kinds; a film picks 8-15 of them in any order. Compositions (the lead
registers them in Root/registry): **`T01`** = `T01_DEFAULTS` (Arabic neutral placeholders, the starting point of a film)
and **`T01-Rebuild`** = `T01_REBUILD` (Latin LTR, R01's shot order and lengths with neutral copy, 12 scenes ≈ 29 s).
Use `calculateMetadata={calcT01}` so the duration follows the scene list; `T01_META` carries the rest.

## When to use it
A brand/product reel with many quick moments (UI, a number, a prompt, an integration list, a CTA) where energy comes from
cuts that never feel like cuts. Not for one long UI story (use T07) or a single morphing object (use T02).

## What makes it feel like R01 (technique, each with its source)
| move | implementation | source |
|---|---|---|
| snap-then-drift camera | `logScale` 1.60 → 1.0 on `EG.snapDrift` (19 % of the zoom in frame 1) + `ambientPush` 3.5 %/s + zoom blur from d ln s | SM1, M01 |
| velocity-carried cut | `carryCut`: outgoing `exitAccel` 20 f (inCubic, blur, fade) → incoming `enterMoving` 16 f (outExpo, blur 14 → 0), speed-matched; rendered by `PoseLayer` with directional blur; the cut frame is `G.beatF(n)` | SM2 |
| accent-then-settle words | 0.3 em rise from 8 px blur in the accent colour, ink 2 f after the next word lands, 4 f stagger; ONE accent word keeps colour + glow | SM3 |
| labelled cursors | `cursorPos`: `snapDrift2` entry 48 f at 2/4/16 f, 3 % overshoot, hand noise 3 px at 0.5 Hz, they converge before the cut | SM9 |
| physical counter | `DropCounter` 30 f outQuad, 250 px fall on SNAP, 7 % squash, blur 16 → 2.5; shrink to 0.45 with rack focus (`blurFromScale`); `LiveTail` keeps ticking | SM5, SM10 |
| pop–drift–pop | two POP springs 46 f apart + 0.4 %/f creep | SM8 |
| DOF fly-in | x11.4 → 1 on outCubic 76 f, blur 18 → 4 → 0 (focus pull) | SM6 |
| inline insertion + goo | slot width on a k180 c16 spring, `measure()` layout each frame, `GooLayer` cluster with `SPRING.GOO` wobble | SM4 |
| prompt → zoom → press | `typeClock` (60 cps; Arabic a word / 6 f), x5 inCubic zoom in 10 f, `pressSquash` 0.74 | SM7 |
| depth | back bokeh plane + defocused front plane crossing at 1.6 px/f + hero plane (≥ 3 planes in every scene) | R01 §6 |

## Files
| file | role |
|---|---|
| `params.ts` | `T01Props`, `Scene` union (12 kinds), `T01_DEFAULTS` (Arabic), `T01_REBUILD` (Latin), 3 neutral art directions |
| `plan.ts` | THE timing: `makePlan(props)` → `starts/ends` (all on beats), carry vectors, exit modes; `TM` = every measured micro-timing; `declarePlan()` declares cut hinges, `carryCut`/`colourFlood` transitions, tracked springs; `PLAN` = the `reel20` plan |
| `cues.ts` | the no-VO cue sheet derived from plan + scenes (a low hit + a whoosh peaking 2 f before EVERY cut) |
| `ctx.tsx` | props/plan/fonts/direction context + the per-scene `ShotCtx`; fonts load via FontFace + delayRender before anything renders |
| `ui.tsx` | `Words`, `CursorMark`/`cursorPos`, `Draw`, `Mark`, `UiMock` (rebuilt placeholder UI), `Depth` |
| `shots/Scene.tsx` | the shell: cut poses, flood, ground, depth, ambient push; dispatches to the kind |
| `shots/*.tsx` | one file per kind: Headline · UiShot · NumberShot · ShapeShot · FormShot · SwapShot · IconsShot · PromptShot · ObjectShot · ManifestoShot · ButtonShot · LogoShot |
| `targets.json` | the acceptance numbers for `tools/signature.py --targets` |

## Props (T01Props)
`bpm` (100-130; the cuts sit on it) · `offsetF` · `dir` 'rtl'|'ltr' · `palettes` (≤ 3 art directions {bg, surface, ink,
inkSoft, accent, accent2, dark, onDark}; `scene.art` picks one) · `fonts` {display, body, mono} (family + files under
public/; defaults = Tajawal, which ships with the engine — IBM Plex/Amiri work when present) · `cursors` (3 × {name,
color}) · `logo` {mark: svg/png path or `'placeholder'`, wordmark} · `cta` {label, url} · `demoLabel` (shown on rebuilt
demo UI — truth rule; '' = none) · `music` (file or null) · `scenes[]`, each with `beats` (default 5), `art`,
`carry` {x, y, s, rz} (the exit vector; x mirrored in RTL), `exit` 'carry'|'flood'|'both' and its kind's fields:
- `headline` {text (3-6 words), accentWord} · `ui` {title, rows[≤4], image? (a real capture)} · `number` {value (REAL,
  sourced), unit, pill, card {title, sub}} · `shape` {chips[]} · `form` {text, accentWord, fields[2], slider {label, from,
  to}} · `swap` {before, names[≥2]} · `icons` {text, accentWord, labels[≤8]} · `prompt` {text, send} · `object`
  {caption?} · `manifesto` {text (≥ 5 words), tiles [a, b]} · `button` {label, mono} · `logo` {tagline}.

## Beat sheet (default `reel20`, 114.9 BPM → beat 31.33 f; cut = beat 5k)
| scene | kind | frames | cut out |
|---|---|---|---|
| 0 | headline | 0-157 | carry: pan up |
| 1 | number | 157-313 | carry: to the reading-start side |
| 2 | form (dark) | 313-470 | carry: down |
| 3 | swap | 470-627 | carry: push-in |
| 4 | prompt | 627-783 | carry: the x5 zoom it already made |
| 5 | manifesto | 783-940 | carry: roll 5° |
| 6 | button (dark) | 940-1097 | carry: SHRINK 1.0 → 0.78 |
| 7 | logo (dark) | 1097-1253 | end (logo settle 142 f then −0.02 %/f) |
Inside a scene the motion is PHYSICAL frames (`TM`), not grid-locked — R01's internal moves sit at chance vs the kicks
(14 %); only the cuts are musical (10/16 within ±2 f).

## Audio cue sheet (no VO)
`cues.ts`: 114.9 BPM trap/808 with sidechain pump (kick on beats, 16th sub, 16th hats, clap 2/4) from f0 to the riser;
**a whoosh peaking 2 f before every cut + a low hit ON it** (15 cuts → 15 hits in the full reel); a tick per accent word,
a soft pop per press/cursor entry, a tick when the counter lands, pops on the pop–drift–pop, ticks on every name swap and
slider step, `type` cues on typing, a noise **riser ending on the logo** (46 f), one-sample silence, the logo `slam`, a
sub drone + a 0.5 s fade. Mix: −14 LUFS, TP ≤ −1 dBTP, LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %. Source ladder as
in `cues.ts` (ElevenLabs Music within authorised spend → licensed track → `tools/cue_synth.py`, labelled SYNTHETIC).

## Run (when a render is authorised)
```bash
node tools/export-beats.mjs --entry src/templates/T01_studio_reel/plan.ts --out out/beats_t01.json
node tools/export-template-cues.mjs --entry src/templates/T01_studio_reel/cues.ts --out out/cues_t01.json
node tools/render.mjs out/t01.mp4 --comp T01            # after registering it; T01-Rebuild for the acceptance clone
python tools/signature.py out/t01.mp4 --beats out/beats_t01.json --targets src/templates/T01_studio_reel/targets.json
```

## Truth + Arabic
The number is real and sourced; UI is rebuilt from your own product captures (or `image` = a real capture) with `demoLabel` on demo
data; cursor names are real people/tools or omitted. Arabic: whole words only (headline, swap, manifesto, typing) — no
letter-spacing, no per-letter stagger, line-height ≥ 1.3, reading order runs right → left by `direction`, every horizontal
move mirrors (`sg`), Eastern Arabic numerals in the counters, Latin runs (mono url) stay LTR. The name-pill swap reads
right → left; the manifesto layout is measured after the font gate. No exclamation-of-numbers that age; positioning per your own brand rules.

## Not copied from R01
The studio triangle mark, client UIs, monster/ghost mascots, the coin design, third-party logos and every copy line; its 14
client palettes (we ship 3 neutral art directions).

## Known limits
- **Code-only, not rendered, not acceptance-tested** — every number above is from the SPEC, none measured on a render;
  expect a tuning round on cursor homes, card sizes and text fit (Arabic line breaks at 140 px are unchecked).
- Not implemented (of R01's 15 shots): **shot 6 PHONE_MOCK** (rotateY spring + BIG_STAT + LiveTail) and **shot 13
  PRODUCT_UI_3D** (bloom-down reveal + orbit). The `reel20` preset does not use them. Shot 4 is a generic gradient
  shape (no character); shot 11 is a CSS-3D coin (stacked discs, no WebGL — `@remotion/three` would give a true rim/DOF).
- `swap` compresses R01's measured intervals (48/24/20/20/24 → 40/22/18/18/20) so the last name has ≥ 28 f of reading time
  in a 5-beat slot; restore them by editing `TM.swap.every` and giving the scene ≥ 6 beats.
- Camera-blur is the `PoseLayer` directional streak + `scaleBlur`; `CameraMotionBlur` multi-sampling (8 samples, ghosts) is
  deliberately not used. Fast/still sharpness ≤ 0.65 is a target, unmeasured.
- Depth = 3 CSS planes (bokeh, hero, defocused front); ≥ 60 % of sampled frames having ≥ 3 planes is a target, unmeasured.
- `beats < 3` breaks the flood/enter timings; scenes shorter than 3 beats are not supported (headline works from 3).
- Fonts default to Tajawal (present in public/fonts on this branch); mono = Tajawal Latin until a mono file is added.
