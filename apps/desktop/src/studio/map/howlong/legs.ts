// HOW LONG EACH LEG OF A FOLLOWED ROAD TAKES (MAPS; Fable, Dec 24, how-long-does-it-take-brief-dec24.md: "With Follow a person on: each leg of the road says its days, small, in the same line's hand."). On foot (by ship
// among the stars), from the Map's own scale and ground. A unit of her own has no day's march to go by, so nothing is said for it. Fetched only while a road stands; nothing is kept.
import { landRecord } from '../../../store/boardLand';
import { liveBoxes } from '../../../store/boxTombstones';
import { placesOn } from '../../../store/peoplePickers';
import type { Box, Stroke } from '../../../types';
import { read } from '../../land/land';
import { scaleOf } from '../ruler';
import { sceneOf } from '../worlds/scene';
import { widerOf } from './wider';
import { BOARD_DAYS, countryOf, daysOf, FORD_DAYS, MARCH, starWay, together, townWay, unitOf, wayOn, WEIGHTS, type Country, type Pt, type Way } from './way';

/** one leg to be timed: its two ends as shares of the Map's width, as her road has them */
export interface Leg { key: string; a: Pt; b: Pt }

/** what is known of a leg: the quickest way from the one place to the other (null where there is none), and its days, where the Map has a scale to tell them by */
export interface LegKnown { way: Way | null; days?: number }

/** calls `on(key, known)` leg by leg, one to a turn of the event loop, so that she is never held, and stops as soon as `live()` says so. `down`: the sheet's height in map units, for a Map with no land of its own. `always`: the ways are wanted though the Map has no scale (the new map draws them: studio/atlas/road.ts) */
export function legDays(boxes: readonly Box[], strokes: readonly Stroke[], down: number, legs: readonly Leg[], on: (key: string, known: LegKnown) => void, live: () => boolean, always = false): void {
  const kept = liveBoxes(boxes as Box[]), record = landRecord(kept.find((b) => b.kind === 'board-meta')?.land);
  const land = record?.held ? read(record.held) : null, scene = land?.scene ? sceneOf(land.scene) : null;
  const scale = scaleOf(kept, strokes), unit = scale ? unitOf(scale.unit) : null;
  const told = scale && unit?.of ? { ...unit, of: unit.of } : null;
  if (!told && !always) return;
  const mode = scene?.kind === 'stars' ? 'ship' : 'foot';
  const march = told ? MARCH[told.of][mode] : 1, sail = told ? MARCH[told.of].ship : 1, per = told ? told.per / (scale!.length * 1600) : 1, day = march / per;
  const weights = told ? { ford: FORD_DAYS * day, sea: march / sail, boarding: (BOARD_DAYS / 2) * day, away: BOARD_DAYS * day } : WEIGHTS;
  const units = (p: Pt): Pt => ({ x: p.x * 1600, y: p.y * 1600 });
  const places = placesOn(kept, '').map((b) => units(land ? b : { x: b.x + b.w / 2, y: b.y + b.h / 2 }));
  const lines = (line: 'road' | 'river') => strokes.filter((s) => s.line === line && !s.eraser).map((s) => s.points.map(units));
  let country: Country | null = null, next = 0;
  const step = () => {
    if (!live() || next >= legs.length) return;
    const { key, a, b } = legs[next++], from = units(a), to = units(b);
    const way = scene?.kind === 'stars' ? starWay(from, to) : scene?.kind === 'town' ? townWay(scene, from, to)
      : wayOn(country ??= countryOf(land, record?.cover, { roads: lines('road'), rivers: lines('river') }, land ? 1000 : down, widerOf(record)), from, to, mode, { ...weights, places });
    on(key, { way: way ?? null, ...(way && told ? { days: together(daysOf([way], per, march, sail)) } : {}) });
    setTimeout(step, 0);
  };
  setTimeout(step, 0);
}
