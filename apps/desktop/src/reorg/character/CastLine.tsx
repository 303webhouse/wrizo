// THE CAST, ALONG THE FOOT (VISUAL-B; the Character screen): everybody on this People Board in her order, on one ground line at one scale (two builds' heights keep their ratio), names under them; the one she is on has
// the orange line under their feet. As the Wrizors set it (round two, Dec 24): everyone stands by the middle of their body, as large as the tallest of them allows, and as near each other as their bodies and their
// names allow. A picture stands as a sheet at a grown person's height, and fills it whatever its own shape is (Fable, Jan 1: a wide one left an empty band over itself); nobody yet, a plain shape. More than fit: it scrolls sideways and keeps the one she is on in sight.
import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useFileUrl } from '../../store/useFileUrl';
import { faceOf, isKept } from '../../store/keptPerson';
import { isDrawn } from '../../store/ownPicture';
import { useFaceUrl } from '../../studio/faces/useFaceUrl';
import { useCastHand } from '../../store/castHand';
import type { PersonRow } from '../../store/worldRoom';
import { GROUND, MID, nobodyBox, nobodyDrawing, useEngine, type Engine } from './figures';

const SHEET = { w: 420, h: 600 };
const FACE = { w: 408, h: 430 };   // a face she kept: head and shoulders, standing on the line
/** the largest a person is ever drawn here, and the least height the line is scaled for */
const LARGEST = 0.42, LOWEST_TOP = 430;

// drawn once for each person: a letter typed above costs the Cast nothing
const Stand = memo(function Stand({ of, row, under, x, width, mid, engine, on, names, name, s, big, onTurn }: { of?: string; under?: string; row: PersonRow; x: number; width: number; mid: number; engine: Engine | null; on: boolean; names: number; name: number; s: number; big: boolean; onTurn: (card: string) => void }) {
  const url = useFileUrl(row.picture);
  const hand = useCastHand(of), face = row.picture ? null : faceOf(row.kept), faceSrc = useFaceUrl(face, 'bust', hand);
  const p = engine && !row.picture && !face && isKept(row.kept) ? engine.personOfKept(row.kept) : null;
  const room = p && engine ? engine.roomBox(p) : null;
  const drawing = useMemo(() => (p && engine ? { __html: engine.svg(p, `cast-${row.card.replace(/[^a-zA-Z0-9]/g, '')}`) } : null), [engine, row.kept, row.picture, row.card]);   // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <g className={`wz-who-stand${on ? ' on' : ''}`} data-who-cast={row.card} role="button" tabIndex={0} aria-label={row.name} aria-current={on ? 'true' : undefined}
      onClick={() => onTurn(row.card)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTurn(row.card); } }}>
      <rect x={x - 10} y={GROUND - 640} width={width + 20} height={640 + names / s} fill="transparent" />
      {faceSrc ? <image href={faceSrc} data-face="" x={mid - FACE.w / 2} y={GROUND - FACE.h} width={FACE.w} height={FACE.h} preserveAspectRatio="xMidYMax meet" />
        : drawing && room ? <g transform={`translate(${mid - MID} 0)`} dangerouslySetInnerHTML={drawing} />
        : row.picture ? <><rect x={mid - SHEET.w / 2} y={GROUND - SHEET.h} width={SHEET.w} height={SHEET.h} className="wz-who-sheet" />{url && <image href={url} x={mid - SHEET.w / 2} y={GROUND - SHEET.h} width={SHEET.w} height={SHEET.h} preserveAspectRatio={isDrawn(row.picture) ? 'xMidYMax meet' : 'xMidYMin slice'} />}</>
          : engine && <g className="wz-who-nobody wz-who-letter" transform={`translate(${mid - MID} 0)`} dangerouslySetInnerHTML={nobodyDrawing(engine, `cast-nobody-${row.card.replace(/[^a-zA-Z0-9]/g, '')}`)} />}
      {on && <rect x={mid - 110} y={GROUND + 3 / s} width={220} height={4 / s} className="wz-who-onbar" />}
      <text x={mid} y={GROUND + (under ? (big ? 29 : 19) : big ? 27 : 18) / s} textAnchor="middle" className={`wz-who-castname${on ? ' on' : ''}`} style={{ fontSize: name / s }}>{row.name}</text>
      {under && <text x={mid} y={GROUND + (big ? 53 : 35) / s} textAnchor="middle" className="wz-who-castunder" style={{ fontSize: (name - 2) / s }}>{under}</text>}
    </g>
  );
});

