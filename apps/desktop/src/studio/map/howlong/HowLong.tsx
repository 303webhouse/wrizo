// HOW LONG DOES IT TAKE? (MAPS; Fable's how-long-does-it-take-brief-dec24.md). While the Ruler is in hand she presses one place, then another, and the way draws itself over the Map; one line at its foot says
// how far and how long, on foot, on a horse, by cart or by ship. A third press goes on from the second. A drag still measures, as the Ruler does. The way is found over her ground (way.ts); where none goes by land,
// it goes to the shore, a ship takes it over, and the line says both ("9 days: 4 on foot, 5 by ship."). Where there is no way at all it says so, and no number. Nothing is kept:
// the places pressed, the mark chosen and a day's march she types go when the Ruler is put away or she leaves the Map. The one thing it can save is her scale, made as the Ruler makes it, when the map has none.
import { landRecord } from '../../../store/boardLand';
import { liveBoxes } from '../../../store/boxTombstones';
import { widerOf } from './wider';
import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { InkTip } from '../../../components/ink/InkTip';
import { useDeskLexicon } from '../../../store/deskLexicon';
import { darkSheetInk } from '../../../store/ink';
import { placesOn } from '../../../store/peoplePickers';
import type { Box, Stroke } from '../../../types';
import { read } from '../../land/land';
import { useLift } from '../follow/lift';
import type { LookName } from '../looks/names';
import { makeScale, scaleOf } from '../ruler';
import { sceneOf } from '../worlds/scene';
import { BOARD_DAYS, countryOf, daysOf, daysSaid, farSaid, FORD_DAYS, inHalves, MARCH, MODES, sayDays, starWay, townWay, together, unitOf, wayOn, WEIGHTS, type Mode, type Pt, type Way } from './way';
import './howlong.css';

/** how far a press may wander and still be a press: the Ruler takes anything longer as a measure */
const SLOP = 6;

/** the place under a point of the screen, by its sign or its name */
function placeAt(canvas: HTMLElement, places: ReadonlySet<string>, x: number, y: number): string | null {
  let best: string | null = null, near = Infinity;
  for (const el of canvas.querySelectorAll<HTMLElement>('.board-box[data-box-id]')) {
    const id = el.dataset.boxId!;
    if (!places.has(id)) continue;
    const box = el.getBoundingClientRect(), name = el.querySelector('.wz-place-name')?.getBoundingClientRect();
    for (const r of name ? [box, name] : [box]) {
      if (x < r.left - SLOP || x > r.right + SLOP || y < r.top - SLOP || y > r.bottom + SLOP) continue;
      const far = Math.hypot(x - (box.left + box.width / 2), y - (box.top + box.height / 2));
      if (far < near) { near = far; best = id; }
    }
  }
  return best;
}

const MARKS: Record<Mode, JSX.Element> = {
  foot: <><ellipse cx="6.2" cy="7.6" rx="2.6" ry="3.9" /><ellipse cx="6.6" cy="14" rx="1.8" ry="1.9" /><ellipse cx="13.6" cy="5.6" rx="1.8" ry="1.9" /><ellipse cx="14" cy="12" rx="2.6" ry="3.9" /></>,
  horse: <path d="M10 1.8c-4.4 0-7 3.5-7 7.8 0 2.6.8 4.8 1.6 6.4L4.2 18h3.9l.2-2.8C7.5 13.6 6.9 11.7 6.9 9.7 6.9 7.2 8.2 5.5 10 5.5s3.1 1.7 3.1 4.2c0 2-.6 3.9-1.4 5.5l.2 2.8h3.9l-.4-2c.8-1.6 1.6-3.8 1.6-6.4 0-4.3-2.6-7.8-7-7.8Z" />,
  cart: <><path d="M2 4.5h11.5l-1 6.5H3Z" /><path d="M12.6 8.8 19 7.4v1.7l-6.7 1.6Z" /><path fillRule="evenodd" d="M7.5 10.6a3.9 3.9 0 1 0 0 7.8 3.9 3.9 0 0 0 0-7.8Zm0 2.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Z" /></>,
  ship: <><path d="M1.5 12.8h17L15 17.6H5Z" /><path d="M9.4 1.6v9.8H3.2Z" /><path d="M10.8 4.2l5.4 7.2h-5.4Z" /></>,
};
const WORD = { foot: 'howFoot', horse: 'howHorse', cart: 'howCart', ship: 'howShip' } as const;
const SAID = { foot: 'howFootSaid', horse: 'howHorseSaid', cart: 'howCartSaid', ship: 'howShipSaid' } as const;

