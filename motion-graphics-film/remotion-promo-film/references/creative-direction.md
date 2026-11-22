# Creative direction — choose THIS film's style, write it down as numbers, then build

There is no house look. The engine is a neutral instrument kit; the look of every film comes from a style bible
you write for that film (`docs/STYLE.md` → `src/style.ts`). Quality is fixed (`references/quality-bar.md`,
`references/craft.md`); style is chosen per film. Do this BEFORE writing shots — a film built first and "styled"
later always looks like the template.

## A. Inputs (all from the brief and the product, never from memory)
- Message: what the viewer must understand, believe and do (one sentence each).
- Audience & platform: social feed (sound off, first 2 s decide), landing page, event screen, sales call.
- Brand: logo SVG, colours and fonts read from the live site/CSS (`references/product-truth.md`).
- Assets you really have: a real UI worth showing? product photos? data? nothing but words?
- Constraints: requested style, a reference video (optional → `references/reference-study.md`), length, language.

## B. Choose the style
1. **Requested** ("flat", "like Apple", "editorial", a reference link) → take that family from `styles.md`, adapt
   it to the brand. A reference is imitated in language (rhythm, camera, composition, type behaviour), never assets.
2. **Not requested** → decide; don't ask. Score 2–3 candidate families from `styles.md` on:
   | Question | Pushes toward |
   |---|---|
   | Is there a real UI and is the UI the value? | product-UI, glass/depth |
   | Is the value abstract (a service, a promise, a method)? | kinetic type, flat vector, collage, line-art |
   | Is the proof a number or a comparison? | data story, Swiss/editorial |
   | Brand personality: technical / friendly / premium / loud / warm? | Swiss·isometric / flat·organic / minimal·glass / brutalist·kinetic / collage·retro |
   | Platform energy: feed ad / explainer / brand film? | high / balanced / calm |
   Write the candidates in one paragraph each, pick one, record why in `docs/DECISIONS.md`.
3. **Originality check** (mandatory). Your film must not look like the template Gallery (neutral grey) nor like
   the case study (`case-study.md`, a product-UI film with gradient stages, blur-rise words and camera punches).
   If your family IS the case study's family, change at least three of: palette logic, type system, transition
   vocabulary, camera language, texture — and name three signature moves the case study doesn't have.

## C. The style bible — `docs/STYLE.md` (template in `template/docs/STYLE.md`)
Every field is mandatory and concrete — numbers, hex, px, frames. "Modern and clean" is not a style.
1. **Concept** — one sentence a designer could draw from ("paper cut-outs pushed across a sunlit desk").
2. **Family** (from `styles.md`) + 3 adjectives + 3 anti-adjectives (what it must never feel like).
3. **Palette roles** (hex, from the brand): bg, surface, ink, inkSoft, accent, accent2, onAccent, line, dark,
   onDark — with the measured contrast of text on its backgrounds (body ≥ 4.5:1, ≥ 60 px ≥ 3:1).
4. **Type** — families (Arabic + Latin, licence), weights (rest / key / light), scale at 1080p (display, title,
   body, caption px), line-height (Arabic ≥ 1.3), tracking, case, max words per screen.
5. **Shape & depth** — geometry (geometric / organic / hand-cut), radius, stroke width, depth model (flat / soft
   shadow / long shadow / paper / glass / 3D), texture (grain amount, paper, halftone, none). Drawn styles also
   fix their construction system here (grid unit, tone model, proportions — `illustration.md` › 1).
6. **Motion signature** — the numbers every shot obeys: enter / exit frames @60, easing names (front-loaded by
   default: `snapDrift`), spring preset + overshoot %, stagger frames (2–3), text entry & exit kind, accent ramp (or
   none), camera (locked / drifting / continuous rig; velocity blur on/off), stepped (1 smooth, 2 "on twos", 3), the
   push rate through holds (%/s), and for a no-VO film the BPM and which hinges lock to the grid (`grammar.md`).
7. **Transition vocabulary** — the kinds this film ALLOWS (no count cap; `style.transitions`, default all of
   `ALL_TRANSITIONS` — the classic `cut, match, carry, whip, wipe, iris, push, zoom, morph, flash, blinds, clock` plus
   the measured library in `grammar.md` › a11) and WHEN each is used — every boundary designed, a new kind per beat
   is fine. Flash allowance in frames (default 2): flashes are 1–2 f punctuation, ≤ 3 per film, only on hinges.
8. **Energy profile** — calm / balanced / high (targets in `quality-bar.md`) and the curve over the beats.
9. **Sound palette** — music (tempo, instrumentation, or none), SFX families that match the materials (paper,
   glass, plastic, digital, organic), mix intent.
10. **Signature moves** — three devices only this film has (e.g. "every key noun is stamped", "the list folds like
    paper", "a scanner line reveals each proof").
11. **Do / Don't** — 5 each, specific to this film.
Then transcribe it into `src/style.ts` (the engine reads everything from there) and set `ENERGY`/`HOLDS` in
`src/film/grid.ts`.

## D. The board — `docs/BOARD.md` (template in `template/docs/BOARD.md`)
One row per beat: span (words → later the voice), message, **what we see** (an action, never "text on a
background" unless the style is kinetic type), primary action, secondary motion, camera, transition in / out,
energy 1–3, hold?, SFX, truth source. Rules:
- Every beat has an action (something changes state), a secondary motion and a planned exit.
- Adjacent beats differ in at least two of: scale, layout axis, colour role, camera — or match deliberately.
- Transitions come from the vocabulary; no kind on more than half the boundaries unless the style says so
  (e.g. Swiss/editorial: hard cuts on beats).
- The hook (first 5 s) changes the visual idea at the profile's rate (`craft.md` › Rhythm).
- The CTA beat: the product's exact CTA + URL/logo, fully visible ≥ 4 s.

## E. Style frames (internal gate — no user approval)
Build each beat's hero pose as a static layout first. Render one still per beat at its hero frame
(`node tools/stills.mjs out/board <frames> 0.5`) and a sheet (`python tools/sheet.py out/board out/board.jpg`).
Critique it with the quality bar's composition, typography, colour and style-coherence anchors: every frame
must work as a poster in the chosen style, and the set must look like ONE film. Fix, then animate.

## F. Motion test (internal gate)
Animate the hook (first 5–8 s) completely before anything else. Render that range as a draft
(`--from/--to`), look at a 10 fps contact sheet, run `python tools/motion.py <draft> --profile <energy>`. Lock
the motion signature here (durations, easing, stagger, camera, transitions) — then build the remaining beats to it.
