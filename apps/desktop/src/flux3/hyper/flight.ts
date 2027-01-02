// HOW SHE FLIES PAST THE SPEED OF LINES, in numbers alone (the worker steps it, a check can too). In: the corridor's speed, at most four times a second, and its milestones. Out: what the picture shows (sky.ts).
import type { Sky } from './sky';

export const HYPER = {
  from: 5.2,        // the corridor's rate where its lines begin to draw out (the top is 8, and it is earned: FluxCorridor.tsx PACE.climbPerSec, so about 9 s of quickish writing),
  full: 7.4,        // and where no line can be told from the next (about 14 s)
  upSec: 0.55,      // it follows the speed this softly going up,
  downSec: 0.4,     // and coming down
  least: 0.45,      // a milestone opens a nebula from here up: under it she has the corridor's own brass
  openSec: 1.9,     // the nebula opens from where she is flying to,
  shutSec: 2.8,     // and closes again the same way
  staySec: 7,       // how long it stays at a milestone,
  goalSec: 14,      // and at her goal
  ringSec: 1.1,     // the brass ring that goes by as it opens
  stepSec: 1.1,     // a frame's step at rate 1 (FluxCorridor.tsx STEP_S)
} as const;

const smooth = (a: number, b: number, v: number): number => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
/** How far past the speed of lines this rate is, 0 to 1. */
export const hyperAt = (rate: number): number => smooth(HYPER.from, HYPER.full, rate);

export interface Flight { sky: Sky; /** nothing to draw, and nothing coming */ done: boolean; rate: (r: number) => void; milestone: (goal: boolean) => void; step: (sec: number) => void }

export function flight(): Flight {
  const sky: Sky = { T: 0, C: 0, F: 0, H: 0, N: 0, S: 0, P: 0, Y: 0.55, W: 0.28, B: 0.046 };
  let rate = 0, flown = 0, stay = 0, open = false, n = 0;
  const f: Flight = {
    sky, done: true,
    rate: (r) => { rate = r; if (hyperAt(r) > 0) f.done = false; },
    milestone: (goal) => {
      if (sky.H < HYPER.least || rate < HYPER.from) return;
      if (!open && n <= 0) { sky.S += 1; sky.F = 0; }
      open = true; stay = Math.max(stay, goal ? HYPER.goalSec : HYPER.staySec); sky.P = 1;
    },
    step: (sec) => {
      const dt = Math.min(0.3, Math.max(0, sec));
      flown += (rate - flown) * Math.min(1, dt / 0.25);                      // the speed comes in steps of a quarter of a second; the way does not
      sky.C += dt; sky.T += (flown * dt) / HYPER.stepSec;
      const to = hyperAt(rate);
      sky.H += (to - sky.H) * Math.min(1, dt / (to > sky.H ? HYPER.upSec : HYPER.downSec));
      if (to === 0 && sky.H < 0.004) sky.H = 0;
      sky.P = Math.max(0, sky.P - dt / HYPER.ringSec);
      if (open) { if (n >= 1) stay -= dt; if (stay <= 0 || rate < HYPER.from * 0.75) { open = false; stay = 0; } }   // she slows: it closes with the tunnel, so nothing is left moving when she stops
      n = Math.max(0, Math.min(1, n + (open ? dt / HYPER.openSec : -dt / HYPER.shutSec)));
      sky.N = n * n * (3 - 2 * n); sky.F += dt * (0.016 + 0.0075 * flown);
      f.done = sky.H === 0 && n === 0 && sky.P === 0 && to === 0;
    },
  };
  return f;
}
