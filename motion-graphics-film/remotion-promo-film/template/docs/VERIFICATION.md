# Verification report — <film> (delivery <version>)

<duration> s · 1920×1080 · 60 fps · H.264 · AAC 256 k at −16 LUFS.
Style: <family> (`docs/STYLE.md`) · energy profile <calm/balanced/high>.
Editable project: `<path>` (composition `Film`; rebuild steps in README.md).

## Gates on the MASTER (not a draft)
| Gate | Tool | Result |
|---|---|---|
| Style discipline | tools/style_lint.py | … |
| Blank frames | tools/empty_frames.py --flash-max <n> | … |
| Cuts vs voice | tools/cuts.py | … cuts · … inside words · … on bars |
| Energy | tools/motion.py --profile <p> --beats | near-still …% · mean … · median … · hook … · beats … |
| Motion vs reference (if any) | tools/motion.py ref film | … |
| Sharpness | tools/sharpness.py --png-dir | min ratio … |
| Intelligibility | tools/asr_check.py --local | WER …% · keywords …/8 |
| Loudness | EBU R128 | … LUFS · TP … dBTP |
| Voice | one take; repairs: … (splice_audit) | …% bit-identical to the take |
| End card | stills | CTA + URL visible … s |
| File specs | ffprobe | H.264 High · yuv420p · AAC-LC 48 kHz |

## Independent review
| Round | Verdict | Mean score | Picture-only mean (9 non-sound dims) | Lowest dimension |
|---|---|---|---|---|
| D1 | … | … | … | … |

## What changed after the last review
…

## Honest limits
- Final verdict (exact `quality-bar.md` wording): <ship / ship pending listen / ship pending voice / close / below>.
- Voice: <final take … / PROVISIONAL stand-in (tools/temp_voice.py, <voice>) — swap step: README › "Swapping in
  the ElevenLabs voice">.
- Music/SFX: <generated on … / licensed from … / SYNTHETIC stand-in (tools/synth_audio.py, audio/SYNTHETIC.json) —
  optional upgrade: replace the score/SFX and re-mix>.
- Human listening: <done at … / pending at …>.
- Claims signed off by the owner: …
- Demo data shown: …
- Estimated targets used (balanced/calm profile): …
- Licences: fonts <…> (OFL); voice/music/SFX generated on the user's <provider> account — commercial use follows
  that plan's terms (the user confirms before publishing).