export default function CastLine({ of, cast, on, w, h, big, names, name, quiet = false, largest = LARGEST, spread, under, onTurn }: { /** their Board: how its cast is drawn */ of?: string; cast: PersonRow[]; on: string; w: number; h: number; big: boolean; names: number; name: number; /** a name shows only under the one she is on or points at */ quiet?: boolean; /** a House's people stand larger, and further apart where there is room */ largest?: number; spread?: number; /** a line under each name (a House's: when they were born) */ under?: (card: string) => string; onTurn: (card: string) => void }) {
  const engine = useEngine(cast.some((r) => !r.picture));
  const kept = (row: PersonRow) => (engine && !row.picture && !faceOf(row.kept) && isKept(row.kept) ? engine.personOfKept(row.kept) : null);
  // as large as the tallest of them allows
  // the plain shape of somebody not drawn yet stands whole too (Fable, Dec 24: where nobody was drawn their heads were cut)
  const faced = (row: PersonRow) => !row.picture && !!faceOf(row.kept);
  const rise = useMemo(() => Math.max(LOWEST_TOP, ...cast.map((row) => { const p = kept(row); return faced(row) ? FACE.h : p && engine ? GROUND - engine.roomBox(p)[1] : row.picture ? SHEET.h : engine ? GROUND - nobodyBox(engine)[1] : 0; })), [cast, engine]);   // eslint-disable-line react-hooks/exhaustive-deps
  const s = Math.max(0.05, Math.min(largest, (h - names - 14) / rise));
  const at = useMemo(() => {
    // how wide each is, and how far in the middle of their body stands
    const boxes = cast.map((row): [number, number] => { if (faced(row)) return [FACE.w, FACE.w / 2]; const p = kept(row), room = p && engine ? engine.roomBox(p) : engine && !row.picture ? nobodyBox(engine) : null; return room ? [room[2] - room[0], MID - room[0]] : [SHEET.w, SHEET.w / 2]; });
    // the gaps by the bodies: what is left shared between them, 56 px at most and 16 at least (a laptop 32 and 8); names never nearer than 14 px
    const named = cast.map((row) => (quiet ? 0 : (row.name.length * name * 0.53) / s)), bodies = boxes.reduce((sum, b) => sum + b[0], 0), n = cast.length;
    const gap = Math.max((big ? 16 : 8) / s, Math.min((spread ?? (big ? 56 : 32)) / s, n > 1 ? (w / s - (big ? 120 : 44) / s - bodies) / (n - 1) : 0));
    let x = 0;
    const list = cast.map((row, i) => {
      const stands = { row, x, width: boxes[i][0], mid: x + boxes[i][1] };
      x += boxes[i][0];
      if (i < n - 1) x += Math.max(gap, (named[i] + named[i + 1]) / 2 + 14 / s - (boxes[i][0] - boxes[i][1] + boxes[i + 1][1]));
      return stands;
    });
    return { list, total: x };
  }, [cast, engine, s, name, big, w, quiet, spread]);   // eslint-disable-line react-hooks/exhaustive-deps
  // room at both ends for an end name wider than the body it stands under (it was cut at the left at 1366)
  const over = (a: (typeof at.list)[number] | undefined, side: number) => (a ? Math.max(0, (a.row.name.length * name * 0.6) / s / 2 - side) : 0), first = at.list[0], last = at.list[at.list.length - 1];
  const pad = 40 + Math.max(over(first, first ? first.mid - first.x : 0), over(last, last ? last.x + last.width - last.mid : 0)), inner = (at.total + pad * 2) * s, wide = Math.max(w, inner), vw = wide / s, x0 = (at.total - vw) / 2;
  const scroller = useRef<HTMLDivElement>(null);
  const turnRef = useRef(onTurn);
  turnRef.current = onTurn;
  const turn = useCallback((card: string) => turnRef.current(card), []);
  useEffect(() => {
    const el = scroller.current, hit = at.list.find((a) => a.row.card === on);
    if (!el || !hit) return;
    const l = (hit.x - x0) * s, r = (hit.x + hit.width - x0) * s;
    if (l < el.scrollLeft + 16) el.scrollLeft = Math.max(0, l - 24);
    else if (r > el.scrollLeft + el.clientWidth - 16) el.scrollLeft = r - el.clientWidth + 24;
  }, [on, at, x0, s]);
  if (w <= 0 || h <= 0) return null;
  return (
    <div className="wz-who-castscroll" ref={scroller}>
      <svg width={wide} height={h} viewBox={`${x0} ${GROUND - (h - names - 8) / s} ${vw} ${h / s}`} preserveAspectRatio="xMidYMax meet">
        <line x1={x0} x2={x0 + vw} y1={GROUND} y2={GROUND} className="wz-who-ground" strokeWidth={1.4 / s} />
        {at.list.map((a) => <Stand key={a.row.card} of={of} under={under?.(a.row.card)} row={a.row} x={a.x} width={a.width} mid={a.mid} engine={engine} on={a.row.card === on} names={names} name={name} s={s} big={big} onTurn={turn} />)}
      </svg>
    </div>
  );
}
