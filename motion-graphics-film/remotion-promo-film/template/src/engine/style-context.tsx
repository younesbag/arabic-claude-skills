/* The style every engine component reads its defaults from. Wrap a composition in <StyleProvider style={…}>;
   components call useStyle(). A shot may wrap a subtree in another provider for a deliberate local override
   (e.g. {...s, flashMaxFrames: 4} around one declared flash). */
import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';
import {STYLE, Style} from '../style';
import {alpha} from './ease';

const Ctx = createContext<Style>(STYLE);

export const StyleProvider: React.FC<{style: Style; children: React.ReactNode}> = ({style, children}) => <Ctx.Provider value={style}>{children}</Ctx.Provider>;
export const useStyle = () => useContext(Ctx);

/** the current frame quantised to n frames (default style.motion.stepped; 1 = off) — "on twos" for stop-motion,
 *  collage and hand-made looks. Every engine component animates on this frame, so one style field steps the film. */
export const useStepped = (n?: number) => {
  const f = useCurrentFrame();
  const s = useStyle();
  const k = Math.max(1, Math.round(n ?? s.motion.stepped));
  return k === 1 ? f : Math.floor(f / k) * k;
};

/** box-shadow for a depth level in the style's shadow model */
export const shadowOf = (s: Style, depth = 1) => {
  const d = s.palette.dark;
  switch (s.texture.shadow) {
    case 'none':
      return 'none';
    case 'hard':
      return `${Math.round(8 * depth)}px ${Math.round(8 * depth)}px 0 ${d}`;
    case 'long':
      return Array.from({length: 6}, (_, i) => `${(i + 1) * 4 * depth}px ${(i + 1) * 4 * depth}px 0 ${alpha(d, 0.16 - i * 0.02)}`).join(', ');
    case 'paper':
      return `0 ${1 * depth}px 0 ${alpha(d, 0.1)}, 0 ${6 * depth}px ${14 * depth}px ${alpha(d, 0.14)}`;
    default:
      return `0 ${24 * depth}px ${60 * depth}px ${alpha(d, 0.14)}, 0 ${2 * depth}px ${6 * depth}px ${alpha(d, 0.06)}`;
  }
};

/** the family to use for display type (headlines) vs body */
export const familyOf = (s: Style, display = true) => (display ? s.type.displayFamily ?? s.type.family : s.type.family);
/** the family for code / prompt / terminal text: style.type.monoFamily, else the body family */
export const monoOf = (s: Style) => s.type.monoFamily ?? s.type.family;

/** a corner tag on every frame while the composition's style is still the neutral placeholder (name 'UNSET') —
 *  lives in the engine so the film's own files stay free of raw colours (tools/style_lint.py) */
export const UnsetTag: React.FC = () => {
  const s = useStyle();
  if (s.name !== 'UNSET') return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: 24,
        bottom: 20,
        padding: '6px 14px 8px',
        borderRadius: 6,
        background: 'rgba(0,0,0,0.78)',
        color: '#FFFFFF',
        fontFamily: 'Consolas, Menlo, monospace',
        fontSize: 22,
        letterSpacing: 0.5,
        direction: 'ltr',
        whiteSpace: 'nowrap',
      }}
    >
      STYLE UNSET — docs/STYLE.md → src/style.ts
    </div>
  );
};
