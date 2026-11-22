#!/usr/bin/env node
// Measured quality gates for a landing page. Every gate prints numbers, never a vibe.
//
//   node audit.mjs <url> --cta "<css selector of the primary CTA>" [--text out.txt]
//                  [--sizes 360x740m,390x844m,768x1024,1280x800,1440x900]
//
// Per size: horizontal overflow · primary CTA above the fold · one <h1> + its line count · fonts ACTUALLY rendered
// (CSS.getPlatformFontsForNode — not the CSS you wrote) · number of distinct font sizes · longest reading line
// (characters per visual line) · touch targets (<24px hard, <44px advisory on mobile) · obstructed controls
// (elementFromPoint; fixed/sticky overlays ignored) · text contrast from REAL PIXELS (text hidden, viewport
// captured, worst background pixels under each line — works over images, gradients and grids) · CLS during load
// and a full scroll · uncaught errors. Then a reduced-motion pass: no text may stay invisible.
// Exit code 1 if any hard gate fails. Analytics / checkout requests are blocked (cdp.mjs).
import { open, sleep } from "./cdp.mjs"
import { decodePng, lum, ratio } from "./png.mjs"
import { writeFileSync } from "node:fs"

const argv = process.argv.slice(2)
const url = argv[0]
const arg = (k, d) => { const i = argv.indexOf(`--${k}`); return i < 0 ? d : argv[i + 1] }
const cta = arg("cta", null)
const textOut = arg("text", null)
const sizes = arg("sizes", "360x740m,390x844m,768x1024,1280x800,1440x900").split(",").map((s) => {
  const m = s.match(/^(\d+)x(\d+)(m?)$/); return { w: +m[1], h: +m[2], mobile: !!m[3] }
})

// ── in-page structural probe (no colour math here) ──
const STRUCT = String.raw`
(() => {
  const visible = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== 'hidden' && s.display !== 'none' && +s.opacity > 0.01 }
  const inScroller = (el) => { for (let n = el.parentElement; n && n !== document.body; n = n.parentElement) if (getComputedStyle(n).overflowX !== 'visible') return true; return false }
  const out = { sizes: {}, longLines: [], tiny: [], small: [], blocked: [], wide: [] }
  const W = innerWidth
  const texts = [...document.querySelectorAll('body *')].filter(el => [...el.childNodes].some(n => n.nodeType === 3 && n.textContent.trim().length > 1) && visible(el) && !el.closest('[aria-hidden="true"]'))
  for (const el of texts) {
    const fs = parseFloat(getComputedStyle(el).fontSize); out.sizes[fs] = (out.sizes[fs] || 0) + 1
    const r = el.getBoundingClientRect(); if ((r.right > W + 1 || r.left < -1) && !inScroller(el)) out.wide.push(el.tagName + ':' + el.textContent.trim().slice(0, 30))
  }
  for (const p of [...document.querySelectorAll('p, li, dd, blockquote')].filter(visible)) {
    const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT); const lines = {}; let n
    while ((n = walker.nextNode())) { const re = /\S+/g; let m
      while ((m = re.exec(n.textContent))) { const rg = document.createRange(); rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length); const rc = rg.getClientRects()[0]; if (!rc) continue; const k = Math.round(rc.top / 4); lines[k] = (lines[k] || 0) + m[0].length + 1 } }
    const mx = Math.max(0, ...Object.values(lines)); if (mx > 80) out.longLines.push({ chars: mx, text: p.textContent.trim().slice(0, 40) })
  }
  for (const el of [...document.querySelectorAll('a[href], button, summary, input, select, textarea, [role=button]')].filter(visible)) {
    const r = el.getBoundingClientRect()
    const lbl = (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 24)
    if (r.height < 24 || r.width < 24) out.tiny.push(el.tagName + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + lbl)
    else if (r.height < 44) out.small.push(el.tagName + ' ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + lbl)
    if (r.top >= 0 && r.bottom <= innerHeight && r.left >= 0 && r.right <= W) {
      const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
      const overlay = hit && (() => { for (let x = hit; x; x = x.parentElement) { const ps = getComputedStyle(x).position; if (ps === 'fixed' || ps === 'sticky') return true } return false })()
      if (hit && hit !== el && !el.contains(hit) && !hit.contains(el) && !overlay) out.blocked.push(lbl + ' <- ' + hit.tagName)
    }
  }
  const h1 = document.querySelector('h1'); let h1Lines = 0
  if (h1) { const rg = document.createRange(); rg.selectNodeContents(h1); h1Lines = new Set([...rg.getClientRects()].map(q => Math.round(q.top))).size }
  out.h1Lines = h1Lines; out.h1Count = document.querySelectorAll('h1').length
  return out
})()`

