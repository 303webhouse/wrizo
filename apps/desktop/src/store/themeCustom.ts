// THE THEMES PANEL'S CUSTOMIZE SWITCHES (Nick's Nov 30 review §7; the Wrizors' lists, nov30-frames §3). Saved to her account in users.prefs, one fact:
//   themeCustom { plateau?: { pergolaShadow?: false, leaves?: false }, flux?: { ground?: false, hologram?: false, grid?: false }, machina?: {...}, fieldAt }
// (Fable, Nov 30: "users.prefs.themeCustom.<theme>, only what she changed"). Every switch here is ON by default, which is today's look: only an "off" is kept,
// turning it on again drops it, and an account that never touched one has no fact at all. One stamp per theme (fieldAt), as flourishOff has.
// Switches the app already saved elsewhere (the flourish, Flicker, Screen tears, Machina's shade) stay where they are and are not copied here.
import { useSyncExternalStore } from 'react';
import { getPref, setPref, subscribePrefs } from '../reorg/prefsSaved';
import type { ThemeId } from './theme';

export const CUSTOM_FACT = 'themeCustom';
export type CustomKey = 'pergola' | 'pergolaShadow' | 'leaves' | 'ground' | 'hologram' | 'grid' | 'horizon' | 'ember' | 'light';   // horizon and ember are Nomad's (Dec 1), light is Fugue's (Dec 31)

/** The theme each switch belongs to. */
export const CUSTOM_THEME: Record<CustomKey, ThemeId> = { pergola: 'plateau', pergolaShadow: 'plateau', leaves: 'plateau', ground: 'flux', hologram: 'flux', grid: 'flux', horizon: 'nomad', ember: 'nomad', light: 'volant' };
// the switches a sheet reads: <html data-tc-no-...> while that one is off (styles/29-themes-panel.css)
const MARKS: Partial<Record<CustomKey, string>> = { pergolaShadow: 'data-tc-no-pergola-shadow', leaves: 'data-tc-no-leaves', grid: 'data-tc-no-grid', horizon: 'data-tc-no-horizon', ember: 'data-tc-no-ember', light: 'data-tc-no-light' };

const isMap = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v);

export function customOn(key: CustomKey): boolean {
  const mine = getPref(CUSTOM_FACT)?.[CUSTOM_THEME[key]];
  return !(isMap(mine) && mine[key] === false);
}

/** What is kept for this theme under this name, if anything (the colour pickers read it, store/themeColours.ts). */
export function customValue(theme: ThemeId, key: string): unknown {
  const mine = getPref(CUSTOM_FACT)?.[theme];
  return isMap(mine) ? mine[key] : undefined;
}

/** Her act: this switch on or off. The same value again is no act. */
export function setCustomOn(key: CustomKey, on: boolean): void {
  if (customOn(key) === on) return;
  setCustomValue(CUSTOM_THEME[key], key, on ? undefined : false);
}

/** Keep one value for one theme, or drop it (undefined = today's look). The same value again is no act. */
export function setCustomValue(theme: ThemeId, key: string, value: false | string | undefined): void {
  if (customValue(theme, key) === value) return;
  const was = (getPref(CUSTOM_FACT) ?? { at: '' }) as Record<string, unknown>;
  const { at: _at, fieldAt, ...fields } = was;
  void _at;
  const mine: Record<string, unknown> = { ...(isMap(fields[theme]) ? (fields[theme] as Record<string, unknown>) : {}) };
  if (value === undefined) delete mine[key]; else mine[key] = value;
  const stamps: Record<string, string> = { ...((fieldAt as Record<string, string>) ?? {}) };
  let t = Date.now();
  if (stamps[theme]) t = Math.max(t, Date.parse(stamps[theme]) + 1);
  stamps[theme] = new Date(t).toISOString();
  // an emptied theme stays as {} with its newer stamp: dropped outright, an older device's "off" would come back in the merge
  setPref(CUSTOM_FACT, { ...fields, [theme]: mine, fieldAt: stamps });
}

// MENUS ON THE PAGE (round 2, D; Nick, Dec 18: "replace the Front/Back handles with glyphs that stay anchored to the page"; Fable's add: a touch-only screen starts with it on). Unlike the
// switches above it is OFF by default, so only an "on" is kept (themeCustom.nomad.menusOnPage = 'on'); on a touch-only screen (no hover) it starts on, and there only her "off" is kept (false).
// While it is on, <html data-nomad-on-page>: the page's two handles wear the menus' first glyphs (styles/nomad-glyphs.css), the points of light stay as scenery (nomad/DoorsLayer.tsx), and the
// menus open beside the page, not floating (nomad/keys.ts).
// touch-only: no way to hover and a coarse pointer (a phone, a tablet); a touch laptop with a mouse or pad is not, nor a screen with no pointer at all
const TOUCH_ONLY = '(any-hover: none) and (any-pointer: coarse)';
const touchOnly = (): boolean => typeof matchMedia === 'function' && matchMedia(TOUCH_ONLY).matches;
export function menusOnPage(): boolean {
  const v = customValue('nomad', 'menusOnPage');
  if (typeof document !== 'undefined' && document.documentElement?.hasAttribute?.('data-nomad-land')) return true;   // the land drawn again has no star doors (nomad/newLand.ts): the handles are the doors, whatever was chosen before
  return v === 'on' || (v !== false && touchOnly());
}
/** Her act: Menus on the Page on or off. What is kept is only what differs from this screen's own start. */
export function setMenusOnPage(on: boolean): void {
  if (menusOnPage() === on) return;
  setCustomValue('nomad', 'menusOnPage', on ? (touchOnly() ? undefined : 'on') : (touchOnly() ? false : undefined));
}
export function useMenusOnPage(): boolean {
  return useSyncExternalStore(subscribePrefs, menusOnPage);
}
// MENUS LAID OUT AS IN ARBOR AND MACHINA (round 2, D; picture 05b): off by default, only an "on" kept (themeCustom.nomad.menusLaidOut = 'on'). While it is on, <html data-nomad-laid-out>: each menu
// stands beside the page at its margin's full height, never floating (nomad/keys.ts), and its folds wear his glyphs where Machina has its words (styles/nomad-glyphs.css).
export const menusLaidOut = (): boolean => customValue('nomad', 'menusLaidOut') === 'on';
export function setMenusLaidOut(on: boolean): void {
  setCustomValue('nomad', 'menusLaidOut', on ? 'on' : undefined);
}
export function useMenusLaidOut(): boolean {
  return useSyncExternalStore(subscribePrefs, menusLaidOut);
}

export function useCustomOn(key: CustomKey): boolean {
  return useSyncExternalStore(subscribePrefs, () => customOn(key));
}

if (typeof document !== 'undefined') {
  const mark = (): void => {
    for (const [key, attr] of Object.entries(MARKS)) document.documentElement?.toggleAttribute?.(attr as string, !customOn(key as CustomKey));
    document.documentElement?.toggleAttribute?.('data-nomad-on-page', menusOnPage());   // the sheets read it under Nomad's scope only
    document.documentElement?.toggleAttribute?.('data-nomad-laid-out', menusLaidOut());
  };
  mark();
  subscribePrefs(mark);
  if (typeof matchMedia === 'function') matchMedia(TOUCH_ONLY).addEventListener?.('change', mark);
}
