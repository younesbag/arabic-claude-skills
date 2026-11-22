# Intake — usually NOTHING to ask; at most one message

Default: don't ask. Resolve each item below yourself (the prompt, the product's live site/codebase, the defaults at
the end) and record it in `docs/DECISIONS.md`. Only items you truly cannot resolve (a login, consent for someone's
voice, money beyond a small default, a claim only the owner can confirm) go into ONE message, each with your
proposed default so the user can answer "ok". The voice route is usually the one real item: when the user is
present and the step-0 check finds no working ElevenLabs route, that message (login in the built-in browser or a
key they put in `.env` + approval of the estimated cost) goes out at step 0, BEFORE any fallback — the provisional
stand-in voice is only for an unattended session or a reply that doesn't open a route (`SKILL.md` › Autonomy,
`elevenlabs.md` › Fallback ladder). The checklist:

1. **Product & source of truth.** What is it, what URL/codebase/database shows it, which screens exist, what is the
   real CTA label and link? (Read the live site/codebase yourself — ask only for access you can't get.)
2. **Audience, language, dialect.** e.g. Gulf Arabic for marketing narration, MSA inside the product UI.
3. **Length & format.** Default 30–60 s by the message (30 s for one idea, 45–60 s for a product with proof), 16:9
   1920×1080 60 fps master + an X/social copy + 720p; vertical 9:16 only if asked (re-compose shots, don't crop).
4. **Voice.** Their own cloned voice (ElevenLabs, with consent) / a stock voice / they record themselves / no
   narration (kinetic type + music). Where is the ElevenLabs account (MCP connected? logged in in the browser?)
   and the spend limit.
5. **Brand files.** Logo SVG, colours, font. If absent: read them from the live site CSS/SVG.
6. **Style.** Requested ("flat", "editorial", "like this link") → that family. Not requested → you choose it in
   `creative-direction.md` › B and record why. Never ask the user to pick a style unless they asked to choose.
7. **Reference video.** Optional. If given, study it (`reference-study.md`); if not, the style bible and
   `quality-bar.md` are the target — don't ask for one.
8. **Constraints.** Claims they will/won't make, no prices/counters that will age, anything locked (copy decks).

Defaults if the user says "decide" or says nothing: 30–45 s, narration in their cloned voice in the audience's
dialect, style chosen from the brand and message, instrumental score matching the style, bar-cut, sparse
material-true SFX, end card = logo + real CTA + URL held ≥ 4 s, no burned-in subtitles (SRT delivered separately).

After the intake: never re-ask what you can verify. Report progress with a percentage when asked. The only later
stops: consent/money beyond the limit, a claim only the user can confirm, and the final headphone listen.
