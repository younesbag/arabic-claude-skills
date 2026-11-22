#!/usr/bin/env node
// Generate an art-directed image with Codex's built-in image tool (runs on the user's ChatGPT/Codex subscription —
// no API key). One image per call; call several in parallel for a set.
//
//   node codex-image.mjs --out public/img/hero.png --size 1536x1024 [--transparent] [--ref path/to/ref.png] "<prompt>"
//
// Sizes the tool accepts well: 1024x1024, 1536x1024 (landscape), 1024x1536 (portrait). Ask for transparent
// backgrounds for cut-out objects you will animate (they come back as PNG with alpha — verify below).
// Prints JSON {file, width, height, alpha, bytes}. Exit 1 if no image was produced.
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, statSync, copyFileSync, readdirSync } from "node:fs"
import { dirname, resolve, join, basename } from "node:path"

const argv = process.argv.slice(2)
const flag = (k) => argv.includes(`--${k}`)
const val = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const out = resolve(val("out", "generated.png"))
const size = val("size", "1536x1024")
const ref = val("ref", null)
const prompt = argv.filter((a, i) => !a.startsWith("--") && !["--out", "--size", "--ref"].includes(argv[i - 1])).join(" ")
if (!prompt) { console.error("usage: node codex-image.mjs --out file.png [--size WxH] [--transparent] [--ref img] \"prompt\""); process.exit(2) }

const dir = dirname(out)
mkdirSync(dir, { recursive: true })
const name = basename(out)
const instruction = [
  "Use your built-in image generation tool to create exactly ONE image.",
  `Size: ${size}.`,
  flag("transparent") ? "The background MUST be fully transparent (PNG with alpha); the subject is a clean cut-out with natural soft contact shadow only if it reads well on any background." : "",
  `Save the generated image into the current working directory with the exact file name ${name}. Do not create any other files. Print only the saved path.`,
  "Image brief:",
  prompt,
].filter(Boolean).join("\n")

const before = new Set(existsSync(dir) ? readdirSync(dir) : [])
const args = ["exec", "--skip-git-repo-check", "--sandbox", "workspace-write", "-C", dir]
if (ref) args.push("-i", resolve(ref))
args.push("-") // prompt via stdin: on Windows the shell would split a long argument
// On Windows codex is a .cmd shim, so it needs a shell — and the shell splits unquoted paths with spaces. Quote them.
const win = process.platform === "win32"
const q = (a) => (win && /[\s"&()^]/.test(a) ? `"${a.replace(/"/g, '\\"')}"` : a)
const r = spawnSync("codex", args.map(q), { input: instruction, encoding: "utf8", timeout: 15 * 60 * 1000, shell: win })
if (!existsSync(out)) {
  // the tool sometimes picks its own name — take the newest new png in the folder
  const fresh = readdirSync(dir).filter((f) => !before.has(f) && /\.png$/i.test(f)).map((f) => join(dir, f)).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)
  if (fresh[0]) copyFileSync(fresh[0], out)
}
if (!existsSync(out)) { console.error("no image produced\n" + (r.stdout || "").slice(-800) + (r.stderr || "").slice(-800)); process.exit(1) }
const buf = readFileSync(out)
const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20), colorType = buf[25]
console.log(JSON.stringify({ file: out, width: w, height: h, alpha: colorType === 6 || colorType === 4, bytes: buf.length }))
