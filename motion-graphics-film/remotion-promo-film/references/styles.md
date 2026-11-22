# Style catalogue — families of motion graphics and how to build each one in code

Pick ONE family as the base for a film (`creative-direction.md` › B), adapt it to the brand, borrow at most one
device from another family (with a reason in `docs/STYLE.md`). The numbers are starting values for the motion
signature at 60 fps; tune them in the motion test, then keep them constant across the film.
Instruments named here live in `template/src/engine/` (`references/engine.md`); nothing here is a default.

| Family | Energy | Best when |
|---|---|---|
| 1 Kinetic typography | high | the message is a claim/manifesto; no visuals worth showing |
| 2 Swiss / editorial grid | balanced | B2B, finance, research; authority through order |
| 3 Flat vector explainer | balanced | services, apps, how-it-works; friendly, clear |
| 4 Editorial collage / paper | balanced–calm | ideas, culture, thought leadership; wit and texture |
| 5 Product-UI launch | high–balanced | software whose real interface IS the value |
| 6 Glass / depth / soft 3D | balanced–calm | premium tech, AI, fintech |
| 7 Isometric / 2.5D systems | balanced | platforms, pipelines, operations |
| 8 Data story / infographic | balanced–calm | the proof is a number or a comparison |
| 9 Brutalist / high-contrast tech | high | dev tools, bold youth brands |
| 10 Line-art / blueprint / hand-drawn | calm–balanced | engineering, education, "how it works" |
| 11 Organic / liquid gradients | calm | wellness, creative, abstract promises |
| 12 Retro print / risograph | balanced | culture, food, events, warm brands |
| 13 Minimal premium | calm | high-end services, real estate, luxury |

---

## 1 Kinetic typography — the words are the picture
- **Look:** 1–2 families, strong weight contrast (key word 800–900, rest 400–500), full-frame type, 2–3 colours,
  flat or one gradient backdrop. Arabic: Tajawal / Cairo / Readex Pro / Alexandria heavy; Latin: Inter Tight,
  Archivo, Anton.
- **Motion:** words land on their spoken onset (lead 2–6 f); snaps 6–10 f `expo`; exits 6–8 f `in`; stagger 2–4 f;
  camera punches +15–30 % in 6 f on key words (velocity blur on, ×0.3 while the word is read); lines reflow as
  words arrive; scale jumps between lines ×1.5–3.
- **Transitions:** cut on beat · zoom through a letter's counter · the next scene inside the letters (type as
  mask) · whip.
- **Devices:** giant word filled with a texture of related words (`TexWord`); stacking lines that collide and
  re-set; emphasis by weight/colour, never by underline clip-art.
- **Build:** `KLine` (entry `mask` / `stamp` / `pop`; `letters` for Latin only), `Cam` punches, `TexWord`,
  `OutlineField`, `Wipe`.
- **Fails when:** > 7 words on screen, holds shorter than 0.4 s + 0.3 s/word, every line the same size, letters
  split in Arabic, decoration replacing meaning.

## 2 Swiss / editorial grid — authority through order
- **Look:** off-white or black ground, ink + ONE signal colour; neo-grotesk (Latin: Inter, IBM Plex Sans, Space
  Grotesk; Arabic: IBM Plex Sans Arabic, Noto Kufi Arabic); a visible 12-column grid, rules 2–4 px, big index
  numerals (01 / 02 / 03), no shadows, no gradients.
- **Motion:** enter 12–18 f `quint`, exit 8–10 f, stagger 3–5 f, overshoot 0; rules draw on (`DrawPath`); blocks
  move in grid increments; camera locked — reframing happens by cuts; velocity blur off.
- **Transitions:** hard cut on the beat · blinds / linear wipe along the grid · match on a rule or column.
- **Devices:** numbers counting inside grid cells, text columns sliding, a rule that crosses the frame and becomes
  the next layout's axis.
