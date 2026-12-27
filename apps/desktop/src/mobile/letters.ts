// LETTER SIZE (MOBILE-B; Fable's phone brief, Dec 26, 5: Settings' "Letter Size"; asked for Dec 27, 5:56 am): her words larger or smaller on her Pages and Cards on this phone. Kept in this browser only,
// as Minimal View is: nothing goes to her account. A note keeps its one measure (17 em of letters between its margins), so her marks stay on their words here and at the desk.
export type Letters = 'small' | 'regular' | 'large';
export const SIZES: readonly Letters[] = ['small', 'regular', 'large'];
const KEY = 'wz.phoneLetters';

export function lettersNow(): Letters { try { const v = localStorage.getItem(KEY); return v === 'small' || v === 'large' ? v : 'regular'; } catch { return 'regular'; } }
const wear = (v: Letters): void => { if (v === 'regular') document.documentElement.removeAttribute('data-letters'); else document.documentElement.setAttribute('data-letters', v); };
export function setLetters(v: Letters): void {
  try { if (v === 'regular') localStorage.removeItem(KEY); else localStorage.setItem(KEY, v); } catch { /* no storage: for this visit */ }
  wear(v);
}
/** Before the first paint. */
export const wearLetters = (): void => wear(lettersNow());
