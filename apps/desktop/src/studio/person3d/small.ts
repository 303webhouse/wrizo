// PEOPLE IN 3D, THE SMALL PICTURES (Fable's brief people-3d-brief-dec24.md §3, step 4): the Cast, the family, the Card and the World's People. Each is drawn once from the numbers and held in memory for the
// sitting, and ONLY WHEN THE 3D PIECE IS ALREADY LOADED (she has stood on the screen of somebody, or pressed In 3D…): else the person's initial stands. Nothing here loads it because she opened her World.
import { useCallback, useEffect, useState } from 'react';
import { fromNumbers } from './numbers';
import { loaded, onLoaded, openView, type PersonView } from './open';

export type SmallKind = 'whole' | 'head';
/** `tall`: feet to crown, so the Cast can keep two people's heights as they are */
export interface Small { url: string; tall: number }
/** the picture's own size; a whole person stands in the middle 1 / 1.13 of its height (view.ts `look`) */
export const SMALL: Record<SmallKind, readonly [number, number]> = { whole: [240, 520], head: [112, 124] };

const made = new Map<string, Small>();
const wanted: { key: string; kind: SmallKind; numbers: number[] }[] = [];
const heard = new Set<() => void>();
let busy = false;

// one after another on a canvas of its own, which gives its graphics memory back when the line is empty
async function work(): Promise<void> {
  if (busy) return;
  busy = true;
  let own: { view: PersonView; canvas: HTMLCanvasElement } | null = null;
  try {
    while (wanted.length) {
      const job = wanted[0];
      const who = fromNumbers(job.numbers);
      if (who && !made.has(job.key)) {
        if (!own) { const canvas = document.createElement('canvas'); own = { view: await openView(canvas, who), canvas }; }
        const [w, h] = SMALL[job.kind];
        own.view.size(w, h);
        own.view.make(who, 'all');
        own.view.dress(who.picture);
        own.view.fine(true);
        own.view.look(job.kind, { angle: 0.36 });
        own.view.draw();
        made.set(job.key, { url: own.canvas.toDataURL('image/png'), tall: own.view.tall() });
        heard.forEach((f) => f());
      }
      wanted.shift();
      await new Promise((r) => window.setTimeout(r, 0));
    }
  } catch (e) {
    console.warn('[person3d] small', e);
    wanted.length = 0;
  } finally {
    own?.view.dispose();
    busy = false;
    if (wanted.length) void work();
  }
}

/** The small picture of a person kept in 3D, when there is one: null until it is drawn, and always where the 3D piece is not loaded. */
export function useSmall(numbers: number[] | null, kind: SmallKind): Small | null {
  const key = numbers ? `${kind}:${numbers.join(',')}` : '';
  const [, tick] = useState(0);
  useEffect(() => {
    if (!key || !numbers) return undefined;
    const said = () => tick((n) => n + 1);
    const ask = () => {
      if (!loaded() || made.has(key)) return;
      if (!wanted.some((j) => j.key === key)) wanted.push({ key, kind, numbers });
      void work();
    };
    heard.add(said);
    const off = onLoaded(ask);
    ask();
    return () => { heard.delete(said); off(); };
  }, [key]);   // eslint-disable-line react-hooks/exhaustive-deps -- `key` is the numbers
  return key ? made.get(key) ?? null : null;
}

/** How tall each person drawn small so far is (the Cast sets its scale by the tallest of them): a new answer whenever another is drawn. */
export function useTalls(): (numbers: number[]) => number | null {
  const [n, tick] = useState(0);
  useEffect(() => { const said = () => tick((x) => x + 1); heard.add(said); return () => { heard.delete(said); }; }, []);
  return useCallback((numbers) => made.get(`whole:${numbers.join(',')}`)?.tall ?? null, [n]);   // eslint-disable-line react-hooks/exhaustive-deps -- `n`: another is drawn
}
