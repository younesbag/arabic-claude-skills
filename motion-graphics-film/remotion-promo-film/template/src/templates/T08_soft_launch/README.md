# T08 · soft_launch — bright launch film with continuity across every boundary (technique of R08)

16.5 s @ 60 fps, 1920×1080, music-clocked (120 BPM default), **no voice-over**, Arabic RTL or LTR. A white canvas,
oversized type, hue-cycling glow on every container, cartoon physics and **motion that never restarts**: the film
opens mid-move, a caret match-cuts into giant type, a roll match-cuts into a swinging object, a colour flood hands off
to a peak-velocity carousel, a click ends the UI, and the last lines ghost-then-ink in with a living hold.

Status: **code-only, not rendered, not acceptance-tested** (`tsc --noEmit` = 0 errors is the only check run).

R08 is a studio-imitation promo whose authors publicly object to copying — this template ports the **technique only**.
No name, prompt, illustration, thumbnail, wording or lime+orange+rainbow look is reproduced (README "Not copied").

## When to use
- A launch/explainer where one prompt → result story is the whole film, in ≈ 15–17 s, on a **light** canvas.
- You have: a prompt line, three keywords, a metaphor object + a status line, a result capture + 4 alternates, 3–4
  chat lines, a CTA pill, two closing lines, a URL.
- Not for: dense UI tours (use T06/T07), dark cinematic looks (T07), paper/handmade looks (T09).

## Files
| file | role |
|---|---|
| `params.ts` | `T08Props` (every string, colour, font, BPM, music), `T08_DEFAULTS` (Arabic RTL), `T08_REBUILD` (Latin LTR), `T08_PALETTE`, `validateT08` (bpm 100–140) |
| `plan.ts` | THE timing: `makePlan(bpm, offsetF)` → `t` (event frames, 4 hinges on beats) + `m` (measured springs/eases) + `tosses` (seeded schedule); `declarePlan()` declares hinges/tracks/transitions for the gate |
| `cues.ts` | the no-VO cue sheet (`CUE_SHEET`) derived from the plan |
| `ctx.tsx` | props/plan/fonts/direction + the engine `Style` built from the palette; loads the prop fonts before anything renders |
| `ui.tsx` | `Halo` (hue-cycling glow), `Mark`, `ThumbCard` |
| `shots/` | `Phone` (shots 1–2) · `Giant` (3) · `ObjectShot` (4) · `Carousel` (5, colour flood + carousel) · `Chat` (6) · `Lines` (7–9) |
| `targets.json` | acceptance numbers for `tools/signature.py --targets` |
| `index.tsx` | `SoftLaunch` composition, `calculateT08Metadata` (duration = 33 beats), `T08_META` (registry entry) |

## Props (T08Props)
`bpm` (100–140) · `offsetF` · `dir` `'rtl'|'ltr'` · `palette` {bg, surface, ink, inkSoft, inkMute (ghost grey), line, caret,
selection [from, to], accent (flood/bubbles), object, items[], glow [4 stops], onAccent} · `fonts.sans` (family + files under
public/; default Tajawal 400/500, no bold) · `phone` {time, prompt[1–3 lines]} · `keywords` [3] · `metaphor` {image?, label, status,
items} · `result` {image?, title, meta} · `alternates` ×4 {image?, title} · `chat` {bubbles[≤ 3], question, secondary} · `lines`
{line1, line2} · `cta` {label (the pressed pill), url} · `logo` {mark: `'placeholder'` or a public/ svg/png} · `demoLabel` (shown on the
rebuilt phone/chat — the truth rule; `''` = none) · `giantSize` / `endSize` (px; default 440 / 28 = 15.7× — keep ≥ 15×) · `music`
(file under public/ or `null`).

Real captures (`result.image`, `alternates[].image`, `metaphor.image`) go under `public/` and are referenced by their `staticFile`
path; the placeholders are gradient plates and a generic bowl. **Never** ship the placeholder as the product proof.