- **Build:** `KLine` entry `mask`/`wipe`, `DrawPath`, `Wipe` (`linear`, `blinds`), `Counter`; `motion.cameraBlur 0`.
- **Fails when:** type is timid, the grid is inconsistent, grey-on-grey contrast, too many rules.

## 3 Flat vector explainer — friendly shapes carry a problem → solution
- **Look:** 4–6 flat colours (subtle gradients at most), rounded geometric shapes, radius 24–48, strokes none or
  uniform 6–8 px, solid soft shadows (15–20 % black, offset), objects/icons or faceless geometric characters.
  Arabic: Baloo Bhaijaan 2, Rubik, Readex Pro; Latin: Nunito, Poppins.
- **Motion:** pose-to-pose with springs (`sp`, damping 12–14, stiffness 120–180 → overshoot 8–15 %); anticipation
  3–4 f before big moves; squash & stretch 10–20 % on impacts (`squash`); stagger 3–5 f; camera locked or slow push.
- **Transitions:** shape morph (`MorphPath`) · a shape grows to become the next background (`ShapeCarry`) · iris
  · match on shape.
- **Devices:** an object transforms into the next idea (invoice → envelope → coin); icons pop in a row; a character
  performs one clear action per beat. Build characters from primitives with pivots at the joints
  (`transform-origin`) — head, torso, limbs as capsules; keep one proportion system.
- **Build:** `@remotion/shapes` wrappers, `MorphPath`, `DrawPath`, `sp`, `squash`, `Particles` (confetti only if
  earned).
- **Fails when:** clip-art mix of stroke widths and styles, too much detail, linear lifeless motion, broken
  proportions, characters that act without a story reason.

## 4 Editorial collage / paper cut-out — tactile, witty, magazine
- **Look:** paper textures, cut-out shapes (or licensed/owned photos) with white borders or torn edges, halftone,
  bold serif or display type (Latin: DM Serif Display, Fraunces; Arabic: Lalezar, Reem Kufi, Amiri), 3–4 muted
  colours + 1 loud; paper shadows (offset 6–12 px, blur 8–16 px, 25–35 % black).
- **Motion:** stepped on twos or threes (`useStepped(2|3)`); pieces slide in with ±2–6° rotation; seeded jitter
  ±1–2 px/° per step; overlaps and stacking; nothing glides perfectly.
- **Transitions:** a paper piece slides over the frame and becomes the next ground · push · torn/cut mask reveal.
- **Devices:** stamps, tape, labels, a cut-out travelling across layers, hand-placed arrows.
- **Build:** `useStepped`, `Grain` (0.08–0.15), `texture.shadow 'paper'`, `rnd` jitter, `Push`, `Wipe`.
- **Fails when:** "paper" is just a flat colour with a shadow, motion is too smooth (breaks the stop-motion read),
  clutter, unlicensed imagery.

## 5 Product-UI launch — the real interface is the hero
- **Look:** the product's real UI tokens rebuilt as live layers (never stretched screenshots); backgrounds derived
  from the brand; captions as kinetic type.
- **Motion:** camera push, macro on the caret → pull-back before the result, punches on named items, whips
  between stations (the next station rides in WITH the whip), real cursor with click + ripple, typed inputs,
  results streaming.
- **Transitions:** carry (a UI element grows into the next scene) · dive into an element · whip · match on a UI
  element.
- **Build:** `Cam`, `Cursor`, `Field`/`typed`/`Caret`, `Card`/`Btn` (restyled to the real tokens), `KLine`,
  `ShapeCarry`, `ZoomThrough`.
- **Fails when:** invented screens or numbers, UI too small to read (zoom instead of shrinking), screenshot
  slideshow with zooms, a cursor that teleports.
- The case study (`case-study.md`) is in this family. Do not reuse its gradient stages, accent ramps or devices —
  derive everything from YOUR product's UI (creative-direction › originality check).

