import { useSyncExternalStore } from 'react';

// TRUST S7d, "SEND THIS TO WRIZO" (Q15; notice sentence 7), THE APP'S HALF (Fable, Dec 14, 3:39 pm). She chooses to send ONE Page or Board because something is wrong; we keep that one copy 30 days at most (apps/server/src/supportCopies.ts).
//   The control is not shown until the server says it is there (GET /api/support-copy answers how many she may still send today): until the turn-on that route does not exist (a 404), and a 404, a refusal or no answer all leave it hidden.
//   Sending posts exactly {kind, record}: the one Page or Board as it is, to that one route, when she presses the button and not otherwise. A failure keeps nothing and changes nothing she sees. Nothing is stored on the device.
// Checked by scripts/harness/support-copy-unit.mjs.
export interface SupportCopyState { available: boolean; left: number }
export type SendResult = 'sent' | 'limit' | 'too_big' | 'failed';
const NONE: SupportCopyState = { available: false, left: 0 };

export interface SupportCopyDeps {
  fetch: (url: string, init?: RequestInit) => Promise<{ ok: boolean; status: number; json(): Promise<unknown> }>;
}

export function createSupportCopyStore(deps: SupportCopyDeps) {
  let state = NONE;
  let user: string | null = null;
  let turn = 0;   // a new number for each account, so a late answer for the one before is ignored
  const listeners = new Set<() => void>();
  const set = (next: SupportCopyState) => { state = next; listeners.forEach((l) => l()); };

  const load = async (mine: number) => {
    try {
      const res = await deps.fetch('/api/support-copy', { credentials: 'include' });
      if (!res.ok) return;
      const body = (await res.json()) as { left?: unknown } | null;
      const left = typeof body?.left === 'number' && Number.isInteger(body.left) && body.left >= 0 ? body.left : 0;
      if (mine === turn) set({ available: true, left });
    } catch { /* no answer: the control stays hidden until the next sign-in */ }
  };

  return {
    get: (): SupportCopyState => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    signIn(next: string | null) {
      if (next === user) return;
      user = next;
      turn += 1;
      set(NONE);
      if (next !== null) void load(turn);
    },
    /** Her press: one Page or Board, as it is. */
    async send(kind: string, record: unknown): Promise<SendResult> {
      if ((kind !== 'page' && kind !== 'board') || record === null || typeof record !== 'object' || Array.isArray(record)) return 'failed';
      const mine = turn;
      try {
        const res = await deps.fetch('/api/support-copy', { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ kind, record }) });
        if (!res.ok) return res.status === 429 ? 'limit' : res.status === 400 ? 'too_big' : 'failed';
        if (mine === turn) set({ ...state, left: Math.max(0, state.left - 1) });
        return 'sent';
      } catch {
        return 'failed';
      }
    },
  };
}

export const supportCopyStore = createSupportCopyStore({ fetch: (url, init) => fetch(url, init) });
export function useSupportCopy(): SupportCopyState { return useSyncExternalStore(supportCopyStore.subscribe, supportCopyStore.get); }

// the harness's door, as the others': it lets a browser check or a frame stand a signed-in writer up against a stand-in server. The real server still decides.
if (typeof window !== 'undefined') (window as unknown as { wrizoSupportCopy?: typeof supportCopyStore }).wrizoSupportCopy = supportCopyStore;
