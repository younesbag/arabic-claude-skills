/* Numeric self-check of the grammar (run: node tools/grammar-check.mjs). Pure modules only (no React/DOM).
   Asserts the measured behaviour the grammar promises — a failing line means a default drifted from its source. */
import {E} from '../ease';
import {makeGrid} from './beat';
import {carryCut} from './carryCut';
import {EG, logScale, slopeIn} from './easings';
import {rigAt} from './rig';
import {SPRING, snapSpringP, springProfile, springTo} from './springs';
import {stagger} from './stagger';
import {ambientPush} from './ambient';

type Row = {check: string; value: string; want: string; ok: boolean};
const rows: Row[] = [];
const expect = (check: string, v: number, lo: number, hi: number, unit = '') => rows.push({check, value: `${v.toFixed(2)}${unit}`, want: `${lo}–${hi}${unit}`, ok: v >= lo && v <= hi});

// a1 springs (TEMPLATE_PLAN a1 unit test)
const house = springProfile(SPRING.HOUSE);
expect('SPRING.HOUSE overshoot', house.overshootPct, 9, 12, ' %');
expect('SPRING.HOUSE settle (±2 %)', house.settleFrame, 18, 30, ' f');
const land = springProfile(SPRING.LAND);
expect('SPRING.LAND overshoot', land.overshootPct, 16, 20, ' %');
expect('SPRING.LAND settle (±2 %, 2nd lobe)', land.settleFrame, 30, 40, ' f');
const snap = springProfile(SPRING.SNAP);
expect('SPRING.SNAP overshoot', snap.overshootPct, 10, 19, ' %');
// SLAM used 1.65 → 1: undershoot below 1 in % of the rest value (R07 0.92)
let minSlam = Infinity;
for (let f = 0; f < 120; f++) minSlam = Math.min(minSlam, springTo(f, 0, 1.65, 1, SPRING.SLAM));
expect('SPRING.SLAM 1.65→1 undershoot', (1 - minSlam) * 100, 6, 9, ' %');
// POP 0.47 → 1: peak ≈ 1.09 (R07 CTA)
let maxPop = 0;
for (let f = 0; f < 120; f++) maxPop = Math.max(maxPop, springTo(f, 0, 0.47, 1, SPRING.POP));
expect('SPRING.POP 0.47→1 peak', maxPop, 1.04, 1.1);
expect('SPRING.GOO overshoot (R05 +26 %)', springProfile(SPRING.GOO).overshootPct, 24, 28, ' %');
expect('SPRING.OVERDAMPED overshoot', springProfile(SPRING.OVERDAMPED).overshootPct, 0, 0.5, ' %');
expect('SPRING.HOUSE rise 10→90 % (R02 6–8 f)', house.rise1090, 5, 8, ' f');

// snap-then-settle: starts moving, keeps the house overshoot range
expect('snapSpring HOUSE travel in frame 1', snapSpringP(1, 0) * 100, 14, 24, ' %');
let maxSS = 0;
for (let f = 0; f < 120; f++) maxSS = Math.max(maxSS, snapSpringP(f, 0));
expect('snapSpring HOUSE overshoot', (maxSS - 1) * 100, 10, 19, ' %');
expect('snapSpring v0=0 equals Remotion spring (f10)', Math.abs(snapSpringP(10, 0, SPRING.HOUSE, 0) - springTo(10, 0, 0, 1, SPRING.HOUSE)) * 1000, 0, 1, ' ‰');

// a2 easings: front-loading
expect('snapDrift travel at 5 % of time', E.snapDrift(0.05) * 100, 18, 30, ' %');
expect('snapDrift travel at 10 % of time', E.snapDrift(0.1) * 100, 38, 48, ' %');
expect('outExpo endpoints exact', EG.outExpo(1) + EG.outExpo(0), 1, 1);
expect('logScale midpoint of 1→4 (linear ease) = 2', logScale(50, 0, 100, 1, 4, (t) => t), 1.999, 2.001);

// a3 carry cut: velocity matched across the cut
const vec = {y: -180};
const pre = carryCut(99, 100, vec);
const at = carryCut(100, 100, vec);
const post = carryCut(101, 100, vec);
const vOut = at.out.ty - pre.out.ty; // velocity entering the cut (px/f)
const vIn = post.in.ty - at.in.ty; // velocity leaving the cut
expect('carryCut |v_in / v_out|', Math.abs(vIn / vOut), 0.6, 1.4);
expect('carryCut same direction', Math.sign(vIn) === Math.sign(vOut) ? 1 : 0, 1, 1);
expect('outExpo initial slope', slopeIn(EG.outExpo), 6.5, 7.2);

// a5 beat grid
const g = makeGrid(127.9, 60, 113, 4, false);
expect('grid 127.9 BPM beat length', g.beatLen, 28.1, 28.2, ' f');
expect('grid beatF(8) error', Math.abs(g.nearestBeat(g.beatF(8)).err), 0, 0.5, ' f');
expect('grid quantise(150, 8th) from f113', g.quantise(150, 2), 155, 155);

// a7 stagger (R03 caption 2, 2, 3, 4 f with accel)
expect('stagger(3, 2.5)', stagger(3, 2.5), 7, 8, ' f');

// a8 ambient push
expect('ambientPush 3.5 %/s after 1 s', (ambientPush(60, 0, 3.5) - 1) * 100, 3.49, 3.51, ' %');

// a9 rig: no interior key parks, and holds keep creeping
const keys = [
  {f: 0, x: 960, y: 540, s: 1},
  {f: 60, x: 1400, y: 540, s: 1.4},
  {f: 120, x: 1400, y: 700, s: 1.4, hold: true},
  {f: 200, x: 600, y: 500, s: 1.1},
];
let minSpeed = Infinity;
for (let f = 1; f < 260; f++) {
  const a = rigAt(keys, f - 1, {push: 1});
  const b = rigAt(keys, f, {push: 1});
  const v = Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(Math.log(b.s) - Math.log(a.s)) * 1000;
  minSpeed = Math.min(minSpeed, v);
}
expect('rig min speed (px/f + 1000·dln s)', minSpeed, 0.1, 1e9);
let restarts = 0;
let moving = true;
for (let f = 1; f < 260; f++) {
  const a = rigAt(keys, f - 1, {push: 1});
  const b = rigAt(keys, f, {push: 1});
  const v = Math.hypot(b.x - a.x, b.y - a.y) + Math.abs(Math.log(b.s) - Math.log(a.s)) * 1000;
  if (v < 0.05) moving = false;
  else if (!moving) {
    restarts++;
    moving = true;
  }
}
expect('rig restarts in 260 f', restarts, 0, 0);

let fail = 0;
for (const r of rows) {
  if (!r.ok) fail++;
  console.log(`${r.ok ? 'PASS' : 'FAIL'}  ${r.check.padEnd(40)} ${r.value.padStart(12)}   want ${r.want}`);
}
console.log(`\n${rows.length - fail}/${rows.length} grammar checks pass`);
export const GRAMMAR_CHECK_FAILS = fail;
