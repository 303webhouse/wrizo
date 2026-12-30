// RAIL NAMES (POLISH; PANEL D8, Nick Dec 1, 2:10 pm: "a 'Rail names' switch in Settings (on by default, saved with the account)"). One preference fact, `railNames: { on }`, in users.prefs
// (prefsSaved.ts: stamped, merged across her devices, saved to her account). ABSENT = OFF since Nick's word of Dec 13, 2:58 am ("I don't like the text sitting next to the rail menu buttons. It should only
// appear when the buttons are hovered over"; Fable, 2:59 am: ruled, build it): an untouched account shows icons only, and a name comes out beside the rail on hover or keyboard focus (RailTip.tsx).
// The switch stays, so a writer who wants the names drawn can turn them on; on is saved, and so is off again, so each wins over an older choice from another device. A saved ON from before stays on. The rail reads it (ReorgRail.tsx: data-rail-names="off" on the rail, which any theme's sheet may dress); Settings writes it (panels/SettingsMore.tsx).
// NAMES ON THE ICONS, FOR A NEW ACCOUNT (Fable's build brief, piece A, in force since Nick's answer of Dec 25, 12:41 am): they start on for a writer who is new (./railGrows.ts newWriter: read from what she has, never kept), and
// stay off for everyone who was here before, as above. One switch for the rail, the Edge, a Board's strip and the top row. What she chooses herself is saved, and wins. names-on-new-dec25.mjs
import { useSyncExternalStore } from 'react';
import { ownWords } from '../nomad/wordsFact';
import { useTheme } from '../store/theme';
import { getPref, setPref, subscribePrefs } from './prefsSaved';
import { newWriter, watchNewWriter } from './railGrows';

// IN NOMAD the marks have their words from nomad/markWords.ts alone (Nick, Dec 30, 6:53 am: no floating words; "Floating Menu Text" stands in this switch's place there): this one says off, whatever she has kept for the other looks.
export const RAIL_NAMES_FACT = 'railNames';

// PARKED, NOT DELETED (Dec 25: absent is no longer always off): export function railNamesOn(): boolean { return getPref(RAIL_NAMES_FACT)?.on === true; }
export function railNamesOn(): boolean { if (ownWords()) return false; const on = getPref(RAIL_NAMES_FACT)?.on; return typeof on === 'boolean' ? on : newWriter(); }
export function watchRailNames(fn: () => void): () => void { const a = subscribePrefs(fn), b = watchNewWriter(fn); return () => { a(); b(); }; }
export function setRailNames(on: boolean): void { setPref(RAIL_NAMES_FACT, { on }); }
export function useRailNames(): boolean { useTheme(); return useSyncExternalStore(watchRailNames, railNamesOn); }
