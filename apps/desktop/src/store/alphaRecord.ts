import { useSyncExternalStore } from 'react';
import { ALPHA_DOORS } from './alphaDoors';
import { isLegalRoute } from './legalRoutes';

// TRUST Q5: THE ALPHA RECORD, THE APP'S HALF (Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm). For an invited writer who has said yes: which doors she opens, and nothing else. The server's half and its rules are
// apps/server/src/alphaRecord.ts; it stamps the day itself and refuses anything from anyone who has not said yes.
//   nothing is queued unless she is on; only a word on the door list is queued; at most one request a minute, 100 doors at most, and whatever waits goes when the page is hidden;
//   the queue is in memory only (never stored on the device), and signing out, another account, or "No thanks" drops it.
// Checked by scripts/harness/alpha-record-unit.mjs.
export const ALPHA_SEND_EVERY_MS = 60_000;
export const ALPHA_MAX_BATCH = 100;

export interface AlphaState { invited: boolean; asked: boolean; on: boolean }
const NONE: AlphaState = { invited: false, asked: false, on: false };

export interface AlphaDeps {
  fetch: (url: string, init?: RequestInit) => Promise<{ ok: boolean; json(): Promise<unknown> }>;
  setTimer: (fn: () => void, ms: number) => unknown;
  clearTimer: (handle: unknown) => void;
}

const listed = new Set<string>(ALPHA_DOORS);
const read = (j: unknown): AlphaState => {
  const o = (j ?? {}) as Record<string, unknown>;
  return { invited: o.invited === true, asked: o.asked === true, on: o.on === true };
};

export function createAlphaStore(deps: AlphaDeps) {
  let state = NONE;
  let user: string | null = null;
  let turn = 0;   // a new number for each account, so a late answer for the one before is ignored
  let queue: string[] = [];
  let timer: unknown = null;
  const listeners = new Set<() => void>();
  const set = (next: AlphaState) => { state = next; listeners.forEach((l) => l()); };
  const stopTimer = () => { if (timer !== null) { deps.clearTimer(timer); timer = null; } };
  const drop = () => { queue = []; stopTimer(); };

  const send = () => {
    stopTimer();
    if (queue.length === 0) return;
    const doors = queue.splice(0, ALPHA_MAX_BATCH);
    // a lost batch is let go: this is a count of doors, not her work
    void deps.fetch('/api/alpha/events', { method: 'POST', credentials: 'include', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ doors }) }).catch(() => {});
  };

  const load = async (mine: number) => {
    try {
      const res = await deps.fetch('/api/alpha', { credentials: 'include' });
      if (!res.ok) return;
      const next = read(await res.json());
      if (mine === turn) set(next);
    } catch { /* no answer: she is treated as not invited until the next sign-in */ }
  };

  return {
    get: (): AlphaState => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    signIn(next: string | null) {
      if (next === user) return;
      user = next;
      turn += 1;
      drop(); set(NONE);
      if (next !== null) void load(turn);
    },
    /** She opened a door. */
    note(door: string) {
      if (!state.on || !listed.has(door)) return;
      if (queue.length < ALPHA_MAX_BATCH) queue.push(door);
      if (timer === null) timer = deps.setTimer(send, ALPHA_SEND_EVERY_MS);
    },
    /** The page is being hidden or left: send what waits. */
    hidden: send,
    /** Her yes or no, from the card or the Settings switch. */
    async answer(yes: boolean): Promise<'ok' | 'failed'> {
      const mine = turn;
      const before = state;
      if (!yes) { drop(); set({ ...state, on: false }); }   // "no" stops it here at once, whatever the network does
      try {
        const res = await deps.fetch('/api/alpha/consent', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ yes }) });
        if (!res.ok) throw new Error('refused');
        const next = read(await res.json());
        if (mine === turn) set(next);
        return 'ok';
      } catch {
        if (mine === turn) set(before);   // the server did not hear it, so what she sees stays what the server holds
        return 'failed';
      }
    },
  };
}

export const alphaStore = createAlphaStore({
  fetch: (url, init) => fetch(url, init),
  setTimer: (fn, ms) => window.setTimeout(fn, ms),
  clearTimer: (handle) => window.clearTimeout(handle as number),
});
export const noteDoor = (door: string): void => alphaStore.note(door);
export function useAlpha(): AlphaState { return useSyncExternalStore(alphaStore.subscribe, alphaStore.get); }

/** The card asks an invited writer once, inside the app: never on the front door or over the notices it points to. */
export function showAlphaCard(state: AlphaState, pathname: string): boolean {
  return state.invited && !state.asked && pathname !== '/' && !isLegalRoute(pathname);
}

// the harness's door (the product's other window.wrizo seams are the same kind): it lets a browser check stand a signed-in invited writer up against a stand-in server. The real server still refuses anyone it has not marked.
if (typeof window !== 'undefined') (window as unknown as { wrizoAlpha?: typeof alphaStore }).wrizoAlpha = alphaStore;