## 6 Glass / depth / soft 3D — premium, layered, lit
- **Look:** deep or very light ground, frosted panels (pre-blurred layers or `backdrop-filter`, 20–40 px), soft
  glows, gradients WITH grain (0.04–0.06, else banding), 3 depth planes. Arabic: Alexandria, Readex Pro, IBM Plex
  Sans Arabic; Latin: Inter, Manrope.
- **Motion:** enter 18–30 f `inOutS`; slow dolly/orbit (`Cam` rx/ry ≤ 12°, persp 1800–2400); parallax speeds ×0.4
  / ×1 / ×1.6 across the planes; light sweeps (`Sheen`); panels float (±6 px, 3–5 s period).
- **Transitions:** push through a panel (`ZoomThrough`) · light bloom · glass wipe.
- **Build:** `Cam` with `persp`, layered scale for z, `Glow`, `Sheen`, `Grain`; `@remotion/three` only if a real
  3D object is essential (install at 4.0.522 with a compatible `three`, check the docs first).
- **Fails when:** banding, everything blurred (no crisp focal point), muddy contrast, very slow renders from
  stacked blur (pre-blur static layers).

## 7 Isometric / 2.5D systems — a process as a small world
- **Look:** 30° isometric projection, simple blocks with 3 shades per colour (top +10 % L, left 0, right −12 % L),
  small icons, clean labels.
- **Motion:** blocks rise (scaleY 0→1, 14–20 f `back`), items travel along paths at constant speed
  (`getPointAtLength`), connections draw on, stages light up in sequence, camera pans across ONE continuous world.
- **Transitions:** pan to the next area of the same world · zoom into a block.
- **Build:** SVG with a precomputed iso projection (or CSS `rotateX(60deg) rotateZ(45deg)` on a plane), `DrawPath`,
  `Particles` along paths.
- **Fails when:** mixed angles, a cluttered world, labels unreadable at the framing used.

## 8 Data story / infographic — the number made visible
- **Look:** calm ground, one chart system, one highlight colour, huge numerals, annotations, the source line on
  screen (caption size).
- **Motion:** build order axes (12 f) → data (bars 18–30 f `quint`, stagger 3 f; lines draw at constant speed
  30–60 f) → highlight → annotation; counters ease out over 30–60 f; camera zooms to the highlight (24–36 f).
- **Transitions:** a data mark becomes the next scene · chart-type morph.
- **Build:** `Counter`, `DrawPath`, scaled rects, `MorphPath`. Every number sourced (`docs/SCRIPT.md`).
- **Fails when:** too many data points, unsourced or rounded-up numbers, reading holds too short, 3D pie charts.

## 9 Brutalist / high-contrast tech — raw and loud
- **Look:** black/white + one acid colour, heavy grotesk or Kufi (Arabic: Noto Kufi Arabic Black, Cairo Black),
  mono for code (Latin: IBM Plex Mono, JetBrains Mono), raw borders, giant type cropped by the frame (the word
  must stay readable), terminal elements, noise.
- **Motion:** snaps 2–6 f, stepped or unsmoothed; stagger 1–2 f; glitch slices 1–3 f; marquees at constant speed.
- **Transitions:** hard cut · declared flash (≤ 2 f, `flashMaxFrames 2`) · glitch slice · blinds.
- **Build:** `KLine` entry `stamp`/`none`, `Flash`, `Wipe blinds`, `typed`, `useStepped`.
- **Fails when:** unreadable (too fast, too cropped), random chaos without a system, more than 3 flashes per
  second (photosensitivity — never exceed).

## 10 Line-art / blueprint / hand-drawn — ideas being drawn
- **Look:** uniform strokes ≥ 3 px on paper or blueprint navy, minimal fills, technical or handwritten labels
  (Arabic: Aref Ruqaa, Reem Kufi; Latin: Caveat, Kalam), grid paper.
- **Motion:** strokes draw at CONSTANT speed (25–45 px/f → duration = length / speed, `getLength`); fills flood
  10–16 f after the stroke closes; arrows draw; the camera slides along the drawing.
