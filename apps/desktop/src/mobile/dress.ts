// THE PHONE'S DRESS (MOBILE step 3; Fable, Dec 1: the Arbor and Flux dress; Nick, Dec 3: "A: follow my desk"). The colours and faces are CSS keyed on <html data-dress> (mobile.css); the words follow through store/theme.
// WHERE THE THEME COMES FROM: the account fact `deskTheme: { id, at }` her desk saves (store/deskTheme.ts, users.prefs). THE PHONE ONLY READS IT. The last answer is kept on the phone for no signal, tagged with
// the account (it goes at sign-out). With no such fact the phone's own theme key stands, as before; with no theme known at all it keeps Machina's dress, so nothing changes under her by surprise.
// A theme is WORN here, never chosen: no theme is written on the phone, and nothing is written to the account.
import { savedTheme, wearTheme, type ThemeId } from '../store/theme';
import { isSignedOutHere } from '../store/signedOutHere';
import { GLOW_DEFAULT, GLOW_RGB_DEFAULT } from '../store/fluxGlow';
import { ACCOUNT_POINTER_KEY, PHONE_THEME_KEY } from './noteQueue';

export type Dress = 'plateau' | 'flux' | 'machina';
export type DressFaces = Partial<Record<Dress | 'nomad', () => Promise<unknown>>>;

const dressOf = (id: unknown): Dress | null => (id === 'plateau' || id === 'flux' ? id : id === 'machina' || id === 'nomad' ? 'machina' : null);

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
  const face = nomad ? 'nomad' : dress;
  const load = faces[face];
  if (load && !fetched.has(face)) { fetched.add(face); void load().catch(() => { fetched.delete(face); /* no signal: the next family in the list stands in */ }); }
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

function kept(account: string | null): string | null {
  try {
    const held = JSON.parse(localStorage.getItem(PHONE_THEME_KEY) ?? 'null') as { account?: unknown; id?: unknown } | null;
    return account && held?.account === account && typeof held.id === 'string' ? held.id : null;
  } catch { return null; }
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
    if (id) localStorage.setItem(PHONE_THEME_KEY, JSON.stringify({ account, id }));
    else localStorage.removeItem(PHONE_THEME_KEY);
  } catch { /* no storage: worn now, asked again next time */ }
  wear(id);
}
