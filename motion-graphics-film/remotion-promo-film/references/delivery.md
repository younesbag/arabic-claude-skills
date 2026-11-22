# Master & delivery

1. Close every major from the last review; run the self-audit (`qa-gates.md`).
2. Render the master picture: `node tools/render.mjs out/master_pic.mp4` (PNG frames, CRF 12, slow; ≈ 7–10 min
   per 50 s, ≈ 2.7× that with DOM-heavy layers). If ANY timing changed since (voice, offsets, shots), the picture
   must be re-rendered — word-keyed shots move with the voice.
3. `python tools/deliver.py out/master_pic.mp4 [poster seconds] [--exact]` → `deliver/`: master_1080p60 (−16 LUFS,
   AAC 256k), X_1080p60 (CRF 14 capped at 20 Mbps: a busy film ≈ the cap, a dark/static film small — 19 MB for a
   42 s test film whose old fixed-bitrate copy was 80 MB), 720p30, film.srt (from each line's display `text`,
   RLE/PDF-wrapped RTL, UTF-8 BOM), posters on COMPLETE + SETTLED frames: after the beat's last spoken onset + the
   entry time, inside a ≥ 0.3 s still run (default set: one HOOK frame always, every `HOLDS` beat, and the 3 beats
   with the longest complete+settled runs from `out/beats.json`; else 25/50/75 % + end − 1 s; seconds you pass are
   nudged forward ≤ 1.5 s into a settled run, `--exact` uses them as given; `--entry S`/`--settle S` tune it).
   Look at the posters: the hook, a signature move, the product proof and the end card; a beat that keeps moving
   (a camera lean-in) has no settled frame and is skipped, so pass its second if it is the one to show. Re-pick
   without re-mixing or re-encoding: `python tools/deliver.py deliver/master_1080p60*.mp4 --posters-only [secs]`.
   If the narration is a registered
   provisional stand-in (`tools/temp_voice.py`, `references/voice.md`) — or there is no narration yet — every video
   and the SRT get a `_PROVISIONAL` file suffix and a PROVISIONAL metadata comment, `deliver/PROVISIONAL.txt` says
   why, and the run ends "NOT FINAL". Leave that in place until the real take is swapped in; a later delivery on
   the real voice removes `deliver/PROVISIONAL.txt` and lists stale `*_PROVISIONAL*` files for you to delete.
4. Re-run every gate in `qa-gates.md` ON THE MASTER (style_lint, empty_frames, cuts, motion --profile/--beats,
   sharpness --png-dir, asr_check --local, loudness). Look at the posters at full resolution.
5. Send the master for the reviewer's final round (claims to verify). Then ask the user for one headphone listen
   at each voice edit (give exact times). Fix what they hear, even if every number passed.
6. Write `docs/VERIFICATION.md` (template): specs, every gate's result on the master, the review history table,
   what changed after the last review, honest limits (not listened by a human yet? unverifiable claims? demo data?
   licences: fonts OFL, the voice/music/SFX rights of the account's plan — tell the user to confirm commercial use).
   Use the verdict wording from `quality-bar.md` › Verdict exactly (ship / ship pending listen / ship pending voice
   / close / below) — a PROVISIONAL voice never earns plain "ship"; say which case you're in and, if provisional,
   the one step to swap the real take in (`template/README.md` › "Swapping in the ElevenLabs voice").
7. Update the project README (how to rebuild) and hand over: the files, the report, the posters. Files > 30 MB may
   not reach a phone viewer — send the 720p copy alongside and say where the master is.
8. No publishing, no uploads to platforms, no commits/pushes/deploys unless the user asked.
