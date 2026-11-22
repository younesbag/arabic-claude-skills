# T04 · world_journey — one continuous camera journey through plates (technique of R04)

40 s @ 60 fps (2400 f), 1920×1080, ambient music bed (no drums), **no voice-over**, Arabic RTL or LTR. **0 hard cuts:**
a fly-through title, data painted onto the world by homography, stagger + specular glint, isolate-to-void → exploded
view, a macro dive/pull-back as the transition between plates, rewrite-with-strike + day→night regrade, a device that
rises and rotates, shape-match hand-offs (chart → arc, roof outline → card plan, badge → coin → mark), an iris to a living
end card — all under a rigid chapter chrome (kicker "0N · WORD" + 2-line headline pinned to identical pixel rows).
Hierarchy per chapter: **1 camera move + 1 overlay process + 1 type change.**

> **Status: code-only, not rendered, not acceptance-tested.** `npx tsc --noEmit` passes; nothing has been looked at.
> The plates are **user-supplied images** (never generated here); without `src` a neutral procedural placeholder plate is
> drawn so every overlay can be checked first.

## When to use
A product/process story that can be told as a **journey through real places or real UI pages** (e.g. the real
captures of your product's member area and the landing full pages — a camera journey through the
product, not AI photographs; asset trust rules apply: captures are references until cleared). Not for: quick-cut
showreels (T01/T03), single-screen UI proof (T07), talking-head or VO films.

