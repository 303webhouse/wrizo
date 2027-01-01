// THE PHONE'S DRESS (MOBILE step 3; Fable, Dec 1: the Arbor and Flux dress; Nick, Dec 3: "A: follow my desk"). The colours and faces are CSS keyed on <html data-dress> (mobile.css); the words follow through store/theme.
// WHERE THE THEME COMES FROM: the account fact `deskTheme: { id, at }` her desk saves (store/deskTheme.ts, users.prefs). THE PHONE ONLY READS IT. The last answer is kept on the phone for no signal, tagged with
// the account (it goes at sign-out). With no such fact the phone's own theme key stands, as before; with no theme known at all it keeps Machina's dress, so nothing changes under her by surprise.
// A theme is WORN here, never chosen: no theme is written on the phone, and nothing is written to the account.
import { savedTheme, wearTheme, type ThemeId } from '../store/theme';
import { isSignedOutHere } from '../store/signedOutHere';
import { GLOW_DEFAULT, GLOW_RGB_DEFAULT } from '../store/fluxGlow';
import { ACCOUNT_POINTER_KEY, PHONE_THEME_KEY } from './noteQueue';
import { wearLetters } from './letters';

export type Dress = 'plateau' | 'flux' | 'machina' | 'volant';   // volant is Fugue (phone-fugue.css; Dec 31: a phone whose desk wears Fugue had stood in Machina's clothes)
export type DressFaces = Partial<Record<Dress | 'nomad', () => Promise<unknown>>>;

const dressOf = (id: unknown): Dress | null => (id === 'plateau' || id === 'flux' || id === 'volant' ? id : id === 'machina' || id === 'nomad' ? 'machina' : null);

let faces: DressFaces = {};
const fetched = new Set<Dress | 'nomad'>();
let worn: Dress = 'machina';
/** Nomad wears Machina's colours on the phone, and its own letters (mobile.css :root[data-nomad]). */
let nomad = false;

function put(dress: Dress): void {
  worn = dress;
  const root = document.documentElement;
  root.setAttribute('data-dress', dress);
  root.toggleAttribute('data-nomad', nomad);
  loadFace(nomad ? 'nomad' : dress);
  // the phone's own status bar takes the bars' colour
  const bar = getComputedStyle(root).getPropertyValue('--mc-bar').trim();
  if (bar) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
}

/** The account's theme, or null when it holds none. */
function wear(id: string | null): void {
  const hers = dressOf(id);
  wearTheme(hers ? (id as ThemeId) : null);
  nomad = (hers ? id : savedTheme()) === 'nomad';
  put(hers ?? dressOf(savedTheme()) ?? 'machina');
}

type Held = { account?: unknown; id?: unknown; pick?: unknown };
function held(account: string | null): Held | null {
  try {
    const h = JSON.parse(localStorage.getItem(PHONE_THEME_KEY) ?? 'null') as Held | null;
    return account && h?.account === account ? h : null;
  } catch { return null; }
}
/** The theme to wear for this account: hers, picked on this phone (Themes), before the desk's. */
function kept(account: string | null): string | null {
  const h = held(account);
  return typeof h?.pick === 'string' ? h.pick : typeof h?.id === 'string' ? h.id : null;
}

// HER OWN PICK ON THE PHONE AND MINIMAL VIEW (VISUAL-B; PhoneThemes.tsx). The pick stands beside the desk's answer in the one kept entry, so it goes with it at sign-out; Minimal View is this browser's.
const MINIMAL_KEY = 'wz.phoneMinimal';
const accountNow = (): string | null => { try { return isSignedOutHere() ? null : localStorage.getItem(ACCOUNT_POINTER_KEY); } catch { return null; } };
export function dressNow(): ThemeId { return nomad ? 'nomad' : worn; }
export function chooseDress(id: ThemeId): void {
  const account = accountNow();
  try { if (account) localStorage.setItem(PHONE_THEME_KEY, JSON.stringify({ ...held(account), account, pick: id })); } catch { /* no storage: worn now */ }
  wear(id);
}
export function loadFace(face: Dress | 'nomad'): void {
  const load = faces[face];
  if (load && !fetched.has(face)) { fetched.add(face); void load().catch(() => { fetched.delete(face); /* no signal: the next family in the list stands in */ }); }
}
export function minimalNow(): boolean { try { return localStorage.getItem(MINIMAL_KEY) === '1'; } catch { return false; } }
export function setPhoneMinimal(on: boolean): void {
  try { if (on) localStorage.setItem(MINIMAL_KEY, '1'); else localStorage.removeItem(MINIMAL_KEY); } catch { /* no storage: for this visit */ }
  document.documentElement.toggleAttribute('data-minimal', on);
}

/** Before the first paint: the theme kept for whoever's phone this is. */
export function initDress(dressFaces: DressFaces): void {
  faces = dressFaces;
  // Flux's glow, the default cyan: only the Flux rules read it. Her own glow colour from the desk does not come to the phone.
  document.documentElement.style.setProperty('--flux-glow', GLOW_DEFAULT);
  document.documentElement.style.setProperty('--flux-glow-rgb', GLOW_RGB_DEFAULT);
  let account: string | null = null;
  try { account = isSignedOutHere() ? null : localStorage.getItem(ACCOUNT_POINTER_KEY); } catch { /* no storage: nothing kept */ }
  wear(kept(account));
  document.documentElement.toggleAttribute('data-minimal', minimalNow());
  wearLetters();
  window.matchMedia('(prefers-color-scheme: light)').addEventListener?.('change', () => put(worn));
}

/** Ask the account which theme her desk has, and wear it. With no answer the kept one stands. */
export async function followDesk(account: string): Promise<void> {
  if (!kept(account)) {   // nothing kept for THIS account: whatever another's was is dropped before the answer comes
    try { localStorage.removeItem(PHONE_THEME_KEY); } catch { /* no storage */ }
    wear(null);
  }
  let id: string | null;
  try {
    const res = await fetch('/api/prefs', { credentials: 'include', cache: 'no-store' });
    if (!res.ok) return;
    const said = ((await res.json()) as { prefs?: { deskTheme?: { id?: unknown } } | null }).prefs?.deskTheme?.id;
    id = typeof said === 'string' ? said : null;
  } catch { return; }
  try {
    if (isSignedOutHere()) return;
    const pick = held(account)?.pick;   // her own, picked on this phone, stays
    if (id || pick) localStorage.setItem(PHONE_THEME_KEY, JSON.stringify({ account, id, pick }));
    else localStorage.removeItem(PHONE_THEME_KEY);
  } catch { /* no storage: worn now, asked again next time */ }
  wear(kept(account) ?? id);
}
