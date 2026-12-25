// THE ROAD AS IT IS DRAWN (MAPS; Fable's follow-a-person-brief-dec24.md): dotted legs from stop to stop, a ring round each stop's sign with its numbers, two rings where people meet. Pure drawing from
// what it is handed, so that the screen and a picture she saves while it stands are the one drawing. `s` is her zoom: sizes are screen points at any zoom.
import { useId, type CSSProperties, type ReactNode } from 'react';
import { meetingsOf, roadOf, type Following } from '../../../store/followRoad';
import { signScale } from '../../../store/placeSigns';
import type { LookName } from '../looks/names';
import type { Lift } from './lift';
import { legKey } from './useLegDays';

/** one arrival of one followed person, in the Timeline's order */
export interface Step { person: string; stop: number; events: string[]; at: number }
export function stepsOf(f: Following, following: readonly string[]): Step[] {
  const order = new Map(f.events.map((e, i) => [e.card, i] as const));
  return following.flatMap((person) => roadOf(f, person).stops.map((s, stop) => ({ person, stop, events: s.events, at: order.get(s.events[0]) ?? 0 })))
    .sort((a, b) => a.at - b.at || following.indexOf(a.person) - following.indexOf(b.person));
}

export interface Drawing {
  f: Following; following: readonly string[]; steps: readonly Step[];
  /** the last step that stands: all of them, or as far as Play has come */
  upTo: number;
  /** the step whose way is drawing itself now */
  drawing: number | null;
  /** the events of the step Play stands on */
  lit: readonly string[] | null;
  w: number; h: number; s: number;
  look: LookName; night: boolean; square: boolean; lift: Lift | null;
  /** the days between two places, in words, once worked out (How Long Does It Take?) */
  days?: (key: string) => string | undefined;
}

const colour = (n: number): number => (n % 4) + 1;
// the ring round a stop's sign, as the signs themselves are sized (smaller on a small screen); the outer one where people meet
const RING = 9, OUTER = 13;

/** the ways between the stops, under the signs */
export function RoadLegs({ f, following, steps, upTo, drawing, w, h, s, look, night, square, lift, days }: Drawing) {
  const id = useId().replace(/\W/g, '');
  const places = new Map(f.places.map((p) => [p.card, p] as const));
  const legs: ReactNode[] = [], times: ReactNode[] = [], told = new Set<string>();
  following.forEach((person, n) => {
    const road = roadOf(f, person), been = new Map<string, number>();
    road.stops.slice(1).forEach((to, i) => {
      const from = road.stops[i], a0 = places.get(from.place), b0 = places.get(to.place);
      const step = steps.findIndex((x) => x.person === person && x.stop === i + 1);
      if (!a0 || !b0 || step > upTo) return;
      const a = { x: a0.x * w, y: a0.y * w }, b = { x: b0.x * w, y: b0.y * w };
      const way = `${from.place} ${to.place}`, again = been.get(way) ?? 0;
      been.set(way, again + 1);
      // bent to the left of the way it goes, so that there and back are two lines; a way gone again stands a little further out
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1, bend = Math.min(0.13 * len, 70 / s) + (n * 7 + again * 9) / s;
      const c = { x: (a.x + b.x) / 2 + (dy / len) * bend, y: (a.y + b.y) / 2 - (dx / len) * bend };
      const end = ((RING + 2) * signScale()) / s, count = Math.max(8, Math.ceil(len / (6 / s)));
      let d = '';
      for (let k = 0; k <= count; k += 1) {
        const q = k / count, p = { x: (1 - q) * (1 - q) * a.x + 2 * q * (1 - q) * c.x + q * q * b.x, y: (1 - q) * (1 - q) * a.y + 2 * q * (1 - q) * c.y + q * q * b.y };
        const near = Math.min(Math.hypot(p.x - a.x, p.y - a.y), Math.hypot(p.x - b.x, p.y - b.y));
        if (near < end) continue;
        // on raised land the way lies on the ground, and comes down to the signs, which stand where the plan has them
        const up = lift ? lift((p.x / w) * 1600, (p.y / w) * 1600) * (w / 1600) * Math.min(1, (near - end) / (40 / s)) : 0;
        d += `${d ? 'L' : 'M'}${p.x.toFixed(1)} ${(p.y - up).toFixed(1)}`;
      }
      if (!d) return;
      const dots = { d, strokeDasharray: `0.1 ${8 / s}` }, mask = step === drawing ? `${id}-${n}-${i}` : undefined;
      legs.push(
        <g key={`${n} ${i}`} data-n={colour(n)} data-follow-leg="" mask={mask ? `url(#${mask})` : undefined}>
          {mask ? <mask id={mask} maskUnits="userSpaceOnUse" x="0" y="0" width={w} height={h}><path className="wz-follow-reveal" d={d} pathLength={1} strokeWidth={14 / s} /></mask> : null}
          <path className="wz-follow-halo" {...dots} strokeWidth={6.5 / s} />
          <path className="wz-follow-leg" {...dots} strokeWidth={4 / s} />
        </g>,
      );
      // its days at the middle of the leg, once to a pair of places; a leg too short to carry them says nothing
      const key = legKey(from.place, to.place), words = len > 2 * end + 30 / s && !told.has(key) ? days?.(key) : undefined;
      if (!words) return;
      told.add(key);
      const m = { x: 0.25 * a.x + 0.5 * c.x + 0.25 * b.x, y: 0.25 * a.y + 0.5 * c.y + 0.25 * b.y };
      const up = lift ? lift((m.x / w) * 1600, (m.y / w) * 1600) * (w / 1600) : 0, y = m.y - up + 4 / s;
      times.push(
        <g key={`d ${n} ${i}`} className="wz-follow-days" data-follow-days="" data-n={colour(n)}>
          {[[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]].map(([ox, oy]) => <text key={`${ox} ${oy}`} className="wz-follow-under" x={m.x + ox / s} y={y + oy / s} fontSize={11.5 / s} textAnchor="middle" aria-hidden="true">{words}</text>)}
          <text x={m.x} y={y} fontSize={11.5 / s} textAnchor="middle">{words}</text>
        </g>,
      );
    });
  });
  return (
    <svg className="wz-follow-road" data-follow-road="" data-look={look} data-night={night ? '' : undefined} data-square={square ? '' : undefined} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
      {legs}
      {times}
    </svg>
  );
}

