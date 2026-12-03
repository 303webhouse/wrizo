// RAIL NAMES (POLISH; PANEL D8, Nick Dec 1, 2:10 pm: "a 'Rail names' switch in Settings (on by default, saved with the account)"). One preference fact, `railNames: { on }`, in users.prefs
// (prefsSaved.ts: stamped, merged across her devices, saved to her account). Absent = on, so an untouched account saves nothing. Off is saved, and so is on again, so each wins over an older choice
// from another device. The rail reads it (ReorgRail.tsx: data-rail-names="off" on the rail, which any theme's sheet may dress); Settings writes it (panels/SettingsMore.tsx).
import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from './prefsSaved';

export const RAIL_NAMES_FACT = 'railNames';

export function railNamesOn(): boolean { return getPref(RAIL_NAMES_FACT)?.on !== false; }
export function setRailNames(on: boolean): void { setPref(RAIL_NAMES_FACT, { on }); }
export function useRailNames(): boolean { return useSyncExternalStore(subscribePrefs, railNamesOn); }
