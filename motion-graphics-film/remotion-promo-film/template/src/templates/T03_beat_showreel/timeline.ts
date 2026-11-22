/* T03 beat_showreel — the beat sheet (pure: no React). Every structural event is a BEAT position on the music grid;
   micro-durations (CRT 9 f, whip 12 f, iris 11 f, …) stay in frames because they are physical, not musical.
   Measured on R03 (127.9 BPM ≈ 128, drop on beat 4 = f113, 32 beats = 900 f @60; SPEC §2–§5):
     beat  0– 3  hook: one word per beat, each swap STARTS 4 f before its beat so the punch peaks on it
     beat  4     DROP: CRT collapse ends on it (starts 9 f early) → flash + chromatic shockwaves + mark ignition
     beat  5– 7  wordmark wipe (beat 5), glint (beat 6), whip-zoom into the mark's flat colour ending on beat 8
     beat  8–11  iris onto the 3D card wall (beat 8), hero pop-out landing on beat 9, caption, push
     beat 12–15  horizontal whip-morph into the composer (beat 12), typing, caption
     beat 16–20  blur-swap to the calendar (beat 16), slot cascade (beat 17), 2D → 3D tilt centred on beat 20
     beat 21–23  bars extrude (beat 21, 3.75 f stagger), trend line (beat 22), avatars, push
     beat 24     whiteout flash → slot-machine stats landing on beats 25 / 26 / 26 + 18 f (accelerating 26/20/16 f)
     beat 28     3D whip-out ending on the FINAL flash (beat 28) → end-card slam (LAND), tagline, CTA (beat 30), press
   The composition and the gate declarations (plan.ts) read the SAME numbers from here. */
import {Grid, makeGrid} from '../../engine/grammar/beat';

export type T03Timing = {bpm: number; offsetF: number};

export const T03_BEATS = 32;

export const buildTimeline = (p: T03Timing, fps = 60, declare = false) => {
  const G: Grid = makeGrid(p.bpm, fps, p.offsetF, 4, declare);
  /** frame of a (fractional) beat position */
  const b = (x: number) => Math.round(p.offsetF + x * G.beatLen);
  const total = Math.round(T03_BEATS * G.beatLen);

  const E = {
    /* S1 hook — swap i starts 4 f before beat i (word 0 is already mid-punch on frame 0, as in R03) */
    swaps: [0, 1, 2, 3].map((i) => (i === 0 ? -4 : b(i) - 4)),
    /** the social card rises in with the first word */
    cardIn: 1,
    /** counter +1 with an icon pop on the 8th after each swap beat */
    counts: [1, 2, 3].map((i) => b(i + 0.5)),
    /* S2 drop + ignition */
    crt: b(4) - 9,
    drop: b(4),
    logo: b(4) + 3,
    wordmark: b(5) - 3,
    /** the glint runs on the 8th right after the reveal (no dead gap → no motion restart) */
    glint: b(5.5) - 1,
    whip: b(8) - 13,
    /* S3 wall */
    iris: b(8),
    pop: b(9) - 6,
    cap1: b(9) + 6,
    /* S4 composer */
    morph: b(12) - 6,
    type: b(12) + 8,
    cap2: b(13) - 4,
    /* S5 calendar */
    cal: b(16) - 2,
    cap3: b(17) - 3,
    slots: b(16.5) - 3,
    tilt: b(20) - 3,
    /* S6 bars */
    bars: b(20.5),
    cap4: b(21.5) - 3,
    /** avatars pop on the 16ths from here (7.03 f at 128 BPM) */
    avatars: b(22) - 3,
    trend: b(22) - 3,
    push: b(23) + 4,
    white: b(24),
    /* S7 stats: row starts and landing lengths (accelerating) */
    stats: [b(24) + 2, b(25) + 8, b(26) + 2],
    statDur: [26, 20, 16],
    out: b(28) - 12,
    /* S8 end card */
    flash: b(28),
    land: b(28) + 1,
    tag: b(28) + 8,
    cta: b(30) - 4,
    press: b(30.5) - 2,
  };
  /** frame ranges each shot occupies (overlaps are the in-camera transitions) */
  const S = {
    s1: [0, E.crt + 9] as [number, number],
    s2: [E.drop, E.iris] as [number, number],
    s3: [E.iris, E.cal + 14] as [number, number],
    s4: [E.morph, E.cal + 14] as [number, number],
    s5: [E.cal - 6, E.white + 2] as [number, number],
    s7: [E.white, E.flash] as [number, number],
    s8: [E.flash, total] as [number, number],
  };
  return {G, b, total, E, S, fps};
};
export type T03Timeline = ReturnType<typeof buildTimeline>;
