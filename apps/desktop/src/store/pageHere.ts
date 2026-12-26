// THE PAGE SHE IS ON (NOMAD, Dec 26; found by typing forty pages in one visit). A Page has its own address from its first word on, by history.replaceState (components/UnbornSurface.tsx: a route change there would drop letters), and the router never
// hears of it: useLocation goes on saying /page/new till she leaves. Whoever asks the router which Page this is asks here instead, at the moment it needs to know: Find or Do, New Note, the notice of a Page deleted elsewhere, the Project room.
export function pageHere(pathname: string): string | null {
  const said = /^\/page\/([^/?#]+)/.exec(pathname)?.[1] ?? null;
  if (said !== 'new') return said;
  const stands = /^#\/page\/([^/?#]+)/.exec(window.location.hash)?.[1] ?? null;
  return stands === 'new' ? null : stands;   // not born yet: no Page
}