export default function HowLong({ canvas, at: placeUnder, boxes, strokes, width, height, zTop, zoom, held, cover, look, view, newId, onSet }: {
  /** the new map says itself which place is under a point (studio/atlas): its places are drawn, and not boxes in the canvas */ at?: (x: number, y: number) => string | null;
  canvas: HTMLElement | null; boxes: readonly Box[]; strokes: readonly Stroke[]; width: number; height: number; zTop: number; zoom: number;
  held: string; cover: string | undefined; look: LookName; view?: '3d'; newId: () => string; onSet: (stroke: Stroke, card: Box) => void;
}) {
  const { t } = useDeskLexicon();
  const [ends, setEnds] = useState<string[]>([]);
  const [chosen, setChosen] = useState<Mode>('foot');
  const [typed, setTyped] = useState<Partial<Record<Mode, string>>>({});
  const [unitWords, setUnitWords] = useState('');
  const panel = useRef<HTMLDivElement>(null);

  const places = useMemo(() => new Map(placesOn(boxes, '').map((b) => [b.id, b] as const)), [boxes]);
  const ids = useRef<ReadonlySet<string>>(new Set());
  ids.current = new Set(places.keys());
  const asks = useRef(placeUnder); asks.current = placeUnder;
  const add = (id: string) => setEnds((was) => (was[was.length - 1] === id ? was : [...was, id]));

  // a press on a place: heard on the window, ahead of the Ruler's own sheet, and taking nothing from it (a press it takes for no measure at all)
  useEffect(() => {
    if (!canvas) return undefined;
    let at: { x: number; y: number; id: number } | null = null;
    const down = (e: PointerEvent) => {
      const on = e.target as Element;
      at = e.button === 0 && on.closest?.('[data-ruler-sheet]') && !canvas.querySelector('[data-ruler-ask]') ? { x: e.clientX, y: e.clientY, id: e.pointerId } : null;
    };
    const up = (e: PointerEvent) => {
      const was = at;
      at = null;
      if (!was || e.pointerId !== was.id || Math.hypot(e.clientX - was.x, e.clientY - was.y) > SLOP) return;
      const id = asks.current ? asks.current(e.clientX, e.clientY) : placeAt(canvas, ids.current, e.clientX, e.clientY);
      if (id && ids.current.has(id)) add(id);
    };
    // and by the keyboard: Enter on a place with the Ruler in hand takes it for the way, where it would have opened its Card
    const key = (e: KeyboardEvent) => {
      const id = (e.target as Element).closest?.<HTMLElement>('.board-box.wz-place[data-box-id]')?.dataset.boxId;
      if (e.key !== 'Enter' || !id || !ids.current.has(id)) return;
      e.preventDefault(); e.stopPropagation();
      add(id);
    };
    window.addEventListener('pointerdown', down, true);
    window.addEventListener('pointerup', up, true);
    window.addEventListener('keydown', key, true);
    return () => { window.removeEventListener('pointerdown', down, true); window.removeEventListener('pointerup', up, true); window.removeEventListener('keydown', key, true); };
  }, [canvas]);

  const land = useMemo(() => (held ? read(held) : null), [held]);
  const scene = useMemo(() => (land?.scene ? sceneOf(land.scene) : null), [land]);
  const stops = ends.map((id) => places.get(id)).filter((b): b is Box => !!b);
  // on a land a place stands on its Card's x, y (store/placeSigns.ts); on a Map with none it is the Card itself
  const pointOf = (b: Box): Pt => (land ? { x: b.x * 1600, y: b.y * 1600 } : { x: (b.x + b.w / 2) * 1600, y: (b.y + b.h / 2) * 1600 });
  const points: Pt[] = stops.map(pointOf);
  // her places: where a way over water goes aboard and lands, if one is on it or a short way off it
  const hers = [...places.values()].map(pointOf);
  const ports = hers.map((p) => `${p.x.toFixed(0)} ${p.y.toFixed(0)}`).join();
  const where = points.map((p) => `${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join();

  const kinds: readonly Mode[] = scene?.kind === 'stars' ? ['ship'] : scene?.kind === 'town' ? ['foot', 'horse', 'cart'] : MODES;
  const mode = kinds.includes(chosen) ? chosen : kinds[0];

  const scale = scaleOf(boxes, strokes), unit = scale ? unitOf(scale.unit) : null;
  /** how far she says a day is, by a manner: what she typed, else the ordinary day where her unit is a measure we know */
  const dayOf = (m: Mode): { said: string; n: number | null } => { const said = typed[m] ?? (unit?.of ? String(MARCH[unit.of][m]) : ''), n = Number(said.replace(',', '.')); return { said, n: n > 0 ? n : null }; };
  const { said: daysWalk, n: march } = dayOf(mode), { said: daysSail, n: sail } = dayOf('ship');
  /** her units to one unit of the sheet's 1600 */
  const per = scale && unit ? unit.per / (scale.length * 1600) : 0;
  // what a ford, the sea and going aboard are worth beside her open ground; with no march to go by, the ordinary ones
  const day = march && per ? march / per : 0;
  const ford = day ? FORD_DAYS * day : WEIGHTS.ford, sea = march && sail ? march / sail : WEIGHTS.sea, boarding = day ? (BOARD_DAYS / 2) * day : WEIGHTS.boarding, away = day ? BOARD_DAYS * day : WEIGHTS.away;

  const lines = useMemo(() => {
    const of = (line: 'road' | 'river') => strokes.filter((s) => s.line === line && !s.eraser).map((s) => s.points.map((p) => ({ x: p.x * 1600, y: p.y * 1600 })));
    return { roads: of('road'), rivers: of('river') };
  }, [strokes]);
  // her ground as a way sees it: read once she has pressed a place, and again only when the ground or a line of hers changes
  const wanted = stops.length > 0 && !scene;
  const down = land ? 1000 : Math.ceil(height / (width || 1) * 1600);
  const record = landRecord(liveBoxes(boxes as Box[]).find((b) => b.kind === 'board-meta')?.land), plots = JSON.stringify(record?.more ?? '');   // (land she has added at the map's sides)
  const country = useMemo(() => (wanted ? countryOf(land, cover, lines, down, widerOf(record)) : null), [wanted, land, cover, lines, down, plots]);   // eslint-disable-line react-hooks/exhaustive-deps
  const legs = useMemo((): (Way | null)[] => points.slice(1).map((b, i) => (scene?.kind === 'stars' ? starWay(points[i], b) : scene?.kind === 'town' ? townWay(scene, points[i], b) : country ? wayOn(country, points[i], b, mode, { ford, sea, boarding, away, places: hers }) : null)),
    [where, mode, ford, sea, boarding, away, ports, country, scene]);   // eslint-disable-line react-hooks/exhaustive-deps
  const way = legs.length && legs.every(Boolean) ? (legs as Way[]) : null;

  const lift = useLift(way ? held : '', look, view);
  const s = zoom || 1;
  /** the way in the canvas's own points, lifted onto land that stands up (3D), coming down to the places; `land` and `water` are its stretches, each drawn in its own line */
  const paths = useMemo(() => {
    const all = { d: '', land: '', water: '' };
    if (!way) return all;
    const k = width / 1600;
    for (const leg of way) {
      const first = leg.points[0], last = leg.points[leg.points.length - 1];
      for (const part of leg.parts) {
        let out = '';
        part.points.forEach((p, i) => {
          const q = part.points[i - 1] ?? p, n = i ? Math.max(1, Math.ceil((Math.hypot(p.x - q.x, p.y - q.y) * k) / (8 / s))) : 1;
          for (let j = 1; j <= n; j += 1) {
            const x = q.x + ((p.x - q.x) * j) / n, y = q.y + ((p.y - q.y) * j) / n;
            const near = Math.min(Math.hypot(x - first.x, y - first.y), Math.hypot(x - last.x, y - last.y)) * k;
            const up = lift && !part.water ? lift(x, y) * k * Math.min(1, near / (40 / s)) : 0;
            out += `${out ? 'L' : 'M'}${(x * k).toFixed(1)} ${(y * k - up).toFixed(1)}`;
          }
        });
        all.d += all.d ? 'L' + out.slice(1) : out;
        all[part.water ? 'water' : 'land'] += out;
      }
    }
    return all;
  }, [way, width, s, lift]);
  const d = paths.d;

  const id = useId().replace(/\W/g, '');
  // the ground under the way: a look with its own paper keeps it by day and by night (looks/names.ts), and Flux's is dark; Nomad's sand and Machina's lines turn with the room, as a Map with no land does
  const night = darkSheetInk(canvas), onDark = held && look !== 'sand' && look !== 'machina' ? look === 'flux' : night;
  const green = onDark ? '#7FB069' : '#256238', brass = onDark ? '#FFB347' : '#8A5300';
  const asking = !scale && stops.length > 1 && !!way;
  const nameOf = (b: Box): string => (b.text ?? '').split('\n')[0].trim() || t('reorgUntitled');
  const fill = (words: string, what: Record<string, string>): string => words.replace(/\{(\w+)\}/g, (m, k: string) => what[k] ?? m);

  const byShip = mode !== 'ship' && !!way?.some((w) => w.sea > 0);
  let line = '';
  if (stops.length === 1) line = fill(t('howFrom'), { from: nameOf(stops[0]) });
  else if (stops.length > 1) {
    const from = nameOf(stops[0]), to = nameOf(stops[stops.length - 1]), by = t(SAID[mode]);
    if (!way) line = t('howNoWay');
    else if (!scale || !unit) line = fill(t('howPlain'), { from, to });
    else {
      const far = farSaid(way.reduce((sum, w) => sum + w.length, 0) * per, unit);
      const days = march && (!byShip || sail) ? daysOf(way, per, march, sail ?? march) : null;
      if (!days) line = fill(t('howFar'), { from, to, far });
      // where the whole of it is water, the days are the ship's alone and nothing is said to be on foot
      else if (!byShip || !days.own) line = fill(t('howSays'), { from, to, far, days: sayDays(byShip ? days.water : days.own, t), mode: byShip ? t(SAID.ship) : by });
      else {
        // in two, each in halves, and the sum of the two is the whole: "9 days: 4 on foot, 5 by ship."
        const part = (n: number): string => { const got = daysSaid(inHalves(n) || n); return got.kind === 'days' ? got.n : sayDays(inHalves(n) || n, t); };
        const split = fill(t('howSplit'), { days: sayDays(together(days), t), own: part(days.own), mode: by, water: part(days.water) });
        line = `${fill(t('howFar'), { from, to, far })} ${split.charAt(0).toLocaleUpperCase()}${split.slice(1)}`;
      }
    }
  }

  const put = () => {
    if (points.length < 2) return;
    const a = { x: points[0].x / 1600, y: points[0].y / 1600 }, b = { x: points[1].x / 1600, y: points[1].y / 1600 };
    const made = makeScale(a, b, unitWords, new Date().toISOString(), newId);
    if (!made) return;
    onSet(made.stroke, made.card);
    setUnitWords('');
  };
  const px = (p: Pt) => ({ x: (p.x * width) / 1600, y: (p.y * width) / 1600 });

  return (
    <>
      {canvas && stops.length > 0 && createPortal(
        <svg className="wz-howlong-way" data-howlong-way="" data-look={look} data-night={night ? '' : undefined} width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          {asking ? <line x1={px(points[0]).x} y1={px(points[0]).y} x2={px(points[1]).x} y2={px(points[1]).y} stroke={brass} strokeWidth={1.6 / s} data-howlong-hers="" /> : null}
          {d ? (
            <g key={`${mode} ${where}`} mask={`url(#${id})`}>
              <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}><path className="wz-howlong-reveal" d={d} pathLength={1} strokeWidth={16 / s} /></mask>
              <path className="wz-howlong-halo" d={d} strokeWidth={8 / s} />
              <g className="wz-howlong-road" data-howlong-road="" data-mode={mode}>
                {paths.land ? <path data-howlong-land="" d={paths.land} style={{ stroke: green }} strokeWidth={3.4 / s} /> : null}
                {paths.water ? <path data-howlong-water="" d={paths.water} style={{ stroke: green }} strokeWidth={3.4 / s} strokeDasharray={`${12 / s} ${8 / s}`} /> : null}
              </g>
            </g>
          ) : null}
          {points.map((p, i) => <circle key={i} className="wz-howlong-end" data-howlong-end="" cx={px(p).x} cy={px(p).y} r={6 / s} style={{ fill: green }} strokeWidth={2 / s} />)}
        </svg>,
        canvas,
      )}
      {stops.length > 0 && (
        <div ref={panel} className="wz-howlong" data-howlong="" style={{ zIndex: zTop + 1 }} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
          <span className="wz-howlong-marks">
            {kinds.map((m) => (
              <button key={m} type="button" data-howlong-mode={m} aria-pressed={m === mode} aria-label={t(WORD[m])} data-tip={t(WORD[m])} onClick={() => setChosen(m)}>
                <svg viewBox="0 0 20 20" width="22" height="22" fill="currentColor" aria-hidden="true">{MARKS[m]}</svg>
              </button>
            ))}
          </span>
          <span className="wz-howlong-said" data-howlong-said="" role="status" aria-live="polite">{line}</span>
          {asking ? (
            <form className="wz-howlong-ask" data-howlong-ask="" onSubmit={(e) => { e.preventDefault(); put(); }}>
              <span>{t('mapNoScale')} {t('mapScaleAsk')}</span>
              <input aria-label={t('mapScaleAsk')} value={unitWords} onChange={(e) => setUnitWords(e.target.value)} />
              <button type="submit">{t('mapScaleSet')}</button>
            </form>
          ) : null}
          {way && scale && unit ? (
            <label className="wz-howlong-march" data-howlong-march="">
              {unit.of ? null : <span>{t('howAsk')}</span>}
              <input inputMode="decimal" size={4} aria-label={t('howAsk')} value={daysWalk} onChange={(e) => setTyped((was) => ({ ...was, [mode]: e.target.value }))} />
              <span>{fill(t('howADay'), { unit: unit.name.replace(/^×\s*/, '') })}</span>
            </label>
          ) : null}
          {byShip && scale && unit ? (
            <label className="wz-howlong-march" data-howlong-march="ship">
              <span>{t('howShipSaid')}</span>
              <input inputMode="decimal" size={4} aria-label={t('howAskShip')} value={daysSail} onChange={(e) => setTyped((was) => ({ ...was, ship: e.target.value }))} />
              <span>{fill(t('howADay'), { unit: unit.name.replace(/^×\s*/, '') })}</span>
            </label>
          ) : null}
          <button type="button" className="wz-howlong-clear" data-howlong-clear="" aria-label={t('howClear')} data-tip={t('howClear')} onClick={() => setEnds([])}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" aria-hidden="true"><path d="M3.9 2.5 8 6.6l4.1-4.1 1.4 1.4L9.4 8l4.1 4.1-1.4 1.4L8 9.4l-4.1 4.1-1.4-1.4L6.6 8 2.5 3.9Z" /></svg>
          </button>
          <InkTip root={panel as RefObject<HTMLElement>} />
        </div>
      )}
    </>
  );
}
