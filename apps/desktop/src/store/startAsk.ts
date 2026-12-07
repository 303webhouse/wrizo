import type { Who } from './api';

// THE START'S QUESTION, ONE AT A TIME (TRUST, Dec 6; the /auth limiter plan; Fable 6:13 am: "Try again pressed while an ask is still in flight starts a second ask").
// At boot the app asks the server who is here. If the server answers "busy" (the limiter asked it to wait), the start asks again after Retry-After, and after a while says so and offers "Try again".
// Two asks must never both be heard: if both came back, the start's own path (lifting the lock, the claim, sync) would run twice, and two busy answers would start two retry chains for good.
// So each ask takes a number at its start and its answer is heard only if it still holds the latest number; "Try again" and the retry timer take the next one, so an older answer is dropped.
export type Answer = Exclude<Who, { kind: 'busy' }>;

export interface StartAskDeps {
  ask: () => Promise<Who>;
  /** how long a start the server keeps asking to wait runs before it says so */
  afterMs: number;
  onLong: (long: boolean) => void;
  /** the one answer that is not "busy": heard once */
  onAnswer: (who: Answer) => void;
  now?: () => number;
  setTimer?: (fn: () => void, ms: number) => unknown;
  clearTimer?: (handle: unknown) => void;
}

export function createStartAsk(deps: StartAskDeps) {
  const now = deps.now ?? Date.now;
  const setT = deps.setTimer ?? ((fn: () => void, ms: number) => setTimeout(fn, ms));
  const clearT = deps.clearTimer ?? ((h: unknown) => clearTimeout(h as ReturnType<typeof setTimeout>));
  let latest = 0;
  let live = true;
  let timer: unknown;
  let busySince = 0;
  const run = (): void => {
    timer = undefined;
    latest += 1;
    const mine = latest;
    void deps.ask().then((who) => {
      if (!live || mine !== latest) return;   // a stale answer is dropped
      if (who.kind === 'busy') {
        if (!busySince) busySince = now();
        if (now() - busySince >= deps.afterMs) deps.onLong(true);
        timer = setT(run, Math.min(who.retryAfter, 30) * 1000);
        return;
      }
      busySince = 0;
      deps.onLong(false);
      deps.onAnswer(who);
    });
  };
  const clear = (): void => { if (timer !== undefined) clearT(timer); timer = undefined; };
  return {
    start: run,
    /** "Try again": the pending retry is cancelled, the line goes, and a new ask takes the next number */
    again: (): void => { clear(); busySince = 0; deps.onLong(false); run(); },
    stop: (): void => { live = false; clear(); },
  };
}
