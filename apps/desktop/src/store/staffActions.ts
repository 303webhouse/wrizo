import { useSyncExternalStore } from 'react';

// TRUST S7c, "WHAT STAFF DID ON MY ACCOUNT" (Q14; notice sentence 6), THE APP'S HALF (Fable, Dec 14, 3:39 pm). Her own list, read from the server (GET /api/staff-actions; apps/server/src/staffActions.ts): a day, a word and one plain line each.
//   The list is not shown until the server says it is there: until the turn-on that route does not exist (a 404), and a 404, a refusal or no answer all leave it hidden, never "empty".
//   It is read once per sign-in and kept in memory as exactly {day, what, why} text, at most 100; nothing is stored on the device and nothing is sent but the one read.
// Checked by scripts/harness/staff-actions-unit.mjs.
export interface StaffItem { day: string; what: string; why: string }
export interface StaffListState { available: boolean; items: StaffItem[] }
const NONE: StaffListState = { available: false, items: [] };
const MAX_ITEMS = 100;

export interface StaffDeps {
  fetch: (url: string, init?: RequestInit) => Promise<{ ok: boolean; json(): Promise<unknown> }>;
}

export function createStaffStore(deps: StaffDeps) {
  let state = NONE;
  let user: string | null = null;
  let turn = 0;   // a new number for each account, so a late answer for the one before is ignored
  const listeners = new Set<() => void>();
  const set = (next: StaffListState) => { state = next; listeners.forEach((l) => l()); };

  const load = async (mine: number) => {
    try {
      const res = await deps.fetch('/api/staff-actions', { credentials: 'include' });
      if (!res.ok) return;
      const body = (await res.json()) as { items?: unknown } | null;
      const list = Array.isArray(body?.items) ? (body?.items as Array<Record<string, unknown>>) : [];
      const items = list.slice(0, MAX_ITEMS).map((x) => ({ day: String(x.day), what: String(x.what), why: String(x.why) }));
      if (mine === turn) set({ available: true, items });
    } catch { /* no answer: the list stays hidden until the next sign-in */ }
  };

  return {
    get: (): StaffListState => state,
    subscribe: (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; },
    signIn(next: string | null) {
      if (next === user) return;
      user = next;
      turn += 1;
      set(NONE);
      if (next !== null) void load(turn);
    },
  };
}

export const staffActionsStore = createStaffStore({ fetch: (url, init) => fetch(url, init) });
export function useStaffActions(): StaffListState { return useSyncExternalStore(staffActionsStore.subscribe, staffActionsStore.get); }

/** The lexicon's name for each word the server may say (apps/server/src/staffActions.ts STAFF_WHAT); a word the app does not know is shown as it came. */
export const STAFF_WORD_KEYS: Record<string, 'staffWhatAccountRestored' | 'staffWhatPasswordSet' | 'staffWhatAlphaInvited'> = {
  account_restored: 'staffWhatAccountRestored', password_set: 'staffWhatPasswordSet', alpha_invited: 'staffWhatAlphaInvited',
};
export function staffWhatWord(what: string, t: (key: 'staffWhatAccountRestored' | 'staffWhatPasswordSet' | 'staffWhatAlphaInvited') => string): string {
  const key = STAFF_WORD_KEYS[what];
  return key ? t(key) : what;
}

// the harness's door, as the Alpha record's and the switch's: it lets a browser check or a frame stand a signed-in writer up against a stand-in server. The real server still decides.
if (typeof window !== 'undefined') (window as unknown as { wrizoStaffActions?: typeof staffActionsStore }).wrizoStaffActions = staffActionsStore;

/** A day the way the app writes days elsewhere: "Dec 9", with the year only when it is not this year. A day the app cannot read is shown as it came. The server's day is a UTC date, so it is read as one. */
export function staffDay(day: string, now: Date = new Date()): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  const sameYear = d.getUTCFullYear() === now.getUTCFullYear();
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(sameYear ? {} : { year: 'numeric' }), timeZone: 'UTC' });
}