// ── contrast from pixels: list text runs in the viewport, hide all text, capture, compare ──
const LIST_TEXT = String.raw`
(() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1
  const cx = cv.getContext('2d', { willReadFrequently: true })
  const parse = (c) => { cx.clearRect(0,0,1,1); cx.fillStyle = 'rgba(0,0,0,0)'; cx.fillStyle = c; cx.fillRect(0,0,1,1); const d = cx.getImageData(0,0,1,1).data; return [d[0], d[1], d[2], d[3] / 255] }
  const res = []
  for (const el of document.querySelectorAll('body *')) {
    if (el.closest('svg,[aria-hidden="true"]')) continue
    const own = [...el.childNodes].filter(n => n.nodeType === 3 && n.textContent.trim().length > 1)
    if (!own.length) continue
    const s = getComputedStyle(el)
    if (s.visibility === 'hidden' || s.display === 'none') continue
    let op = 1; for (let n = el; n; n = n.parentElement) op *= +getComputedStyle(n).opacity
    if (op < 0.05) continue
    for (const t of own) {
      const rg = document.createRange(); rg.selectNodeContents(t)
      for (const r of rg.getClientRects()) {
        if (r.width < 3 || r.height < 4 || r.top < 0 || r.bottom > innerHeight || r.left < 0 || r.right > innerWidth) continue
        // only what is actually on top at that point: skips text under a fixed header, inside closed <details>, behind overlays
        const hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)
        if (!hit || !(hit === el || el.contains(hit) || hit.contains(el))) continue
        // a pointer-events:none fixed layer (sticky bar mid-hide, progress gauge) can still paint over the text
        if (document.elementsFromPoint(r.left + r.width / 2, r.top + r.height / 2).length && [...document.querySelectorAll('body *')].some(f => f !== el && !f.contains(el) && getComputedStyle(f).position === 'fixed' && getComputedStyle(f).visibility !== 'hidden' && (() => { const q = f.getBoundingClientRect(); return q.width > 0 && r.left < q.right && r.right > q.left && r.top < q.bottom && r.bottom > q.top })())) continue
        let fixed = false; for (let a = el; a; a = a.parentElement) if (getComputedStyle(a).position === 'fixed') { fixed = true; break }
        res.push({ x: r.left, y: r.top, w: r.width, h: r.height, fg: parse(s.color), op, fs: parseFloat(s.fontSize), fw: +s.fontWeight, text: el.textContent.trim().slice(0, 40), fixed })
      }
    }
  }
  return res
})()`
const HIDE = "(()=>{for(const e of document.querySelectorAll('body *')){if(getComputedStyle(e).position==='fixed')e.setAttribute('data-lp-fx','')}const s=document.createElement('style');s.id='lp-hide';s.textContent='[data-lp-fx]{visibility:hidden!important}*{transition:none!important;color:transparent!important;-webkit-text-fill-color:transparent!important;text-shadow:none!important;text-decoration-color:transparent!important;caret-color:transparent!important}';document.head.appendChild(s)})()"
const SHOW = "document.getElementById('lp-hide')?.remove();document.querySelectorAll('[data-lp-fx]').forEach(e=>e.removeAttribute('data-lp-fx'))"

