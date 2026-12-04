// TRUST T4, mend 1 (Fable, Dec 2, 2:15 am): the privacy notice and the terms must open on a device that has signed out. SignedOutRouteGuard (App.tsx) sends every route but the door and the guest link back to the door once a device
// has signed out, which includes the moment right after "Delete my account"; the consent line's links and the "write to" address would have led to the sign-in screen. These two routes are let through.
// The router matches a route with or without a final slash and without caring about capitals, so this does too; anything else (a look-alike, a deeper address) is not a notice and stays behind the guard.
// scripts/harness/signed-out-legal-routes-unit.mjs holds the rules and runs the guard itself.
export function isLegalRoute(pathname: string): boolean {
  const p = (pathname.endsWith('/') ? pathname.slice(0, -1) : pathname).toLowerCase();
  return p === '/privacy' || p === '/terms';
}
