import { registerThemeFonts } from './themeFonts';

// MACHINA'S FACES - the literal dynamic imports, kept OUT of anything the harness store loaders bundle (see store/themeFonts.ts for why). Imported by main.tsx ONLY, for its
// registration side effect; every import() below is inside the loader function, so Vite splits each into its own lazy chunk and nothing is fetched until the theme's first use
// (ensureThemeFonts('machina')). Weights are the foundations' own: mono 500; sans 400/500/600; serif 400/500 + italic 400; Atkinson 400/700.
registerThemeFonts('machina', () => Promise.all([
  import('@fontsource/ibm-plex-mono/500.css'),
  import('@fontsource/ibm-plex-sans/400.css'),
  import('@fontsource/ibm-plex-sans/500.css'),
  import('@fontsource/ibm-plex-sans/600.css'),
  import('@fontsource/ibm-plex-serif/400.css'),
  import('@fontsource/ibm-plex-serif/500.css'),
  import('@fontsource/ibm-plex-serif/400-italic.css'),
  import('@fontsource/atkinson-hyperlegible/400.css'),
  import('@fontsource/atkinson-hyperlegible/700.css'),
  // Machina's default writing face loads with the theme [themeFontFaces §1]
  import('@fontsource-variable/source-sans-3/wght.css'),
  import('@fontsource-variable/source-sans-3/wght-italic.css'),
]));

// Arbor's default writing face (EB Garamond) loads with the theme, never eagerly; Arbor's theme id is 'plateau' [themeFontFaces §2]
registerThemeFonts('plateau', () => Promise.all([
  import('@fontsource-variable/eb-garamond/wght.css'),
  import('@fontsource-variable/eb-garamond/wght-italic.css'),
]));

// Flux's default writing face (Titillium Web) loads with the theme [themeFontFaces §3]
registerThemeFonts('flux', () => Promise.all([
  import('@fontsource/titillium-web/400.css'),
  import('@fontsource/titillium-web/400-italic.css'),
  import('@fontsource/titillium-web/700.css'),
  import('@fontsource/titillium-web/700-italic.css'),
]));

// Fugue's two faces: Jost for everything the app says, Crimson Pro for her words. Jost is declared under a name of its own and at 300 to 400 alone: Fugue has no heavier letter, so a sheet that asks for 600 gets 400 (and none is thickened by the
// browser: font-synthesis-weight in styles/fugue-desk.css). A letter outside Latin comes from the next face in the stack.
registerThemeFonts('volant', () => Promise.all([
  import('@fontsource-variable/jost/files/jost-latin-wght-normal.woff2?url').then((m) => { const f = new FontFace('Fugue Jost', `url(${m.default}) format('woff2')`, { weight: '300 400', display: 'swap' }); document.fonts.add(f); return f.load(); }),
  import('@fontsource-variable/crimson-pro/wght.css'),
  import('@fontsource-variable/crimson-pro/wght-italic.css'),
]));

// Nomad's letters: everything the app says in it (styles/nomad-letters.css). Under a name of its own, and a little smaller than it is cut (size-adjust), so its small letters stand as high as the ones it took the place of. Her words stay in Figtree, which the app has anyway.
const nomadLetter = (weight: string, url: Promise<{ default: string }>): Promise<unknown> => url.then((m) => { const f = new FontFace('Nomad Letters', `url(${m.default}) format('woff2')`, { weight, display: 'swap', sizeAdjust: '95%' } as FontFaceDescriptors); document.fonts.add(f); return f.load(); });
registerThemeFonts('nomad', () => Promise.all([
  nomadLetter('100 400', import('@fontsource/montserrat-alternates/files/montserrat-alternates-latin-400-normal.woff2?url')),
  nomadLetter('500', import('@fontsource/montserrat-alternates/files/montserrat-alternates-latin-500-normal.woff2?url')),
  nomadLetter('600 900', import('@fontsource/montserrat-alternates/files/montserrat-alternates-latin-600-normal.woff2?url')),
]));
