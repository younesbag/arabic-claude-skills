# Choosing the film's structure from its GOAL (template selection)

The user never names a template and never sends a reference. They send **what the video is for**. You map that goal
to one of the nine measured structures (or to a from-scratch film) with the method below, write the decision down,
announce it in one line, and proceed. Template names are internal vocabulary; don't make the user learn them.

## Step 1 — extract seven signals from the request (and the product, not from guesses)

| # | signal | how to read it | values |
|---|---|---|---|
| S1 | **Job of the video** (the goal) | what should the viewer do/feel after it? | stop-the-scroll / prove it works / launch a technical capability / walk through a process / show breadth / ambient product loop / land one sentence / friendly app launch / tell a small warm story |
| S2 | **Message shape** | how many ideas, and how they connect | one bold claim · a list of results · a sequence of steps · many unrelated features · one continuous object · one sentence · prompt → result · problem → turn → solution |
| S3 | **Length & placement** | explicit, else infer from platform | ≤ 16 s (X/Reels hook, ad) · 17–25 s (feature post) · 25–40 s (explainer, landing hero) · loop (website hero, background) |
| S4 | **Real assets available** | check the product: live UI, captures, real numbers, testimonials, photos | UI captures · real metrics (sourced) · real reviews/posts · real photos/plates · none (type only) |
| S5 | **Look the brand tolerates** | brand tokens + product surface | dark cinematic · light/soft · handmade/paper · glass/premium · editorial type |
| S6 | **Audience** | who watches | developers/technical · founders/operators · consumers · general |
| S7 | **Narration** | did the request ask for a voice? | none · required (does NOT affect which template — only how it is timed, see Step 6) |

If a signal is missing, infer it from the product and platform; never ask about something the product or the request
already answers.

## Step 2 — hard filters (apply before scoring)

- **Missing a required asset → drop the template**, unless the asset can be made truthfully (rebuilt UI from real
  strings is fine; invented numbers, reviews or photos are never fine):
  - T03 needs 3 sourced numbers (stats) and short punch words.
  - T07 needs 5 real items to show as proof (posts, reviews, results, outputs) + one hero item.
  - T04 needs real plates: photos of real places or full-page captures of the real product.
  - T01's counter/number shots need a sourced number (or drop those scene kinds).
- **Look conflict (S5)**: never push a dark cinematic template onto a light-only brand or vice versa unless the
  palette props can carry it without breaking the template's contrast logic (T03/T06/T07 are built dark; T08 light;
  T09 paper; T02 glass; T01/T05 adapt).

## Step 3 — score the survivors (goal first)

Score each surviving template 0–3 per row, weight, sum. Goal fit dominates on purpose.

| template (internal) | S1 job it does best (×3) | S2 message shape (×2) | S3 length (×2) | S5 look (×1) | S6 audience (×1) |
|---|---|---|---|---|---|
| **T03** beat showreel | stop the scroll / awareness hook, sound-off | one bold claim + 3 numbers + CTA | 15 s | dark, high energy | founders, general |
| **T07** proof pulse | prove it works: results, social proof, "here is the evidence" | a list of real results rising to one best | 20 s | dark cinematic | founders, operators |
| **T06** terminal launch | launch a technical capability (agent, API, MCP, CLI, integration) | typed statements + system diagram + flow | 30–50 s | dark terminal | developers, technical |
| **T04** world journey | walk through a process or a product end-to-end as one camera journey | a sequence of steps/places, one continuous move | 30–40 s | adapts (plates decide) | general, consumers |
| **T01** studio reel | show breadth: many features or moments quickly | many unrelated short ideas | 20–30 s | adapts (3 art directions) | general, brand |
| **T02** morph loop | ambient product loop for a site hero / background, calm but alive | one object becoming 8 UI moments, no story | 16 s seamless loop | glass / premium | general |
| **T05** sentence kit | land ONE value sentence or a feature list in type | one sentence built token by token | 10–25 s | flat editorial type | general |
| **T08** soft launch | friendly app/feature launch | prompt → result → chat → CTA | 15–17 s | light, soft | consumers |
| **T09** paper collage | tell a small warm story | problem → chaos → turn → brand → how → CTA | 25–35 s | paper / handmade (deliberately choppy) | consumers, general |

Rules:
- **Tie-break (within 1 point):** prefer the template whose REQUIRED assets you actually have in best quality; then the
  higher `status` in `template/src/templates/registry.ts` (`built-not-accepted` before `code-only`); then the shorter
  film (easier to make excellent).
