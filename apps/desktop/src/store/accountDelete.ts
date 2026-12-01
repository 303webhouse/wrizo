import { requestLogout } from './logoutRequest';

// TRUST T3: "DELETE MY ACCOUNT", the desktop's half (the server's is accountDelete.ts there). Nick, Dec 1, 3:26 pm: instant for her, kept 14 days on the server, then gone.
// She types a word; one POST tells the server (it stamps the account, ends every sign-in and clears the cookie); then THIS device signs her out the way a forced sign-out does (App.tsx's handleLogout via
// store/logoutRequest.ts: this device's copy goes, the door shows). A "no" from the server, or no network, signs nobody out and wipes nothing. Checked by scripts/harness/account-delete-unit.mjs.
const DELETE_WORD = 'delete';

/** the word she types opens the button: "delete" in any case, spaces around it allowed */
export function deleteWordMatches(input: string): boolean {
  return input.trim().toLowerCase() === DELETE_WORD;
}

export type DeleteAccountResult = 'ok' | 'failed';

type FetchLike = (url: string, init: { method: string; credentials: 'include'; headers: Record<string, string>; body: string }) => Promise<{ ok: boolean }>;

let inFlight: Promise<DeleteAccountResult> | null = null;

export function deleteMyAccount(fetchFn: FetchLike = (url, init) => fetch(url, init)): Promise<DeleteAccountResult> {
  if (inFlight) return inFlight;   // a double press is one request
  inFlight = (async (): Promise<DeleteAccountResult> => {
    try {
      const res = await fetchFn('/api/account/delete', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ confirm: DELETE_WORD }) });
      if (!res.ok) return 'failed';
      requestLogout(true);   // forced: the account is already gone on the server, so there is nothing left to push
      return 'ok';
    } catch {
      return 'failed';
    } finally {
      inFlight = null;
    }
  })();
  return inFlight;
}
