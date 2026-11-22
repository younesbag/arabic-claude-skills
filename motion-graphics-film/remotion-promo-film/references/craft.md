# Craft invariants — what makes ANY style read as professional

These hold in every family (`styles.md`); only the style bible's numbers change. Each rule exists because a film
that broke it was marked down by an independent reviewer. Frames are at 60 fps.

## 1. Time and sync
- **No voice-over → the music is the clock.** Pick the BPM (and the track or a click) at the board stage; every
  structural hinge — cut, drop, state change, landing — sits within ±1 f of a beat (`hinge()` on `G`, checked by
  `tools/signature.py`); micro-animation stays physical and free (the references lock only 3–5 hinges tightly);
  moves that must PEAK on a hit start `G.anticipate(n)` (≈ 4 f early); length = N bars. Measured: R02/R03 motion
  peaks 2.0–2.1× chance on the beat; ours 0.4–1.4× (`references/grammar.md` › a5).
- With a voice-over, the narration drives the edit. A word, object or action that echoes a spoken word lands 2–8 f BEFORE that
  word's onset (`at = ws(line, i) − B − 6`); an action the voice names happens on or just before the word.
- Every spoken item that carries meaning (noun, verb, number, name) gets a visual event: an entry, a transform, a
  highlight, a cut. Plan them on the board; target ≥ 1 visual event per 1.2 s of narration.
- Hard cuts land in a voice pause (≥ 80 ms), on a word onset, or on a music bar/beat. A "hard cut" is an
  instantaneous change of scene; carries, wipes, pushes and element entries are not cuts. "Inside a word" is
  measured on the dry voice's acoustic onset/offset ± 60 ms — ASR word bounds swallow comma/full-stop pauses and
  start 40–80 ms late, so run `tools/cuts.py --dry <take.wav>`, which classifies each cut on the dry take's
  envelope. A hard cut truly mid-word must be carried by continuous motion (carry/match) and noted on the board.
- Reading holds: a line that appears at once stays fully legible ≥ 0.4 s + 0.25 s per word (Arabic 0.3 s per
  word); a line built word by word on the voice keeps every word visible ≥ 0.25 s and the whole line ≥ 0.6 s after
  its last word lands (tolerance: short by ≤ 0.15 s is a minor, not a major). The CTA/end card is fully visible
  ≥ 4 s, and it names the product legibly (logo/name at ≥ title size, or spoken in the narration).
- Timing is derived, never typed: `ws/we/ls/le` (spoken words) and `barF/beatF` (music) in `src/film/grid.ts`. A new
  voice take re-times the whole film by itself.

## 2. Movement
- No linear motion except continuous drifts, scrolls, marquees and rotations. **Entries are front-loaded**: most
  of the travel in the first 2–6 frames, then a drift or a spring settle (`E.snapDrift` — 40 % by 10 % of the time;
  arrivals on `SPRING.HOUSE/SNAP`, 10–19 % overshoot; `snapSpringTo` for a snap that starts moving). Exits
  accelerate (ease-in). In-out (velocity 0 at both ends) is the EXCEPTION — a deliberate stop — not the default
  shape of a move: the references restart from rest 0.2–0.8× per 10 s, our in-out films 4.7–5.1×.
- Duration guide, measured from the references (then × the style: calm 1.5–2, high 0.6–0.8): time-to-peak 2–6 f,
  settle 12–27 f; small UI/text entries 16–24 f with most of it drift; large moves 18–36 f; camera moves never
  park (`<Rig>`: velocity-continuous keys); snaps 4–10 f with blur.
- Stagger grouped items 2–3 f (words 2.5, bars 2.2, icons 2, list rows 5), in reading order (right→left in RTL).
- Overlap: the next element starts before the previous one settles; strictly sequential "one then the next" reads
  as a slideshow.
- Arcs: anything travelling more than a third of the frame follows a curve.
- Consistent physics: same-sized objects move with the same timing and the same spring preset.
- Continuity across cuts: the outgoing shot accelerates out and the incoming one enters MOVING in the same
  direction at the same speed (`carryCut`) — never cut between two parked frames.
- Holds PUSH, they don't wobble: a directional push through every hold (`ambientPush` / `Cam push`: cards
  3.7–4 %/s, end card 0.75–1 %/s) or an accelerating lean into the next cut (`leanIn`) — a breathing sine reads as
  floating. The focal element stays sharp; the end card keeps pushing and carries one secondary event.
