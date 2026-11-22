# The quality bar

"Professional" and "premium" are not checkable. This file replaces them with a written standard in two layers:

1. **The craft floor (measured, pass/fail)** — `scripts/audit.mjs` decides it; no opinion involved.
2. **The wow ceiling (scored by independent critics)** — calibrated against award-level sites
   (`wow/catalog-libs.md` §0: Awwwards Site/Month/Day winners 2024–26) and the user's own references, never against
   the page you are building or a single house style.

A page that clears only the floor reads as "competent but template" — that verdict was given to a real page that
passed every measured gate. The ship bar is the ceiling, not the floor.

## 1. The craft floor — every item is a measurement (audit.mjs at 360×740, 390×844, 768×1024, 1280×800, 1440×900)
| # | Gate | Pass condition |
|---|---|---|
| F1 | Horizontal overflow | `scrollWidth` = viewport width at every size (and nothing wider at 320–1920) |
| F2 | Primary CTA above the fold | CTA bottom edge ≤ viewport height on 360×640 and every audited size |
| F3 | One `<h1>` | exactly one; ≤ 3 lines on mobile |
| F4 | Fonts actually rendered | every display/text face in DESIGN.md appears in `CSS.getPlatformFontsForNode` — no silent fallback |
| F5 | Type scale | ≤ 5 text sizes + display steps; no half-pixel sizes |
| F6 | Arabic line-height | headings ≥ 1.35 (Kufi ≥ 1.4), body ≥ 1.85 |
| F7 | Reading measure | no line > 95 characters; target ≤ 80 |
| F8 | Contrast | zero failures, measured on real pixels (body ≥ 4.5:1, large text ≥ 3:1), including text over images/video on the poster AND a mid-loop frame |
| F9 | Touch targets | none < 24 px; ≥ 44 px preferred on mobile |
| F10 | Obstruction | no control covered by another element |
| F11 | Layout stability | CLS ≤ 0.1 during load and a full scroll (aim ≤ 0.03) |
| F12 | Errors | zero uncaught errors |
| F13 | Reduced motion | `prefers-reduced-motion: reduce` leaves no text or content invisible |
| F14 | Business integrity | checkout, forms, analytics events, links, ids, anchors unchanged (7-verification §2) |
| F15 | Media honesty | no generated image/video poses as documentary proof; counts in media match counts in copy |

## 2. What the ceiling looks like — seven properties, abstracted so they transfer to any business
1. **One idea owns the page.** It comes from the business's name, mechanism, transformation or artefact, and it
   reappears at every scale (hero, section openers, progress, closing section). Illustration (fictional, for the
   reasoning only — do not reuse): a roastery named after roasting draws a live roast curve in the hero, its section
   openers are roast-level swatches, and the close shows the finished cup.
2. **The design language is the product's own.** If the product has an app or brand system, the landing reuses its
   tokens and fonts, so promise and product feel like one object.
3. **The hero is a stage, not a picture.** The signature object or footage owns ≈ 40–60% of the first screen, the
   headline is dominant, the CTA is unmissable.
4. **Motion tells the story once, fast, then rests.** ≈ 2.5 s from empty to complete; only the climax moves with
   weight; a finite idle hint (≤ 8 cycles), then stillness. Plays when seen.
5. **Real proof everywhere it exists.** Real photos, screenshots, videos, samples, the owner's name and face — framed
   consistently. No fake UI built from divs, no invented testimonials.
6. **Rhythm and variety.** Surfaces alternate; ≤ 4 deep "sheet" sections and never two in a row; no layout family
   repeated; a different motion moment in most sections; one primary CTA visible per screen.
7. **Zero craft defects** — the floor above, at every size.

## 3. Scored rubric (critic panel; each 1–10; ship bar: hero ≥ 8.5, page average ≥ 8, dimension 11 ≥ 8, no dimension < 6 — dimension 7 may be "asset-blocked", see below)
| # | Dimension | 10 looks like | 5 looks like |
|---|---|---|---|
| 1 | Concept ownership | You could not swap the business name — the idea only makes sense for this business | A nice page that would fit any startup |
| 2 | Hero presence | Signature object/footage is a stage (≈40–60% of first screen), headline dominant, CTA unmissable | Small illustration beside text; headline and visual compete |
| 3 | Motion storytelling | The animation explains the product in < 3 s; climax is clear; it plays when seen; one CTA interaction extends it | Generic fade-ups; animation spent before anyone sees it |
| 4 | Design-language coherence | Every colour/size/radius/shadow from tokens; signature pattern recurs with meaning (openers, progress, close) | Several styles; random radii; decorative gradients |
| 5 | Typography | ≤ 5 sizes + display steps; correct script (Arabic/Latin) faces actually rendered; balanced headings; no orphans | Many sizes; fallback fonts; ragged headlines |
| 6 | Composition & rhythm | No layout family repeated; tension between dense and airy; deep sections ≤ 4 | Same card grid on every section |
| 7 | Proof & assets | Real artefacts in nearly every section, framed consistently | Text-only sections between the hero and pricing |
| 8 | Conversion clarity | One primary action per screen; pricing and guarantee scannable; objections answered where they arise | Competing CTAs; buried price |
| 9 | Craft (measured) | audit.mjs PASS at 5 sizes | Overflow, contrast fails, CLS |
| 10 | Mobile | Same story on a phone (motion waits until seen), CTA above fold, targets ≥ 24 px | Desktop page squeezed |
| 11 | **Wow & section variety** | A visitor can name a different moment in most sections; adjacent sections differ in mechanism, trigger, field and scale; at least one moment people would screenshot and share | Hero is the only moment; the rest are fade-up cards |
| 12 | **Art direction** | One photographic/illustrative world, consistent light and palette, real materiality; no clip-art | Stock-looking or hand-drawn cartoon assets; mixed styles |

**No real assets yet (common for new businesses):** dimension 7 cannot exceed ~5 without real photos/testimonials,
and inventing them is forbidden. Then: (a) maximise honest proof that needs no photos — the itemised offer with
quantities, the real process with times, the guarantee, the owner's name and note, the concrete "what you get";
(b) write the exact shot list (5 photos: subject, framing, light, ratio, where each goes) in BRIEF.md; (c) if Codex is
available, generate only scene/texture images that do not pretend to be documentary proof; (d) report the page score
twice — with and without dimension 7 — and mark it "asset-blocked" instead of failing the bar.

## 4. Originality check (gate, not a score)
A critic shown the user's reference sites, the page's closest template look-alikes and the new page must not be able to
call the new page "<reference> with different colours". Also banned: reusing the example objects in this skill
(roast curve, ledger, ECG trace, route line, nodes on a curve in `signature-stage.tsx`) unless the client's business
genuinely produces that object — and even then the concept must be derived anew in CONCEPT.md.
