// HOW SHE FLIES PAST THE SPEED OF LINES, in numbers alone (the worker steps it, a check can too). In: the corridor's speed while this level is hers (stamina.ts) and 0 when it is not, at most four times a second, and the
// milestones. Out: what the picture shows (sky.ts).
import type { Sky } from './sky';

export const HYPER = {
  from: 4,            // the corridor's rate where its lines may draw out (the top is 8),
  full: 6.5,          // and where nothing of them is left
  firstSec: 16,       // the first time they take this long to do it, however fast she goes: it comes over her slowly (Nick, Jan 2, 1:47 am: "it's happening way too quickly")
  againSec: 6,        // back from a pause, this long
  downSec: 0.4,       // and slowing down they come back with the speed
  least: 0.45,        // a goal reached with this much of it, or more, opens a nebula;
  deepSec: 60,        // any other milestone after this long in it,
  apartSec: 120,      // and this long after the last nebula closed
  openSec: 2.4,       // it opens from where she is flying to,
  shutSec: 3.2,       // and closes again the same way
  staySec: 8,         // how long it stays at a milestone,
  goalSec: 16,        // and at her goal
  ringSec: 1.2,       // the brass ring that goes by as it opens
  stepSec: 1.1,       // a frame's step at rate 1 (FluxCorridor.tsx STEP_S)
};
/** A check's own: the same, in seconds rather than minutes. */
export const HYPER_SOON: typeof HYPER = { ...HYPER, firstSec: 3, againSec: 2, deepSec: 3, apartSec: 8 };

const smooth = (a: number, b: number, v: number): number => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

export interface Flight { sky: Sky; /** nothing to draw, and nothing coming */ done: boolean; rate: (r: number) => void; milestone: (goal: boolean) => void; step: (sec: number) => void }

export function flight(as: typeof HYPER = HYPER): Flight {
  const sky: Sky = { T: 0, C: 0, F: 0, H: 0, N: 0, S: 0, P: 0, Y: 0.55, W: 0.28, B: 0.046 };
  let rate = 0, flown = 0, stay = 0, open = false, n = 0, been = false, deep = 0, apart = Infinity;
  const f: Flight = {
    sky, done: true,
    rate: (r) => { rate = r; if (smooth(as.from, as.full, r) > 0) f.done = false; },
    milestone: (goal) => {
      if (sky.H < as.least || rate < as.from) return;
      if (!goal && !open && (deep < as.deepSec || apart < as.apartSec)) return;
      if (!open && n <= 0) { sky.S += 1; sky.F = 0; }
      open = true; stay = Math.max(stay, goal ? as.goalSec : as.staySec); sky.P = 1;
    },
    step: (sec) => {
      const dt = Math.min(0.3, Math.max(0, sec));
      flown += (rate - flown) * Math.min(1, dt / 0.25);                      // the speed comes in steps of a quarter of a second; the way does not
      sky.C += dt; sky.T += (flown * dt) / as.stepSec;
      const to = smooth(as.from, as.full, rate);
      sky.H = to > sky.H ? Math.min(to, sky.H + dt / (been ? as.againSec : as.firstSec)) : sky.H + (to - sky.H) * Math.min(1, dt / as.downSec);
      if (sky.H > 0.98) been = true;
      if (to === 0 && sky.H < 0.004) sky.H = 0;
      if (sky.H > 0.8) deep += dt;
      if (n === 0) apart += dt;
      sky.P = Math.max(0, sky.P - dt / as.ringSec);
      if (open) { if (n >= 1) stay -= dt; if (stay <= 0 || rate < as.from * 0.9) { open = false; stay = 0; } }   // she slows: it closes with the tunnel, so nothing is left moving when she stops
      n = Math.max(0, Math.min(1, n + (open ? dt / as.openSec : -dt / as.shutSec)));
      if (n > 0) apart = 0;
      sky.N = n * n * (3 - 2 * n); sky.F += dt * (0.014 + 0.0065 * flown);
      f.done = sky.H === 0 && n === 0 && sky.P === 0 && to === 0;
    },
  };
  return f;
}
