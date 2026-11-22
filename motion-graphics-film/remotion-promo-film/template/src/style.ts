/* STYLE — the look of THIS film. The engine has no look of its own; everything visual reads from here.
   Replace STYLE with this film's style, derived in docs/STYLE.md (references/creative-direction.md): palette roles
   from src/brand.ts BRAND_COLORS, the type scale, the motion signature, texture, shape and the transition vocabulary.
   While STYLE.name is 'UNSET' the Film shows a corner tag on every frame and tools/render.mjs refuses to render it.
   NEUTRAL is the instrument Gallery's grey — never ship it as a film's style. */
import type {EaseName} from './engine/ease';
import type {SpringName} from './engine/grammar/springs';
import {FONT} from './brand';

export type {EaseName, SpringName};
/** 'spring' = rise + scale landing on style.motion.spring (house overshoot ≈ 10 %) */
export type TextEntry = 'rise' | 'mask' | 'pop' | 'slide' | 'fade' | 'stamp' | 'wipe' | 'blur' | 'zoom' | 'spring' | 'none';
export type TextExit = 'up' | 'down' | 'fade' | 'mask' | 'scale' | 'blow' | 'none';
export type BackdropSpec = {
  kind: 'solid' | 'linear' | 'radial' | 'mesh' | 'paper';
  /** solid: [fill]; linear: stops; radial: [centre, …, edge]; mesh: [base, blob1, blob2, …]; paper: [paper, fibre tint?] */
  colors: string[];
  /** linear: degrees (CSS convention); radial/mesh: ignored */
  angle?: number;
  /** 0 = static geometry (grain/light still live); 1 = default slow drift */
  drift?: number;
  /** 0…1 film grain on top (default style.texture.grain) */
  grain?: number;
  /** 0…1 edge darkening (default style.texture.vignette) */
  vignette?: number;
  /** a soft drifting light blob in this colour (rgba), e.g. 'rgba(255,255,255,0.35)' */
  light?: string;
};
export type TransitionKind =
  | 'cut'
  | 'match'
  | 'carry'
  | 'whip'
  | 'wipe'
  | 'iris'
  | 'push'
  | 'zoom'
  | 'morph'
  | 'flash'
  | 'blinds'
  | 'clock'
  // motion grammar (engine/grammar/transitions — references/grammar.md › a11)
  | 'carryCut'
  | 'crt'
  | 'zoomIris'
  | 'lightBar'
  | 'zoomDefocus'
  | 'flood'
  | 'shapeMatch'
  | 'pixel'
  | 'glitch'
  | 'torn'
  | 'sheet'
  | 'roll'
  | 'swing'
  | 'scatter'
  | 'implode'
  | 'smear'
  | 'stepped'
  | 'goo';
/** every kind the engine can draw — the default ALLOWED set (a style narrows it only for a reason it states) */
export const ALL_TRANSITIONS: TransitionKind[] = ['cut', 'match', 'carry', 'whip', 'wipe', 'iris', 'push', 'zoom', 'morph', 'flash', 'blinds', 'clock', 'carryCut', 'crt', 'zoomIris', 'lightBar', 'zoomDefocus', 'flood', 'shapeMatch', 'pixel', 'glitch', 'torn', 'sheet', 'roll', 'swing', 'scatter', 'implode', 'smear', 'stepped', 'goo'];

