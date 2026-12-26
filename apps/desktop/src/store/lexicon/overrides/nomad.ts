import type { ThemeId } from '../../theme';
import type { DeskTermId } from '../terms';

// NOMAD'S OWN WORDS (Nick's Oct 22 rulings, nomad-progress.md; Fable's build brief "The words"; the 10:19 pm order: "Nomad's own-words table comes with S2"): the five modes, Wander · Trek · Reflect · Commune · Share,
// and Arrange for Boards. They sit in Nomad's own theme table as Arbor's and Flux's do, and they SHOW ONLY WHEN THE ONE SET OF WORDS IS OFF (oneWords.ts lays the one set over every theme while ONE_WORDS is on:
// Nick, Dec 1: "Same word as every theme for now"). Nothing else reads this table, and nothing but a gated device ever has the id. Either way is a one-line change: flip ONE_WORDS, or drop a row here.
// The rail's own names (Here, Words, Begin, Remember, Connect, Shape, Adjust, Wind, Vibe) join this table with S2b, when the rail draws its glyphs and has a hover word to name.
export const NOMAD_WORDS: Partial<Record<DeskTermId, string>> = {
  modeFreeWrite: 'Wander',
  modeDraft: 'Trek',
  modeRevise: 'Reflect',
  modeWorkshop: 'Commune',
  modePublish: 'Share',
  // THE SPLASH'S LINE (Fable, Dec 26): the soil, the roots and the notebook are Arbor's own (Nick, Oct 11). Over the desert the first line stands and stays.
  splashLoading2: 'Gathering your pages…',
  splashLoading3: 'Gathering your pages…',
  splashLoading4: 'Gathering your pages…',
};

export const NOMAD_OVERRIDES: Partial<Record<ThemeId, Partial<Record<DeskTermId, string>>>> = { nomad: NOMAD_WORDS };