/** a ring round each stop's sign and its numbers, side by side; two rings where people meet. `tipOf` gives a stop its words on the screen; a picture has none */
export function RoadStops({ f, following, steps, upTo, lit, w, h, s, look, night, square, tipOf }: Drawing & { tipOf?: (events: readonly string[]) => string }) {
  const many = following.length > 1;
  const nameOf = (p: string): string => f.names.get(p) ?? '';
  const meet = new Set(many ? meetingsOf(f, following).map((m) => m.place) : []);
  const places = new Map(f.places.map((p) => [p.card, p] as const));
  const at = new Map<string, { n: number; person: string; numbers: number[]; events: string[] }[]>();
  following.forEach((person, n) => roadOf(f, person).stops.forEach((stop, i) => {
    if (steps.findIndex((x) => x.person === person && x.stop === i) > upTo) return;
    const rows = at.get(stop.place) ?? [];
    let row = rows.find((r) => r.person === person);
    if (!row) { row = { n: colour(n), person, numbers: [], events: [] }; rows.push(row); }
    row.numbers.push(i + 1);
    for (const e of stop.events) if (!row.events.includes(e)) row.events.push(e);
    at.set(stop.place, rows);
  }));
  return (
    <svg className="wz-follow-stops" data-follow-stops="" data-look={look} data-night={night ? '' : undefined} data-square={square ? '' : undefined} width={w} height={h} viewBox={`0 0 ${w} ${h}`} style={{ '--fz': 1 / s } as CSSProperties}>
      {[...at].map(([place, rows]) => {
        const p0 = places.get(place);
        if (!p0) return null;
        const x = p0.x * w, y = p0.y * w, events = rows.flatMap((r) => r.events).filter((e, i, all) => all.indexOf(e) === i);
        const ring = (RING * signScale()) / s, outer = (OUTER * signScale()) / s;
        const tip = tipOf?.(events);
        let across = x + 9 / s, first = 0;
        return (
          <g key={place} data-follow-stop={place} data-meet={meet.has(place) ? '' : undefined} data-lit={lit && events.some((e) => lit.includes(e)) ? '' : undefined}
            {...(tip === undefined ? {} : { 'data-tip': tip, tabIndex: 0, role: 'img', 'aria-label': `${rows.map((r) => `${nameOf(r.person)} ${r.numbers.join(', ')}`).join('; ')}. ${tip}` })}>
            <circle className="wz-follow-halo" cx={x} cy={y} r={ring} strokeWidth={4.5 / s} />
            <circle className="wz-follow-ring" data-n={rows[0].n} cx={x} cy={y} r={ring} strokeWidth={2.2 / s} />
            {meet.has(place) ? <><circle className="wz-follow-halo" cx={x} cy={y} r={outer} strokeWidth={4.5 / s} /><circle className="wz-follow-ring" data-n={(rows[1] ?? rows[0]).n} cx={x} cy={y} r={outer} strokeWidth={2.2 / s} /></> : null}
            {rows.map((r) => {
              const says = r.numbers.join(' '), wide = (says.length * 7.2 + 10) / s, left = across;
              across += wide + 3 / s;
              return (
                <g key={r.person} className="wz-follow-badge" data-n={r.n}>
                  <rect x={left} y={y - 26 / s} width={wide} height={17 / s} rx={square ? 0 : 3 / s} />
                  <text x={left + wide / 2} y={y - 13.5 / s} fontSize={12 / s} textAnchor="middle">{says}</text>
                </g>
              );
            })}
            {/* a name's ground is four copies of itself behind it, filled: a picture she saves letters fills, not lines */}
            {many ? rows.filter((r) => r.numbers.includes(1)).map((r) => {
              const ny = y - (33 + 15 * first++) / s;
              return (
                <g key={r.person} className="wz-follow-name" data-n={r.n}>
                  {[[-1.5, 0], [1.5, 0], [0, -1.5], [0, 1.5]].map(([dx, dy]) => <text key={`${dx} ${dy}`} className="wz-follow-under" x={x + dx / s} y={ny + dy / s} fontSize={13 / s} textAnchor="middle" aria-hidden="true">{nameOf(r.person)}</text>)}
                  <text x={x} y={ny} fontSize={13 / s} textAnchor="middle">{nameOf(r.person)}</text>
                </g>
              );
            }) : null}
          </g>
        );
      })}
    </svg>
  );
}