## Files
| file | role |
|---|---|
| `params.ts` | `T04Props`, `T04_DEFAULTS` (Arabic RTL placeholders), `T04_REBUILD` (Latin LTR clone), `T04_JOURNEY30` (`skip` preset), `PLACEHOLDER_PLATES`, palettes, fonts |
| `plan.ts` | THE timing: `makePlan(bpm, offsetF, skip)` → `t` (every event frame, R04's own), `m` (fitted springs), `scene` windows, `chrome` entries, `has`, `total`; `declarePlan()` for the gate |
| `cams.ts` | the camera of each plate (pure): `wideCam` `targetCam` `macroCam` `arriveCam` `houseCam` `aerialCam` |
| `ctx.tsx` / `ui.tsx` | props/plan/fonts context (FontFace + delayRender) · `World` (plate + camera + overlays in ONE transform), `QuadGrid` (homography via `quadToMatrix3d`), `DashDraw`/`OutlineDraw`, `QuadSweep`, `DottedCurve`, `Pill`, `CheckBadge`, `DEV`/`chartPts` |
| `Chrome.tsx` | the rigid chapter chrome: measured word layout, headline 5 f in / 7 f out, fly-through words on 3D planes, strike + highlighter rewrite, cream-card mode, brand chip, demo label |
| `shots/` | `Wide` · `Target` (outline, data grid, build) · `Explode` (isolate, layers, macro dive) · `Steps` · `House` (flow, regrade, phone) · `Aerial` (fly-over, roofs, form card) · `Shared` (top layer: chart→arc, roof→plan, badge) · `Finale` (mark build, iris, end card) |
| `cues.ts` · `targets.json` | the no-VO cue sheet (T07 vocabulary) · numeric gate for `tools/signature.py` |

## Props (`T04Props`)
`bpm` (bed tempo; R04 117.5, default 116) · `offsetF` · `dir` `'rtl'|'ltr'` · `skip: ('steps'|'system'|'fly'|'form')[]` (drop
optional chapters; every event frame is remapped so the film stays contiguous — read the length from
`T04_META.calcDuration(props)`) · `palette` {bg, ink, inkSoft, accent (line 2), highlight (marker), amber (iris / coin /
end card), dark, card, line, night (regrade multiply), warm (lamps), success, heat[5] (data ramp)} · `fonts` {sans, mono}
(family + files under `public/`; Tajawal ships in the repo) · `brand` {name, descriptor} (chip) · `logo` {mark: SVG path
data in a 100×100 box **or** `'placeholder'`, wordmark} · `tagline` · `cta` {label, url} · `demoLabel` (shown on rebuilt
UI + as the plate legend; truth rule; `''` = none) · `music` (file under `public/` or `null`) ·
**`plates`** {wide, target, macro, steps, house, aerial}, each `Plate` = `{src (staticFile path | null), quad, focus, sun?,
pts?, marks?}` — see below · `opening` {line1, line2} · `chapters` {data, build, explode, steps, system, fly, form}
each {word, line1, line2 (accent)} · `rewrite.line2` · `data` {clock ['HH:MM','HH:MM'], legend [low, high], callout} ·
`build.skipped` · `explode.layers` ×3 · `steps.items` ×3 · `flow.nodes` ×4 · `device` {title, kpis[3] {label, to,
decimals?}, chartLabel} · `fly.labels` (≤ 5) · `form` {title, field, address (typed), found, button, confirm, plan}.

### Plates (the world) — how to author them
* Size every plate for its **max camera zoom**: ≥ 2× the frame where the camera zooms ×2 (fly-over), the **macro** plate
  ≥ 5.3× (it is a separate high-res texture the dive lands on), wide ≥ 2.5× (fly-through). Drawn as 1920×1080
  `object-fit: cover`; the browser re-samples from the source at scale.
* `quad` = the hero surface the overlays are mapped onto: 4 corners `[TL, TR, BR, BL]` in the plate's 1920×1080 world
  coordinates at the rest pose (x 960, y 540, s 1). Wrong corners = grid and outlines float off the surface.
* `focus` = where the camera aims (wide: the fly-through target; target/steps/house/aerial/macro: the rest look-at).
* `wide.sun` = the sun/origin glyph; `house.pts` = 4 flow nodes then 4 window lights; `aerial.pts` = sun-arc start /
  control / end (the chart curve becomes this arc); `aerial.marks` = roofs to highlight (≤ 5 quads).
* Consecutive plates must show the same place at matching scale at each hand-off (wide→target at ×2.5, macro→steps at
  the pull-back, target→void, house→aerial under the arc).

## Beat sheet (full film, R04's frames @60)
| frames | scene / chapter | what happens (source: SPEC §2/§8) |
|---|---|---|
| 0–139 | wide, question | drift −4 % + 1.3° roll (sine.inOut); the dotted trajectory retracts |
| 139–168 | fly-through | headline words on 3D planes, translateZ 0→+900 inCubic 16 f, blur ∝ z; plate ×2.5 into the target (flyover 29 f) |
| 160–184 | target | outline draws 10 f + light sweep 8 f |
| 184–380 | Ch.01 data-on-world | headline 5 f; homography grid fills as a wavefront (66 f) then evolves; clock pill; legend; callout POP f370 (k300 d22) |
| 380–560 | Ch.02 build | headline out 7 f / in 5 f; setback dash 20 f; panel stagger 3.5 f; staircase fill (expo.in, f440–554); skipped cells; glint 16 f (f532) |
| 560–600 | isolate | hero lifts (shadow grows); plate → flat void 25–40 f |
| 600–760 | Ch.03 exploded | layers OVERDAMPED {100,40,0.5}, stagger 8 f; leader lines + labels after the settle (f700) |
| 760–900 | dive / glide / pull-back | ×1.2→5.3 sine.inOut 35 f onto the macro plate (radial DOF); lateral −105 %W linear 89 f; pull-back ×0.28 quad.out 39 f onto the next plate |
| 900–1100 | Ch.04 steps (`steps`) | headline in a cream card over the textured plate; cut-away section draws; assembly ease-out, stagger 6 f |
| 1100–1232 | Ch.05 system (`system`) | flow lines + travelling dots; dollhouse push +9.2 % / 93 f linear (f1212) |
| 1232–1383 | rewrite + regrade (`system`) | strike 8 f → highlighter box 9 f → new line; day→night grade cubic.in 44 f |
| 1383–1544 | device | phone rises {250,30,0.5} 42 f; rotates expo.inOut 19 f +9 %; chart draws 80 f; KPI counters share the progress |
| 1544–1600 | shape match | the chart curve (top layer) morphs into the sun arc; plates cross-fade 16 f underneath |
| 1600–1774 | fly-over (`fly`) | ×2.08 flyover 46 f; roofs highlight, stagger 5 f; layouts; line 2 word by word; drift ×1.34 linear 55 f |
| 1774–1968 | form (`form`) | card in 15 f; address types (whole words in Arabic); "found" chip; roof outline flies into the plan (34 f); press squash; confirm; collapse to the badge 15 f |
| 1968–2064 | mark build | badge → token (rolls) → slats stack (stagger 6 f) → mark |
| 2064–2104 | iris | amber disc from the token, radius inQuad 38 f; the end card revealed inside |
| 2104–2400 | end card | lockup + CTA; push +0.9 % linear; ONE shine |

`T04_JOURNEY30` (`skip: ['system','fly','form']`) ≈ 29 s: open, data, build, explode, dive, steps, device, shape match, mark,
iris, end. (TEMPLATE_PLAN's own chapter list — 1, 2, 4, 5, 8, 13, 14, 19, 20 — sums to only ≈ 21 s at R04's timings; the
preset keeps the ≈ 30 s intent.)

## Audio — no VO (cue sheet `cues.ts`)
R04's bed: **warm plucked/mallet arpeggios, ~117 BPM, F major, no drum kit**, a few soft broadband swells, a slow fade.
Picture is **not** beat-locked (R04: median |Δ| 218 ms vs 125 ms random), so cues sit on **events**: whoosh under the
fly-through and the dive, a tick per stagger group (grid, panels, layers, roofs, assembly), a soft chime on the glint,
whoosh on the device rotate, click (pop) on the form press + check, a reverse-swell into the iris, ring on the iris close,
sparkle on the CTA shine; sections = `intro` bed → `swell` under the iris → `drone` under the end card → `fade`. Mix
−14 LUFS (R04's −28 is a weakness — not copied), TP ≤ −1, LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %.
Sourcing ladder (references/templates.md): ElevenLabs Music prompt "warm marimba and pluck arpeggios, 116 BPM, F major, no
drums, no vocals, soft swells" + ElevenLabs SFX per cue family (only within authorised spend) → a licensed track the user
picks → `tools/cue_synth.py`.

## Run (nothing here has been run)
```bash
node tools/export-beats.mjs --entry src/templates/T04_world_journey/plan.ts --out out/beats_t04.json
node tools/export-template-cues.mjs --entry src/templates/T04_world_journey/cues.ts --out out/cues_t04.json
```
The lead wires `T04_META` (`id`, `defaultProps`, `rebuildProps`, `journey30Props`, `calcDuration`, `targets`, `plan`) into
`templates/registry.ts` and `Root.tsx`.

## Truth + Arabic
Plates are real UI captures or user-cleared images, overlays are rebuilt UI with `demoLabel`; no invented numbers (the KPI
tiles, clock and counts are placeholders until real values are passed). Arabic: whole words only (chrome layout, fly-through
planes, typed address, tagline), no letter-spacing on Arabic, chrome anchored top-RIGHT, brand chip top-left, strike and
highlighter grow from the right, every horizontal move mirrors (`sg`), Eastern Arabic digits in the kicker, clock and KPIs,
word positions from `measure()` after the font gate.

## Not copied from R04
The AI neighbourhood/house/panel plates, the fictional solar brand and its mark, the navy/gold/amber pairing, the solar
narrative and chapter words, the 3-layer solar-panel hero (the exploded object here is a generic 3-layer stack).

## Known limits (code-only, not rendered, not acceptance-tested)
* Nothing has been rendered or viewed: framing, overlap of the chrome with plate content, blur strength, glow levels and
  every spring have not been eyeballed; `tsc` proves types only.
* Overlays stick to plates only if the `quad`/`pts`/`marks` are measured on the real plates — placeholders are guesses.
* The exploded-view leader anchors and label positions are approximated (not projected through the 3D transform).
* The phone rotation cross-fades a portrait and a counter-rotated landscape UI at the midpoint (a real 3D rotation of one
  UI was not attempted); the chart curve is a top-layer element positioned by the `DEV` constants, not part of the phone.
* `feGaussianBlur`/`filter: blur` on plates and `backdrop-filter` on the cream card are expensive on 2×+ plates at 60 fps —
  measure frame time first; the DOF is a blurred copy of the plate under a radial mask (2 plate draws in the dive).
* Chapters are not bar-aligned (R04 is not beat-locked) and no structural hinge is declared; the gate reads tracked
  springs and the declared transitions only. Chrome-row identity (±1 px), headline 5/7 f and the dive/fly-over scale
  checks need the acceptance script on the rebuild's tracks (not written).
* `skip` remaps event frames; a skipped chapter's plate stays in props but is not drawn; the badge pops on its own when
  `form` is skipped.
* `world_journey` blocks reuse grammar pure functions, but not `Rig`/`Plane` (those need the style context); the camera is
  hand-written per plate in `cams.ts`.
