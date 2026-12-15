// THE SWITCH for the Text tab's parked items (POLISH, Dec 13; Fable's orders, 3:01 am step 6): ?textv2=1 in the address (or its hash). Off by default; nothing is drawn differently without it.
// A frame reads it; no setting stores it.
export function textV2On(): boolean {
  if (typeof window === 'undefined') return false;
  const q = new URLSearchParams(window.location.search).get('textv2');
  if (q === '1') return true;
  const h = window.location.hash; const i = h.indexOf('?');
  return i >= 0 && new URLSearchParams(h.slice(i + 1)).get('textv2') === '1';
}
