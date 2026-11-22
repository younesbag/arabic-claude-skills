#!/usr/bin/env node
// Screenshots at exact sizes (real viewport emulation — never `--window-size`, which silently widens phones).
//
//   node shot.mjs <url> --out <dir> [--w 1440 --h 900] [--mobile] [--reduced]
//        [--sections]                      one capture per top-level <section>/<footer>
//        [--at 0,900,1800]                  captures at given scrollY values
//        [--frames 400,900,1500,2500,6000]  time-lapse of the load animation (ms after navigation start)
//        [--hover "<css selector>"]         move the mouse onto an element, wait, capture (hover states)
//        [--focus "<css selector>"]         focus an element, capture (focus states)
//        [--wait 2500]
// Prints JSON with files written, scrollWidth (must equal width) and scrollHeight.
import { open, sleep } from "./cdp.mjs"
import { join } from "node:path"

const argv = process.argv.slice(2)
const url = argv[0]
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : (argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : true) }
const out = arg("out", "shots")
const w = Number(arg("w", 1440)), h = Number(arg("h", 900))
const tag = `${w}x${h}`
const page = await open({ width: w, height: h, mobile: !!arg("mobile", false), reducedMotion: !!arg("reduced", false) })
const files = []
try {
  const frames = arg("frames", null)
  if (frames) {
    const t0 = Date.now()
    page.send("Page.navigate", { url })
    for (const t of String(frames).split(",").map(Number)) {
      await sleep(Math.max(0, t - (Date.now() - t0)))
      files.push(await page.shot(join(out, `${tag}-t${t}.png`)))
    }
  } else {
    await page.nav(url, Number(arg("wait", 2500)))
    await page.ev("document.documentElement.style.scrollBehavior='auto'")
    let ys = [0]
    if (arg("sections", false)) ys = await page.ev(`[...document.querySelectorAll('body section, body footer')].filter(s=>!s.parentElement.closest('section')).map(s=>Math.max(0,Math.round(s.getBoundingClientRect().top+scrollY)))`)
    else if (arg("at", null)) ys = String(arg("at")).split(",").map(Number)
    const hover = arg("hover", null), focus = arg("focus", null)
    if (hover || focus) {
      const sel = JSON.stringify(hover || focus)
      const c = await page.ev(`(()=>{const e=document.querySelector(${sel});if(!e)return null;e.scrollIntoView({block:'center'});const r=e.getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()`)
      if (!c) throw new Error(`selector not found: ${hover || focus}`)
      await sleep(400)
      if (hover) await page.send("Input.dispatchMouseEvent", { type: "mouseMoved", x: c[0], y: c[1] })
      else await page.ev(`document.querySelector(${sel}).focus({focusVisible:true})`)
      await sleep(1200)
      files.push(await page.shot(join(out, `${tag}-${hover ? "hover" : "focus"}.png`)))
    } else {
      for (const [k, y] of ys.entries()) {
        await page.ev(`window.scrollTo(0, ${y})`)
        await sleep(900)
        files.push(await page.shot(join(out, `${tag}-${String(k).padStart(2, "0")}.png`)))
      }
    }
  }
  const sw = await page.ev("document.documentElement.scrollWidth")
  const sh = await page.ev("document.documentElement.scrollHeight")
  console.log(JSON.stringify({ files, scrollWidth: sw, width: w, scrollHeight: sh, overflowX: sw > w }, null, 1))
} finally {
  await page.close()
}
