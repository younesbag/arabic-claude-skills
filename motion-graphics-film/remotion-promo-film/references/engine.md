# Engine & template — API and workflow

The engine is a neutral instrument kit: it has NO look of its own. Every colour, backdrop, type size, easing, text
entry/exit, camera blur/drift, grain, stepping and transition vocabulary comes from `STYLE` in `src/style.ts`,
which you write from `docs/STYLE.md`. The `Gallery` composition shows every instrument in neutral grey — learn the
motion there, never copy its grey (while `STYLE.name` is `'UNSET'` the Film shows a corner tag and
`tools/render.mjs` refuses to render it).

## Setup
**Project location — one rule.** Default: copy the template into a sub-folder named after the film, inside the
CURRENT folder (`./<film-name>/`). Only if the user explicitly asks to build in the current (empty) folder itself
(e.g. «اجعل هذا المجلد مجلد الفيلم» / "use this folder"), copy the template's CONTENTS into it instead — same
files, no extra nesting. This is the one place that rule lives; every other doc that mentions "where the project
goes" (including `SKILL.md` step 0) points back here instead of restating it.

**Installing the skill itself.** If you received `remotion-promo-film` as a `.zip` (not yet under
`~/.claude/skills/`), extract it first: `python -m zipfile -e <zip> <dest>` — works unmodified on Windows/macOS/
Linux. Avoid Windows' built-in `tar.exe` for this: it mangles non-ASCII file names inside the archive.

```bash
# default — a named sub-folder inside the current folder:
cp -r ~/.claude/skills/remotion-promo-film/template ./<film-name>   # (Windows: C:\Users\<you>\.claude\skills\...)
# only if the user explicitly asked to build in the current (empty) folder instead:
cp -r ~/.claude/skills/remotion-promo-film/template/. .

cd <film-name-or-.>
echo "<absolute path of the skill folder>" > .skill_dir          # pins the bar the reviewer will read
python tools/doctor.py --fill-brief && npm install && npx tsc --noEmit   # --fill-brief fills <SKILL_DIR> in docs/REVIEW_BRIEF.md
node tools/render.mjs out/gallery.mp4 --draft --comp Gallery     # ~6 min: watch every instrument once
python tools/fake_timing.py                                      # placeholder word timings from script/script.json
```
`doctor.py` also checks the voice route (advisory — it WARNs, never blocks READY): when `ELEVENLABS_API_KEY` is
in the environment or `./.env` it makes one FREE call (`GET /v1/user/subscription`, no credits, key never printed)
and reports the characters left vs 4 takes of the script; otherwise it tells you to smoke-test your route yourself.
It also reports whether the provisional route (edge-tts) is installed — nothing is ever auto-installed. `SKILL_DIR`
resolves from env `REMOTION_PROMO_FILM_SKILL_DIR` → `./.skill_dir` → skill folders in/above the project →
`~/.claude/skills`; several different copies → WARN (pin one with `.skill_dir`). If the route is the ElevenLabs MCP
tools, run ONE tiny generation call (or `estimate_only`) right here, before any brief/script work — a wholesale
MCP failure (`references/elevenlabs.md` › Wholesale failure mode) is cheap to discover in minute one and expensive
to discover after the film is built. Full fallback ladder (API key → MCP → attended: ONE question — login/key + cost, or a recording →
provisional stock voice): `references/elevenlabs.md`, `references/voice.md`.

Remotion 4.0.522 pinned (React 19.1, TS 5.9; `@remotion/paths`, `shapes`, `noise`, `motion-blur`, `fonts`,
`layout-utils` at the same version) — don't upgrade mid-project; check any API you copy from newer docs in
`node_modules` first. Composition `Film`, 1920×1080, 60 fps, duration from `grid.ts` (`TOTAL` = last word + 4.2 s;
a no-VO film sets it as N bars of `G`). Also `Gallery` (the instrument catalogue) and `Grammar` (the measured motion
grammar, every primitive once on a 120 BPM grid — `references/grammar.md`).

