# T09 · paper_collage — tactile paper cut-out explainer (technique of R09), stepped at 60 fps

30 s @ 60 fps, 1920×1080, music-clocked (120 BPM default), **no voice-over**, Arabic RTL or LTR. Die-cut stickers (white
border, soft paper shadow) popping with overshoot on **stop-motion steps** (cut-outs on `step` = 4 frames ≈ "on twos @30";
particles on ones), additive builds (a scene keeps accumulating until a paper transition), **physical paper transitions only**
(scissors + tear, vertical collage pan, sheet slide, torn-edge rise — 0 crossfades), handwritten whole-word captions,
replacement-pose acting, rubber stamps + a traffic-light state machine, and every cue on the 15-f grid.

Status: **code-only, not rendered, not acceptance-tested** (`tsc --noEmit` = 0 errors is the only check run).

R09 is a voice-over film; here each spoken noun became **one beat = one sticker** and the story is carried by handwritten
on-screen captions. Technique only — no Friendr brand, logo, girl character, werewolf/party content or orange→teal wordmark.

## When to use
- A product/feature explainer that is a small story (problem → chaos → turn → brand → how the rule works → CTA) told with
  cut-out stickers, in 25–35 s, on paper/watercolour grounds.
- You have: a character (poses) or accept the paper-doll placeholder, a device capture, 3 chat lines, ≤ 12 slip texts, a
  wordmark, an event card (title, minimum, 3 names, 3 state labels, 2 stamps), ≤ 7 use cases, 3 step pills, a CTA, a seal, a URL.
- Not for: dark/glossy UI films (T06/T07), data-driven promos, anything that must feel smooth (this is deliberately choppy).

## Files
| file | role |
|---|---|
| `params.ts` | `T09Props` (every string, colour, font, pose art, BPM, music, `step`), `T09_DEFAULTS` (Arabic RTL), `T09_REBUILD` (Latin LTR), `T09_PALETTE`, `validateT09` (bpm 100–130) |
| `plan.ts` | THE timing on the 8th grid: `makePlan(bpm, offsetF, step)` → `t` (event frames; hinges on beats), `m` (measured springs: SLIDE d12 k170, RISE d14 k200, POPC ≈ 20 %, SLAM9 2.1 → 0.97 → 1), `slips`; `declarePlan()` declares hinges, tracks (sampled on the step), 8 transitions |
| `cues.ts` | the no-VO cue sheet (`CUE_SHEET`); every onset is snapped to the 8th grid |
| `ctx.tsx` | props/plan/fonts/direction + the engine `Style` (`motion.stepped = step`, paper shadow, no blur/breathing); `X()` mirrors an LTR design x for RTL |
| `ui.tsx` | `Cut` (die-cut wrapper: engine `Sticker` sized to the object), `Char` (paper-doll placeholder, 4 poses), `Bulb`, `Dice`, `Device`, `Bubble`, `Slip`, `Scissors`, `Light`, `Avatar`, `Pill`, `Hand`, and the particles on ones: `Ones`, `Burst`, `Sparkle` |
| `shots/` | `Collage1` (scenes 1–5) · `Brand` (6–7 + `WaterBG`) · `Wordmark` · `Rule` (11 + sheet 12) · `End` (14) |
| `targets.json` | acceptance numbers for `tools/signature.py --targets` |
| `index.tsx` | `PaperCollage` composition (layer gating by real frame), `calculateT09Metadata` (60 beats), `T09_META` |

## Props (T09Props)
`bpm` (100–130; the 15-f grid is an 8th at 120) · `offsetF` · `dir` · `step` (2 | 3 | **4** | 6) · `palette` {paper, paper2, water, sticker,
ink, inkSoft, c1, c2, c3, alarm, navy, success, loud, logoGrad} · `fonts` {hand, display, ui} (default Tajawal — swap `hand` for a marker/Ruqaa
face, e.g. Aref Ruqaa, license check) · `hero.poses` {calm, panic, wave, jump: staticFile path} (omitted = placeholder) · `art` {idea?, dice?} ·
`device` {title, image? (a real UI capture — cut out with the border)} · `text` {idea, problem, chaos (handwritten), qmark, messages[≤ 3], slips[≤ 12]} ·
`brand` {wordmark, mark: `'placeholder'` or svg/png} · `card` {title, min, avatars ×3, states ×3 [red, yellow, green], stamps ×2 [fail, success]} ·
`useCases[≤ 7]` · `steps ×3` · `done` · `cta` {label (an arrow is appended by `dir`), url} · `seal` · `demoLabel` · `music`.

