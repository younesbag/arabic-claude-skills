# The motion grammar — measured building blocks (engine/grammar)

Every default below was MEASURED on nine reference films (`motion-refs/analysis/R0x/SPEC.md`, `data/fits.json`;
diagnosis in `motion-refs/WHY_BETTER.md`). The references are **music-clocked, front-loaded and continuous**: moves
reach most of their travel in the first 2–6 frames, land with a measured overshoot, keep drifting, carry velocity
across cuts, and structural hinges sit within ±1 f of a beat. Our earlier films were voice-clocked, symmetric and
rest-to-rest. The grammar makes the first shape the default. Frames are @60 fps (R01/R05/R06/R09 were 30 fps: their
frame counts are doubled here).

Import everything from `../engine/core` (the grammar is re-exported there). Pure modules (springs, easings, beat,
decl, stagger, ambient, carryCut) also run in Node — that is how declarations reach the gate. Frame-pure: functions
of the (stepped) frame only, seeded randomness only.

## Use it — the five rules that recover most of the gap
1. **Beat grid as the clock** (no-VO films): `const G = makeGrid(bpm, FPS, offsetF)`; every structural hinge
   (cut, drop, state change, landing) = `hinge(id, G.beatF(n), kind)` at module top level, ±1 f. Micro-animation
   stays free. Film length = N bars. Voice films keep `ws()/we()` but quantise cues with `G.quantise(f, 2)`.
2. **Front-loaded entries + house springs**: default entry `E.snapDrift`; arrivals on `SPRING.HOUSE/SNAP`;
   snaps that must START moving use `snapSpringTo` (a spring with initial velocity). Stagger 2–3 f.
3. **Continuity**: velocity-carried cuts (`carryCut`), a camera that never parks (`<Rig>`), holds that PUSH
   (`ambientPush`, `Cam push`), the end card keeps pushing (0.75–1 %/s) with one secondary event.
4. **Optics**: per-object velocity blur (`<MoBlur>`/`<PoseLayer>`, no dead zone), focus pulls that land sharp ON
   the beat, ≥ 3 depth planes with a permanently soft back plane.
5. **Vocabulary + gate**: design every boundary from the transitions library (a new kind per beat is fine), flashes
   as 1–2 f punctuation on hinges (≤ 3 per film), then run `tools/signature.py` (below).

