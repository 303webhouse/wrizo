// Each dress's own faces, from the app's own files (never a web-font call), fetched the first time the dress is worn. Machina's are the phone's own (main.tsx); Arbor's Alegreya Sans is declared in mobile.css.
// Imported by main.tsx only, so no harness bundle ever resolves a font file.
import type { DressFaces } from './dress';

export const DRESS_FACES: DressFaces = {
  plateau: () => Promise.all([
    import('@fontsource-variable/eb-garamond/wght.css'),
    import('@fontsource-variable/eb-garamond/wght-italic.css'),
  ]),
  flux: () => Promise.all([
    import('@fontsource/chakra-petch/400.css'),
    import('@fontsource/chakra-petch/500.css'),
    import('@fontsource/chakra-petch/600.css'),
    import('@fontsource/rajdhani/500.css'),
    import('@fontsource/rajdhani/600.css'),
    import('@fontsource-variable/crimson-pro/wght.css'),
    import('@fontsource-variable/crimson-pro/wght-italic.css'),
  ]),
  nomad: () => Promise.all([
    import('@fontsource-variable/figtree/wght.css'),
    import('@fontsource-variable/figtree/wght-italic.css'),
  ]),
};