- Blur what moves: per-object velocity blur (`<MoBlur>`/`<PoseLayer>`, 180° shutter, no dead zone) in any smooth
  style, focus pulls that land sharp ON the beat, a permanently soft back plane; the camera's own blur uses a soft
  knee so drifts stay sharp. Apply drift/push to both the current and the previous frame (else holds go soft).
  Target: blur on 15–20 % of frames, fast÷slow sharpness ≤ 0.6. Stepped styles use no blur.
- Named items stay legible: reduce blur (× 0.3) while a spoken item is on screen, and have it in place 3–4 f
  before any camera punch lands on it.

## 3. Composition
- One focal point per moment (two at most); the eye path follows the reading direction.
- Safe margins: all text ≥ 5 % from every edge (54 px at 1080p), ≥ 70 px at the peak of any camera push —
  compute extremes in world coordinates (`measure()` + layout, `screen = 960 + (worldX − camX) × s`); never eyeball.
- Scale contrast: the hero element ≥ 3× the size of secondary elements.
- Depth: most shots have ≥ 3 planes (soft back plane, sharp hero, FX/foreground — `DepthStack`); even flat
  styles layer.
- Adjacent shots differ in at least two of scale, layout axis, colour role and camera — or match on purpose.
- Negative space is a decision you can state, not leftover emptiness.
- Nothing collides: no text over text, no element sliding under a header, no label clipped by a card or a panel.
  A crop is a defect when focal text (or any text ≥ 48 px) is cut mid-word or hidden for ≥ 6 frames — inside
  transitions too; a deliberate macro crop of UI texture is not.

## 4. Typography
- Live text only (crisp at any camera scale, animatable, correct shaping).
- Minimum sizes as seen on screen at 1080p (after camera scale): body/captions 34 px (Arabic 36); proof UI text
  ≥ 30 px only in a macro; headlines 96–180 px; hero words 220–400 px.
- ≤ 7 words on screen per narrated caption (≤ 12 in an editorial reading hold).
- Hierarchy by weight or colour on the key word; a line all at the heaviest weight reads as shouting.
- Arabic: never split words into letters; never letter-space Arabic (breaks the joins); isolate Latin runs with
  `bidi()`; choose numerals deliberately (Eastern Arabic in Arabic UI unless the product uses Western); line-height
  ≥ 1.3; measure text only after the fonts load (`FontGate`).
- Colour changes on a word settle on ONE opaque layer (a two-layer crossfade dips the ink and flickers).
- Contrast: body ≥ 4.5:1, text ≥ 60 px ≥ 3:1, measured on the real background (render a pixel and read it —
  computed-style parsing is fooled by `oklab()`/alpha). Contrast wins over the brand accent: a light brand colour
  that fails as text becomes a fill behind the text, an underline, or a darker shade of itself.

## 5. Colour, light and texture
- ≤ 5 colour roles plus neutrals; the accent marks the most important thing in each frame, nothing else.
- Large gradients get grain (2–6 %) or they band in H.264.
- One light direction for shadows and highlights across the film.
- Texture (grain, paper, halftone) is part of the style or absent — not sprinkled on some shots.

## 6. Transitions and continuity
- Every boundary is designed: carry (an object becomes the next scene), match (shape/position/colour continuity),
  cut on a beat or pause, whip, wipe, zoom-through, morph, push — and the measured library (CRT collapse/open,
  zoom-iris, light bar, zoom-defocus, colour flood, shape match, pixel teleport, RGB glitch, torn/scissors/sheet,
  roll match, 3D swing, scatter-assemble, implode-flash, vertical smear, goo — `grammar.md` › a11). No count cap: a
  new kind per beat is fine (R07 ≥ 12 kinds in 20 s, R03 7 in 15 s). Flashes are punctuation: 1–2 f, ≤ 3 per film,
  only on structural hinges.
- The cut lands on a finished frame: the next scene's content arrives WITH the transition. Background-only frames
  between two stations read as a blink; a fill that ends as a flat colour plate reads as a dropped frame — fade
  the next scene in ON the fill during its last ~7 frames.
- No empty, uniform or black frames inside the film except declared flashes (≤ `flashMaxFrames`). "Background-only"
  = nothing but the ground and faint fields (< 1.5:1 contrast against it); a run of ≥ 6 such frames reads as a
  dropped frame even when a tool passes it (a textured or coloured ground raises its pixel variance) — check the
  last and first frames of every transition by eye.
