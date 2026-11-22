import React from 'react';
import {Composition} from 'remotion';
import {FPS, H, W, loadFonts} from './brand';
import {StyleProvider} from './engine/style-context';
import {Film} from './film/Film';
import {TOTAL} from './film/grid';
import {GALLERY_TOTAL, Gallery} from './gallery/Gallery';
import {GRAMMAR_TOTAL, GrammarGallery} from './gallery/grammar/GrammarGallery';
import {NEUTRAL, STYLE} from './style';
import {TEMPLATES} from './templates/registry';

loadFonts();

/** the film in THIS film's style (src/style.ts) */
const FilmStyled: React.FC = () => (
  <StyleProvider style={STYLE}>
    <Film />
  </StyleProvider>
);
/** the instrument catalogue, always in the neutral grey (it demonstrates instruments, never a look) */
const GalleryNeutral: React.FC = () => (
  <StyleProvider style={NEUTRAL}>
    <Gallery />
  </StyleProvider>
);

/** the motion grammar, every primitive once on a 120 BPM grid (references/grammar.md) — neutral grey */
const GrammarNeutral: React.FC = () => (
  <StyleProvider style={NEUTRAL}>
    <GrammarGallery />
  </StyleProvider>
);

export const Root: React.FC = () => (
  <>
    <Composition id="Film" component={FilmStyled} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Gallery" component={GalleryNeutral} durationInFrames={GALLERY_TOTAL} fps={FPS} width={W} height={H} />
    <Composition id="Grammar" component={GrammarNeutral} durationInFrames={GRAMMAR_TOTAL} fps={FPS} width={W} height={H} />
    {/* motion templates (src/templates/registry.ts, references/templates.md): `<id>` = default params,
        `<id>-Rebuild` = the neutral acceptance clone, `<id>-<Preset>` = named presets */}
    {TEMPLATES.flatMap((t) =>
      ([['', t.defaultParams], ['-Rebuild', t.rebuildParams], ...Object.entries(t.presets ?? {}).map(([k, v]) => [`-${k}`, v])] as [string, Record<string, unknown>][]).map(([suffix, props]) => (
        <Composition key={`${t.id}${suffix}`} id={`${t.id}${suffix}`} component={t.component} defaultProps={props} calculateMetadata={t.calculateMetadata} durationInFrames={t.durationInFrames ?? 900} fps={t.fps} width={t.width} height={t.height} />
      )),
    )}
  </>
);