## Identity vs style
- `src/brand.ts` — facts only: `FPS, W, H, DIR ('rtl'|'ltr'), FONT, FILES` (woff2 in `public/fonts`, each with its
  family), `loadFonts, FONT_PROBES, BRAND_COLORS` (raw, from the product's sources), `LOGO`.
- `src/style.ts` — `Style` = `{name, energy, palette{bg, surface, ink, inkSoft, accent, accent2, onAccent, line,
  dark, onDark}, accentRamp[], backdrops{name: {kind solid|linear|radial|mesh|paper, colors[], angle?, drift?,
  grain?, vignette?, light?}}, type{family, displayFamily?, monoFamily?, rest, key, light, display, title, body,
  caption, lineHeight, tracking, upper?}, motion{enter, exit, move, settle (easing names), enterFrames, exitFrames,
  stagger, overshoot, textEntry, textExit, accentFrames, cameraBlur, drift, breathing, stepped, push?, spring?},
  texture{grain,
  vignette, shadow none|soft|hard|long|paper}, shape{radius, stroke}, transitions[], flashMaxFrames}`. NEUTRAL
  carries the MEASURED motion defaults (enter `snapDrift` 20 f, exit `inCubic`, stagger 3, push 1 %/s, spring HOUSE,
  every transition kind allowed, flashMaxFrames 2 — WHY_BETTER RC2–RC6); `transitions` is the ALLOWED set, not a
  3–5 cap; `push` = the Cam/Rig ambient push in %/s; `spring` = the preset of the 'spring' text entry. `type.
  monoFamily` is an optional third font for code/prompt/terminal text — declare its files in `brand.ts` `FILES` and
  read it with `monoOf(style)` (parallel to `familyOf`, falls back to `type.family`); `FontGate` already waits for
  it. `NEUTRAL` = the Gallery's grey. Components read the style
  through `StyleProvider`/`useStyle()` (`engine/style-context.tsx`, also `useStepped(n?)` — the frame quantised to
  `motion.stepped` — `shadowOf(style, depth)`, `familyOf(style, display?)`).

## Timing (`src/film/grid.ts`)
`ws(line, i)` / `we(line, i)` = frame where word i of a line starts/ends · `ls/le` = line start/end · `words(id)`
· `barF(n)`/`beatF(n)` = music bar/beat frames (`BPM`) · `SHOT = {id: [startFrame, endFrame]}` keyed to words/bars ·
`ENERGY = {id: 1|2|3}` and `HOLDS = {id: true}` (declared reading holds, the end card) feed `tools/export-beats.mjs`.
`G = makeGrid(BPM, FPS, OFFSET_F)` is the beat grid (`G.beatF/eighthF/barF/quantise/anticipate/pulse`); in a no-VO
film it is THE clock: declare every structural hinge with `hinge(id, G.beatF(n), kind)` (tracks/transitions with
`declareTrack`/`declareTransition`) at module top level — `grid.ts` re-exports `declared`, so
`node tools/export-beats.mjs` writes them into `out/beats.json` for `tools/signature.py` (`references/grammar.md` › a5).
Inside a shot: `B = SHOT[id][0]`, local frame `f = useCurrentFrame()`, word time in shot = `ws(...) − B`.

## Instruments
**Maths (`engine/ease.ts`, re-exported by core):** `E` easings (`lin, expo, quint, inOut, inOutS, in, inExpo, back,
whip, snap, sine`) + `ease(name)`, `pr(f, a, b, ease)` progress 0→1, `kf(f, [[frame, value]…], ease)`, `lerp,
clamp, backOut(t, overshoot), rnd(seed), toAr, hasArabic, mix/mixA/alpha(c, a)/contrast`. `mix`/`mixA`/`alpha`/
`contrast` all read any CSS colour format (`#rgb[a]`, `#rrggbb[aa]`, `rgb()/rgba()`, `hsl()/hsla()`, named
`transparent`/`white`/`black`) via `rgbaOf`, including each other's own output — `mix(mix(a, b, t), c, u)` nests
safely. An unparseable colour now THROWS (naming the bad value) instead of silently becoming black or `NaN`.
**Core (`engine/core.tsx`):**
- `KLine {words: KW[], x, y, size, weight, color, gap, accent, enter, hold, align, exitAt, exitDur, entry, exit,
  letters, letterStagger, exitStagger, reflow, shadow, dir, font, lineHeight}` — measured kinetic type with reflow;
  `KW {t, at, size?, weight?, key?, color?, accent?, font?, hold?, glow?, entry?}`; `kw(text, ats, extra, step)`.
  Entries: `rise, mask, pop, slide, fade, stamp, wipe (RTL-safe typewriter), blur, zoom, spring (snap-then-settle on
  style.motion.spring: 17 % of the rise in frame 1, ≈ 15 % overshoot), none`; `kw()` step default 3 f; exits: `up, down,
  fade, mask, scale, blow, none`. `letters` = per-letter for non-Arabic text only (Arabic falls back to words).
  Defaults from `style.motion`; accent ramp → colour on ONE opaque layer. `KLine` reads the frame of the
  `Sequence` it renders in (not an `f` prop): a component re-used in another shot must take that shot's start `B`
  and compute `at = ws(...) − B`, or it types on again (`pitfalls.md` › 58).
- `Cam {keys: CK[], seed, drift, blur, persp, push?, knee?}` — `CK {f, x, y, s, rx?, ry?, rz?, e?}`: look at world
  (x, y) with zoom s; segment easing = the DESTINATION key's `e` (rest-to-rest per segment — for a camera that
  never parks use grammar `<Rig>`); velocity blur with a SOFT knee (σ = 0.175·v²/(v+knee), knee 3 px/f: drifts stay
  sharp, real moves streak; the old hard 3 px/f dead zone is gone) × `style.motion.cameraBlur` and the `blur` prop
  (e.g. 0.3 while a named item is read); `push` = monotonic zoom-in in %/s from the shot's first frame (default
  `style.motion.push ?? 0`); breathing is ±0.3 % (was ±1.4 %); `camAt`, `worldToScreen(keys, f, x, y)`.