## a1 · Springs — `grammar/springs.ts`
`SPRING` presets (Remotion convention k/c/m, time in seconds → fps-independent); overshoot = exp(−ζπ/√(1−ζ²)).
| preset | k · c · m | measured | source |
|---|---|---|---|
| `SNAP` | 280 · 19 · 1 | 11.4 % overshoot | R02 house k250–257 c17–19 → 10–19 %, settle 22–25 f |
| `HOUSE` | 250 · 18 · 1 | 11.3 %, settle 23 f, rise 10→90 % in 6 f | R02 bars 9.8 %, stagger 2.2 f |
| `LAND` | 178 · 12.8 · 1 | 18 % | R03 end card (its bezier fit has one lobe: settle 27 f; the pure spring's 2nd lobe settles ±2 % at 37 f) |
| `CARD` | 250 · 20 · 1 | 7.6 % | R07 card rise 0.32→1.04→1.00 in 26 f |
| `SLAM` | 300 · 20 · 1 | 1.65→0.93→1 | R07 logo slam 1.65→0.92→1.00 |
| `POP` | 400 · 20 · 1 | 0.47→1.09 | R07 CTA 0.47→1.09→0.97→1.00, peak +11 f |
| `STAMP` | 900 · 39 · 1 | lands in ≈ 8 f | R07 stamp 2.3×→1 (+ `impactPulse` 1.05 at +6 f) |
| `SWING` | 180 · 18 · 1 | −88°→+8.4°→0 | R08 pan |
| `GOO` | 60 · 8.6 · 2 | 26 % | R05 logo morph +26 % (SPEC's suggested c10 gives only 20 %) |
| `SOFT` | 80 · 12 · 1 | | R07 pull-back 1→0.5 |
| `OVERDAMPED` | 100 · 40 · 0.5 | 0 % | R04 exploded layers |
`springP(f, at, cfg)`, `springTo(f, at, from, to, cfg)` (linear — R07's slam is linear), `springScale` (log space),
`snapSpringP/snapSpringTo(f, at, from, to, cfg, v0 = 10)` — **snap-then-settle**: Remotion's spring starts from
rest (peak velocity 3–4 f in, bursts peak late); with v0 = 10/s HOUSE covers 17 % in frame 1, 35 % by frame 2 and
overshoots 15 %. `springProfile(cfg)` → {peakFrame, overshootPct, undershootPct, settleFrame, t90, rise1090, zeta}.
`impactPulse(f, land, amp .05, delay 6, dur 12)` → multiplier.

## a2 · Easings — `ease.ts` E + `grammar/easings.ts` EG
Measured beziers (also named in `E`, so a style can use them): `snapDrift (0.12,0.89,0.58,0.75)` R01 M01 — 25 % of
the travel at 5 % of the time, 40 % at 10 %, then a near-linear drift (**the default entry**); `snapDrift2` R01
cursors; `logoSettle (0.03,1.01,0.71,0.98)` R01 logo, 142 f; `camInOut (0.83,0,0.17,1)` R05 camera between beats,
56 f; `listStep (0.7,0,0.3,1)` R05 list, 34–40 f; `slowInTail` R01 dashboard push 100 f; `flyover` R04 ×2.08 in
46 f; `progress` R07 bar 47 f; `quartOut` R07 light bar 13 f; `cubicOut`, `inCubic`, `inQuad`, `inQuart`, `sineInOut`;
EG adds endpoint-exact `outExpo/inExpo`, `outQuad`, `inOutCubic/Quad`. `logScale(f, a, b, from, to, e)` (zoom in log
space), `midMove(f, a, b, e, p0 = .08)` (a move that opens mid-flight, R08 S1), `slope/slopeIn/slopeOut` (velocity
matching). `kf()` stays but is documented rest-to-rest; `inOut` is the exception now.

## a3 · Velocity-carried cuts — `grammar/carryCut.ts`
`exitAccel(f, cutAt, {n 20, dx, dy −180, ds .08, drz, blur 6, fade .6, e inCubic})`, `enterMoving(f, cutAt, {n 16,
dx, dy −260, blur 14, e outExpo})` → `Pose {tx, ty, s, rz, blur, op, vx, vy}`. `carryCut(f, cutAt, vector, [20, 16])`
velocity-matches the pair (incoming travel = k × outgoing, k ≈ 0.35 for inCubic→outExpo; checked |v_in/v_out| ≈ 0.86
at the cut) → `{out, in, k, showOut}`. Render with `poseStyle(p)` or `<PoseLayer pose>` (directional blur).
R01 SM2: 8–11 accelerating frames @30 → 16–22 @60; entry 16 f outExpo, blur 14 → 0.

## a4 · Optics — `grammar/optics.tsx`
`velocityBlur(x0,y0,x1,y1,k .35,cap 24)` (180° shutter σ = 0.175·v, **no dead zone for objects**), `<MoBlur vx vy
mode auto|axis|iso>` (true directional streak off-axis via rotate→blur→rotate back), `<PoseLayer pose>`, `vel(fn, f)`,
`scaleBlur(s0, s1)`, `focusPull(f, arrive, dur 36, from 18)` (sharp exactly ON `arrive` — R01 SM6 18 f @30),
`blurFromScale(s, sharpAt, k 10)` (rack focus R01 SM10), `<Defocus px>`, `<EchoTrail n 4 dx dy>` (opacities
.5/.35/.2/.1, R03/R07). `Cam` itself now uses a SOFT knee (σ = 0.175·v²/(v+3)) instead of the 3 px/f dead zone.
Targets: blur on 15–20 % of frames (R07 18.2 %, R08 19.1 %), fast÷slow sharpness ≤ 0.6 (R01 0.59; R03 0.18 in
whip-heavy work; ours 0.78/1.14/0.98).

## a5 · Beat grid — `grammar/beat.ts` + `grammar/decl.ts`
`makeGrid(bpm, fps, offsetF)` → `{beatLen, beatF, eighthF, sixteenthF, barF, nearestBeat, quantise, anticipate(n,
lead 4), phase, pulse}`; `BPM_PRESETS` house120 (R02/R07, beat 30 f), showreel128 (R03, 28.14 f, drop f113), trap115
(R01), terminal112 (R06), collage92 (R09). `hinge(id, f, kind)`, `beatHinge(G, id, n)`, `checkHinges(tol 1)`,
`declareTrack(id, {at, from, to, range, fn, group})`, `declareTransition(kind, at, dur)`, `declareTypeRange(max, min,
minRead)` — call at MODULE TOP LEVEL of a plan/cues module; `tools/export-beats.mjs --entry <module>` writes them to
`out/beats.json` (the entry re-exports `declared` — `src/film/grid.ts` does). `grid.ts` now builds `G` from
`BPM/OFFSET_F`; `barF/beatF` are unchanged for voice films.
Measured: R02 every state change starts on 30k and peaks at 30k+4; R03 swaps start 4 f before the beat; R06 hinges
−1.1/0.0/0.0/−1.0/−0.3 f; R01 10/16 cuts within ±2 f of a kick; ours 0.4–1.4× chance.

## a6 · Typing — `grammar/typing.tsx` (Arabic-safe)
`typeClock(text, f, at, {mode grapheme|word|r06, cps 22.5, every 7, arabic mask|real})`, `deleteClock(text, f, at, per
4.6)`, `<TypeLine text at x y size mode cps every caret selection={k} deleteAt blink>` (x = reading-start edge),
`<KeyCast label at>`, `graphemes()` (Intl.Segmenter), `wordUnits()`. Arabic: `word` mode by default at ≥ 36 px (1 word /
6–8 f); `grapheme` renders the FULL string and masks the tail at `measure(prefix + ZWJ)` so every visible letter keeps
its in-word form (checked on stills); `arabic: 'real'` = true field typing. Rates: R01 60 cps, R07 90, R08 45, R02
20, R06 22.5 (3 on / 1 off). Core `Caret` gained `blink` (period) and `solid`.

## a7 · Stagger — `grammar/stagger.ts`
`stagger(i, base 2.5, accel)` (R03 2/2/3/4 f with accel .15), `staggerAts`, `rtlOrder` (members are listed in reading
order, so RTL staggers right→left by construction), `STAGGER {words 2.5, bars 2.2, cards 3, rows 5, icons 2,
scatter 1}`. `kw()` default step 6 → 3; NEUTRAL `stagger` 5 → 3.

## a8 · Holds push — `grammar/ambient.ts`
`ambientPush(f, from, rate %/s)` (R07 cards +3.7–4.0 %/s, end card +0.75; R04 +0.9 % over 4.7 s), `leanIn(f, a, b,
gain .176)` (R05 cubic.in creep into the cut), `sway(f, seed, 1.5°, 4 px, .5 Hz, step 2)` (stepped idle, R09), `PUSH`.
`Cam` gained `push` (default `style.motion.push ?? 0`; NEUTRAL 1 %/s) and its breathing dropped from ±1.4 % to ±0.3 %.

## a9 · Continuous camera — `grammar/rig.tsx`
`rigAt(keys, f, {push, moves})` — cubic Hermite through `RK {f, x, y, s, rx, ry, rz, v?, hold?, e?}` with Catmull-Rom
tangents (per-key `v` overrides; `hold` keys get the push as velocity; past the last key the motion decays into the
push; checked: 0 restarts, min speed > 0 over a 4-key path). `<Rig keys moves push blur knee drift layered dof>` —
same world contract as `Cam`. Moves: `snapZoom(at, 1.51, 16)` R06 ×1.51 in 8 f @30 starting on a beat;
`whipZoom(at, 3.6, 10)` R06 ×3.59 in 5 f @30 landing on a crash; `peakVelocityPan(at, 4491, 51, cubicOut)` R08 (starts
at ≈ 264 px/f; measured 240). Target: camera moving ≥ 60 % of frames (R01 76 %, R03 57 %).

## a10 · Depth — `grammar/depth.tsx`
`<DepthStack>`, `<Plane z parallax blur dim sharp>` (inside `<Rig layered>` each plane sees the camera ^parallax;
a z < 0 plane keeps ≥ 3 px blur unless `sharp`; `dof` on the Rig adds blur by |z − focusZ|), `<CardWall n cols blur
[12,3] rotateY −28 rotateX 8 tz −600 dim .55>` (R07 wall, R03 tilted wall).

## a11 · Transitions — `grammar/transitions/` (+ engine/transitions.tsx unchanged)
All take `at` (local start frame); put `at` on a hinge. `TRANSITIONS` lists kind → component → frames.
| kind | component | measured default | source |
|---|---|---|---|
| carryCut | `carryCut` + `PoseLayer` | out 20 f inCubic, in 16 f outExpo | R01 SM2 |
| crt | `CRTCollapse` / `CRTOpen` | squash 2 f, line→dot 6 f, 1 dark f / line 58→99 % W 5 f, open 6 f | R03 SM2, R06 S2 |
| zoomIris | `ZoomThroughIris` | ×9 in 12 f inQuart → iris 11 f inQuad, glowing rim | R03 SM3 |
| lightBar | `LightBarWipe` | 6 px bar + anamorphic streak, quartOut 13 f, echo smear 4 f | R07 S8 |
| zoomDefocus | `ZoomDefocus` | out 1→1.35 blur 20 f0–6, in .9→1 blur 16→0 f3–11, ring f5 | R07 S7 |
| flood | `ColourFlood` | circle from the object, 6 f inExpo, next scene inside | R08 S5, R01 |
| shapeMatch | `ShapeMatch` | shared element on top, 16 f cross-fade under it | R04 S8 |
| pixel | `PixelTeleport` | flood 4 f, column delay 0–12 f, sine 30–42 f, reveal 11 f | R06 S5 |
| glitch | `GlitchRGB` / `RGBSplit` | split 0→20 px in 11 f, release 30 f, slices, matrix 10–20 % | R06 S6, R03 SM1 |
| torn | `TornEdgeRise` / `ScissorsTear` | torn rise 8 f expoOut / halves ∓55 % H cubicIn 18 f | R09 S3/S4 |
| sheet | `SheetSlide` | 100→0 % expoOut 10 f + 30 px shadow | R09 |
| roll | `RollMatch` (`rollOut/rollIn`) | rz 0→16.8° cubicIn 18 f + drop 217 px, cut at max ω, in on SWING from −88° | R08 S3 |
| swing | `Swing3D` | rotateY 80→0 + tx 30 % (k220 d18), out −75° | R07 S9 |
| scatter | `ScatterAssemble` | ±12 % W ±8 % H ±25°, spring k200 d16, 1 f stagger, whole words | R07 S10 |
| implode | `ImplodeFlash` | tilt ±35° tz 300 10 f → point 7 f → 1–2 f warm flash + star | R07 S12 |
| smear | `VerticalSmear` | out 8 f inQuad with vertical σ → next from below | R02 SM9 |
| stepped | `StopMotion n` | cut-outs on twos/threes | R09 S2 |
| goo | `GooMorph` | split/merge on GOO or HOUSE | R02, R05 |
Rule change: `style.transitions` is the ALLOWED set (NEUTRAL allows all — `ALL_TRANSITIONS`); no 3–5 cap. Flashes:
NEUTRAL `flashMaxFrames` 2; 1–2 f, ≤ 3 per film, only on structural hinges (R07 f810/f1020; R03 f676/f788).
`ImplodeFlash` skips its flash when the style forbids it.

## a12 · FX — `grammar/fx.tsx`
`ShockRing` (stroke 2–4, 0.2→1.6 in 10–14 f outExpo, op .9→0, `chroma` ±3 px pair; R07 ×11), `Sparks` (seeded, v0
400–900 px/s, g 900 px/s², life 30–50 f), `LensFlare` (2 px line scaleX 0→1 in 4 f, decay 20 f, 4-point star),
`ImpactKit` + `impactShake` (±6/±4/±2/0 px over 4 f; R07 S6), `Glint` (angle 115°, 15 f, one pass), `HueGlow`
(conic, blur 24, hue 360°/120 f; R08 S7), `Atmosphere` (dot grid + nebula drifting ≤ 4 grey levels / 16 s + embers +
vignette — a permanent PLANE, R03 SM10), `Confetti` (60, g .25 px/f², 6–12°/f), `Spotlight` (dim to 55 % in 18 f).

## a13 · Glass & goo — `grammar/glass.tsx`
`<Glass mode backdrop|fallback bg>` (blur 14 saturate 1.4 brightness 1.08, rim, contact shadow — R02 SM3; fallback =
pre-blurred copy of a static `bg` clipped to the panel), `<GooLayer blobs std 18 matrix "… 28 −12" fill rim>`,
`gooMorph(a, b, p)` (unequal counts: extra blobs are born from / die into the nearest one — put the source blob
first), `<Lens x y r mag 1.18>` (magnified re-render + chromatic fringe; `displace` is an optional linear edge
stretch, not true barrel). Frame time: the whole Grammar gallery incl. a backdrop-filter glass tile rendered at
≈ 123 ms/frame (13 threads) — far under the 400 ms budget, so `backdrop` is the default.

## a14 · Counters — `grammar/counters.tsx`
`DropCounter` (drop −250 px on SNAP, outQuad count 30 f, 7 % squash on landing, blur 16→2.5; R01 SM5),
`SlotCounter` (per-digit reels, spring k140 c16, columns land from the reading-start side; R03 SM6), `liveTail`/
`LiveTail` (+1…3 every 3 f after landing; R02/R01), `StepCounter` (every 6 f with a POP pulse; R07/R09). Eastern
Arabic numerals + `٬` separator when `DIR` is rtl; tabular figures.

## a15 · Paper — `grammar/paper.tsx`
`Sticker` (die-cut white border via feMorphology dilate + paper shadow), `Tape`, `Handwrite` (whole words, never
letters), `Doodle` (jittered points ±3 px, line boil every 3 f), `Stamp` (2×→1 on STAMP), `PaperBG white|kraft|
watercolour` (static fibres), `smoothOpen`, `slap`. Transitions `TornEdgeRise`, `ScissorsTear`, `SheetSlide`,
`StopMotion` live in a11.

## a16 · Misc — `grammar/misc.tsx`
`colorState(f, at, accent, ink, 22)` (colour = state, accent→ink 19–25 f, one opaque colour; R05), `pressSquash(f,
at, .74, 3, 12)` (R01 SM7), `parabola(f, at, {x0, y0, vx, vy, g .8})` (R08 S4), `<Conveyor>` (tokens pop while the row
keeps sliding; R05 SM1), `<FocusRail>` (listStep, pitch 10.9 % H, opacity [1,.5,.25,.08]; R05 SM6), `<MetronomeHUD
grid>` (beat dots, 0N/08; R02 SM5 — decorative, ≥ 16 px), `<ChapterChrome>` (fixed rows, in 5 f / out 7 f; R04 S9),
`<CaptionLayer>` (outside the camera, lower-right in RTL; R06), `quadToMatrix3d(w, h, quad)` (homography; R04 Ch.01).

## a17 · The numeric gate — `tools/signature.py`
```bash
node tools/export-beats.mjs                                   # out/beats.json incl. grid/hinges/tracks/transitions
python tools/signature.py out/draft.mp4 --beats out/beats.json --profile no_vo_film --out out/signature.json
python tools/signature.py <ref.mp4> --bpm 120 --offset-s 0.07 --fast   # a reference (no declared data)
node tools/grammar-check.mjs                                  # the grammar's own numeric self-check (27 checks)
```
Measures on the MP4 (any engine): near-still %, longest still (excl. tail), final hold, visual events/s, flashes, blur
frames %, living holds + hold push rate/monotonicity, event attack/decay (ms), bursts + front-loaded share, restarts
/ 10 s, cuts/min + median shot, camera moving share, **fast÷slow sharpness** (reconstruction of the lost original:
Farneback speed ≥ p90 vs ≤ p39, Laplacian variance at 480 px — reproduces the six published values; needs the flow
pass, i.e. no `--fast`; style-dependent: energetic refs 0.18–0.59, calm refs 0.75–0.99, stop-motion R09 1.68, so it
is gated per template, not in `reference_class`), beat lock (peaks within ±2 f of a
beat vs chance), cuts on beat, LUFS/LRA/true peak/centroid/> 6 kHz share, and from `beats.json`: hinge error,
per-track overshoot / time-to-peak / settle / travel in 2 f, stagger by group, transition kinds (per 10 s), type
scale ratio. Profiles (`tools/signature_profiles.json`): `reference_class` (7 metrics, each passed by ≥ 7/9 refs,
failed by ours on front-loading and restarts), `no_vo_audio` (−14 ±0.5 LUFS, TP ≤ −1, LRA ≤ 3, centroid ≥ 1.7 kHz,
> 6 kHz ≥ 12 % — only R03 and R07 pass all five), `no_vo_film` (both + declared hinges ±1 f), `grammar_gallery`.
Calibration tables: `motion-refs/analysis/_signature_calibration/`.

## Verification (2026-09-28, sandbox render of the Grammar composition, 1800 f @60 draft, 13 threads, ≈ 220 s)
`tsc` 0 errors · `grammar-check` 27/27 · stills of every screen and a 2 fps contact sheet read by eye (no empty/flat
frame, Arabic joins intact in the grapheme-mask typing, no crop in the finale after one fix).
Grammar gallery vs `grammar_gallery` — **PASS**: declared hinges 36/36 within ±1 f (max error 0.0 f) · track overshoot
median 11.3 % · bars stagger 2.0 f · 18 transition kinds (6.0 per 10 s) · beat lock 3.4× chance (refs R02/R03 2.0–2.1×)
· 94 % of cuts on a beat. Reported, not gated: near-still 46 %, fast÷slow sharpness 0.85 (a catalogue holds after
each tile lands; whole-screen cuts dominate the fast frames).
The composed FINALE (4 s: Rig + 4 planes + snap-spring words + carried cut + SLAM + shock + 2 f flash) vs
`reference_class`: near-still 4.2 % · longest still 0 s · attack 358 ms · bursts 1.5 /s · events 1.75 /s — pass;
front-loaded 0.17 and restarts 7.5 / 10 s — fail on a 4 s clip (three word entries after quiet frames are three
"restarts"; the continuous camera raises the baseline so bursts show long rises, as in R04/R05). Also camera moving
92 %, fast÷slow sharpness 0.68, beat lock 3.7×. Templates carry their own targets on the whole cut (TEMPLATE_PLAN §b).