## Beat sheet (120 BPM, beat = 30 f; `t` in plan.ts)
| beat | frame | event (R08 frame) |
|---|---|---|
| — | 0–30 | **opens mid-move**: camera log-scale 3.68 → 1 quadOut 30 f from p₀ = 0.08 (already 15 % in on f0), roll −12° → 0 expoOut 33 f, blur 14 → 0 in 12 f; prompt types from f0 (45 cps) with a selection trail |
| **4** | **120** | **HINGE 1 — hard cut on the caret** (R08 f116): a white frame, one full-height caret |
| 4+ | 128 / 137 / 146 | keywords appear whole, 9 f apart; camera x = Σ springs (d26 k300) following the caret; x-blur when \|v\| > 60 px/f |
| 6.4 | 192–210 | exit roll 0 → 16.8° cubicIn 18 f + drop 217 px + scale 0.941 |
| **7** | **210** | **HINGE 2 — roll cut at max ω** (R08 f192): the object enters rotating, −88° → +8.4° → 0 on SWING8 (d16 k180, +8.4° at +18 f; the grammar SWING d18 gives only +5.1°); status types grey → ink from 224 |
| 8+ | 244 → 378 | a toss every 12 f on true parabolas (g 0.8, v₀ 21): items pass behind the object's front; each catch kicks it ±4° (k200 d10) |
| **13** | **390** | **HINGE 3 — colour flood** from the object, 6 f inExpo (R08 f356); the next scene is already inside the circle |
| 13+ | 398 → 413 | small card grows 264 → 483 px at 15 px/f |
| 13+ | 413 → 464 | **peak-velocity carousel**: 238 px/f on the first frame, 51 f, 4,491 px, blur ∝ speed; the chosen card stops centred |
| — | 467 | hard cut to white; the result card rises 216 px → 0 on CARD (≈ 12 px overshoot) |
| — | 487 + 8n | chat bubbles stack every 8 f (spring y 30 px); scroll cubicInOut 60 f from 497; rainbow bars drift |
| **19** | **570** | **HINGE 4 — the press**: cursor eases in (cubicOut 18 f from 540), 3 f press to 0.9, the pill changes state |
| 20 | 600 | closing line 1: ghost-then-ink per word (op 0 → 0.35 in 3 f, grey → ink 10 f), stagger 6 f in reading order, re-centres 10 f |
| 23.5 | 705 | crossfade 12 f to line 2 (stagger 6.5 f) |
| 27 | 810 | crossfade to the tiny URL line (`.tld` inks 12 f later); halo glows behind it; **+0.5 %/s push** replaces R08's 1.58 s dead hold |
| 33 | 990 | end |

## Audio cue sheet (no VO — `cues.ts`, `node tools/export-template-cues.mjs --entry src/templates/T08_soft_launch/cues.ts`)
Bright melodic pop bed at 120 BPM (target centroid ≈ 2.4 kHz, > 6 kHz ≥ 12 %; sections: intro · lite · riser INTO the flood ·
pulse through the carousel and chat · lite · fade). SFX on the plan: key ticks under the prompt · caret "tink" (ring, high) on
hinge 1 · keyword pops · swoosh on the roll + pop + ring on the +8.4° overshoot · tick per toss / pop per catch · reversed swell
into the flood + flood whoosh + shimmer · carousel: bright swish + a long decaying whoosh (the whirr) · card-rise pop · bubble pops ·
scroll whoosh · **click** (tick + high pop) on hinge 4 · word ticks · crossfade whoosh · sparkle on the URL. Mix: −14 LUFS ±0.5,
true peak ≤ −1 dBTP (R08 clipped at 0.0), LRA ≤ 3.

## Arabic / RTL
`dir: 'rtl'` mirrors every horizontal move: the caret rides **leftward**, keywords appear whole (Arabic never gets letters), the selection
block gradient points left, the roll is counter-clockwise (rz × `sg`) and the incoming object swings in from +88°, the carousel cards
enter from the left and the pan moves right, chat bubbles start on the right, the primary pill sits at the reading start, closing words
stagger right → left. The phone prompt (22 px) types masked graphemes (joined forms stay correct); ≥ 36 px text would use whole words.
Latin runs (the URL) stay LTR. Use Eastern Arabic numerals in strings you write (`٩:٣٠`).

## Not copied (R08)
The studio's name and wording, the "Hey …" prompt, the cooking-pan + ingredients illustration and its copy, the launch-video
thumbnails, and the lime + orange + rainbow combination as a brand look (the default palette rotates every hue ≥ 90°).

## Known limits
- **Code-only, not rendered, not acceptance-tested.** No stills, video, signature gate or judges have been run; every number above is
  the spec's, wired into the code, not measured on a render.
- Fonts default to Tajawal (weights 400/500 present in `public/fonts`); a real film should supply its own humanist sans through `fonts.sans`.
  Missing font files are logged and skipped (fallback face).
- The phone is a flat placeholder (no device chrome beyond a body, status time and skeleton bars) — swap the shot's phone group for a real UI rebuild.
- Chat holds ≤ 3 bubbles + 1 question (the pill/cursor timing assumes it); the toss schedule is derived from the window between the
  swing-in and the flood, not from `metaphor.items` (which only labels how many distinct items the art supplies).
- Carousel uses a 2.7-power ease-out (v₀ 238 px/f) instead of the SPEC's quadOut (176 px/f) so the ≥ 220 px/f acceptance can hold.
- `MoBlur`/`HueGlow` use SVG filters and blur — render time is dominated by the halo rings; lower `blur` if renders are slow.
- Hinge 1–4 are locked to beats (R08's own cuts were not); the frames therefore sit 4/18/34/25 f later than R08's.
