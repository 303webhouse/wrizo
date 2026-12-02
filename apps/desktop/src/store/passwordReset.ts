// TRUST T5: PASSWORD RESET BY EMAIL, the sign-in screen's half (the server's is src/passwordReset.ts and resetRoutes.ts there). Pure over a hand-in fetch, so scripts/harness/password-reset-unit.mjs runs it on a stand-in.
// The emailed link opens the app at `#/?reset=TOKEN`. The token is read once and then taken out of the address (Arrival.tsx), so it is not left in the address bar or the history.
const MIN_PASSWORD_LENGTH = 8;   // the same floor the server holds (apps/server/src/passwordHash.ts)
const TOKEN_SHAPE = /^[A-Za-z0-9_-]{32,64}$/;   // what the server makes: 32 random bytes, base64url (43 characters)

/** the token in "?reset=...", or null when there is none or it is not the shape the server makes */
export function resetTokenFromSearch(search: string): string | null {
  const raw = new URLSearchParams(search).get('reset');
  return raw !== null && TOKEN_SHAPE.test(raw) ? raw : null;
}

export type PasswordProblem = 'short' | 'mismatch' | null;

/** the two new-password fields: too short first, then not the same */
export function passwordProblem(first: string, again: string): PasswordProblem {
  if (first.length < MIN_PASSWORD_LENGTH) return 'short';
  if (first !== again) return 'mismatch';
  return null;
}

type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean; status: number; json?: () => Promise<unknown> }>;
const defaultFetch: FetchLike = (url, init) => fetch(url, init);
const post = (fetchFn: FetchLike, url: string, body: unknown) => fetchFn(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

/** asks for a link. 'sent' means the server took the request, which says nothing about whether the address has an account (it never does). */
export async function apiForgot(email: string, fetchFn: FetchLike = defaultFetch): Promise<'sent' | 'failed'> {
  try {
    const res = await post(fetchFn, '/auth/forgot', { email });
    return res.status === 202 ? 'sent' : 'failed';
  } catch {
    return 'failed';
  }
}

/** spends the token on a new password */
export async function apiReset(token: string, password: string, fetchFn: FetchLike = defaultFetch): Promise<'ok' | 'weak' | 'invalid' | 'failed'> {
  try {
    const res = await post(fetchFn, '/auth/reset', { token, password });
    if (res.ok) return 'ok';
    if (res.status !== 400) return 'failed';
    let message = '';
    try { message = String(((await res.json?.()) as { error?: string } | undefined)?.error ?? ''); } catch { /* an unreadable body is an ordinary refusal */ }
    return /^Password must be/.test(message) ? 'weak' : 'invalid';
  } catch {
    return 'failed';
  }
}
