// HOW FAR EACH LOOK RAISES THE LAND (MAPS): so that a road drawn over a raised map lies on the ground it crosses. Only Ink and Wash, Hex and Flux move the ground when they stand up (looks/ink.ts and
// hex.ts by their TALL and LIFT, flux.ts by its wire); the others light it where it lies. In sheet units (1600 by 1000). Nothing is read until a road stands on such a map.
import { useEffect, useState } from 'react';
import type { LookName } from '../looks/names';

export type Lift = (x: number, y: number) => number;
const MOVES: Partial<Record<LookName, (height: number, inland: number) => number>> = {
  ink: (h) => 1.22 * h,
  hex: (h) => 0.52 * h,
  flux: (h, inland) => { const q = Math.max(0, Math.min(1, inland / 58)); return Math.max(0, (h / 82.5) * q * q * (3 - 2 * q)) * 100; },
};

export function useLift(held: string, look: LookName, view?: '3d'): Lift | null {
  const [lift, setLift] = useState<{ of: string; at: Lift } | null>(null);
  const rule = view === '3d' && held ? MOVES[look] : undefined;
  const of = rule ? `${look} ${held}` : '';
  useEffect(() => {
    if (!rule) return undefined;
    let gone = false;
    void Promise.all([import('../../land/land'), import('../ground'), import('../field')]).then(([{ read }, { groundOf, windowOf }, { sampleAt }]) => {
      const land = read(held);
      if (!land || gone) return;
      const win = windowOf(200, 125), g = groundOf(land, win);   // a coarse reading is enough to lay a dotted line on
      const on = (f: typeof g.height, x: number, y: number) => sampleAt(f, win.w, win.h, (x - win.x0) * win.k - 0.5, (y - win.y0) * win.k - 0.5);
      setLift({ of, at: (x, y) => { const far = on(g.sea, x, y); return far > 0 ? 0 : rule(Math.max(0, on(g.height, x, y)), -far / win.k); } });
    }).catch(() => { /* without it the road lies on the flat plan */ });
    return () => { gone = true; };
  }, [of]);   // eslint-disable-line react-hooks/exhaustive-deps
  return lift && lift.of === of ? lift.at : null;
}
