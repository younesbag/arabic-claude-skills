/* a7 · Stagger. The references space group members 2–3 f apart (words R07 2.5 f, R03 2/2/3/4 f; bars R02 2.2 f;
   icons R01 2 f; list rows R02 5 f). Ours spaced "events" 48–100 f apart. Pure module. */

/** frame offset of member i: round(i · base · (1 + accel · i)); accel 0.15 slows toward the accent word
 *  (R03 caption 2, 2, 3, 4 f) */
export const stagger = (i: number, base = 2.5, accel = 0) => Math.round(i * base * (1 + accel * i));

/** start frames of n members from `at` */
export const staggerAts = (n: number, at: number, base = 2.5, accel = 0) => Array.from({length: n}, (_, i) => at + stagger(i, base, accel));

/** reading order: members are ALWAYS listed in reading order (for RTL the first member is the right-most), so the
 *  stagger runs right→left in Arabic by construction. Identity — it exists to make that rule explicit at call sites. */
export const rtlOrder = <T,>(items: T[]) => items;

/** measured defaults (frames @60) */
export const STAGGER = {words: 2.5, bars: 2.2, cards: 3, rows: 5, icons: 2, scatter: 1} as const;
