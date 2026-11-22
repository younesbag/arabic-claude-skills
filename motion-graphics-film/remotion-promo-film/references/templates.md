# Motion templates — catalogue (TEMPLATE_PLAN §b)

> **All nine templates are EXPERIMENTAL.** Only T03, T06 and T07 were rendered, and none passed the blind-judge
> acceptance yet; T01, T02, T04, T05, T08 and T09 pass the type-check only and have never been rendered. Say so to the user.

A template is a parameterised Remotion composition that reproduces ONE reference film's structure and motion
technique on the shared grammar (`references/grammar.md`) — never its brand, copy, marks or palette pairing. Each lives
in `template/src/templates/T0x_<name>/` (index · params · timeline · motion · shots · plan · cues · targets · README),
is registered in `src/templates/registry.ts` and appears in the studio twice: `T0x` (default props) and `T0x-Rebuild`
(the neutral placeholder rebuild used for acceptance).

**Template mode** (use a template for a film): pick the template → copy its preset in `params.ts` and replace EVERY
field (words, captures, sourced numbers, palette, logo, CTA, music grid) → render → `tools/signature.py` against its
`targets.json` → blind judge pack (`tools/judge_ab.py`) when the film must match its reference class.

**Status is honest** (`status` in `registry.ts`): `built-not-accepted` = full template + an acceptance render, blind judges
failed it by 0.6–1.5 on transitions/depth (usable, needs a polish pass before claiming reference quality);
`code-only` = written and type-checked, NEVER rendered — expect a first-render tuning pass (overlaps at hand-offs,
Arabic text fit, render cost). No template is `accepted` yet.

| id | name | status | reference technique | length | use it for |
|---|---|---|---|---|---|
| T01 | studio_reel | code-only | R01 — beat-cut reel, velocity-matched scene pairs, 3 art directions | 8×5 beats (~21 s) | a brand/feature reel with many short ideas |
| T02 | morph_loop | code-only | R02 — one glass object morphing through 8 UI states, seamless loop | 16 s loop | a product-UI loop (hero video, social loop) |
| T03 | beat_showreel | built-not-accepted | R03 — dark kinetic promo, CRT/zoom-through/3D wall, slot stats | 32 beats (15 s) | a sound-off 15 s hook-to-CTA promo with little text |
| T04 | world_journey | code-only | R04 — journey through user-supplied photo plates | see README | a story "from problem to world" with real plates |
| T05 | sentence_conveyor | code-only (technique KIT) | R05 — words riding a conveyor into a sentence | kit + short demo | reusable blocks, not a whole film |
| T06 | terminal_launch | built-not-accepted | R06 — dark terminal, typed captions, CRT/pixel/whip transitions | ~35 s (Full 50 s) | a developer/agent/MCP launch film |
| T07 | proof_pulse | built-not-accepted (closest) | R07 — cards rising from a blurred wall, stamp slam, gold climax | 20 s | social proof / "it works" product film |
| T08 | soft_launch | code-only | R08 — soft pastel launch: phone prompt → giant type → object tosses → chat | 33 beats (16.5 s) | a friendly consumer/app launch |
| T09 | paper_collage | code-only | R09 — die-cut paper stickers, tear/slide transitions, handwriting | 60 beats (30 s) | a warm explainer with a handmade look |

Each template's own `README.md` (in its folder) is the full spec: props, beat sheet, no-VO audio cue sheet, known
limits. The sections below cover the three rendered templates in depth.

