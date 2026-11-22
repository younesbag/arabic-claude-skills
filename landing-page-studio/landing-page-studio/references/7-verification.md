# Phase 7 — Verification and the critic panel (output: `docs/landing/VERIFY.md`)

"Looks good" is not evidence. Ship only on numbers + independent verdicts.

## 1. Measured gates (run against a PRODUCTION build — dev servers lie about performance and fonts)
```bash
node <skill>/scripts/audit.mjs http://localhost:PORT/ --cta "<primary CTA selector>" --text docs/landing/text-after.txt
```
PASS required at 360×740, 390×844, 768×1024, 1280×800, 1440×900: no overflow, CTA above the fold, one h1, fonts
rendered as designed, zero contrast failures (pixel-measured), no reading line > 95 chars (aim ≤ 80), no mobile
target < 24 px, no obstructed control, CLS ≤ 0.1, no uncaught errors, nothing invisible under reduced motion.
Also capture and LOOK:
```bash
node <skill>/scripts/shot.mjs <url> --out shots/d --sections                      # 1440 sections
node <skill>/scripts/shot.mjs <url> --out shots/m --w 390 --h 844 --mobile --sections
node <skill>/scripts/shot.mjs <url> --out shots/t --frames 300,800,1400,2000,2800,6000   # the story, frame by frame
node <skill>/scripts/shot.mjs <url> --out shots/h --hover "<primary CTA selector>"       # CTA coupling
node <skill>/scripts/shot.mjs <url> --out shots/m360 --w 360 --h 640 --mobile             # smallest fold
```
Judge visual claims only from viewport-sized captures (lazy images never load in a 15 000-px clip).

## 2. Integrity diff (when redesigning an existing page)
- Text oracle: `--text` before (old page) and after; diff normalised text. Any change to locked copy = BROKEN.
- Logic diff: purchase/checkout calls, analytics calls (name + props + placement), hrefs, ids, aria labels.
- Record both in VERIFY.md.

## 3. Self-review checklist (before calling the panel)
Concept visible in the hero within 3 s · CTA coupling works on hover AND keyboard focus · closing callback present ·
no layout family repeated · ≤ 4 deep sections · one primary CTA per screen · real assets in ≥ 70% of sections ·
mobile story plays when seen · every value from DESIGN.md tokens.

## 4. The critic panel (independent agents, at least two rounds)
**Headless runs (`claude -p`, CI, scheduled tasks): spawn the critics in the FOREGROUND (`run_in_background: false`,
several tool calls in one message still run in parallel).** A headless session exits ~10 minutes after its last turn
even if background agents are still running — a real run ended mid-review with no VERIFY.md.
In headless runs the harness may refuse subagent file writes ("subagents should return findings as text"): ask each
critic to RETURN its report as text and write `critics/rN/SUMMARY.md` yourself (scores, every finding, disposition).
If the session dies mid-round (usage limit, network), resume with `claude -p --continue` and re-run only the critics
whose reports are missing.
Spawn four critics in parallel with fresh context (they must not see your reasoning, only the brief, the
references and the running build). Prompts are in `templates/critic-prompts.md`:
- **A — Impression & motion:** first screen, hero story (time-lapse), CTA coupling, gap to the user's references and
  to `quality-bar.md`; scores hero and page 1–10 with evidence.
- **B — Craft & system:** typography (rendered fonts, size count, measure, breaks), tokens/colour lock, radii,
  shadows, layout-family repetition, rhythm, template smells, originality vs the user's references (quality-bar §4).
- **D — Wow & section variety:** the bar's definition (10-wow intro), section by section, against award-level references;
  scores rubric dimensions 11–12; names the shareable moment or says there is none.
- **C — Integrity & accessibility:** audit.mjs at all sizes, text/logic diff, keyboard/focus, reduced motion, no-JS,
  CLS while scrolling, obstruction, performance (long tasks), disk hygiene.
Triage every finding: fix BROKEN and WEAK; POLISH when cheap; reject with one line of evidence. Re-run the panel on
the new build (A and C at least). Ship bar: hero ≥ 8.5, page ≥ 8, wow/variety ≥ 8, no BROKEN, audit PASS. Stop after 3 rounds and
report the residual gap honestly with the next lever (often: real assets).

## 5. VERIFY.md contents
Build id/commit · audit summary per size · screenshots folder · text/logic diff result · each critic round: scores,
findings, what you fixed, what you rejected and why · remaining gaps and asset requests · money spent on paid APIs
(Veo: sum of `.veo-cost.jsonl`, or "none") · preview URL.
