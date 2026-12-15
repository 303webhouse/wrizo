// THE SWITCH for the Text tab's parked items (POLISH, Dec 13; Fable's orders, 3:01 am step 6): ?textv2=1 in the address (or its hash). Off by default; nothing is drawn differently without it.
// A frame reads it; no setting stores it.
function param(name: string): string | null {
  if (typeof window === 'undefined') return null;
  const q = new URLSearchParams(window.location.search).get(name);
  if (q !== null) return q;
  const h = window.location.hash; const i = h.indexOf('?');
  return i >= 0 ? new URLSearchParams(h.slice(i + 1)).get(name) : null;
}

export function textV2On(): boolean { return param('textv2') === '1'; }

/** Where Header and Footer, Copy All and Trash stand as small icons: the menu's foot, or (?textv2=1&texticons=page) under the page beside the page count. Two places for Nick to pick from (Fable, Dec 15). */
export function textV2IconsAt(): 'foot' | 'page' { return param('texticons') === 'page' ? 'page' : 'foot'; }
