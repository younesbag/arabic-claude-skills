#!/usr/bin/env node
// Cinematic background footage through Google Veo 3.1 (Gemini API, REST — no SDK, no npm install).
//
//   node veo-video.mjs --out public/media/hero.mp4 [--image first-frame.png] [--model lite|fast|standard]
//        [--seconds 4|6|8] [--aspect 16:9|9:16] [--resolution 720p|1080p] [--loop none|interp|pingpong|xfade]
//        [--scrub] [--env-file path/.env.local] --approved --max-usd <usd> [--dry] "prompt"   (or --prompt-file f.txt)
//
// Key: GEMINI_API_KEY from the environment, or from --env-file. It is a PAID API with no free tier and it is OFF by
// default: the script refuses to call the API unless BOTH --approved (the user approved video generation for this
// project) and an explicit --max-usd budget are given. --max-usd is the TOTAL approved budget: every successful clip is
// logged in .veo-cost.jsonl next to --out, and the script refuses a call when (already spent there + this estimate)
// exceeds --max-usd. It prints both before calling. --dry prints the request and the estimate without a key or a
// charge. Veo bills successful generations only.
//
// Outputs next to --out:  <name>.mp4 (muted, H.264, faststart — the file the page uses)
//                         <name>-poster.jpg (first frame — LCP image, reduced-motion and no-JS fallback)
//                         <name>-raw.mp4 (the untouched Veo output)    [<name>-scrub.mp4 with --scrub]
// Facts checked 2026-10-05 (ai.google.dev/gemini-api/docs/veo + /pricing). Re-check if a call fails.
import { readFileSync, writeFileSync, existsSync, mkdirSync, appendFileSync, statSync } from "node:fs"
import { dirname, resolve, basename, extname, join } from "node:path"
import { spawnSync } from "node:child_process"

const MODELS = {
  lite: { id: "veo-3.1-lite-generate-preview", usd: { "720p": 0.05, "1080p": 0.08 }, interp: false },
  fast: { id: "veo-3.1-fast-generate-preview", usd: { "720p": 0.10, "1080p": 0.12 }, interp: true },
  standard: { id: "veo-3.1-generate-preview", usd: { "720p": 0.40, "1080p": 0.40 }, interp: true },
}
const BASE = "https://generativelanguage.googleapis.com/v1beta"

const argv = process.argv.slice(2)
const opt = (n, d) => { const i = argv.indexOf(n); if (i < 0) return d; const v = argv[i + 1]; argv.splice(i, 2); return v }
const flag = (n) => { const i = argv.indexOf(n); if (i < 0) return false; argv.splice(i, 1); return true }
const out = opt("--out"); const image = opt("--image"); const modelKey = opt("--model", "lite")
const seconds = Number(opt("--seconds", "8")); const aspect = opt("--aspect", "16:9")
let resolution = opt("--resolution", "720p"); const loop = opt("--loop", "none")
const envFile = opt("--env-file"); const maxUsdArg = opt("--max-usd"); const maxUsd = Number(maxUsdArg); const promptFile = opt("--prompt-file")
const scrub = flag("--scrub"); const dry = flag("--dry"); const approved = flag("--approved")
const prompt = promptFile ? readFileSync(promptFile, "utf8").trim() : argv.join(" ").trim()

class Die extends Error {}
process.on("uncaughtException", (e) => { if (!(e instanceof Die)) console.error(e); process.exitCode = 1 })
const die = (m) => { console.error("veo-video: " + m); process.exitCode = 1; throw new Die(m) } // no process.exit: libuv asserts on Windows with open fetch handles
if (!out || !prompt) die("usage: --out file.mp4 [options] \"prompt\"  (see header)")
const model = MODELS[modelKey] || die(`unknown --model ${modelKey} (lite|fast|standard)`)
if (![4, 6, 8].includes(seconds)) die("--seconds must be 4, 6 or 8")
if (!["16:9", "9:16"].includes(aspect)) die("--aspect must be 16:9 or 9:16")
if (resolution === "1080p" && seconds !== 8) die("1080p needs --seconds 8")
if (!model.usd[resolution]) die(`--resolution ${resolution} not offered for ${modelKey}`)
if (!["none", "interp", "pingpong", "xfade"].includes(loop)) die("--loop none|interp|pingpong|xfade")
if (loop === "interp" && !model.interp) die("--loop interp needs --model fast or standard (Lite has no last-frame control); use pingpong/xfade with lite")
if (loop === "interp" && !image) die("--loop interp needs --image (the same frame is used as first and last frame)")

