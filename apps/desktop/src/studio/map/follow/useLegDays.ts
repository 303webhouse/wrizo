// EACH LEG'S DAYS, AND THE WAY IT GOES, WHILE A ROAD STANDS (MAPS; Fable's how-long brief): which legs there are, one to a pair of places however often they are gone between, and their days as they are worked out (howlong/legs.ts,
// fetched only now). A change to a Board of hers, or to the road, starts it again.
import { useEffect, useMemo, useState } from 'react';
import { liveBoxes } from '../../../store/boxTombstones';
import { roadOf, type Following } from '../../../store/followRoad';
import { getJournalEntry } from '../../../store/persistence';
import type { Leg, LegKnown } from '../howlong/legs';

/** one key to a pair of places, whichever way the road goes between them */
export const legKey = (from: string, to: string): string => (from < to ? `${from} ${to}` : `${to} ${from}`);
const NONE: ReadonlyMap<string, LegKnown> = new Map();

export function useLegDays(map: string | null, f: Following | null, following: readonly string[], sig: string, down: number, always = false): ReadonlyMap<string, LegKnown> {
  const [days, setDays] = useState<ReadonlyMap<string, LegKnown>>(NONE);
  const legs = useMemo((): Leg[] => {
    if (!f) return [];
    const places = new Map(f.places.map((p) => [p.card, p] as const)), all = new Map<string, Leg>();
    for (const person of following) {
      const stops = roadOf(f, person).stops;
      stops.slice(1).forEach((to, i) => {
        const a = places.get(stops[i].place), b = places.get(to.place), key = legKey(stops[i].place, to.place);
        if (a && b && !all.has(key)) all.set(key, { key, a: { x: a.x, y: a.y }, b: { x: b.x, y: b.y } });
      });
    }
    return [...all.values()];
  }, [f, following]);
  const want = legs.map((l) => `${l.key} ${l.a.x} ${l.a.y} ${l.b.x} ${l.b.y}`).join();
  useEffect(() => {
    setDays(NONE);
    if (!map || !legs.length) return undefined;
    let live = true;
    void import('../howlong/legs').then(({ legDays }) => {
      const entry = live ? getJournalEntry(map) : undefined;
      if (entry) legDays(liveBoxes(entry.boxes), entry.strokes ?? [], down, legs, (key, known) => setDays((was) => new Map(was).set(key, known)), () => live, always);
    });
    return () => { live = false; };
  }, [map, want, sig, down, always]);   // eslint-disable-line react-hooks/exhaustive-deps
  return days;
}
