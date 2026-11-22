# Paid lessons (each one happened on a real page; read before building)

| Symptom | Cause | Rule |
|---|---|---|
| Headings rendered in the body font for a whole round | `var(--font-display)` from Tailwind `@theme inline` is not a runtime variable | Use next/font variables or the utility; verify rendered font |
| Hero object dropped half its height and was cropped | Entrance animation on `translate` overrode `-translate-y-1/2` | Position on a wrapper, animate the child |
| Phone users never saw the hero story | CSS animations started at parse time; object was below the fold | Pause until seen (`data-play` + IO threshold 0.45 + fonts ready) |
| Hover connector struck through the headline | Path routed from the object's middle through the text column | Start at the object's edge; route through the empty gutter; sample `elementsFromPoint` along the path |
| Close-section art covered a link | `overflow: visible` on a cropped SVG | Crop container `overflow: hidden` + `pointer-events: none` |
| Film frame shadow cut by a hard line | `overflow: hidden` on the hero to clip a bleeding object | `overflow-x: clip` |
| Nav CTA invisible near page bottom | Hid while the *close section* was on screen | Observe the CTA button itself, with header-height rootMargin |
| 28 font sizes, 13 radii, 8 shadows | Values typed ad hoc in markup | Tokens first; regex-map stray values to the scale |
| Reading lines of 96 Arabic characters | `62ch` measures the Latin zero | Cap with `em` (≈ 31em at 17 px) |
| Index digits rendered spaced in Arial | Monospace Latin face has no Eastern-Arabic digits; fallback caught them | Render generated digits in the Arabic face |
| Wall looked like keyboard keycaps | Uniform fills, radius, highlight | Lightness ramp, seeded jitter, contact shadow, one light falloff |
| Contrast tools reported 1.05:1 for readable white text over a photo | Wrapper had no background; tool read the page colour | Declare the real ground on the wrapper; measure pixels |
| "Done" claimed from a tall screenshot where images were blank | Lazy images never load beyond the viewport | Judge from viewport captures + `img.complete` |
| Disk filled to 0 bytes during checks | Headless browser profiles left in TEMP | Scripts delete their profile; check free space |
| Old production server served the old build after rebuild | `next start` was still running from before | Kill the port owner, restart after every build |
| Heading read «Claudeg ChatGPT» | In Kufi display faces the Arabic «و» glued to a Latin word looks like a "g" | Draw that «و» in the text face with a small inline gap (markup only — `textContent` unchanged) |
| A fixed progress rail overlapped full-bleed sections and the hero object | Decorative `position: fixed` element at the viewport edge | Decorations never sit on top of content; if it can collide at any width, cut it |
| Headless build session ended mid-review | Critics spawned in the background; `claude -p` exits ~10 min after its last turn | Headless: spawn critics in the foreground |
| Replaced home page lost "checkout cancelled" handling | Behaviour lived in the old page's effect | Read and port old page effects before switching routes |
| Hero video showed 9 tents while the copy promised 8 | Generated media never checked against numbers in the copy | Count every quantified object in generated images/frames before use (9-assets §1) |
| A page was judged "competent but no wow" despite passing every gate | Only the craft floor was targeted; sections reused fade-ups | Plan a moment per section (10-wow) and score against the ceiling, not the floor |
| Codex image script failed in a folder with spaces in its path | The Windows shell split the unquoted path argument | The bundled script quotes arguments; if you write your own wrapper, quote paths |
