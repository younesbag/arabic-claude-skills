"use client"
/**
 * REFERENCE IMPLEMENTATION of a signature hero stage — adapt the GEOMETRY to your concept; keep the MECHANICS.
 * Do not ship this file unchanged: the generic "units on a grid" below is a placeholder for YOUR object
 * (a roast curve, a ledger, a route, an ECG trace…). What you keep:
 *   1. geometry generated in code (arrays → SVG), roles per element: base / progress / climax / next / future
 *   2. timings derived from structure into a CSS var (--d), one source of truth
 *   3. final state = base CSS; animations only fill-mode `both` from an empty first keyframe
 *   4. play-when-seen: paused until data-play (IO threshold .45 + fonts.ready + 2 rAF), 4 s fallback set by an inline
 *      script that also adds `js` to <html> before paint (see PAGE SNIPPET at the bottom)
 *   5. pointer tilt on fine pointers only, written to CSS vars via rAF (no React state)
 *   6. aria-hidden: the stage carries no words
 * Framework-free version: same SVG markup + the same CSS + the two effects rewritten as plain functions on DOMContentLoaded.
 */
import { useEffect, useRef, type CSSProperties } from "react"

type Role = "base" | "progress" | "climax" | "next" | "future"
type Unit = { cx: number; cy: number; r: number; role: Role; order: number }

// ── geometry (REPLACE with your object — this neutral placeholder is nodes along a curve, NOT a design) ──
const N = 14
const curveY = (t: number) => 300 - 220 * t + 40 * Math.sin(t * Math.PI * 3)
function buildUnits(): Unit[] {
  // reading-start side first (RTL: start at the right) — "forward" follows the language
  return Array.from({ length: N }, (_, i) => {
    const t = i / (N - 1)
    const role: Role = i < 8 ? "base" : i < 10 ? "progress" : i === 10 ? "climax" : i === 11 ? "next" : "future"
    return { cx: 760 - t * 720, cy: curveY(t), r: role === "climax" ? 22 : 12, role, order: i }
  })
}
const UNITS = buildUnits()
const PATH = UNITS.map((u, i) => `${i ? "L" : "M"}${u.cx.toFixed(1)} ${u.cy.toFixed(1)}`).join("")
const delayOf = (u: Unit) => (u.role === "climax" ? 1.75 : u.role === "next" || u.role === "future" ? 2.0 + u.order * 0.03 : 0.25 + u.order * 0.11)
const d = (s: number) => ({ "--d": `${s.toFixed(2)}s` }) as CSSProperties

function usePlayWhenSeen(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      document.fonts?.ready.then(() => { raf = requestAnimationFrame(() => { raf = requestAnimationFrame(() => el.setAttribute("data-play", "")) }) })
        .catch(() => el.setAttribute("data-play", ""))
    }, { threshold: 0.45 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [ref])
}

function usePointerTilt(ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    const el = ref.current
    if (!el || !matchMedia("(pointer: fine)").matches || matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const host = el.closest("section") ?? el
    let raf = 0, tx = 0, ty = 0
    const write = () => { raf = 0; el.style.setProperty("--mx", tx.toFixed(3)); el.style.setProperty("--my", ty.toFixed(3)) }
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect()
      tx = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width))
      ty = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height))
      if (!raf) raf = requestAnimationFrame(write)
    }
    const leave = () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(write) }
    host.addEventListener("pointermove", move as EventListener, { passive: true })
    host.addEventListener("pointerleave", leave)
    return () => { host.removeEventListener("pointermove", move as EventListener); host.removeEventListener("pointerleave", leave); cancelAnimationFrame(raf) }
  }, [ref])
}

export function SignatureStage({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement | null>(null)
  usePlayWhenSeen(ref)
  usePointerTilt(ref)
  return (
    <div ref={ref} aria-hidden="true" className={`sg ${className}`}>
      <svg viewBox="0 0 800 380" className="sg-svg" focusable="false">
        <g className="sg-layer">
          <path d={PATH} pathLength={1} className="sg-line" style={d(0.1)} />
          {UNITS.map((u) => (
            <circle key={u.order} cx={u.cx} cy={u.cy} r={u.r}
              pathLength={u.role === "base" || u.role === "progress" ? 1 : undefined}
              className={`sg-unit sg-${u.role}`} style={d(delayOf(u))} />
          ))}
        </g>
      </svg>
    </div>
  )
}

/* ── CSS (put in your scoped stylesheet; rename tokens to DESIGN.md) ──
.sg { --mx: 0; --my: 0; perspective: 1600px; }
.sg-svg { display: block; width: 100%; height: auto; overflow: visible;
  transform: rotateX(calc(var(--my) * -3.5deg)) rotateY(calc(var(--mx) * 5deg)); transition: transform .9s cubic-bezier(.16,1,.3,1); }
.sg-svg :is(rect, path, circle) { vector-effect: non-scaling-stroke; }
.sg-unit { transform-box: fill-box; transform-origin: center; }
.sg-line { fill: none; stroke: var(--unit-line); }
.sg-base, .sg-progress { fill: var(--unit-fill); stroke: var(--unit-line); }
.sg-climax { fill: var(--accent); }
.sg-next, .sg-future { fill: transparent; stroke: var(--unit-line); stroke-dasharray: 6 4; transition: fill .45s, stroke .45s; }
#hero:has(.cta:hover, .cta:focus-visible) .sg-next { fill: color-mix(in srgb, var(--accent) 28%, transparent); stroke: var(--accent); }
@keyframes sgDraft { 0% { stroke-dasharray: 1; stroke-dashoffset: 1; fill-opacity: 0 } 55% { stroke-dasharray: 1; stroke-dashoffset: 0; fill-opacity: 0 } 100% { stroke-dasharray: 1; stroke-dashoffset: 0; fill-opacity: 1 } }
@keyframes sgClimax { 0% { opacity: 0; transform: translateY(-56px) scale(.94) } 45% { opacity: 1 } 100% { opacity: 1; transform: none } }
@keyframes sgFade { from { opacity: 0 } }
@keyframes sgDraw { from { stroke-dasharray: 1; stroke-dashoffset: 1 } to { stroke-dasharray: 1; stroke-dashoffset: 0 } }
@media (prefers-reduced-motion: no-preference) {
  .sg .sg-line { animation: sgDraw 1.6s cubic-bezier(.65,0,.35,1) var(--d) both; }
  .sg :is(.sg-base, .sg-progress) { animation: sgDraft .75s cubic-bezier(.65,0,.35,1) var(--d) both; }
  .sg .sg-climax { animation: sgClimax .75s cubic-bezier(.34,1.5,.64,1) var(--d) both; }
  .sg :is(.sg-next, .sg-future) { animation: sgFade .5s ease-out var(--d) both; }
  .js .sg:not([data-play]) * { animation-play-state: paused !important; }
}
@media (prefers-reduced-motion: reduce) { .sg * { animation: none !important; transition: none !important; } }
*/

/* ── PAGE SNIPPET (render once, BEFORE the hero markup) ──
<script dangerouslySetInnerHTML={{ __html:
  "document.documentElement.classList.add('js');setTimeout(function(){document.querySelectorAll('.sg').forEach(function(e){e.setAttribute('data-play','')})},4000)" }} />
*/