- **Top score < 8 of 27 → no template.** The goal fits no structure; build from scratch with the normal loop (the
  grammar layer still applies). A forced template is worse than none.
- **Ask the user ONE question only if** the top two are within 1 point AND differ in something the user will
  obviously see (dark vs light, 15 s vs 35 s). Phrase it by outcome, never by template name:
  «نسخة قصيرة داكنة ١٥ ثانية تلفت الانتباه (موصى بها) أم قصة دافئة بطابع ورقي ٣٠ ثانية؟». Otherwise decide.
- **T05 is a kit**: use it alone only for a one-sentence film; otherwise borrow ≤ 3 of its signature blocks inside
  another film.

## Step 4 — write the decision, then announce it

Write `docs/TEMPLATE_CHOICE.md`: the seven signals with their evidence, the filters applied, the score table for the
top three, the choice and why, the required props and where each comes from (product truth source or "to be made"),
and the status caveat. Then tell the user ONE line in outcome words, e.g.:
«سأبنيه كفيلم برهان داكن ٢٠ ثانية: خمس نتائج حقيقية تصعد إلى أفضلها ثم الشعار — بلا تعليق صوتي.»
If the chosen template's status is `code-only`, add: «هذا الهيكل لم يُرسم من قبل، فأول نسخة تمر بجولة ضبط.»

## Step 5 — how the production loop changes on the template path

| loop step | on the template path |
|---|---|
| 0 Setup | unchanged; the template compositions are already registered (`T0x`, `T0x-Rebuild`, presets) |
| 1 Brief & truth | fill `docs/SOURCES.md` for EVERY template prop that carries a claim (numbers, reviews, UI strings) |
| 2 Creative direction | the STRUCTURE and motion are the template's; the LOOK is still this film's own: palette, fonts, logo, art via props (never the default placeholder look, never the reference's look) |
| 3 Script | write the on-screen text slots the template exposes (read its `params.ts` types and README), within its reading-time budget; with narration, ALSO the voice script written to the template's windows (Step 6) |
| 4 Style frames | render stills of `T0x` with the real props at the README's key beats |
| 5+ Audio | music at the template's BPM + SFX from its cue sheet (`cues.ts`); sourcing ladder in `references/templates.md`; with narration: one voice take (non-negotiable 3), fitted per Step 6, music ducked under it, mix at −16 LUFS |
| gates & review | the normal gates + the template's `targets.json` via `tools/signature.py`; the independent review loop is unchanged |

Never keep a placeholder string, colour, logo or demo number from a template's defaults in a delivered film.

## Step 6 — narration over a template (voice is a layer, not a structure)

Narration never changes WHICH template fits the goal; it changes how the template is timed. The template keeps its
beat grid and its moves; the voice is written to fit the template's windows, not the other way round.

1. **Read the windows.** From the template's plan (`makePlan(...)` / timeline) list its sections and their frame
   windows at the default BPM. These are the narration windows (one line or sentence per window).
2. **Budget the words.** Words per window = window seconds × the words/s budget in `references/script.md`, minus a
   0.3 s breath at each window edge. Write the script window by window. On-screen text in a narrated film becomes the
   KEYWORD of what is said (never the full sentence twice — the viewer can't read and listen at once).
3. **One take.** Generate the whole script as one take (non-negotiable 3); take word timings as in the normal loop;
   `tools/tighten_pauses.py` inside that take is allowed.
4. **Fit, in this order (never speed up the voice):**
   a. **Tempo:** pick a BPM inside the template's allowed range (see its `validate*`/README; lower BPM = longer
      windows for the whole film, every move scales with it) so each line fits its window.
   b. **Scene lengths:** templates with per-scene `beats` (T01 scenes, T06 scenes, T05 blocks) or optional chapters
      (T04 `skip`) get each scene set to ceil(line length) + 1 beat, so every cut stays on a beat.
   c. **Script:** if a fixed-length template (T02, T03, T07, T08, T09) still doesn't fit, shorten the line — not the
      voice. If it can't be shortened truthfully, go back to Step 3 and take the next template.
5. **Cuts in pauses.** Structural hinges stay on beats AND must fall inside a speech pause (± the skill's existing
   cut-in-pause rule); move a line's start by whole beats until they agree.
6. **Mix.** Music at the template's BPM ducked under the voice, SFX from the cue sheet thinned where they collide
   with words, final −16 LUFS (narrated) instead of −14 (music-only).
