# Board — <film>

One row per beat (= one `SHOT`). Spans start as word ranges and become frames once the voice is locked.
Rules (`references/creative-direction.md` › D): every beat has an action (a state change) + secondary motion + a
planned exit; adjacent beats differ in ≥ 2 of scale / layout axis / colour role / camera (or match on purpose);
transitions come from the STYLE vocabulary; the hook changes idea at the profile's rate; the CTA is visible ≥ 4 s.

**Energy floor — check this NOW, before motion is built.** Every beat needs a visible story action at least every
~1.4 s, at a size `tools/motion.py`'s 160×90 proxy actually registers — a small type entry on a flat ground reads
as legible at 1080p but moves almost no pixels. If a planned beat's "action" column is really just text appearing,
give it a real state change (page pushes, a line trembles, content streams in) now, not after a failed gate
(`references/craft.md` › 7, `references/quality-bar.md` › Energy). Measured on the proxy: word entries alone ≈ 0.3
(even 88 px words), an ambient field behind a veil ≈ 0.3, a camera push/pull on the focal object ≈ 1.0, a close-up
travelling into the next panel ≈ 1.2, a dive / page push / full-width state change 1.5–1.8 — against floors of
1.2 (high) · 0.8 (balanced) · 0.4 (calm). Doubtful beat once it's built: `python tools/energy_probe.py <shot-id>`
(≈ 40 s, no full draft).

| # | Shot id | Span (line:words) | Message | What we SEE (the action) | Secondary motion | Camera | In → Out transition | Energy 1–3 | Hold? | SFX | Truth source |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | | | | | | | | | | | |

## Hook plan (first 5 s): the visual idea changes at
<t0 …, t1 …, t2 …> (≤ 1.0 s high · ≤ 1.5 s balanced · ≤ 2 s calm)

## Visual events on spoken items
| Spoken item (line:word) | Visual event | Lead (frames before onset) |
|---|---|---|
| | | |

## Style frames
Hero frame per shot (for `tools/stills.mjs`): <shot: frame, …> → `out/board.jpg` · critique notes: <…>
