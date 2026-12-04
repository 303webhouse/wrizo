// D10 (Nick, Dec 1; Fable, Dec 2): a newcomer may open Flux for ONE SITTING before 1,000 words. A sitting is this tab's session (sessionStorage); that she has taken it is
// remembered on the device (localStorage), with the theme she came from. Nothing is saved on the account, and her words are saved as ever. Once the server has said Flux is open, it is hers for good.
import { getTheme, setTheme, type ThemeId } from './theme';
import { readThemeUnlock } from './themeUnlock';

const USED = 'wrizo-flux-sitting';       // { from, forGood? }
const NOW = 'wrizo-flux-sitting-now';    // this tab's sitting is running
interface Sitting { from: ThemeId; forGood?: boolean }

const read = (): Sitting | null => {
  try { const v = JSON.parse(localStorage.getItem(USED) || 'null'); return v && typeof v.from === 'string' ? v as Sitting : null; } catch { return null; }
};
const write = (v: Sitting): void => { try { localStorage.setItem(USED, JSON.stringify(v)); } catch { /* blocked: nothing to remember */ } };

export const fluxSittingUsed = (): boolean => read() !== null;
export const fluxSittingRunning = (): boolean => { try { return sessionStorage.getItem(NOW) !== null; } catch { return false; } };

/** Her one sitting begins, or she goes back to Flux inside it. The theme remembered is the one she came from last: the one a later open puts her back on. */
export function startFluxSitting(): void {
  const from = getTheme(), had = read();
  write({ ...had, from: from === 'flux' ? had?.from ?? 'machina' : from });
  try { sessionStorage.setItem(NOW, '1'); } catch { /* blocked: the sitting ends with this page */ }
  setTheme('flux');
}

// What her desk's saved theme needs to know (store/deskTheme.ts; FIX, MOBILE-B's two edges, Dec 3): a later open putting her earlier theme back is not a pick, and Flux earned is hers.
let puttingBack = false;
export const fluxPuttingBack = (): boolean => puttingBack;
/** Flux is only being tried: this tab's sitting runs and the server has not said it is hers. */
export const fluxOnTrial = (): boolean => fluxSittingRunning() && !read()?.forGood;
const goodSubs = new Set<() => void>();
export function onFluxForGood(fn: () => void): void { goodSubs.add(fn); }

/** The server says Flux is open: no later open takes it from her. Told to the followers once. */
export function noteFluxForGood(): void { const s = read(); if (s && !s.forGood) { write({ ...s, forGood: true }); goodSubs.forEach((fn) => fn()); } }

/** At boot, before the first paint: a later open puts her back on her earlier theme. If the server then says she has earned Flux, she is put back in it. */
export function endFluxSittingAtBoot(): void {
  const s = read();
  if (!s || s.forGood || getTheme() !== 'flux' || fluxSittingRunning()) return;
  puttingBack = true;
  try {
    setTheme(s.from);
    if (getTheme() === 'flux') setTheme('machina');   // the earlier theme is one this device no longer takes
  } finally { puttingBack = false; }
  const now = getTheme();
  void readThemeUnlock().then((status) => { if (status?.open?.flux) { noteFluxForGood(); if (getTheme() === now) setTheme('flux'); } });
}
