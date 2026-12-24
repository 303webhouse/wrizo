// THE CAST, ALONG THE FOOT (VISUAL-B; the Character screen): everybody on this People Board in her order, on one ground line at one scale (two builds' heights keep their ratio), names under them; the one she is on has
// the orange line under their feet. A picture stands as a sheet at a grown person's height, an initial as tall as the letter. More than fit: it scrolls sideways and keeps the one she is on in sight.
import { memo, useCallback, useEffect, useMemo, useRef } from 'react';
import { useFileUrl } from '../../store/useFileUrl';
import { figureNumbers, isKept } from '../../store/keptPerson';
import { SMALL, useSmall } from '../../studio/person3d/small';
import type { PersonRow } from '../../store/worldRoom';
import { GROUND, initialOf, useEngine, type Engine } from './figures';

const SHEET = { w: 420, h: 600 }, LETTER = 300;

// drawn once for each person: a letter typed above costs the Cast nothing
const Stand = memo(function Stand({ row, x, width, engine, on, names, name, s, big, onTurn }: { row: PersonRow; x: number; width: number; engine: Engine | null; on: boolean; names: number; name: number; s: number; big: boolean; onTurn: (card: string) => void }) {
  const url = useFileUrl(row.picture);
  // a person kept in 3D: their small picture where the 3D piece is loaded, else the initial (studio/person3d/small.ts)
  const three = useSmall(row.picture ? null : figureNumbers(row.kept), 'whole');
  const threeH = three ? three.tall * 33 * 1.13 : 0, threeW = (threeH * SMALL.whole[0]) / SMALL.whole[1];
  const p = engine && !row.picture && isKept(row.kept) ? engine.personOfKept(row.kept) : null;
  const room = p && engine ? engine.roomBox(p) : null, mid = x + width / 2;
  const drawing = useMemo(() => (p && engine ? { __html: engine.svg(p, `cast-${row.card.replace(/[^a-zA-Z0-9]/g, '')}`) } : null), [engine, row.kept, row.picture, row.card]);   // eslint-disable-line react-hooks/exhaustive-deps
  const wide = room ? room[2] - room[0] : row.picture ? SHEET.w : LETTER;
  return (
    <g className={`wz-who-stand${on ? ' on' : ''}`} data-who-cast={row.card} role="button" tabIndex={0} aria-label={row.name} aria-current={on ? 'true' : undefined}
      onClick={() => onTurn(row.card)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onTurn(row.card); } }}>
      <rect x={x - 10} y={GROUND - 640} width={width + 20} height={640 + names / s} fill="transparent" />
      {drawing && room ? <g transform={`translate(${mid - (room[0] + room[2]) / 2} 0)`} dangerouslySetInnerHTML={drawing} />
        : three ? <image href={three.url} x={mid - threeW / 2} y={GROUND - threeH * (1 - 0.0575)} width={threeW} height={threeH} data-who-three="" />
        : row.picture ? <><rect x={mid - SHEET.w / 2} y={GROUND - SHEET.h} width={SHEET.w} height={SHEET.h} className="wz-who-sheet" />{url && <image href={url} x={mid - SHEET.w / 2} y={GROUND - SHEET.h} width={SHEET.w} height={SHEET.h} preserveAspectRatio="xMidYMax meet" />}</>
          : <text x={mid} y={GROUND} textAnchor="middle" className="wz-who-letter">{initialOf(row.name)}</text>}
      {on && <rect x={mid - wide / 2} y={GROUND + 3 / s} width={wide} height={4 / s} className="wz-who-onbar" />}
      <text x={mid} y={GROUND + (big ? 27 : 18) / s} textAnchor="middle" className={`wz-who-castname${on ? ' on' : ''}`} style={{ fontSize: name / s }}>{row.name}</text>
    </g>
  );
});

export default function CastLine({ cast, on, w, h, big, names, name, onTurn }: { cast: PersonRow[]; on: string; w: number; h: number; big: boolean; names: number; name: number; onTurn: (card: string) => void }) {
  const engine = useEngine(cast.some((r) => !r.picture && isKept(r.kept)));
  const s = Math.max(0.05, (h - names - (big ? 26 : 12)) / 700), gap = big ? 58 : 44;
  const at = useMemo(() => {
    let x = 0;
    const list = cast.map((row) => {
      const p = engine && !row.picture && isKept(row.kept) ? engine.personOfKept(row.kept) : null, room = p && engine ? engine.roomBox(p) : null;
      const width = Math.max(room ? room[2] - room[0] : row.picture ? SHEET.w : figureNumbers(row.kept) ? 230 : LETTER, (row.name.length * name * 0.53) / s);
      const a = { row, x, width };
      x += width + gap;
      return a;
    });
    return { list, total: Math.max(0, x - gap) };
  }, [cast, engine, s, gap, name]);
  const pad = 40, inner = (at.total + pad * 2) * s, wide = Math.max(w, inner), vw = wide / s, x0 = (at.total - vw) / 2;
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
        {at.list.map((a) => <Stand key={a.row.card} row={a.row} x={a.x} width={a.width} engine={engine} on={a.row.card === on} names={names} name={name} s={s} big={big} onTurn={turn} />)}
      </svg>
    </div>
  );
}
