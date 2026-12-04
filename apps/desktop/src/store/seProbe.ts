// PROBE BRANCH ONLY, never merged (Fable, Dec 4, 4:16 pm): take one thing away at a time. window.__seOff names what is switched off;
// window.__seHit counts each time a switch bit, so a switch that touches nothing is seen.
export function seOff(key: string): boolean {
  const w = globalThis as unknown as { __seOff?: Record<string, number>; __seHit?: Record<string, number> };
  if (!w.__seOff?.[key]) return false;
  (w.__seHit ??= {})[key] = (w.__seHit[key] ?? 0) + 1;
  return true;
}
