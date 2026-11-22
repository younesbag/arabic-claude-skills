# ElevenLabs — three routes (voice, music, SFX)

Models that worked: TTS `eleven_v3` (+ the user's voice_id), music `eleven_music_v2` (instrumental), SFX
`eleven_text_to_sound_v2`. Word timings are done locally (faster-whisper) — no need for their transcription.

## Fallback ladder — an unattended session must still finish the film
Try, in order, and move to the next rung as soon as the current one fails (see "Wholesale failure mode" below for
when to give up on a rung):
1. **Route C — the REST API**, if `ELEVENLABS_API_KEY` is set. Most reliable when available; `doctor.py` checks it.
2. **Route A — the ElevenLabs MCP tools**, if connected. Smoke-test it in step 0 before any script work.
3. **Ask once — attended sessions only.** If the user is present (they started this session and can reply; nothing
   in the request or harness forbids questions) and rungs 1–2 gave no working route, send the ONE consolidated
   message at step 0, before building on a stand-in: log in to ElevenLabs in the built-in browser (Route B) OR put
   an API key in `.env` yourself (never paste it in chat), and approve the estimated voice cost — or record the
   take yourself ("No ElevenLabs" below). Bundle any other open intake item into the same message; never a second
   message about the voice. Then retry with whatever the reply unlocked.
4. **Provisional stock voice** (`tools/temp_voice.py`, edge-tts, ONE continuous take) — the only rung that keeps the
   session moving when rungs 1–3 are exhausted: the session is unattended (no one can answer), or the reply to
   rung 3 didn't open a working route (declined, or the unlocked route still failed twice). It registers the take by content hash in
   `audio/voice/PROVISIONAL.json` (+ a human note `PROVISIONAL.txt`), and `tools/deliver.py` then labels every
   delivered output PROVISIONAL. A film built on it reaches at most "ship pending voice" (or "close (PROVISIONAL
   voice)"), never "ship" or "ship pending listen" — see `references/quality-bar.md` › Verdict, and `references/voice.md` for what changes about pauses and timing with a
   non-ElevenLabs engine. The final report tells the user the one step to swap in the real take later — the
   timing grid re-times itself from the new take, nothing else moves (`template/README.md` › "Swapping in the
   ElevenLabs voice").

## Route A — the ElevenLabs "creative" MCP tools (if connected)
Tools seen: `creative_list_voices`, `creative_generate_speech`, `creative_create_flow`, `creative_add_flow_node`,
`creative_update_node`, `creative_run_flow_nodes`, `creative_get_flow_run_status`, `creative_get_flow`,
`creative_get_available_assets`, `creative_show_flow_results`, `creative_get_model_schema`, `creative_transcribe_audio`.
- **PASS REAL JSON TYPES.** These tools have no schema, so nothing is coerced. Every call that sent
  `"generations_count": "3"`, `"estimate_only": "true"`, `"node_ids": "[\"id\"]"` or `"languages": "[\"ar\"]"`
  failed with a bare "Error calling tool"; the calls that sent `3`, `true`, `["id"]`, `["ar"]` worked. Numbers are
  numbers, booleans are booleans, lists are lists.
- **Argument names that actually work.** The tools also reject an argument by NAME, not just by type: a call with a
  `"text"` key fails ("Unexpected argument(s): text") — use `"prompt"` for the script/description in every
  generation call. `node_type` accepts `"tts"`, `"sfx"`, `"music"` — NOT `"speech"` (a `"node_type": "speech"` call
  fails; use `"tts"` for a voice node).
- **Listing voices.** `creative_list_voices {"languages": ["ar"]}` worked in one session and failed with a bare
  "Error calling tool" in another (cold test D, same types); the NO-ARGUMENT call `creative_list_voices {}` worked
  there. Its result is PAGED (`has_more: true` — 25 voices per page): follow the page/cursor field it returns until
  `has_more` is false before concluding a stock voice for the language or the user's clone isn't there. A failing
  filtered list call is not a route outage — only failing GENERATION calls are (below).
- Flow that worked: `creative_list_voices` (as above) → find the clone's voice_id →
  `creative_generate_speech {"model_id": "eleven_v3", "voice_id": "<id>", "generations_count": 4, "prompt": "<script>", "estimate_only": true}`
  → confirm cost → same call without `estimate_only` (it creates a flow + node and returns session_ids) →
  `creative_get_flow_run_status {"flow_id": "...", "session_ids": ["..."]}` until done → download.
- **Session 2026-09-29 (eleven_v4) contradicted the line above:** `estimate_only` and `generations_count` BOTH made
  `creative_generate_speech` fail with a bare error (real JSON types, on v3 and v4 alike). The MINIMAL call
  `{"voice_id", "model_id": "eleven_v4", "prompt"}` worked and created a flow with 4 takes by default (no cost
  estimate shown). If the full call fails, retry minimal BEFORE declaring a route outage. Afterwards
  `creative_get_flow` showed the node `completed`, but `creative_get_flow_run_status` (list or string session_ids)
  and `creative_show_flow_results` returned bare errors, and the new takes did NOT appear in
  `creative_get_available_assets` — unsaved flow outputs are not assets. Downloading them needed Route B (a logged-in
  browser: node menu → "Save to assets", or the Download capture). So plan the download path before generating.
- Voice node via the flow route: `creative_add_flow_node {"flow_id": "...", "node_type": "tts", "model_id":
  "eleven_v3", "voice_id": "<id>", "prompt": "<script>"}`, then `creative_run_flow_nodes {"flow_id": "...",
  "node_ids": ["..."], "generations_count": 4}`.
- Music / SFX nodes: `creative_add_flow_node {"flow_id": "...", "node_type": "music", "model_id": "eleven_music_v2", "prompt": "..."}`
  (SFX: `"node_type": "sfx", "model_id": "eleven_text_to_sound_v2"`), then `creative_run_flow_nodes`
  `{"flow_id": "...", "node_ids": ["..."], "generations_count": 2}`.
- Download: `creative_get_available_assets` returns signed storage URLs (≈ 2 h) for SAVED assets →
  `python tools/fetch_signed.py <out> "<url>"`. Music may not appear in assets → Route B's download capture.

## Wholesale failure mode
The MCP server can fail EVERY generation call in a session with the same bare "Error calling tool" — including
`estimate_only`, and with correct types and argument names — while `creative_list_voices` and other list/flow-edit
calls keep working. That is a route-level outage, not a per-call bug to debug further: after 2 failed generation
attempts (with types and argument names already verified against this file), stop retrying Route A and drop to the
next rung of the fallback ladder above (attended: the one question of rung 3; unattended: the stand-in). Looping
on it burns the session without ever producing a take. The same outage takes the MUSIC and SFX generations with
it — drop to the audio ladder (`audio.md` › Fallback ladder) at the same moment instead of retrying them later.

## Route B — the web app's Flows canvas (user logged in, in the in-app browser)
The flow URL is `https://elevenlabs.io/app/flows/<flow_id>`. Nodes are React-Flow nodes (`[data-id="<node_id>"]`);
each has buttons: `Run` (text), `Download` (aria-label), `More options` (aria-label → menu: "Save to assets",
"Duplicate"). The browser JS tool times out ≈ 45 s → one generation per call.
```js
// bring a node into view (canvas scroll), then Run and wait for its <audio>
const sleep = ms => new Promise(r => setTimeout(r, ms));
const n = document.querySelector('[data-id="NODE_ID"]'), pane = document.querySelector('.react-flow__pane');
for (let k = 0; k < 10; k++) { const r = n.getBoundingClientRect(); const dy = r.top - 150; if (Math.abs(dy) < 40) break;
  pane.dispatchEvent(new WheelEvent('wheel', {deltaY: dy, bubbles: true, cancelable: true, clientX: 600, clientY: 400})); await sleep(250); }
const before = [...n.querySelectorAll('audio')].filter(a => a.src).length;
[...n.querySelectorAll('button')].find(b => b.textContent.trim() === 'Run' && !b.disabled).click();
for (let k = 0; k < 38; k++) { await sleep(1000); if ([...n.querySelectorAll('audio')].filter(a => a.src).length > before && !/Generating|Queued|Loading/.test(n.innerText)) break; }
```
```js
// capture the signed download URLs instead of letting the browser save the file (no download prompt)
const sleep = ms => new Promise(r => setTimeout(r, ms)); window.__dl = [];
const orig = HTMLAnchorElement.prototype.click; HTMLAnchorElement.prototype.click = function () { window.__dl.push(this.href); };
const n = document.querySelector('[data-id="NODE_ID"]');
for (const b of [...n.querySelectorAll('button')].filter(b => b.getAttribute('aria-label') === 'Download' && !b.disabled)) {
  b.dispatchEvent(new PointerEvent('pointerdown', {bubbles: true, pointerType: 'mouse'})); b.click(); await sleep(2500); }
HTMLAnchorElement.prototype.click = orig; window.__dl.length
```
Then read `window.__dl[i]` and run `python tools/fetch_signed.py audio/voice/takeA.mp3 "<url>"`. Keep the URL
EXACTLY (every query parameter, including `response-content-disposition`, is covered by the signature).
Alternative for an `<audio src="blob:…">`: `node tools/receive.mjs` (local receiver on 127.0.0.1:8765), then in
the page: `const b = await (await fetch(audio.src)).blob(); await fetch('http://127.0.0.1:8765/save?name=take.mp3', {method: 'POST', body: b})`.

## Route C — the REST API
If the user sets `ELEVENLABS_API_KEY` in the environment (never paste it in chat): TTS
`POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` with `{"text": ..., "model_id": "eleven_v3"}`,
SFX `POST /v1/sound-generation`, music per the current docs (check them — endpoints change).

## No ElevenLabs
The user records the script (phone, quiet room, 2–3 takes) → same choose/lock steps. Music and SFX: follow the
audio fallback ladder (`audio.md` › Fallback ladder) — a licensed library/pack the user picks when someone can pick,
else the original synthesised score and SFX of `tools/synth_audio.py`, labelled SYNTHETIC. Keep the gates identical.

## Prompts
Music — build the prompt from `docs/STYLE.md` › sound palette, the energy profile and the board's beats:
"Instrumental score for a N-second <family> motion-graphics film, no vocals. <tempo> BPM, <mood>,
<instrumentation>. Structure (seconds): <beat 1 span> <what the music does>; <turn span> <e.g. near-silence then a
hit>; …; <last span> resolve and ring out." The generator ignores length and often structure (104 s came back for
a 51 s request) — always analyse and cut on bars (`audio.md`). Examples by family:
- Product-UI / tech (used in the calibration film): "Clean, premium, minimal electronic: warm sub bass, soft analog
  synth pulses, airy pads, crisp light percussion, subtle glassy textures."
- Flat vector / friendly: "Upbeat playful pop-electronic at 105 BPM: plucky marimba and ukulele, handclaps, light
  bass, bright and optimistic, no drops."
- Editorial collage / retro: "Warm lo-fi groove at 92 BPM: brushed drums, upright bass, Rhodes chords, vinyl crackle."
- Minimal premium / organic: "Sparse cinematic piano with soft strings at 70 BPM, long reverb, gentle swells, no
  percussion."
- Brutalist / kinetic: "Driving dark electronic at 124 BPM: distorted kick, glitch percussion, tight bass stabs,
  hard stops."
SFX — one short event per file, material-true to the style: "Soft airy whoosh, under one second" · "Single crisp
quiet mouse click" · "Deep sub impact, short smooth tail" · "Bright glassy shimmer, 1.5 s" · "Soft rounded UI pop" ·
"Paper sheet sliding on a desk, short" · "Rubber stamp thump on paper" · "Small digital glitch tick" · "Soft wooden
tap" · "Short reverse swell riser that cuts off sharply" · "Quiet laptop typing, about ten keystrokes".
