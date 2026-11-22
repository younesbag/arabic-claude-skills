/* THE MOTION GRAMMAR — measured building blocks shared by every film and template (references/grammar.md).
   Every default here is a number measured on a reference film (motion-refs analysis/R0x/SPEC.md, data/fits.json);
   the doc lists each primitive with its source. Frame-pure: functions of the frame only, seeded randomness only.
   Re-exported from engine/core.tsx. Pure (no React) modules — springs, easings, beat, decl, stagger, ambient,
   carryCut — are also safe to import from Node tools (tools/export-beats.mjs declarations). */
export * from './springs';
export * from './easings';
export * from './decl';
export * from './beat';
export * from './stagger';
export * from './ambient';
export * from './carryCut';
export * from './optics';
export * from './rig';
export * from './depth';
export * from './typing';
export * from './counters';
export * from './fx';
export * from './glass';
export * from './paper';
export * from './misc';
export * from './transitions';