- `Backdrop {name?, spec?, t?}` — solid/linear/radial/mesh/paper, always drifting; `t` = the shot's start so a
  backdrop continues across a cut. `Fade`, `Glow`, `Sheen {at, dur, strength, color?}`.
- `Counter {a, b, from, to, x, y, size, font?}` (speed blur), `PillRoll`, `typed(text, f, a, b)`,
  `scrambled(...)`, `Caret {h, blink?, solid?}`, `Cursor {keys: CurKey[], clicks, appear, hideAt, size}` (ripple), `sp(f, at, cfg?)`
  spring, `measure(text, size, weight, family, tracking?)` (after `FontGate`), `bidi(s)`, `MB`.
**Motion grammar (`engine/grammar/`, re-exported by core)** — measured springs (`SPRING`, `springTo`,
`snapSpringTo`), easings (`EG`, `logScale`, `midMove`), velocity-carried cuts (`carryCut`, `PoseLayer`), per-object
optics (`MoBlur`, `focusPull`, `blurFromScale`, `EchoTrail`), beat grid + declarations (`makeGrid`, `hinge`,
`declareTrack`, `declareTransition`), Arabic-safe typing (`TypeLine`, `typeClock`, `KeyCast`), stagger, ambient push,
a velocity-continuous camera (`Rig`, `snapZoom`, `whipZoom`, `peakVelocityPan`), depth planes (`DepthStack`, `Plane`,
`CardWall`), 18 transition kinds (CRT, zoom-iris, light bar, zoom-defocus, flood, shape match, pixel teleport, RGB
glitch, torn/scissors/sheet, roll, 3D swing, scatter, implode-flash, smear, stop-motion, goo), FX (shock ring,
sparks, flare, impact kit, glint, hue glow, atmosphere, confetti, spotlight), glass/goo/lens, physical counters,
paper kit and misc (colour state, conveyor, focus rail, metronome HUD, chapter chrome, homography). API, measured
defaults and sources: `references/grammar.md`; every primitive once: composition `Grammar`.
**Transitions (`engine/transitions.tsx`)** — draw only; the shot owns timing via `pr()`:
`Wipe {p, kind linear|iris|diamond|blinds|clock, angle?, x?, y?, bands?, feather?, children}` · `Push {p, dir?, from,
to, blur?, gap?}` · `ZoomThrough {p, x?, y?, from, to, depth?}` · `ShapeCarry {p, from: Rect, fill, children?, dur?,
land?}` (the next scene lands ON the fill — no flat plate) · `Flash {p, frames, color?, peak?}` (throws if longer
than `flashMaxFrames`) · `matchRect(p, a, b)` for shared elements across a cut.
**Shapes (`engine/shapes.tsx`):** `DrawPath {d, p, stroke?, width?, cap?, fill?}` (constant-speed drawing: duration =
`getLength(d)`/speed) · `MorphPath {a, b, p, fill?, stroke?}` · `Blob {x, y, r, seed, wobble?, speed?, fill?, points?}`
+ `blobPath`, `smoothClosed` · `Particles {n, seed, x, y, w, h, size, color?, drift?, angle?, shape?}` ·
`Grain {amount?, size?, blend?, every?}` · `squash(vy, impact?)` → [sx, sy] · `ShapePath {shape, x, y, fill?,
stroke?, rotate?, scale?}` + `makeCircle/Rect/Triangle/Star/Polygon`. Drawing recipes: `illustration.md`.
**UI scaffolds (`engine/ui.tsx`):** `Card {…, depth?}`, `Btn {label, press, color?, children?}`, `Field {label,
value, a, b, focus}` (typed + caret), `Chip`, `Notice`, `DemoTag` — restyle to the product's REAL tokens.
**Optional devices (`engine/effects.tsx`):** `TexWord` (a giant word filled with a text texture), `OutlineField
{words, g, kick, color?}`, `CarryField`, `SpokenPills` + `pillIdx`, `evolveW`; `textTexture(lines, {color, …})`.

