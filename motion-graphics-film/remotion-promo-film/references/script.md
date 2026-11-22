# Script — structure, word budget, claims

## Pick a structure that fits the message (then write one idea per line)
| Structure | Beats | Fits |
|---|---|---|
| Problem → turn → solution → proof → CTA | the pain in the viewer's words · a turn (a short question or reversal) · what the product does · proof of use · CTA | most promos |
| How it works in 3 | the promise · step 1 · step 2 · step 3 · the result · CTA | services, apps, onboarding |
| Before / after | today's reality · the same scene with the product · the difference named · CTA | tools that remove friction |
| Manifesto | a belief · what it rejects · what it builds · the invitation | brand films, kinetic type |
| Number reveal | a surprising number · why it matters · what changes it · CTA | data stories |
| Feature tour | the one-line promise · 3–4 features, each with its visible result · CTA | product launches |
The case study used problem → turn → solution with a callback (its opening line returned as the payoff): noise →
overwhelm → «and your work?» → the role → the starting point → what you get → proof of use → continuity → callback →
CTA. A callback is a strong, style-independent device: plant a phrase in the hook, pay it off before the CTA.

## Budget
- Measure the narrator's pace, don't assume it. The calibration voice (Arabic, Gulf) spoke ≈ 2.1 words/s including
  pauses; English narration usually runs 2.4–2.8 words/s. Words ≈ pace × (length − end-card hold − 1 s).
  A 30 s film ≈ 50–55 Arabic words; a 50 s film ≈ 87. A first draft at 5.4 words/s was unreadable — count first.
- `…` and `:` create the pauses the picture needs (turns, reveals). One idea per line; a line per beat.
- Diacritise names the TTS might misread (e.g. your brand name with its shadda and vowels); keep dialect words dialect; marketing narration may be
  dialect while product UI stays in its own language/register.
- No prices, counters, dates or offers in an evergreen film unless the brief is a dated campaign.

## Claims table (`docs/SCRIPT.md`)
| Sentence | Evidence (live source / DB query / recording, date) | Status |
|---|---|---|
Every sentence is **proven** (source recorded) or marked **owner's claim** (signed off). Never: savings, rankings,
"automatic" anything, the product doing the user's work, testimonials, numbers you didn't query.

## Keywords (`script/script.json`)
List brand/product names and key verbs as `keywords`: `tools/take_eval.py` and `tools/asr_check.py --local` check
each one reads correctly in ≥ 7/8 local windows.
