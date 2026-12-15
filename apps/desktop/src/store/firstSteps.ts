import { getCurrentUser } from './currentUser';

// TRUST S5, FIRST STEPS, THE APP'S HALF (Nick's Q10; notice sentence 2; Fable's go, Dec 14, 5:40 am). Before an account exists, each first step a visitor reaches adds ONE to a daily total on the server (apps/server/src/firstStepsRoutes.ts):
//   started   a first word was taken        reached   the 100th word        theme   a theme was picked
// IT REMEMBERS NOTHING. A set in memory makes one send per step per page load; a reload is another visit. No cookie, no storage on the device, no id. The send is the word and nothing else, credentials omitted, fire and forget.
// Nothing is sent from a signed-in account. OFF (FIRST_STEP_CALL_ON) until the turn-on, with the route. Checked by scripts/harness/first-steps-unit.mjs.
export const FIRST_STEP_CALL_ON = false;

const STEPS = ['started', 'reached', 'theme'];

export interface FirstStepsDeps {
  fetch: (url: string, init: RequestInit) => Promise<unknown>;
  signedIn: () => boolean;
}

export function createFirstSteps(deps: FirstStepsDeps) {
  const sent = new Set<string>();
  return {
    note(step: unknown): void {
      if (!FIRST_STEP_CALL_ON) return;
      if (typeof step !== 'string' || !STEPS.includes(step)) return;
      if (deps.signedIn()) return;
      if (sent.has(step)) return;
      sent.add(step);
      // a lost count is let go: this is a number going up by one, not her work
      try {
        void Promise.resolve(deps.fetch('/api/first-step', { method: 'POST', credentials: 'omit', keepalive: true, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ step }) })).catch(() => {});
      } catch { /* no network: nothing to tell her */ }
    },
  };
}

const store = createFirstSteps({ fetch: (url, init) => fetch(url, init), signedIn: () => getCurrentUser() !== null });
export const noteFirstStep = (step: 'started' | 'reached' | 'theme'): void => store.note(step);