const cost = +(model.usd[resolution] * seconds).toFixed(2)
const ledger = join(dirname(resolve(out)), ".veo-cost.jsonl")
const spent = existsSync(ledger) ? +readFileSync(ledger, "utf8").split(/\r?\n/).filter(Boolean)
  .reduce((s, l) => { try { return s + (Number(JSON.parse(l).usd) || 0) } catch { return s } }, 0).toFixed(2) : 0
console.log(`veo-video: ${model.id} · ${seconds}s · ${aspect} · ${resolution} · loop=${loop} · est. $${cost} · already spent here $${spent}`)
if (!dry && !approved) die(`video generation is OFF by default (paid API, est. $${cost}). Ask the user; rerun with --approved --max-usd <budget> only after they approve. Use --dry to preview.`)
if (!dry && !(maxUsd > 0)) die("--max-usd <budget in USD> is required (no default budget)")
if (!dry && spent + cost > maxUsd) die(`already spent $${spent} + estimated $${cost} exceeds the total budget --max-usd ${maxUsd} (see ${ledger}); ask the user before raising it`)

function key() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim()
  if (envFile && existsSync(envFile)) {
    const line = readFileSync(envFile, "utf8").split(/\r?\n/).find((l) => /^\s*GEMINI_API_KEY\s*=/.test(l))
    if (line) return line.split("=").slice(1).join("=").trim().replace(/^["']|["']$/g, "")
  }
  die("GEMINI_API_KEY not found (env or --env-file)")
}
const ffmpeg = (() => { const r = spawnSync("ffmpeg", ["-version"], { encoding: "utf8" }); return r.status === 0 })()
const ff = (args) => { const r = spawnSync("ffmpeg", ["-y", "-loglevel", "error", ...args], { encoding: "utf8", shell: false }); if (r.status !== 0) die("ffmpeg failed: " + (r.stderr || "").slice(0, 400)) }
// predictLongRunning wants Vertex-style image objects (the docs' inlineData form is rejected: 400 "inlineData isn't supported").
const img = (p) => ({ bytesBase64Encoded: readFileSync(p).toString("base64"), mimeType: extname(p).toLowerCase() === ".png" ? "image/png" : "image/jpeg" })

// A first frame whose aspect differs from --aspect comes back pillar/letter-boxed (black bars baked into the video).
// Cover-crop it to the exact target size first (needs ffmpeg; otherwise supply a frame of the right aspect).
let frame = image
if (image && ffmpeg) {
  const [w, h] = aspect === "16:9" ? [1280, 720] : [720, 1280]
  mkdirSync(dirname(resolve(out)), { recursive: true })
  frame = join(dirname(resolve(out)), basename(out, extname(out)) + "-frame.png")
  ff(["-i", image, "-vf", `scale=${w}:${h}:force_original_aspect_ratio=increase,crop=${w}:${h}`, "-frames:v", "1", frame])
} else if (image) console.log("veo-video: no ffmpeg — make sure --image already has the target aspect or the video gets black bars")
const instance = { prompt }
if (frame) instance.image = img(frame)
if (loop === "interp") instance.lastFrame = img(frame) // 2026-10-05: fast 4 s + lastFrame returned 400 "use case not supported" — prefer xfade
const parameters = { aspectRatio: aspect, durationSeconds: seconds, resolution }
if (image) parameters.personGeneration = "allow_adult" // image-to-video / interpolation accept only this value

if (dry) { console.log(JSON.stringify({ model: model.id, parameters, hasImage: !!image, loop }, null, 2)); process.exit(0) }

const K = key(); const H = { "x-goog-api-key": K, "Content-Type": "application/json" }
const t0 = Date.now()
const start = await fetch(`${BASE}/models/${model.id}:predictLongRunning`, { method: "POST", headers: H, body: JSON.stringify({ instances: [instance], parameters }) })
const startJson = await start.json().catch(() => ({}))
if (!start.ok) {
  if (start.status === 429) die("429 quota/rate limit (Lite ≈ 10 generations/day on this tier; Fast has its own quota). Wait or switch --model. " + JSON.stringify(startJson).slice(0, 300))
  die(`start ${start.status}: ${JSON.stringify(startJson).slice(0, 500)}`)
}
let op = startJson
process.stdout.write("veo-video: generating")
while (!op.done) {
  await new Promise((r) => setTimeout(r, 8000)); process.stdout.write(".")
  if (Date.now() - t0 > 12 * 60 * 1000) die("\ntimed out after 12 min (operation " + op.name + ")")
  const r = await fetch(`${BASE}/${op.name}`, { headers: { "x-goog-api-key": K } })
  op = await r.json()
}
console.log("")
if (op.error) die("operation error: " + JSON.stringify(op.error).slice(0, 500))
const gvr = op.response?.generateVideoResponse
const uri = gvr?.generatedSamples?.[0]?.video?.uri
if (!uri) die("no video in response (often a safety filter — rephrase; no charge): " + JSON.stringify(gvr || op.response).slice(0, 500))

mkdirSync(dirname(resolve(out)), { recursive: true })
const stem = join(dirname(resolve(out)), basename(out, extname(out)))
const raw = `${stem}-raw.mp4`
const dl = await fetch(uri, { headers: { "x-goog-api-key": K }, redirect: "follow" })
if (!dl.ok) die(`download ${dl.status}`)
writeFileSync(raw, Buffer.from(await dl.arrayBuffer()))
appendFileSync(ledger,JSON.stringify({ t: new Date().toISOString(), model: model.id, seconds, resolution, usd: cost, out: basename(out), prompt: prompt.slice(0, 200) }) + "\n")

const final = resolve(out)
if (!ffmpeg) {
  writeFileSync(final, readFileSync(raw))
  console.log("veo-video: ffmpeg not found — copied raw (with audio). Install ffmpeg to get a muted web encode, loops and the poster.")
} else {
  // Web encode: no audio track (background video must be muted anyway), H.264 yuv420p, faststart, ~1.5–3 MB for 8 s 720p.
  const enc = ["-an", "-c:v", "libx264", "-preset", "slow", "-crf", "24", "-pix_fmt", "yuv420p", "-movflags", "+faststart"]
  if (loop === "pingpong") ff(["-i", raw, "-filter_complex", "[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0", ...enc, final])
  else if (loop === "xfade") {
    const d = 1, off = seconds - 2 * d // tail crossfades into the head; output = seconds - d long, seam invisible
    ff(["-i", raw, "-filter_complex",
      `[0:v]split[a][b];[a]trim=${d}:${seconds},setpts=PTS-STARTPTS[body];[b]trim=0:${d},setpts=PTS-STARTPTS[head];[body][head]xfade=transition=fade:duration=${d}:offset=${off}`,
      ...enc, final])
  } else ff(["-i", raw, ...enc, final])
  ff(["-i", final, "-frames:v", "1", "-q:v", "3", `${stem}-poster.jpg`])
  // Scroll-scrubbed footage needs every frame seekable: all-intra (bigger file — keep it short and 720p).
  if (scrub) ff(["-i", final, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-g", "1", "-pix_fmt", "yuv420p", "-movflags", "+faststart", `${stem}-scrub.mp4`])
}
const kb = (p) => existsSync(p) ? Math.round(statSync(p).size / 1024) : null
console.log(JSON.stringify({ file: final, kb: kb(final), poster: `${stem}-poster.jpg`, posterKb: kb(`${stem}-poster.jpg`), scrub: scrub ? `${stem}-scrub.mp4` : null, raw, usd: cost, seconds: Math.round((Date.now() - t0) / 1000) }, null, 2))
