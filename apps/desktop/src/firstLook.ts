import { themeFontsIn } from './store/themeFonts';
import { getThemePrefs } from './store/themePrefs';
import type { ThemeId } from './store/theme';
import { ensureFaceLoaded } from './store/fontRoster';
import { WORD_FACE } from './store/pageGeometry';
import { isArbor2 } from './arbor2/flag';
import { isMachina2 } from './machina2/flag';
import { isNomad } from './nomad/flag';
import { isFugue } from './fugue/flag';

// THE FIRST THING SHE SEES IS ALREADY DRESSED (Fable, Dec 26). The app used to draw first and dress after: the look's sheet came once it stood, then each typeface as it arrived, and every arrival laid out
// every line of her Page again (seven times for a 48,000-word one, about half of what its opening cost). Now her look's sheet and the letters its first screen is set in are sent for as the app starts, beside
// the store, and nothing is drawn until they are in, or LOOK_WAIT has passed: a slow line still gets the app, dressed as it comes. Until then the window is her room's own colour (index.html, store/ground.ts).
export const LOOK_WAIT = 1500;

const FACES: Record<ThemeId, { all: string[]; serif: string[]; sans: string[] }> = {
  machina: { all: ["500 13px 'IBM Plex Mono'", "400 13px 'IBM Plex Sans'", "500 13px 'IBM Plex Sans'", "600 13px 'IBM Plex Sans'"], serif: ["400 16px 'Source Sans 3 Variable'", "italic 400 16px 'Source Sans 3 Variable'"], sans: ["400 16px 'Atkinson Hyperlegible'", "700 16px 'Atkinson Hyperlegible'"] },
  plateau: { all: ["400 13px 'Arbor Sans'", "500 13px 'Arbor Sans'", "400 13px 'Arbor Garamond'"], serif: ["400 16px 'EB Garamond Variable'", "italic 400 16px 'EB Garamond Variable'"], sans: [] },
  flux: { all: ["500 13px 'Rajdhani'", "600 13px 'Rajdhani'", "700 13px 'Rajdhani'", "400 13px 'Chakra Petch'", "500 13px 'Chakra Petch'", "600 13px 'Chakra Petch'"], serif: ["400 16px 'Crimson Pro Variable'", "400 16px 'Titillium Web'", "italic 400 16px 'Titillium Web'", "700 16px 'Titillium Web'"], sans: [] },
  nomad: { all: ["400 15px 'Nomad Letters'", "500 15px 'Nomad Letters'", "600 15px 'Nomad Letters'"], serif: [], sans: [] },
  volant: { all: ["300 15px 'Fugue Jost'", "400 15px 'Fugue Jost'"], serif: ["400 16px 'Crimson Pro Variable'", "italic 400 16px 'Crimson Pro Variable'"], sans: [] },
};

const sheetsOf = (): Promise<unknown> => (isArbor2() ? import('./arbor2/sheets') : isMachina2() ? import('./machina2/sheets') : isNomad() ? import('./nomad/sheets') : isFugue() ? import('./fugue/sheets') : Promise.resolve());
const letters = (list: string[]): Promise<unknown> => Promise.all(list.map((f) => document.fonts.load(f).catch(() => undefined)));

/** Her look's sheet and its first letters. Never fails: what doesn't come is drawn without, as before. */
export async function dressFirst(theme: ThemeId): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const { all, serif, sans } = FACES[theme] ?? FACES.plateau;
  // (the plain face her pages are counted in: not waited for, but sent for with the rest, so it doesn't lay her Page out again a second after it opened)
  void ensureFaceLoaded(WORD_FACE).then(() => document.fonts.load('400 16px Tinos')).catch(() => undefined);
  await Promise.all([sheetsOf().catch(() => undefined), themeFontsIn(theme)]);
  await letters(["400 16px 'Figtree Variable'", ...all, ...(getThemePrefs().voice === 'sans' ? sans : serif)]);
}

/** `what`, or LOOK_WAIT, whichever is first. */
export const inTime = (what: Promise<unknown>): Promise<unknown> => Promise.race([what.catch(() => undefined), new Promise((r) => { setTimeout(r, LOOK_WAIT); })]);
