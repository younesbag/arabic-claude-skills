# Phase 2 — The signature concept (output: `docs/landing/CONCEPT.md`)

A great landing page has ONE idea that only makes sense for this business. Everything else (palette, type, motion,
section openers, progress indicator, closing section) is that idea expressed at different scales.

## 1. Where concepts come from (mine all four, in BRIEF order)
| Source | Question | Example — a bakery named «تنّور», "clay oven" (fictional; do not reuse) |
|---|---|---|
| **Name** | What does the name literally mean / evoke? What object or act is inside the word? | تنّور = the clay oven → heat, a glowing mouth, dough slapped on the wall |
| **Mechanism** | What physical/visual process mirrors how the product works? | Dough rises overnight, bakes in 90 seconds → a rise curve, then a blister of crust |
| **Transformation** | What does "before" and "after" look like as an object or a place? | Before: a pale disc of dough; after: a blistered loaf in your bag at 7 a.m. |
| **Artefact** | What real-world artefact does the customer touch? (a receipt, a map, a ledger, a cup, a key, a ticket) | The paper bag with the bake time stamped on it |

## 2. Generate three candidates, then choose
For each candidate write: the metaphor in one line · the **hero object** (one thing that can fill half a screen) ·
**its story in 3–5 beats** (what changes on screen, in order) · **the climax** (the single element that moves with
weight) · **the CTA coupling** (what the primary button does to the object on hover/press) · **recurring motifs**
(section opener, progress indicator, list marker, closing callback) · **palette origin** (where colours come from —
the artefact, the place, the logo) · risks.

Score each 1–5 on: ownership (could another business use it? lower = better ownership), story clarity,
buildability in code (SVG/CSS/Canvas within a day), mobile legibility, cultural fit (BRIEF truths). Pick the best
total; record why the others lost.

### Worked illustrations of the REASONING (not templates — never reuse these objects)
- *Specialty coffee subscription, Riyadh, named "حَمْسة" (roasting)*: name → roasting drum; mechanism → green beans
  → roast curve → cup; hero object = a roast curve plotted live on a roaster's chart paper, the bean colour
  shifting along it, the climax is "first crack" (a single pop + the curve's inflection); CTA hover previews
  *your* roast profile; section openers are small roast-level swatches; closing = the cup arriving.
- *Debt-collection service ("سداد")*: transformation → money moving from "on paper" to "in the bank"; hero object =
  a ledger whose owed column drains while the bank column fills; climax = the balance line crossing zero.
- *Clinic booking ("نَبْض")*: name → pulse; hero object = an ECG trace that resolves into the calendar slot you
  book; climax = the trace settling into a steady rhythm on the chosen time.
- *Logistics startup ("درب")*: name → path; hero object = a route drawn across a stylised city grid with
  waypoints that become delivery states; climax = the parcel arriving on the CTA.
Notice: every object comes from the business's own name or mechanism, and every climax is the customer's moment of
value. That is the test.

## 3. Turn the concept into a system (write it in CONCEPT.md)
- **Hero object spec** — geometry (what it is made of), materials (fills, lines, light), how big (target ≥ 40% of the
  first desktop screen, bleeding off an edge if that helps), where the climax sits relative to the headline.
- **Narrative beats** — setup → build → climax → rest (+ one finite idle hint). Map each beat to a business truth.
- **Motif inventory** — at least four reuses at smaller scales: section opener mark, list/step marker, progress
  indicator, closing callback ("after" state of the hero object), maybe the loading state or the 404.
- **Interaction** — what the primary CTA does to the object (preview the outcome, connect to it, complete it).
- **Palette origin** — 1 deep ground, 1 paper/neutral, 1 accent for "you/value", 1 action colour for buying; derive
  from the artefact/logo. Max four semantic colours.

## 4. Smells — reject the concept if
- It is an aesthetic, not an object ("glassy", "dark tech", "bento") — those are finishes, not ideas.
- The hero object could be swapped for a stock illustration without loss.
- The story needs words to be understood (the animation must read without the copy).
- The climax is not the customer's moment of value.
- It requires assets you do not have and cannot build in code (then pick another or list the asset need).

## 5. Originality test (write the answers)
1. Name three other businesses that could use this exact hero object. If you can, it is not owned enough.
2. Compare with the user's reference sites and with this skill's own examples (roast curve, ledger, ECG, route,
   tannour, nodes on a curve): is any of their objects, palettes or hero grammar present? If yes, justify from the
   client's own business or replace.
3. Could the user describe the hero to a friend in one sentence that names their business's mechanism? Write it.
