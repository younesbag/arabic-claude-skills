# Reference study — only when the user gives a reference video

No reference? Skip this file: the target is your style bible plus `quality-bar.md`. With a reference, measure it
before building, then let it shape `docs/STYLE.md` (its family, motion signature, energy, transitions) — imitate its
language with your own content, assets and identity. Never sample its footage, music, logos or claims.

Run `python tools/ref_analyze.py reference/ref.mp4` (format, loudness, motion, first-10-s per-second curve, hard
cuts, still runs, 2 fps contact sheets) and READ every sheet. Then write `docs/REFERENCE.md`:

| Dimension | What to record | Example (a 50 s product-UI ad used as a reference once) |
|---|---|---|
| Family | which `styles.md` family it belongs to | product-UI launch |
| Rhythm | shot count, average shot length, where it holds | ~6 hard cuts, most changes are carries/whips; ~3 s end still |
| Hook | how often the visual idea changes in 0–7 s | a new idea every ≈ 0.6 s from 3 s |
| Motion | `motion.py`: median / mean / near-still % | median 1.83 · mean 3.70 · near-still 23.0 % |
| Per second 0–6 | the energy curve of the hook | 3.4 / 1.1 / 3.3 / 3.0 / 7.1 / 11.7 / 14.4 |
| Transitions | carry, whip, match, cut on a drop, wipe… | every boundary carries an object or text |
| Typography | weights, sizes, entries, max words on screen | light sentences, one heavy key word; giant texture words |
| Colour & texture | grounds and their roles, grain, depth | 3–4 grounds, one idea each |
| Audio | VO or not, music character, SFX density, loudness | instrumental + dense SFX; −16.9 LUFS |
| Ending | CTA pattern and hold | logo + button + cursor click, ≈ 3 s hold |

Then: choose the reference's family in `creative-direction.md` › B, set the energy profile closest to its numbers,
and add the "motion vs reference" gate (`qa-gates.md`). Near-still within ±3 points of the reference, mean motion
≥ the reference's, and the hook curve in the same range.
