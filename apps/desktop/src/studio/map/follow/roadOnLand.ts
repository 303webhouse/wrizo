// THE ROAD, AS THE NEW MAP WANTS IT (Fable, Jan 1, 2027; studio/atlas/road.ts draws it on the land). A person goes from place to place the quickest way there is: along the roads she drew and over their bridges, round the mountains, and by ship where the sea lies between (howlong/way.ts, which also
// counts the days). Before this each way was a plain arc over whatever lay there. Which place comes after which, in whose colour, and what stands at each ring follow the rules of the drawing before it (RoadDrawing.tsx). Pure: it reads and writes nothing.
import { meetingsOf, roadOf, type Following } from '../../../store/followRoad';
import type { Road, RoadPart, RoadStop, RoadWay } from '../../atlas/road';
import type { Pt } from '../../atlas/roll';
import type { LegKnown } from '../howlong/legs';
import type { Step } from './RoadDrawing';
import { legKey } from './useLegDays';

const colour = (n: number): number => (n % 4) + 1;
/** a way's corners softened, as a hand would draw it; its two ends stay */
const soft = (P: readonly Pt[], times = 2): Pt[] => { let p = P.slice(); for (let n = 0; n < times && p.length > 2; n += 1) { const q: Pt[] = [p[0]]; for (let i = 0; i + 1 < p.length; i += 1) { const [a, b] = [p[i], p[i + 1]]; if (i > 0) q.push([a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25]); if (i + 2 < p.length) q.push([a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]); } q.push(p[p.length - 1]); p = q; } return p; };
/** the way's stretches in the new map's own measure (its first plot is 1.6 by 1, and its rows run north), from `from` on */
function partsOf(known: LegKnown | undefined, turned: boolean): RoadPart[] | null | undefined {
  if (!known) return undefined; if (!known.way) return null;
  const parts = known.way.parts.map((p): RoadPart => ({ water: p.water, pts: soft(p.points.map((q): Pt => [Math.round(q.x) / 1000, Math.round(1000 - q.y) / 1000])) }));
  return turned ? parts.reverse().map((p) => ({ ...p, pts: [...p.pts].reverse() })) : parts;
}
/** a second line between the same two places lies beside the first, a third at its other side */
const ASIDE = [0, 1, -1, 2, -2, 3, -3];

export function roadOnLand(o: { f: Following; following: readonly string[]; steps: readonly Step[]; upTo: number; drawing: number | null; lit: readonly string[] | null; look: string; night: boolean; square: boolean; tipOf: (events: readonly string[]) => string; days: (key: string) => string | undefined; known: ReadonlyMap<string, LegKnown> }): Omit<Road, 'since'> {
  const { f, following, steps, upTo } = o, places = new Set(f.places.map((p) => p.card)), ways: RoadWay[] = [], lines = new Map<string, number>(), first = new Map<string, string>(), at = new Map<string, { n: number; person: string; numbers: number[]; events: string[] }[]>();
  following.forEach((person, n) => {
    const road = roadOf(f, person);
    road.stops.forEach((stop, i) => {
      const step = steps.findIndex((x) => x.person === person && x.stop === i), from = i > 0 ? road.stops[i - 1].place : null;
      if (from && places.has(from) && places.has(stop.place)) {
        // the ways are worked out once to a pair of places, from the end that came first; which side a line lies on is settled before Play has come to it, so that none moves when the next is drawn
        const key = legKey(from, stop.place), k = lines.get(key) ?? 0; lines.set(key, k + 1); if (!first.has(key)) first.set(key, from); const turned = first.get(key) !== from;
        if (step <= upTo) { const parts = partsOf(o.known.get(key), turned), words = k ? undefined : o.days(key); ways.push({ n: colour(n), from, to: stop.place, aside: (ASIDE[k % ASIDE.length]) * (turned ? -1 : 1), step, ...(parts === undefined ? {} : { parts }), ...(words ? { words } : {}) }); }
      }
      if (step > upTo) return;
      const rows = at.get(stop.place) ?? []; let row = rows.find((r) => r.person === person);
      if (!row) { row = { n: colour(n), person, numbers: [], events: [] }; rows.push(row); } row.numbers.push(i + 1); for (const e of stop.events) if (!row.events.includes(e)) row.events.push(e); at.set(stop.place, rows);
    });
  });
  const many = following.length > 1, meet = new Set(many ? meetingsOf(f, following).map((m) => m.place) : []), nameOf = (p: string): string => f.names.get(p) ?? '';
  const stops: RoadStop[] = [...at].filter(([place]) => places.has(place)).map(([place, rows]) => {
    const events = rows.flatMap((r) => r.events).filter((e, i, all) => all.indexOf(e) === i), tip = o.tipOf(events);
    return { place, rows: rows.map((r) => ({ n: r.n, says: r.numbers.join(' '), ...(many && r.numbers.includes(1) ? { name: nameOf(r.person) } : {}) })), meet: meet.has(place), lit: !!o.lit && events.some((e) => o.lit!.includes(e)), tip, label: `${rows.map((r) => `${nameOf(r.person)} ${r.numbers.join(', ')}`).join('; ')}. ${tip}` };
  });
  return { ways, stops, drawing: o.drawing, look: o.look, night: o.night, square: o.square };
}