async function pixelContrast(page) {
  // let running opacity/colour transitions (scroll reveals) finish before reading colours
  await page.ev("Promise.race([Promise.all(document.getAnimations().filter(a=>a instanceof CSSTransition).map(a=>a.finished.catch(()=>{}))),new Promise(r=>setTimeout(r,1500))])")
  const runs = await page.ev(LIST_TEXT)
  if (!runs.length) return []
  const HIDE_TEXT_ONLY = HIDE.replace("if(getComputedStyle(e).position==='fixed')e.setAttribute('data-lp-fx','')", "")
  await page.ev(HIDE_TEXT_ONLY); await sleep(120)
  const shotA = await page.send("Page.captureScreenshot", { format: "png" })
  await page.ev(SHOW)
  await page.ev(HIDE); await sleep(120)
  const shotB = await page.send("Page.captureScreenshot", { format: "png" })
  await page.ev(SHOW)
  const imgA = decodePng(Buffer.from(shotA.result.data, "base64"))
  const imgB = decodePng(Buffer.from(shotB.result.data, "base64"))
  const fails = []
  for (const r of runs) {
    const img = r.fixed ? imgA : imgB
    const x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y)), x1 = Math.min(img.w - 1, Math.ceil(r.x + r.w)), y1 = Math.min(img.h - 1, Math.ceil(r.y + r.h))
    const ls = []
    let mr = 0, mg = 0, mb = 0
    for (let y = y0; y <= y1; y += 2) for (let x = x0; x <= x1; x += 2) {
      const o = (y * img.w + x) * 4; const R = img.px[o], G = img.px[o + 1], B = img.px[o + 2]
      ls.push(lum(R, G, B)); mr += R; mg += G; mb += B
    }
    if (!ls.length) continue
    const k = ls.length; mr /= k; mg /= k; mb /= k
    const a = r.fg[3] * r.op
    const fg = [0, 1, 2].map((i) => r.fg[i] * a + [mr, mg, mb][i] * (1 - a))
    const lf = lum(...fg)
    const rs = ls.map((lb) => ratio(lf, lb)).sort((p, q) => p - q)
    const worst = rs[Math.floor(rs.length * 0.1)] // 10th percentile: ignores a stray border pixel, catches busy images
    const large = r.fs >= 24 || (r.fs >= 18.66 && r.fw >= 700)
    if (worst < (large ? 3 : 4.5)) fails.push({ text: r.text, ratio: +worst.toFixed(2), size: r.fs })
  }
  return fails
}

async function renderedFonts(page, selector) {
  const doc = await page.send("DOM.getDocument", { depth: 1 })
  const q = await page.send("DOM.querySelector", { nodeId: doc.result.root.nodeId, selector })
  if (!q.result?.nodeId) return null
  const f = await page.send("CSS.getPlatformFontsForNode", { nodeId: q.result.nodeId })
  return (f.result?.fonts || []).map((x) => `${x.familyName}${x.isCustomFont ? "" : " (system)"}`).join(", ")
}

