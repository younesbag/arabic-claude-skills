// Minimal headless-browser driver over the DevTools Protocol. No npm install: Node >= 22 has WebSocket built in.
// Finds Chrome / Edge / Chromium automatically (override with env BROWSER=<path>).
// ALWAYS deletes its temporary profile on exit (temp profiles once filled a disk to 0 bytes).
import { spawn } from "node:child_process"
import { existsSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"

const CANDIDATES = [
  process.env.BROWSER,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "C:/Program Files/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
  "/usr/bin/microsoft-edge",
].filter(Boolean)

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * open({ width, height, mobile, reducedMotion, block }) -> page
 * page: { send, ev, shot, nav, close }
 * block: URL patterns fulfilled with 204 (analytics, payments) — default blocks common trackers + /api/track/* + /api/checkout*.
 */
export async function open({ width = 1440, height = 900, mobile = false, reducedMotion = false, block } = {}) {
  const exe = CANDIDATES.find((p) => existsSync(p))
  if (!exe) throw new Error("No Chrome/Edge found. Set env BROWSER to a Chromium-based browser path.")
  const port = 9300 + Math.floor(Math.random() * 600)
  const profile = join(tmpdir(), `lp-cdp-${port}-${Date.now()}`)
  const proc = spawn(exe, ["--headless=new", `--remote-debugging-port=${port}`, `--user-data-dir=${profile}`, "--no-first-run", "--hide-scrollbars", "--disable-extensions", "about:blank"], { stdio: "ignore" })
  let targets = []
  for (let i = 0; i < 60; i++) {
    try { targets = await (await fetch(`http://127.0.0.1:${port}/json`)).json(); if (targets.length) break } catch {}
    await sleep(200)
  }
  const target = targets.find((t) => t.type === "page")
  if (!target) { proc.kill(); throw new Error("Browser did not start") }
  const ws = new WebSocket(target.webSocketDebuggerUrl)
  await new Promise((r) => ws.addEventListener("open", r))
  let id = 0
  const pending = new Map()
  const listeners = []
  const send = (method, params = {}) => new Promise((r) => { const i = ++id; pending.set(i, r); ws.send(JSON.stringify({ id: i, method, params })) })
  ws.addEventListener("message", (e) => {
    const m = JSON.parse(e.data)
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id) }
    if (m.method === "Fetch.requestPaused") send("Fetch.fulfillRequest", { requestId: m.params.requestId, responseCode: 204, body: "" })
    for (const l of listeners) l(m)
  })
  const ev = async (expr) => {
    const r = await send("Runtime.evaluate", { expression: expr, awaitPromise: true, returnByValue: true })
    if (r.result?.exceptionDetails) throw new Error(r.result.exceptionDetails.exception?.description || "evaluate failed")
    return r.result?.result?.value
  }
  await send("Page.enable"); await send("Runtime.enable"); await send("DOM.enable"); await send("CSS.enable")
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: 1, mobile, screenWidth: width, screenHeight: height })
  if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true })
  if (reducedMotion) await send("Emulation.setEmulatedMedia", { features: [{ name: "prefers-reduced-motion", value: "reduce" }] })
  const patterns = block ?? ["*/api/track*", "*/api/checkout*", "*google-analytics.com*", "*googletagmanager.com*", "*/_vercel/insights*", "*plausible.io*", "*posthog*", "*segment.io*"]
  if (patterns.length) await send("Fetch.enable", { patterns: patterns.map((urlPattern) => ({ urlPattern })) })
  const page = {
    send, ev,
    on: (fn) => listeners.push(fn),
    async nav(url, waitMs = 2500) {
      const loaded = new Promise((r) => { const l = (m) => { if (m.method === "Page.loadEventFired") r() }; listeners.push(l) })
      await send("Page.navigate", { url })
      await Promise.race([loaded, sleep(15000)])
      await sleep(waitMs)
    },
    async shot(file, { fullClip } = {}) {
      const { writeFileSync, mkdirSync } = await import("node:fs")
      const { dirname } = await import("node:path")
      mkdirSync(dirname(file), { recursive: true })
      const s = await send("Page.captureScreenshot", { format: "png", ...(fullClip ? { clip: fullClip, captureBeyondViewport: true } : {}) })
      writeFileSync(file, Buffer.from(s.result.data, "base64"))
      return file
    },
    async close() {
      try { await send("Browser.close") } catch {}
      try { ws.close() } catch {}
      // kill the whole process tree (Edge/Chrome children keep the profile locked otherwise)
      if (process.platform === "win32") { try { (await import("node:child_process")).spawnSync("taskkill", ["/PID", String(proc.pid), "/T", "/F"], { stdio: "ignore" }) } catch {} }
      else proc.kill("SIGKILL")
      for (let i = 0; i < 10; i++) {
        await sleep(500)
        try { rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 200 }) } catch {}
        if (!existsSync(profile)) break
      }
    },
  }
  return page
}