## Film (`src/film/Film.tsx`)
`LIST = [{id, C, tail}]` — later shots paint above earlier ones; `tail` frames keep a shot alive under the next
entry (for carries). The scaffold (`Open` → iris `Wipe` → `Close`) only shows the wiring; replace it with one shot
per beat of `docs/BOARD.md`.

## Commands
```bash
node tools/stills.mjs out/st <frames> 0.5 [--comp Gallery]     # exact frames, seconds each — use constantly
python tools/sheet.py out/st out/st.jpg 5 384                   # contact sheet of those stills
node tools/render.mjs out/draft.mp4 --draft [--from N --to M]   # JPEG/CRF 20 — motion & audio checks only
python tools/energy_probe.py <shot-id>                          # one beat's energy on the motion proxy, ≈ 40 s
node tools/render.mjs out/master_pic.mp4                        # PNG/CRF 12 — the master picture
node tools/export-cues.mjs && python tools/mix.py out/draft.mp4 out/draft_mix.mp4
node tools/export-beats.mjs                                     # out/beats.json (+ grid/hinges/tracks/transitions)
python tools/signature.py out/draft.mp4 --beats out/beats.json --profile no_vo_film   # the motion-signature gate
node tools/grammar-check.mjs                                    # the grammar's measured defaults still hold (≈ 1 s)
node tools/stills.mjs out/g 30,64,100 0.5 --comp Grammar        # the grammar catalogue (render: --comp Grammar)
python tools/contact.py out/draft_mix.mp4 out/c 1               # 1 fps sheets of the whole film — read them all
```
Windows: `PYTHONIOENCODING=utf-8 python …` for Arabic output; bash heredocs break on quotes — write files with the
Write tool; never PowerShell `Get-Content | Set-Content` on Arabic sources. The template's `docs/*.md` files already
exist (copied from the skill) — the Write tool refuses to overwrite a file you haven't read in this session, so
`Read` each template doc once before your first `Write`/`Edit` to it (one refusal per doc otherwise).