- Don't use the same transition three times in a row unless it is the style's rule.
- A move out of a shot needs time to register: a dive/zoom compressed into the last 6 frames is invisible; give it
  ~½ s with an ease-in.

## 7. Rhythm and energy
- **Plan this at the board stage, not after motion is built.** Every beat needs a visible STORY ACTION at least
  every ~1.4 s, at a size the 160×90 proxy (`tools/motion.py`'s downscaled frame) actually registers — small type
  entries appearing on an otherwise flat ground don't move enough pixels to count, even when they're legible at
  1080p. A beat under its energy floor is fixed with a story action (a line trembling as it's read, a page
  pushing, prompt text streaming in) — never with decoration added just to move a number (`quality-bar.md` ›
  Energy has the exact floors per profile). A PERMANENT atmosphere plane (dot grid, drifting nebula, embers —
  `Atmosphere`) is not decoration: it is the back plane of the depth stack, present all film long.
- Pixels moved are not the whole story: `tools/signature.py` measures HOW they move (time-to-peak, front-loaded
  bursts, restarts / 10 s, overshoot, stagger, beat lock, blur ratio) against the references (`grammar.md` › a17).
- **What registers on the proxy — measured** (beat mean of `tools/motion.py`; floors: high 1.2 · balanced 0.8 ·
  calm 0.4). Order-of-magnitude guide for the board, from two cold tests (a dark terminal-style film and a light
  text-on-paper editorial film):

  | Device (as the beat's main action) | Beat mean |
  |---|---|
  | Type entries only on a flat ground (52–88 px words, rise/mask/typewriter), dark or light ground | 0.13–0.66 (text-on-paper: 0.26–0.28) |
  | A full-frame ambient field behind a veil (glyph rain, particles) — even at full strength | ≈ 0.3 |
  | A static end card with grain and a live ambient field | ≈ 0.3 |
  | A camera pull-back / push on the focal object while the line is spoken | ≈ 1.0 |
  | A row/panel close-up that travels along a connector into the next panel; a list ↔ rail re-layout | 1.1–1.25 |
  | Large area changes: a lean-in dive onto the proof word, a page push, bands lighting across the frame | 1.5–1.8 |

  So a beat whose "action" is only words appearing will sit near 0.3 whatever the type size — plan a camera move,
  a re-layout or a large-area state change for it on the board, not after the drafts fail. Check a doubtful beat
  in ~40 s instead of a 10-minute draft: `python tools/energy_probe.py <shot-id>` (renders just that range as a
  draft and measures it with the same proxy; a DOM-heavy 2 s range rendered in 36 s).
- Frame 0 already means something (no fade up from black onto nothing).
- The hook (0–5 s) changes the visual idea at least every 1.0 s (high), 1.5 s (balanced) or 2 s (calm). A
  "visual idea change" = a new element or word group entering, a state change of the focal object, a camera move of
  ≥ 15 % scale or ≥ ¼ frame, or a transition. A word-by-word build of one line counts once per phrase, not per word.
- The energy follows the story: build into the turn or solution, peak at the payoff, settle calmly for the CTA.
- After 2–3 fast beats give one breath (a hold with micro-motion); relentless speed flattens everything.
- No segment longer than 1.5 s (calm: 2.5 s) without a visible change, except declared reading holds.
- Energy comes from meaning (the beat's action), never from decoration added to raise a metric.

## 8. Sound and picture
- One visual cause → one sound; SFX materials match the style (paper, glass, plastic, digital, organic).
- Music accents meet cuts and hits; the score is cut on bars; the last bar resolves under the end-card hold.
- No transient on a key word's first consonant (move 50–80 ms, cut tails); no click under the spoken CTA.

## 9. Truth in pixels
- Real UI, real data, real names, or clearly labelled demo data. No invented screens, features, metrics,
  testimonials, logos or claims; never imply the product does work it doesn't.

## 10. Technical finish
- Deterministic frame math only (`useCurrentFrame`; no CSS animations, timers, `Math.random`, independent GSAP clocks).
- Master from PNG frames at CRF 12; judge sharpness only on PNG renders; lines ≥ 2 px (hairlines shimmer).
- Any timing change after a render makes that render stale — re-render before judging.