## Beat sheet (120 BPM; beat = 30 f, 8th = 15 f; `t` in plan.ts)
| frame | scene / event (R09 scene) |
|---|---|
| 6 | **1 setup**: character slides from the reading-start edge (SLIDE d12 k170, ≈ 19.6 % overshoot, settles ≈ +39 f); **90** (beat 3) idea prop pops (POPC); 105 its handwritten word |
| **150** (b5) | **2 problem**: device rises (RISE d14 k200, ≈ 16.6 %); 165 annotation writes on, 1 word / 6 f, then a scribble underline (20 f); 195 dice pops; 210/225/240 message bubbles, one per 8th (scene 3, lite) |
| **240** (b8) | **4 chaos**: pose swap calm → panic (replacement, not a tween) + stress lines; 255 the unread badge steps 2 → 40 (one step / 10 f, pulse) and 12 slips burst out of the device, one per 8th, ±8°; `?` marks at 285 / 330 / 375 / 405; 300 chaos caption |
| 432 → **450** (b15) | **5 turn**: scissors cross a dashed guide in 18 f; the collage tears open (jagged line 4 f, halves fly ∓55 % H over 36 f cubicIn) revealing the watercolour brand ground |
| 510 → 600 | **6 brand**: a hand-drawn ellipse draws itself over 90 f (±3 px jitter, boil every 3 f); 4 sparkle crosses at 550/562/574/586 |
| **600** (b20) | **7 logo slam** 2.1× → 0.97 → 1 (SLAM9, stepped), 16 radial burst lines 0.5 → 1.3 in 12 f (ones) |
| **660** (b22) | **vertical collage pan** 16 f cubicInOut; **11 rule demo**: 675 card rises with tape; 690 traffic light; 705–750 slot rings draw on (20 f each); 765–795 avatars fill; 810 divider; 825 red → **840 stamp slams** 2× → 1 (STAMP) → 870 yellow → **900 green** (check) → 915 second stamp + confetti (ones) + the character jumps (jump pose) |
| **930** (b31) | **12 use cases**: a graph-paper sheet slides in (10 f expoOut, 30 px shadow); one sticker per 8th (945 … 1035) |
| **1050** (b35) | **13 breath**: torn-edge rise 8 f over the watercolour, 22 f near-silent breath |
| **1080** (b36) | **14 end card**: logo slam + burst + tape; 1110 character (wave) slides in; 1170/1200/1230 three step pills, one per beat; 1260 "done" tag + check; 1320 CTA pop; 1350 seal; 1410 URL + hand-drawn underline; 1440 avatars peek; 1470 hand pointer arrives, **1500 (b50) taps** (6 f press) + confetti; idle sway ±1.5° / ±4 px @ 0.5 Hz (stepped) until 1800 — **no fade-to-nothing** |

## Audio cue sheet (no VO — `cues.ts`, `node tools/export-template-cues.mjs --entry src/templates/T09_paper_collage/cues.ts`)
110–120 BPM light acoustic/ukulele-pop bed (`lite`), a rising-whistle `glide` under the chat pile-up, a `pulse` through the chaos, a
**silence** section for the breath. The SFX are the rhythm and all sit on the 8th grid: paper pop per sticker (grid), tape rip
(swoosh, low), pencil scribble under handwriting (flutter), scissors snips (ticks, high), paper tear (whoosh + crackle), sheet whoosh
(swoosh), slide whistle DOWN on the fail state (zap, low pitch), stamp thuds (impact), confetti bursts (crackle), logo hits/slams,
check chimes on the green state and "done". −14 LUFS ±0.5, true peak ≤ −1 dBTP, LRA ≤ 3.

## Arabic / RTL
Layout is designed LTR (character column left, annotations right) and mirrored by `X()` for RTL — the character lives on the **right**,
annotations on the **left**. Handwriting is revealed by **whole words** (`Handwrite`, 1 word / 6 f; stroke-dash reveal is not
shaping-safe for Arabic text). Entrances come from the reading-start side (`sg`), the scissors travel with the reading direction, slots and
dividers draw from the reading start, the sheet slide enters from the reading-start edge (`from` is passed as `'start'`/`'end'`; the
engine's `SheetSlide` reads the brand `DIR` constant, so the film's `brand.ts` DIR must match `dir`). Stamps carry Arabic words as a
whole layer (2× → 1). Use Eastern Arabic numerals in strings you write; the badge counter switches to them via `ar`.

## Not copied (R09)
The Friendr brand, logo and wordmark look (orange → teal extrusion), the girl character and props, the werewolf/party content and copy,
and the shot order as a whole (the preset keeps scenes 1–2, 3-lite, 4–7, 11, 12-lite, 13, 14 — a different set and a different order of ideas).

## Known limits
- **Code-only, not rendered, not acceptance-tested.** No stills, video, signature gate or judges have been run; numbers in the beat sheet are the
  spec's wired into the code (spring overshoots were checked with `springProfile`: SLIDE 19.6 %, RISE 16.6 %, POPC 19.9 %, SLAM9 undershoot 2.8 %).
- **Scenes not implemented**: 3 (full escalation, only its 3-bubble lite form), 8–10 (form / link pill / channels / device 2 / avatars / notes) and
  the full 12 (the sheet carries 7 stickers, not the fill-the-page cascade with hearts/avatars). `collage30` — the shipped preset — does not use
  them; the props they need (`FORM`, `LINK_PILL`, `CHANNELS[]`, notes) are not in `T09Props`.
- Artwork is generic placeholder geometry (paper doll, bulb, dice, phone, slips, scissors, light, hand); a real film must supply sticker art
  (`hero.poses`, `art`, `device.image`) — never ship the placeholders. Real paper/watercolour textures (owned) would replace `PaperBG`'s noise ground.
- The die-cut border/shadow use an SVG filter per sticker (`feMorphology`) sized to the sticker; ~15 stickers + the tear's double render of the first
  layer make the 450–490 stretch the slowest — lower `border`/`shadow` or the slips count if renders crawl.
- Fonts default to Tajawal (400–800 in `public/fonts`); no real hand-drawn face ships. Missing font files are logged and skipped.
- The engine `SheetSlide`/`ScissorsTear` are used as-is: the tear line is drawn at y = H/2 (the scissors' dashed guide matches it).
- Stepping uses the engine's `useStepped()`; scene gating uses the real frame, so a scene can start up to `step − 1` frames before its first sticker moves.
- Overlaps at busy moments (slips over the caption, chaos scene) are seeded, not collision-checked.