- **Transitions:** the line continues into the next scene · sketch → solid fill.
- **Build:** `DrawPath`, `MorphPath`, `Grain` (paper), `Cam` slides.
- **Fails when:** every line draws at once (no hierarchy), uneven drawing speed, hairlines that shimmer in H.264.

## 11 Organic / liquid gradients — soft and emotional
- **Look:** mesh gradients, blobs, soft light, rounded type (Arabic: Baloo Bhaijaan 2, El Messiri, Readex Pro),
  grain 0.05–0.08.
- **Motion:** slow morphs 60–180 f; blob noise speed 0.002–0.006/f; text blur-in 20–30 f; elastic but slow.
- **Transitions:** a blob covers the frame and becomes the next ground · blur dissolve.
- **Build:** `Blob`, `MorphPath`, `Backdrop` mesh, `Grain`, `KLine` entry `blur`.
- **Fails when:** banding, no crisp focal element, screensaver motion with no meaning, too slow to feel alive.

## 12 Retro print / risograph — warm, textured
- **Look:** 2–3 spot colours, misregistration (plates offset 4–10 px), halftone dots, paper grain, bold condensed
  or rounded display type (Arabic: Lalezar, Rakkas, Marhey; Latin: Bungee, Shrikhand).
- **Motion:** plates drift then lock into register (12–20 f); stepped on twos; `back` overshoot 10–20 %; stamping
  entries; slight rotation wobble.
- **Transitions:** colour-plate slide · halftone wipe.
- **Build:** two offset copies with `mix-blend-mode: multiply`, an SVG halftone pattern as mask, `Grain`,
  `useStepped`.
- **Fails when:** textures kill legibility, off-palette colours creep in.

## 13 Minimal premium — restraint, space, slowness
- **Look:** generous negative space, one accent, light sans or refined serif (Arabic: Amiri, Noto Naskh Arabic, El
  Messiri, IBM Plex Sans Arabic Light; Latin: Cormorant, Fraunces), lines ≥ 2 px, subtle gradients with grain.
- **Motion:** enter 24–40 f `inOutS`, exits 18–24 f, stagger 6–10 f; camera drift 2–5 px/s; Latin letter-spacing
  opening 0.2 em → 0.05 em over ~60 f (NEVER track Arabic — it breaks the joins; use opacity/weight/blur instead).
- **Transitions:** slow mask · 20–30 f crossfade · match on a line · light sweep.
- **Build:** `KLine` entry `mask`/`fade`/`blur` with long durations, `DrawPath`, `Sheen`, `Backdrop` + `Grain`.
- **Fails when:** slow becomes dead (no progression per beat), thin small text unreadable on phones, too dark.

---

## Build notes that apply to every family
- **Drawn art:** illustrative families (3, 4, 7, 10, 12) draw their objects, characters, iso blocks and textures
  as SVG with one construction system — method and rigs in `references/illustration.md`.
- **Fonts:** only licensed families (Google Fonts are OFL). Prefer local woff2 files in `public/fonts` loaded with
  `@remotion/fonts` (deterministic renders); list every weight you use in `src/brand.ts` and a probe string per
  script in `FONT_PROBES`. Get woff2 URLs from the Google Fonts CSS API (request
  `https://fonts.googleapis.com/css2?family=<Family>:wght@400;700&display=swap` with a browser User-Agent, then
  download the listed files). Arabic needs its Arabic subset file.
- **Images / Lottie / icons:** only assets the user owns or that are licensed for commercial use (record the licence
  in `docs/SOURCES.md`). `lucide-react` icons are ISC-licensed.
- **3D:** CSS 3D (perspective + rotateX/Y) covers most 2.5D needs; true 3D via `@remotion/three` costs render time.
- **Photosensitivity:** no more than 3 flashes per second, no large saturated-red flashes.
- **Combining:** one base family; at most one borrowed device, stated in `docs/STYLE.md`. Two families at equal
  weight read as indecision.
