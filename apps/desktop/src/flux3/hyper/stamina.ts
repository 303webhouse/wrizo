// WHEN IT IS EARNED (Nick, Jan 2, 2027, 1:47 am, on the film of it: "Very cool, but it's happening way too quickly. I'm thinking of this hyperspeed/nebula mode as another level of reward that should only activate after at least a few
// minutes of maintaining a healthy writing pace"). In numbers alone: it hears the time of each key and is asked on the corridor's tick. Kept in memory for this sitting in the tunnel: nothing is saved.
export const STAMINA = {
  needSec: 180,      // this long of writing at a healthy pace, and the tunnel goes past the speed of lines
  keepSec: 120,      // and it is hers until this much is left
  paceKps: 2.5,      // a healthy pace: about 30 words a minute, thinking and all,
  overMs: 30000,     // over the last half minute (or since she began, from firstMs on)
  firstMs: 6000,
  freeSec: 12,       // a pause this long costs nothing;
  fallsBy: 2,        // after it, each second takes this many
} as const;

export interface Stamina { key: (now: number) => void; /** asked at most a few times a second */ tick: (now: number) => boolean; /** seconds earned so far */ earned: () => number }

export function stamina(needSec: number = STAMINA.needSec): Stamina {
  const keep = needSec * (STAMINA.keepSec / STAMINA.needSec);
  let keys: number[] = [], began = -1, last = -1, had = 0, on = false, poor = 0;
  return {
    key: (now) => { if (!keys.length) began = now; keys.push(now); },
    tick: (now) => {
      const dt = last < 0 ? 0 : Math.min(1, Math.max(0, (now - last) / 1000));
      last = now;
      const from = now - STAMINA.overMs;
      let gone = 0;
      while (gone < keys.length && keys[gone]! < from) gone += 1;
      if (gone) { keys = keys.slice(gone); began = Math.max(began, from); }
      const span = Math.max(STAMINA.firstMs, Math.min(STAMINA.overMs, now - began));
      const quiet = keys.length ? (now - keys[keys.length - 1]!) / 1000 : Infinity;
      const well = keys.length > 0 && (keys.length / span) * 1000 >= STAMINA.paceKps && quiet < STAMINA.freeSec;
      poor = well ? 0 : poor + dt;
      if (well) { if (quiet < 3) had = Math.min(needSec, had + dt); }                                  // (a pause is free, not earned)
      else if (poor > (quiet >= STAMINA.freeSec ? 0 : STAMINA.freeSec)) had = Math.max(0, had - dt * STAMINA.fallsBy);
      on = on ? had > keep : had >= needSec;
      return on;
    },
    earned: () => had,
  };
}