export type Style = {
  name: string;
  energy: 'calm' | 'balanced' | 'high';
  palette: {bg: string; surface: string; ink: string; inkSoft: string; accent: string; accent2: string; onAccent: string; line: string; dark: string; onDark: string};
  /** gradient a fresh word wears before settling into its colour; [] = none */
  accentRamp: string[];
  /** named backdrops, e.g. {main, alt, dark}; <Backdrop name="…"/> — 'main' is the default */
  backdrops: Record<string, BackdropSpec>;
  type: {
    family: string;
    /** optional headline family (familyOf(style)) */
    displayFamily?: string;
    /** optional third family, e.g. a mono for code/prompt/terminal text (monoOf(style)); declare its files in brand.ts FILES */
    monoFamily?: string;
    /** weights */
    rest: number;
    key: number;
    light: number;
    /** sizes in px at 1080p */
    display: number;
    title: number;
    body: number;
    caption: number;
    lineHeight: number;
    /** em, applied to non-Arabic text only (tracking breaks Arabic joining) */
    tracking: number;
    /** uppercase non-Arabic text */
    upper?: boolean;
  };
  motion: {
    enter: EaseName;
    exit: EaseName;
    move: EaseName;
    settle: EaseName;
    enterFrames: number;
    exitFrames: number;
    /** frames between successive words / items */
    stagger: number;
    /** 0…0.4, used by pop / spring-like entries */
    overshoot: number;
    textEntry: TextEntry;
    textExit: TextExit;
    /** frames of the accent → colour settle; 0 = no ramp */
    accentFrames: number;
    /** multipliers on Cam: velocity blur, handheld drift, breathing zoom (0 = locked) */
    cameraBlur: number;
    drift: number;
    breathing: number;
    /** 1 = smooth; 2 = "on twos" (stop-motion / collage); 3 = "on threes" */
    stepped: number;
    /** ambient push in %/s applied by Cam/Rig through every shot — holds PUSH, they don't wobble (R07 cards
     *  3.7–4.0 %/s, end card 0.75 %/s; R04 0.2 %/s). Optional: undefined = 0 on Cam (legacy), 1 on Rig. */
    push?: number;
    /** spring preset for the 'spring' text entry and spring-driven instruments (engine/grammar/springs.ts) */
    spring?: SpringName;
  };
  texture: {grain: number; vignette: number; shadow: 'none' | 'soft' | 'hard' | 'long' | 'paper'};
  shape: {radius: number; stroke: number};
  /** the transition kinds this film ALLOWS (no count cap — every boundary is designed, a new kind per beat is fine;
   *  references/grammar.md › a11). A flash longer than flashMaxFrames throws; flashes are punctuation: 1–2 f,
   *  ≤ 3 per film, only on structural hinges. */
  transitions: TransitionKind[];
  flashMaxFrames: number;
};

export const NEUTRAL: Style = {
  name: 'UNSET',
  energy: 'balanced',
  palette: {
    bg: '#ECECEC',
    surface: '#FFFFFF',
    ink: '#171717',
    inkSoft: '#5C5C5C',
    accent: '#56708A', // the one neutral accent (steel)
    accent2: '#8C8C8C',
    onAccent: '#FFFFFF',
    line: '#CDCDCD',
    dark: '#1C1C1C',
    onDark: '#F2F2F2',
  },
  accentRamp: ['#7F9AB5', '#3E5670', '#A9BBCC'],
  backdrops: {
    main: {kind: 'linear', colors: ['#F4F4F4', '#E3E3E3'], angle: 165, drift: 1, light: 'rgba(255,255,255,0.55)'},
    alt: {kind: 'radial', colors: ['#FFFFFF', '#E9E9E9', '#D2D2D2']},
    dark: {kind: 'radial', colors: ['#2E2E2E', '#1A1A1A', '#0F0F0F'], light: 'rgba(255,255,255,0.07)', vignette: 0.35},
  },
  type: {family: FONT, rest: 500, key: 800, light: 400, display: 170, title: 104, body: 36, caption: 26, lineHeight: 1.32, tracking: 0},
  // motion defaults = the measured reference grammar (WHY_BETTER RC2/RC3/RC5/RC6): front-loaded entries that
  // drift (snapDrift, ≥ 40 % of travel by frame 2 of 20), exits that accelerate, 3 f stagger, a directional push
  // through holds, the full transition set allowed, flashes allowed as 1–2 f punctuation
  motion: {
    enter: 'snapDrift',
    exit: 'inCubic',
    move: 'inOutS',
    settle: 'inOut',
    enterFrames: 20,
    exitFrames: 14,
    stagger: 3,
    overshoot: 0.12,
    textEntry: 'rise',
    textExit: 'up',
    accentFrames: 18,
    cameraBlur: 1,
    drift: 1,
    breathing: 1,
    stepped: 1,
    push: 1,
    spring: 'HOUSE',
  },
  texture: {grain: 0.035, vignette: 0.12, shadow: 'soft'},
  shape: {radius: 24, stroke: 4},
  transitions: ALL_TRANSITIONS,
  flashMaxFrames: 2,
};

/* Replace with THIS film's style, derived in docs/STYLE.md (references/creative-direction.md).
   The engine has no look of its own; everything visual reads from here. Change `name` from 'UNSET' when done. */
export const STYLE: Style = {...NEUTRAL};