const report = { url, sizes: [], hardFails: [] }
for (const s of sizes) {
  const page = await open({ width: s.w, height: s.h, mobile: s.mobile })
  const errors = []
  page.on((m) => { if (m.method === "Runtime.exceptionThrown") errors.push(m.params.exceptionDetails?.exception?.description?.slice(0, 160)) })
  await page.send("Page.addScriptToEvaluateOnNewDocument", { source: "window.__cls=0;new PerformanceObserver(l=>{for(const e of l.getEntries()){if(!e.hadRecentInput)window.__cls+=e.value}}).observe({type:'layout-shift',buffered:true})" })
  try {
    await page.nav(url, 3500)
    await page.ev("document.documentElement.style.scrollBehavior='auto'")
    const fold = cta ? await page.ev(`(()=>{const e=document.querySelector(${JSON.stringify(cta)});if(!e)return null;const r=e.getBoundingClientRect();return {bottom:Math.round(r.bottom),vh:innerHeight}})()`) : null
    const fonts = { h1: await renderedFonts(page, "h1"), h2: await renderedFonts(page, "h2"), p: await renderedFonts(page, "p") }
    const first = await page.ev(STRUCT)
    const seen = new Map(), blocked = new Set(first.blocked)
    for (const f of await pixelContrast(page)) seen.set(f.text + f.size, f)
    const H = await page.ev("document.documentElement.scrollHeight")
    for (let y = Math.round(s.h * 0.85); y < H; y += Math.round(s.h * 0.85)) {
      await page.ev(`window.scrollTo(0,${y})`); await sleep(900)
      for (const f of await pixelContrast(page)) seen.set(f.text + f.size, f)
      for (const b of (await page.ev(STRUCT)).blocked) blocked.add(b)
    }
    await sleep(500)
    const last = await page.ev(STRUCT)
    const cls = await page.ev("window.__cls")
    const sw = await page.ev("document.documentElement.scrollWidth")
    const row = {
      size: `${s.w}x${s.h}${s.mobile ? " mobile" : ""}`,
      overflowX: sw > s.w ? `${sw}px` : false,
      fold: fold ? (fold.bottom <= fold.vh ? `ok (${fold.bottom}/${fold.vh})` : `BELOW FOLD (${fold.bottom}/${fold.vh})`) : "n/a (pass --cta)",
      h1Lines: first.h1Lines, h1Count: first.h1Count, fonts,
      distinctFontSizes: Object.keys(last.sizes).length,
      longLines: last.longLines.slice(0, 6),
      contrastFails: [...seen.values()].slice(0, 15),
      targetsUnder24: last.tiny.slice(0, 12),
      targetsUnder44Advisory: s.mobile ? last.small.slice(0, 12) : undefined,
      obstructed: [...blocked].slice(0, 8),
      outsideViewport: last.wide.slice(0, 6),
      cls: +cls.toFixed(4),
      errors: errors.slice(0, 5),
    }
    report.sizes.push(row)
    const t = row.size
    if (row.overflowX) report.hardFails.push(`${t}: horizontal overflow ${row.overflowX}`)
    if (row.outsideViewport.length) report.hardFails.push(`${t}: ${row.outsideViewport.length} text elements outside the viewport`)
    if (fold && fold.bottom > fold.vh) report.hardFails.push(`${t}: primary CTA below the fold`)
    if (first.h1Count !== 1) report.hardFails.push(`${t}: ${first.h1Count} h1 elements`)
    if (row.contrastFails.length) report.hardFails.push(`${t}: ${seen.size} contrast failures`)
    if (row.obstructed.length) report.hardFails.push(`${t}: ${row.obstructed.length} obstructed controls`)
    if (s.mobile && row.targetsUnder24.length) report.hardFails.push(`${t}: ${row.targetsUnder24.length} touch targets under 24px`)
    if (row.longLines.some((l) => l.chars > 95)) report.hardFails.push(`${t}: reading lines over 95 characters`)
    if (row.cls > 0.1) report.hardFails.push(`${t}: CLS ${row.cls}`)
    if (errors.length) report.hardFails.push(`${t}: uncaught errors`)
    if (textOut && s === sizes[sizes.length - 1]) {
      writeFileSync(textOut, await page.ev("document.body.innerText.replace(/[ \\t\\u00a0]+/g,' ').replace(/\\n\\s*\\n+/g,'\\n').trim()"))
    }
  } finally {
    await page.close()
  }
}

{ // reduced motion: everything must be visible without animation
  const page = await open({ width: 390, height: 844, mobile: true, reducedMotion: true })
  try {
    await page.nav(url, 2500)
    const H = await page.ev("document.documentElement.scrollHeight")
    for (let y = 0; y < H; y += 600) { await page.ev(`window.scrollTo(0,${y})`); await sleep(80) }
    const hidden = await page.ev(`[...document.querySelectorAll('h1,h2,h3,p,li,a,button')].filter(e=>{if(!e.getClientRects().length||e.closest('details:not([open])'))return false;let r=e.getBoundingClientRect();for(let a=e.parentElement;a&&a!==document.body;a=a.parentElement){if(getComputedStyle(a).overflow!=='visible'){const q=a.getBoundingClientRect();if(Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top)<1)return false}}for(let n=e;n&&n!==document.body;n=n.parentElement){const s=getComputedStyle(n);if(s.display==='none')return false;if(+s.opacity<0.05||s.visibility==='hidden')return true}return false}).map(e=>e.tagName+':'+e.textContent.trim().slice(0,30)).slice(0,10)`)
    report.reducedMotion = { invisibleText: hidden }
    if (hidden.length) report.hardFails.push(`reduced motion: ${hidden.length} text elements stay invisible`)
  } finally { await page.close() }
}

report.verdict = report.hardFails.length ? "FAIL" : "PASS"
console.log(JSON.stringify(report, null, 1))
process.exit(report.hardFails.length ? 1 : 0)
