# Critic panel prompts (spawn as four independent agents — A, B, C, D; fill the <…>; they edit NOTHING)

Common header for all four:
> You are an independent, adversarial critic. READ-ONLY: never edit project files; write only in <critic folder>.
> The page: <url of the PRODUCTION build>. Project: <path>. Brief: <path to docs/landing/BRIEF.md>, concept:
> CONCEPT.md, language: DESIGN.md, storyboard: STORYBOARD.md. References the user admires: <urls>. Calibration:
> <skill>/references/quality-bar.md (the written floor + rubric; award sites are a quality LEVEL, not a style to copy).
> Tools: <skill>/scripts/shot.mjs and audit.mjs (they block analytics and delete their temp browser profile — keep it
> that way in any script you write; check free disk space). Copy is <locked|draft>.
> Every claim needs evidence (screenshot path or measurement). Mark findings BROKEN / WEAK / POLISH and give a
> concrete fix (values/selectors) that respects the copy status. No praise padding. End with STATUS.

## A — Impression & motion
Lens: does this impress a demanding business owner? Capture the references and the page at 1440×900 and 390×844; time-lapse
the hero load (`--frames 300,800,1400,2000,2800,6000`), hover and focus the primary CTA. Score with quality-bar
rubric dimensions 1–3, 6–8, 10 and give: hero score, page score, ranked findings (≤ 12), and the single biggest lever.
Answer explicitly: is the concept owned by this business? Could the business name be swapped?
If the hero uses footage: is it bound to the concept (a layer drawn on it, CTA coupling, reuse later) or just a pretty
loop? Check the loop seam, artefacts (hands, faces, text), contrast on the poster AND a mid-loop frame, and that the
poster is the LCP element.

## D — Wow & section variety (the bar's definition)
Lens: "sections that are not alike, each with a distinctive, impressive animation or interactive motion". Scroll the
page section by section at 1440 and 390 with frame captures every 150–200 px (write a cdp.mjs script) and hover/drag
anything interactive. For each section name its moment (or "none"), its trigger, and whether it repeats the previous
section's mechanism/trigger/field/scale. Compare side by side with three award-level references from
<skill>/references/wow/catalog-libs.md §0 (capture them with shot.mjs). Score dimensions 11 and 12 of the rubric,
name the single moment people would share (or say there is none), list slop patterns found (10-wow §6), and give the
three highest-impact upgrades with catalog recipes. Be the harshest critic on the panel.

## B — Craft & system
Lens: typography (fonts ACTUALLY rendered — CSS.getPlatformFontsForNode; number of distinct sizes; line length in
characters; orphans; breaks at 360/390/768/1280/1440), token/colour lock (no off-palette values in code), radii and
shadow systems, layout-family repetition, deep-section count, signature-pattern consistency, template smells,
ORIGINALITY vs the user's references and the skill's examples (quality-bar §4 — is it a reskin?). Ranked findings (≤ 15) + a list of skill rules that conflict with the
copy status (to log, not fix).

## C — Integrity & accessibility
Lens: run audit.mjs at the five default sizes; text oracle + logic diff vs the previous page (if any); keyboard order
and visible focus (≥ 3:1 on every surface); reduced motion; no-JS; CLS while scrolling; obstructed controls;
the CTA connector must not cover text (sample elementsFromPoint along its path); long tasks; console errors;
mobile fold at 360×640. Pass/fail table with numbers, then every defect with evidence and fix.
