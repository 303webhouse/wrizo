// "FLOATING MENU TEXT", AND WHO NAMES NOMAD'S MARKS (Nick, Dec 30, 6:53 am; Fable, l). The switch stands in Settings in the place Rail Names has in the other looks, off until she turns it on, saved with the account. What draws the words
// is nomad/markWords.ts, fetched with Nomad alone; this much is asked by the namers every look shares (reorg/railNames.ts, reorg/RailTip.tsx, components/iconTip.tsx).
import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from '../reorg/prefsSaved';
import { NEW_LAND } from './newLand';

export const WORDS_FACT = 'nomadWords';
export const wordsOn = (): boolean => getPref(WORDS_FACT)?.on === true;
export const setWordsOn = (on: boolean): void => setPref(WORDS_FACT, { on });
export const useWordsOn = (): boolean => useSyncExternalStore(subscribePrefs, wordsOn);
/** Whether this look's own marks wear their words where a strip draws them itself (a Map's tools). */
export function useNomadNamed(): boolean { const on = useWordsOn(); return on && ownWords(); }
/** Nomad is worn, on the land drawn again: its marks take their words from nomad/markWords.ts and from nowhere else. */
export const ownWords = (): boolean => { const theme = NEW_LAND && typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null; return theme === 'nomad' || theme === 'volant'; };   // (Fugue's marks say their names by the same rule, between two slashes: styles/fugue-desk.css)
