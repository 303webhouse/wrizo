// RAIL NAMES (POLISH; PANEL D8, Nick Dec 1, 2:10 pm: "a 'Rail names' switch in Settings (on by default, saved with the account)"). One preference fact, `railNames: { on }`, in users.prefs
// (prefsSaved.ts: stamped, merged across her devices, saved to her account). ABSENT = OFF since Nick's word of Dec 13, 2:58 am ("I don't like the text sitting next to the rail menu buttons. It should only
// appear when the buttons are hovered over"; Fable, 2:59 am: ruled, build it): an untouched account shows icons only, and a name comes out beside the rail on hover or keyboard focus (RailTip.tsx).
// The switch stays, so a writer who wants the names drawn can turn them on; on is saved, and so is off again, so each wins over an older choice from another device. A saved ON from before stays on. The rail reads it (ReorgRail.tsx: data-rail-names="off" on the rail, which any theme's sheet may dress); Settings writes it (panels/SettingsMore.tsx).
import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from './prefsSaved';

export const RAIL_NAMES_FACT = 'railNames';

export function railNamesOn(): boolean { return getPref(RAIL_NAMES_FACT)?.on === true; }
export function setRailNames(on: boolean): void { setPref(RAIL_NAMES_FACT, { on }); }
export function useRailNames(): boolean { return useSyncExternalStore(subscribePrefs, railNamesOn); }