Common rules: technique only (never the reference's brand, marks, people, copy, palette pairing or shot order as a
whole) · narration optional (a layer fitted to the template's windows: `references/template-selection.md` Step 6) · Arabic by whole words/lines, reading-order staggers, mirrored horizontal moves
· frame-pure, seeded · structural hinges on beats (±1 f), micro-motion physical · audio sourcing ladder: (1) ElevenLabs
Music + SFX within the user's authorised spend, (2) a licensed track the user picks (`tools/music_analyze.py`),
(3) `tools/cue_synth.py` (deterministic synth from the template's cue sheet, labelled SYNTHETIC).

Acceptance procedure (all templates): render `T0x-Rebuild` at the reference's structure → `signature.py` against
`targets.json` PASS → side-by-side sheets (`tools/ab_sheet.py`, dense per signature move) read by the builder → two
fresh blind judges score clone vs reference (labelled X/Y) on timing/snap, easing/overshoot, transitions, depth/blur,
rhythm, typography, polish (1–10); pass = within 0.5 of the reference on every angle for both judges.

---


## T03 · beat_showreel

**When to use.** A 15-second, music-only (no voice-over) promo for X / Reels / Shorts that must stop the scroll in the
first two beats and carry a problem → brand → proof → CTA arc with very little text: four single hook words on four
beats, a drop that ignites the mark, three product "proof" beats (a card pops out of a wall of cards, a draft types,
a calendar becomes a 3D bar chart), three sourced numbers, an end-card slam. Energy: high; density: one event per beat.
Not for: explaining a workflow step by step (T06/T07), calm brand films (T04/T08), anything that needs narration.

**Compositions.** `T03` (default = `T03_AR_SAMPLE`, Arabic RTL) · `T03-Rebuild` (`T03_REBUILD`, neutral English,
R03's structure — the acceptance clone). Duration = 32 beats at `bpm` (`calculateT03Metadata`): 900 f at 128 BPM.

### Props (`params.ts › T03Params`)
| prop | type | notes |
|---|---|---|
| `dir` | `'ltr' \| 'rtl'` | RTL mirrors every layout (hook at the right margin, card bottom-left, wordmark left of the mark, stats right-aligned, bars rising right → left). Arabic text animates by WHOLE words/lines only |
| `bpm`, `offsetF` | number | music grid: tempo and the frame of the first downbeat (from `tools/music_analyze.py` for a real track). Every structural event is a beat position (`timeline.ts`) |
| `music` | `string \| null` | mixed track under `public/` (e.g. `audio/t03/mix.wav`) or `null` = silent render, mux later |
| `palette` | `T03Palette` | `bg` near-black · `nebula` smoke · `ink` · `inkSoft` · `surface` card · `line` · `accent` (bars, CTA, rims, "+") · `accentSoft` (bar tops) · `fill` (the flat colour the whip dives into — the mark's flattest colour) · `climax` (end-card accent word, sparks) · `flash` (1–2 f whiteout, never pure white) |
| `words` | 4 strings | one word per beat, with its full stop (`validateT03` rejects spaces) |
| `socialCard` | `{name, handle, text, counterFrom, image?}` | the dark card under the hook; its counter ticks on the 8ths. `image` = a capture instead of the rebuilt card |
| `brand` | `{name, logo?, markFocus?}` | wordmark text; `logo` image (else the generic circle-square mark); `markFocus` = where the whip dives, as a fraction of the mark box (its flattest colour region) |
| `wall` | `{name, text}[]` (≤ 12) | cards of the 3D wall (repeat across 35 slots) |
| `hero` | `{name, handle, badge, text, metrics[3], views, image?}` | the card that pops out; views keep ticking |
| `composer` | `{name, chip, text, button, image?}` | the draft types in (Latin ≈ 1.25 char/f, Arabic 1 word / 5 f) |
| `calendar` | `{title, subtitle, days[7], slots[{col,row,label}], image?}` | the UI that tilts into the floor |
| `bars` | number[] (4–10, max = 1) | bar heights in reading order (default 7 = one per day column) |
| `avatars` | string[] (≤ 6) | initials popping around the bars |
| `captions` | 4 × `{text, accent}` | one accent word per caption, set in the contrast face (Latin italic serif / Arabic Naskh) |
| `stats` | 3 × `{value, suffix, label}` | slot-machine numbers. **Source every number** for a real film (truth rules) |
| `tagline` | `{text, accent}` | end card; the accent word decodes (Latin letters / Arabic whole words) |
| `cta` | `{label, url}` | pill + URL |
| `demoLabel` | string | shown on rebuilt UI cards (e.g. «عرض توضيحي»); `''` = none |

Fonts (`fonts.tsx`, files + licences in `public/fonts/t03/`): Cairo variable 200–1000 (display, Arabic + Latin, OFL),
Noto Serif Italic (Latin accent, Apache-2.0), Amiri 400/700 (Arabic accent, OFL). Swap families by editing `FAMILY`
and the files; keep one HEAVY display face + one CONTRAST face.

### Beat sheet (`timeline.ts`; frames at 128 BPM, offset 0.5 — R03's own frames in brackets)
| beats | frames | shot | motion (numbers measured on R03, SPEC §3/§5) |
|---|---|---|---|
| 0–3 | 0–103 | S1 hook | each swap STARTS 4 f before its beat and punches ON it: 1.42× blurred 3 f → echo frame 0.84× (previous poses ghost) → RGB split 8 px while a stiff spring {930, 28.7} lands 1.03× (+6 f after the beat) → creep +0.09 %/f; per-word tilt ±2°; swap 1 ghosts in, swaps 2–3 are hard cuts (R03 cuts f53/f81); 1-frame lift on each beat; the card's counter slot-rolls on the 8ths with an icon pop {400, 15} |
| 4 − 9 f → 4 | 103–112 | CRT collapse | squash to a glowing line in 3 f (RGB-split, smeared), line → dot in 6 f (inCubic), a dot on the frame before the drop [f104–112] |
| 4 (drop) | 113 | S2 ignition | radial flash (12 f) + 3 thick chromatic shockwaves (14/18/22 f) + anamorphic flare + 40 sparks; the mark springs in {220, 14} 3 f later, throwing sparks for 20 f |
| 5–7 | 137–211 | S2 hold | wordmark wipes out from behind the mark (mask + blur 12 → 0, 9 f quartOut), glint on beat 6, glow pulse on every beat, push 7 %/s + drift, embers |
| 8 − 14 f → 8 | 212–225 | whip-zoom | ×9 into the mark's flat colour (log-scale, accelerating), focus panned to centre, name smearing sideways; 2 flat frames, a rim-colour dot [f212–225] |
| 8 | 226–239 | iris | circle opens with a thick glowing rim (R03 radii 60/130/190/260/400/540 px at +1…+11 f) onto a tilted 3D wall of cards; camera settles in 22 f |
| 9 − 6 f → 9 | 248–256 | 3D pop-out | the hero leaves its wall slot (turned 24°) to flat front-centre on {260, 26} starting in motion; wall darkens + defocuses; +6 % push to beat 12; caption 1 from beat 9 + 6 f (words 2/2/3/4 f apart, 6 f blur-rise) |
| 12 | 336–348 | whip-morph | the hero swings away in 3D (rotateY → 68°) with a 48 px sideways smear; the composer swings in (52° → 0) out of the smear; caption 1 blurs out word by word |
| 13–15 | 360–450 | S4 composer | the draft types itself, solid caret; wall keeps travelling behind; caption 2 |
| 16 | 446–465 | blur-swap | composer and wall blur out, the calendar blurs in (14 f) |
| 17 | 479–525 | slot cascade | chips pop {300, 20} 2.6 f apart; caption 3; slow push + tilt drift |
| 20 − 7 f | 556–575 | 2D → 3D tilt | rotateX 0 → 58° (19 f in-out) + in-plane turn −13° so the bar row runs diagonally; chips stay on the floor, fade as bars start |
| 21 − 10 f | 581–610 | extrude | cells extrude into CSS-3D bars (front/top/sides, top face lighter, bloom) 3.75 f apart on {600, 36} (each ≈ 7 f); orbit −10° → +7° |
| 22 | 619–640 | trend + avatars | trend line draws over the bar tops (20 f) with a glowing head; 6 avatars pop (POP) 6 f apart with ring pulses; caption 4 |
| 23 + 4 f → 24 | 668–676 | push + whiteout | ×1.35 accelerating push with zoom blur and brightness → 2 f whiteout ON beat 24, then a fading tint |
| 24–26 | 678–750 | slot stats | three rows of per-digit reels (vertical motion blur, later columns spin more, columns land reading-start first, in-row bounce) landing ON beats 25 and 26 and 18 f later (26/20/16 f, accelerating); flare orb + ring on each launch, flare on each landing |
| 28 − 12 f → 28 | 776–787 | 3D whip-out | the stack turns rz → −30…−55°, ry → 40°, then collapses to a bright point (flare) |
| 28 | 788–899 | end card | 1 f flash ON beat 28; lockup slams 1.59× → 1 on LAND {178, 12.8} (log space, 18 % overshoot) with two rings + sparks; tagline words from +8 f, accent decodes 22 f; CTA POP {300, 18} on beat 30 − 8 f, press pulse 1 → 0.94 → 1 on beat 30.5; CTA glint on beat 31; push 0.75 %/s; embers |

### Audio — no voice-over (`cues.ts` → `tools/export-grid-cues.mjs` → music + SFX)
Music structure (frames, from the grid): intro beats 0–3 = sparse plucks on the 8ths + a soft kick per beat · **DROP
on beat 4** = kick 4/4, clap on 2/4, off-beat + 16th hats, side-chained sub + detuned bass, supersaw pad (i–VI–III–VII
in F minor) · plateau beats 12–20 = pad filtered down (R03's calm "product" middle) · risers whose TAILS END on each stat
landing · **3-frame SILENCE** (f783–787) · final impact ON beat 28 · the tonic chord rings under the end card.
SFX on the grid (115 hits for the rebuild): glitch tick on each punch beat · blip on each counter 8th · CRT zap
(beat 4 − 9 f) · boom + shimmer on the drop · sparkle on the ignition and the glint · swoosh on the wordmark · whoosh
PEAKING on the whip's fill frame · pop as the iris opens · thump on the hero landing · sparkle on the caption accent ·
swoosh on the morph · typing ticks every 3 f · whoosh into the calendar · tick per slot chip · swoosh on the tilt · low
thump per bar · shimmer on the trend line · riser into the whiteout + impact on it · tick cascade under each reel + thump
on each landing · whoosh on the whip-out · impact + shimmer on the final flash · sparkle on the decode · pop on the CTA ·
click on the press. Mix: −14 LUFS integrated (±0.5), LRA ≤ 1.5 LU, true peak ≤ −1 dBTP (R03: −14.1, 0.9, −3.6).

**Sourcing, in order.** (1) **ElevenLabs** (`references/elevenlabs.md`, Route A creative MCP → B web Flows → C REST),
within the user's authorised spend — music (`eleven_music_v2`, instrumental): *"Dark cinematic electronic promo,
128 BPM, 4/4, F minor. 0–1.9 s: sparse plucked mallet stabs on the 8ths and a soft kick on every beat. At 1.88 s a big
DROP: sustained sub-bass, wide supersaw pad, four-on-the-floor kick, off-beat hats. 5–10 s slightly calmer. Short
upward risers ending at 11.73 s, 12.20 s and 12.50 s. Hard silence 13.05–13.12 s, then one huge impact at 13.13 s and a
ringing tonic chord to 15.0 s. No vocals."* and one SFX per cue family (`eleven_text_to_sound_v2`: "digital glitch
tick, 0.1 s", "CRT TV power-off zap", "deep cinematic boom with shimmer tail", "fast airy whoosh peaking at 0.3 s",
"soft UI tick", "low thump", "short rising riser 0.35 s", "big impact hit", "UI click", "bright sparkle"). Then place
the SFX at the cue frames (`out/t03_cues.json`: whoosh → peak on the frame, riser → end on the frame) and mix to the
targets above. (2) A licensed track the user picks: `tools/music_analyze.py` → `bpm` / `offsetF`, keep the SFX sheet.
(3) **`python tools/synth_grid.py out/t03_cues.json --out audio/t03`** — an original, seeded score + SFX synthesised on
the grid, levelled/limited to the targets, labelled SYNTHETIC (`audio/t03/SYNTHETIC.json`). The acceptance clone
uses (3).

### Acceptance (`targets.json`; `tools/signature.py … --targets`)
Reference values = R03 measured with the same tool: near-still 14.4 %, longest still 0, final hold 0.55 s, median
shot 1.36 s, fast/still sharpness 0.179, blur frames 27.3 %, beat peaks 30.4 % (1.71× chance), 8th peaks 47.8 %,
camera moving 56 %, restarts 1.33 / 10 s, attack 200 ms, bursts 1.73 / s, front-loaded 0.35, −14.1 LUFS, LRA 0.9.
Gates: near-still ≤ 20 % · longest still ≤ 0.35 s · final hold ≤ 1 s · median shot ≤ 1.6 s · sharpness ≤ 0.3 · blur
frames ≥ 20 % · beat peaks ≥ 30 % and ≥ 1.6× chance · 8th peaks ≥ 45 % · camera moving ≥ 45 % · restarts ≤ 2 / 10 s ·
attack ≤ 250 ms · bursts ≥ 1.4 / s · front-loaded ≥ 0.3 · declared hinges 100 % within ±1 f · ≥ 7 transition kinds ·
headline settle overshoot 15–22 % of its 0.84 → 1 travel (= 1.03×) peaking 5–11 f after the echo · end-card overshoot
15–20 % (log) settling ≤ 40 f · caption stagger 2–3.5 f · bar stagger 3–4.5 f · −14 ± 0.5 LUFS, LRA ≤ 1.5, TP ≤ −1,
centroid ≥ 1.7 kHz, > 6 kHz share ≥ 12 %. Then two blind judges (`tools/judge_ab.py`, windows
`18-41:1,100-147:2,204-251:2,248-295:2,332-355:1,552-647:4,664-759:4,772-843:3`): PASS = the rebuild within 0.5 of the
reference on every angle for both judges.

### Arabic
Hook words are single Arabic words; the RGB split / echo duplicate the WHOLE word layer (shaping intact). Arabic has
no italic: the accent face is a Naskh (Amiri) against the heavy Cairo. The decode swaps whole Arabic words, never
letters. Stats use Eastern Arabic digits (per-digit reels are safe: digits don't join) and `٬`. Typing is whole
words. Everything that travels enters from the reading-start side; staggers run right → left.

### Not copied from R03
The source brand's name, fire-emoji mark, X glyph, tweets/names, stats, the red + orange-serif palette pairing. The rebuild's
palette keeps R03's luma structure and rotates the hues ≥ 90° (near-black cool ground, electric-blue accent, cyan fill).

---

## T06 — terminal launch (`T06_terminal_launch`, from R06 cloudroom.dev; 60 fps; source 30 fps ×2)

**Use it for:** a dev-tool / connector / CLI / "your agent now does X" launch for a technical audience, sound-off
feeds, no voice-over: typed captions ARE the narrator. Dark ground, ONE accent, UI panels rebuilt from real screens.
Best at 25–60 s (the rebuild is 35.3 s; `T06-Full` ≈ 55 s). e.g. a launch film for a tool that lives inside an AI assistant (per
TEMPLATE_PLAN §d).

**Technique (all measured, SPEC R06):**
- Fixed caption layer outside the camera, lower-left (RTL: lower-right, 6 % W), two lines, mono 60 px, accent
  keywords (`*word*`), accent block caret. Typing clock = R06 cadence: 3 units on 3 consecutive frames @30 then
  1 hold → 3 units / 8 f @60 = 22.5 units/s; a 6 f pause (caret hidden) after a sentence end; the caret blinks on
  the BEAT when idle; captions delete at 2 units/f right before each transition. Arabic: whole words, 1 / 8 f.
- Virtual camera per scene (`timing.ts camAtF`): linear pushes through holds (≈ 0.9 %/s; R06 0.97), the ground
  dot grid rides the camera at parallax 0.6, a lateral parallax pan in the hero world, **snap zoom ×1.51 in
  16 f inOutCubic starting ON a beat** (`grammar snapZoom`), **whip ×3.6 in 10 f inExpo landing on a bar** with
  a declared blur 0 → 16 px while the target row stays SHARP (depth of field), then an 8 f cross-morph into the
  next world where the same glyph waits (a match-cut), reframes on an overdamped spring
  {k120, c30, m0.5}, an accelerating (inQuart) exit reframe before the teleport reveal.
- CRT line: collapse 12 f (squash 13.7 → 1.9 % H, pixel dropout) → line widens 58 → 99 % W (spring k250 d16 m0.5)
  → lifts 12 f cubic.inOut to the panel → panel opens 8 f ON the beat. Also as a line flash (collapse → time-skip
  label → silence → glitch-in) and as the outro.
- Glyph scramble-decode: typed name → rows of ASCII noise → left→right decode behind an accent block cursor into a
  5×7 dot-matrix wordmark (Latin only); chip label scramble-swap with an RGB fringe; UI note decode; logo
  glitch-decode at the end.
- Pixel teleport: accent pixel-dissolve flood (8 f) → 22×14 cells fly A → B (column delay 0–24 f, 60–84 f
  sine.inOut, the pack compresses mid-flight, lands left→right) → accent veil fades in 22 f.
- Glitch: RGB **edge halos** (two blurred silhouettes in the fringe pair offset ±halo px, screen blend), a
  content-only tint, slice displacement, a 1–4 px channel split; envelopes attack inExpo / release cubicOut. Each
  glitch boundary has its OWN shape (a judge will call a repeated glitch "templated"): `zoom` (outgoing zooms out
  ×0.84, incoming settles from ×1.1), `dissolve` (character-cell mask dissolve under a full-frame matrix field,
  attack 22 / release 60 f), `swing` (3D tilt hand-off with chromatic edges), `plain` (drop, result, logo).
- Depth: `<Plane p blur>` parallax planes inside each world (referenced to the scene's settled camera pose), camera
  `sway` drift, incoming layers arrive from defocus (zoom-fade, swing, tilt-landing), a push THROUGH the matrix field.
- Silences are never empty frames: the line and a time-skip label hold through them, the outro line flickers and
  the lockup decodes OUT of it.
- Living diagram: dotted Bézier connectors drawing on with travelling accent squares; a table typing row by row on
  the caption cadence; a char-built hero graphic decoding in; fan-out links to cards with progress bars.
- Rhythm: 16 hinges on beats (max error 0.49 f); micro-events free. Three hard silences (300–350 ms) end ON the
  three reveals. 0 hard cuts. 60 f cubic-in fade to black.

**Props, scene kinds, beat sheet, cue sheet:** `template/src/templates/T06_terminal_launch/README.md`.

**Audio (no VO):** 112.3 BPM electronic, sub-heavy four-on-the-floor from the drop, quiet intro, crash on each bar,
risers into the silences, impacts on reveals, outro pad + ticking pulse; SFX per cue (ticks −20 dB under typing,
CRT zaps, decode chatter, whoosh on the whip, sparkle on the teleport, glitch bursts, stamp thud). Ladder:
ElevenLabs music + SFX (explicit BPM prompt, authorised spend) → a licensed track → `score.py` (original,
SYNTHETIC). Mix −14 LUFS, TP ≤ −1 dBTP, LRA ≤ 3, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 %.

**Acceptance targets (`targets.json`):** 0 cuts; every hinge ±1.1 f of a beat (≥ 5); typing 22.5 ± 1 units/s with the
3-on/1-off pattern; snap ×1.5 ± 0.05 in 16 ± 2 f; whip ×3.6 ± 0.1 in 10 ± 2 f and accelerating; ≥ 4 transition
families; longest still ≤ 2.5 s; mean luma ≤ 30; ≥ 2 silences of 250–400 ms ending on reveals; fade 60 ± 4 f; the
no-VO mix bounds. Blind judging: two fresh judges score clone vs R06 per motion angle; pass = within 0.5 of R06.

**Arabic:** captions lower-right, whole words; wordmark `'text'` mode (shaped name revealed by a right→left mask);
glyph noise is Latin ASCII only; pixel effects only on Latin/brand marks; `bidi()` for Latin runs in UI strings.

**Not copied:** cloudroom name, pixel wordmark, mascot, screens/copy, harness names/logos, licence stamp text, the
lime + magenta/cyan pairing.

---

## T07 · `T07_proof_pulse` — dark cinematic product-UI proof film (from R07, 60 fps, 120 BPM, 20 s)

**Use it for:** "the tool works, here is the proof" — a calm UI act (a prompt, two tool calls that expand, progress,
check and collapse) then ONE proof item every 2 beats, each with a different transition, a spotlight climax on the best
item, a compatibility beat and an implode → flash → logo slam end card with a CTA. Best fit: a decision/automation
product with real quotes or real result cards (e.g. a decision product: several candidate results land → the ONE recommendation is the climax). Not for: films without real proof items (never invent quotes/numbers).

**Params** (`params.ts`, full list in the template README): `bpm`, `offsetF`, `dir`, `palette` {bg, glow, surface,
surface2, line, ink, inkSoft, inkMute, accent, accentDeep, serif, climax, success, code, flash}, `fonts` {sans, serif,
mono}, `source` (the opening post/UI card), `wall` (soft-wall filler), `headline` {line1, line2 with one accent word},
`agent` {title, badge, prompt, tools ×2 {ns, name, args, progress, total, result}}, `filter` {values, noun, kept},
`items` ×5 {name, handle, avatar?, text, highlight?, image?}, `stamp`, `best` (+badge), `compat` {line, panels ×3},
`logo` {mark, wordmark}, `tagline`, `subline`, `cta` {label, url}, `demoLabel`, `music`.
Defaults: `T07_DEFAULTS` (Arabic RTL neutral placeholders), `T07_REBUILD` (acceptance clone, Latin, hue-rotated palette).

**Beat sheet** (120 BPM, beat 30 f; frames = R07's): 0 source card mid-move · b1 (28–29) ring + pull-back 1 → 0.5 on
SOFT, soft wall racks in · b2 (57) blur-bloom line 1 · b3 (88) line 2, 2.5 f stagger · b5 (147) defocus → panel 0.35 → 1
(k160 d18) · 170 prompt 1.5 chars/f · b8/b10 tool 1 (accordion 8 f, progress 47 f, check + ring, collapse) · b11/b13
tool 2 · 404 zoom-through into the outlined wall, counter −1.3/f, kept morph · 441 item 1 rises (CARD 0.32 → 1.05 → 1)
· b16 (480) STAMP slam 2.3× + impact kit · b18 zoom-defocus · b20 echo smear + light bar · b22 3D swing · b24 swing-out +
scatter-assemble · b26 spotlight · **b27 climax flash** + badge POP + floor + confetti · b29 compatibility (panels 14 f
apart) · b32 outline sweep · 1012 implode · **b34 logo flash + SLAM** (1.65 → 0.93 → 1) · b36 CTA POP peaks on the beat +
shine · push +0.75 %/s to b40. Holds push (items +3.8 %/s + 20 px/s pan; item 1 −3 %/s; climax −1.2 %/s).

**No-VO audio cue sheet** (`cues.ts` → `tools/export-template-cues.mjs` → `tools/cue_synth.py`):
| frames | sound |
|---|---|
| 0–150 | plucked minor stabs on 8ths + pad + 8th hats; ring ping 28, whoosh 29, shimmer 57, word ticks 88–93 |
| 138–150 | noise riser landing on the panel (whoosh 147) |
| 156–810 | 16th sub + kick on beats + 16th hats + clap 2/4, sidechain pump, pad bed |
| 170–208 | key ticks (one per ~2 f); pop 210 (send) |
| 250–297, 346–386 | upward glides under the progress bars; ticks on appear/open/collapse; two-tone checks 300, 390 |
| 404–440 | whoosh, descending counter ticks, shimmer on the kept morph |
| 441 / 473 / 481 | swoosh + ring · reversed swell · **stamp impact** (thump + crack + tail) |
| 535 / 594–599 / 654 / 716–722 | whoosh + ring · swoosh + zap · swoosh + ring · swoosh + flutter (a different timbre per item) |
| 776–810 | whoosh, noise swell → **climax hit** + shimmer, pop (badge), confetti crackle 815–875, sparkles |
| 810–1012 | half-time groove; whoosh 865, panel swooshes 870/884/898, shimmers, zap on the sweep 958 |
| 998–1019 | reversed swell into the implode; hard silence 1019–1020 |
| 1020–1200 | **logo slam** (sub impact + kick + shimmer), sub drone + pad + air, sparkles 1029/1086/1130, pop 1071, 0.5 s fade |
Mix: −14 LUFS ±0.5, TP ≤ −1 dBTP, LRA ≤ 2, centroid ≥ 1.7 kHz, > 6 kHz ≥ 12 % (R07: −14.2 / −3.3 / 1.6 / 1802 / 0.155).
ElevenLabs Music prompt (rung 1): "dark cinematic synth, 120 BPM, 4/4, sparse plucks then a 16th-note sub pulse from
2.6 s, rising glides at 4.2 s and 5.8 s, noise swell into 13.5 s, full stop then sub impact at 17.0 s, drone to 20 s, no
vocals"; SFX families: impact/stamp, whoosh, swoosh, light-bar zap, paper flutter, UI tick, two-tone check, key tick,
confetti crackle, sparkle, sub slam.

**Acceptance** (`targets.json`): cuts ≤ 3 (flash hinges only), one-frame cuts ≤ 1, exactly 3 flashes, hinges 100 % ±1 f
(item landings every 60 f), ≥ 10 transition kinds, tracked overshoot median 6–14 % of travel, attack ≤ 130 ms,
front-loaded ≥ 0.25, restarts ≤ 4.5 /10 s, events ≥ 1.8 /s, blur frames 15–21 %, near-still ≤ 35 %, longest still ≤ 1.0 s,
hold push 0.4–2.5 %/s, the no-VO mix above. Then the blind-judge gate. Results of the first acceptance: template README.

**Lessons from building it** (apply to every template): measure the reference's UI SCALE on a 1:1 frame before
laying out (R07's UI reads at ~2× desktop scale; the first pass was half-size) · put positions in the transform, not
left/top, and keep cards 2D unless they turn (moving left/top and composited 3D layers both pop whole cards on single
frames) · a flash must decay over several frames or the detector counts two cuts · when several renders share a machine
give each its own `TEMP` (render.mjs cleans the shared temp dir) · the spec's fitted spring can be slower than the frames
show (scatter): check dense A/B sheets, not only the fit.
