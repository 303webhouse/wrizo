import { useSyncExternalStore } from 'react';

// TRUST S7a, "LEAVE ME OUT OF THE TOTALS" (Q12; notice sentence 4), THE APP'S HALF (Fable, Dec 14, 3:39 pm). One switch on her account, kept by the server (users.totals_out_at, the routes are apps/server/src/totalsOutRoutes.ts).
//   The switch is not shown until the server says it is there: until the turn-on those routes do not exist (a 404), and a 404, a refusal or no answer all leave it hidden, never "off".
//   Her yes or no is posted as exactly {out}; what she sees is what the server answers; a failure says so and changes nothing. Nothing of it is stored on the device, and nothing else is sent.
// Checked by scripts/harness/totals-out-unit.mjs.
export interface TotalsOutState { available: boolean; out: boolean }
const NONE: TotalsOutState = { available: false, out: false };

export interface TotalsOutDeps {
  fetch: (url: string, init?: RequestInit) => Promise<{ ok: boolean; json(): Promise<unknown> }>;
}

export function createTotalsOutStore(deps: TotalsOutDeps) {
  let state = NONE;
  let user: string | null = null;
  let turn = 0;   // a new number for each account, so a late answer for the one before is ignored
  const listeners = new Set<() => void>();
  const set = (next: TotalsOutState) => { state = next; listeners.forEach((l) => l()); };

  const load = async (mine: number) => {
    try {
      const res = await deps.fetch('/api/totals-out', { credentials: 'include' });
      if (!res.ok) return;
      const body = (await res.json()) as { out?: unknown } | null;
      const next = { available: true, out: body?.out === true };
      if (mine === turn) set(next);
    } catch { /* no answer: the switch stays hidden until the next sign-in */ }
  };

  return {
    get: (): TotalsOutState => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    signIn(next: string | null) {
      if (next === user) return;
      user = next;
      turn += 1;
      set(NONE);
      if (next !== null) void load(turn);
    },
    /** Her yes or no, from the Settings switch. */
    async answer(out: boolean): Promise<'ok' | 'failed'> {
      const mine = turn;
      const before = state;
      try {
        const res = await deps.fetch('/api/totals-out', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ out }) });
        if (!res.ok) throw new Error('refused');
        const body = (await res.json()) as { out?: unknown } | null;
        if (mine === turn) set({ available: true, out: body?.out === true });
        return 'ok';
      } catch {
        if (mine === turn) set(before);   // the server did not hear it, so what she sees stays what the server holds
        return 'failed';
      }
    },
  };
}

export const totalsOutStore = createTotalsOutStore({ fetch: (url, init) => fetch(url, init) });
export function useTotalsOut(): TotalsOutState { return useSyncExternalStore(totalsOutStore.subscribe, totalsOutStore.get); }

// the harness's door, as the Alpha record's: it lets a browser check stand a signed-in writer up against a stand-in server. The real server still decides.
if (typeof window !== 'undefined') (window as unknown as { wrizoTotalsOut?: typeof totalsOutStore }).wrizoTotalsOut = totalsOutStore;
