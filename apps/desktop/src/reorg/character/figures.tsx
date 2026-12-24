// HER FIGURE, THREE WAYS (VISUAL-B; the Character screen): large on its sheet, head and shoulders in the family's small frames, and whole in the Cast, all on one ground line. A picture of hers is shown whole, never
// cut at the head; else the person she kept (INK's figures, drawn by INK's own engine); else her initial, standing on the line. The drawing engine loads once, when a kept person is on the screen.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useFileUrl } from '../../store/useFileUrl';
import { figureNumbers, isKept, keptOf } from '../../store/keptPerson';
import { useSmall } from '../../studio/person3d/small';
import type { Person } from '../../studio/people/types';

export const GROUND = 690;
export type Engine = { svg: (p: Person, id: string) => string; roomBox: (p: Person) => [number, number, number, number]; personOfKept: (v: unknown) => Person | null };
let engine: Engine | null = null;
let coming: Promise<Engine> | null = null;
const load = (): Promise<Engine> => (coming ??= Promise.all([import('../../studio/people/draw'), import('../../studio/people/kept')]).then(([d, k]) => {
  engine = { svg: (p, id) => d.svg(p, id), roomBox: (p) => d.roomBox(p), personOfKept: (v) => k.personOfKept(v) };
  return engine;
}));
/** the engine once it is here, or null; it is asked for only when somebody is kept or tried on */
export function useEngine(wanted: boolean): Engine | null {
  const [got, setGot] = useState(engine);
  useEffect(() => { let on = true; if (wanted && !got) void load().then((e) => { if (on) setGot(e); }).catch(() => {}); return () => { on = false; }; }, [wanted, got]);
  return got;
}
export const initialOf = (name: string): string => (name.trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase();

/** what one person is drawn from, in this order */
export interface Likeness { file?: string; kept?: unknown; name: string }

const personFor = (e: Engine | null, l: Likeness, tried?: Person | null): Person | null => tried ?? (e && !l.file && isKept(l.kept) ? e.personOfKept(l.kept) : null);
/** them and their drawing, made again only when what they are drawn from changes (a letter typed beside them draws nothing) */
function useDrawn(e: Engine | null, l: Likeness, id: string, tried?: Person | null): { p: Person; drawing: { __html: string } } | null {
  return useMemo(() => { const p = personFor(e, l, tried); return p && e ? { p, drawing: { __html: e.svg(p, id) } } : null; }, [e, l.kept, l.file, id, tried]);   // eslint-disable-line react-hooks/exhaustive-deps
}

/** THE LARGE FIGURE on its sheet of paper: `w` by `h` px, `foot` px of floor under the ground line, `air` px kept above and beside her. */
export function BigFigure({ who, tried, w, h, foot, air, side, ask }: { who: Likeness; tried: Person | null; w: number; h: number; foot: number; air: number; side: number; ask: ReactNode }) {
  const e = useEngine(!!tried || isKept(who.kept));
  const url = useFileUrl(tried ? undefined : who.file);
  const drawn = useDrawn(e, who, `who-big${tried ? '-t' : ''}-${who.name.replace(/[^a-zA-Z0-9]/g, '')}`, tried), p = drawn?.p ?? null;
  const floor = <><rect x="0" y={h - foot} width={w} height={foot} className="wz-who-floor" /><line x1="0" x2={w} y1={h - foot} y2={h - foot} className="wz-who-ground" /></>;
  if (w <= 0 || h <= 0) return null;
  if (p && e) {
    const [l, t, r] = e.roomBox(p), tall = GROUND - t, s = Math.min((h - foot - air) / tall, (w - side) / (r - l)), cx = (l + r) / 2;
    const vw = w / s, vh = h / s, y0 = GROUND + foot / s - vh;
    return (
      <svg className="wz-who-big" viewBox={`${cx - vw / 2} ${y0} ${vw} ${vh}`} width={w} height={h} data-who-figure={tried ? 'tried' : 'kept'} role="img" aria-label={who.name}>
        <rect x={cx - vw / 2} y={GROUND} width={vw} height={foot / s} className="wz-who-floor" />
        <line x1={cx - vw / 2} x2={cx + vw / 2} y1={GROUND} y2={GROUND} className="wz-who-ground" strokeWidth={2 / s} />
        <g dangerouslySetInnerHTML={drawn!.drawing} />
      </svg>
    );
  }
  const picture = who.file && !tried;
  return (
    <>
      <svg className="wz-who-big" width={w} height={h} data-who-figure={picture ? 'picture' : 'initial'} role="img" aria-label={who.name}>
        {floor}
        {!picture && !keptOf(who.kept) && <><text x={w / 2} y={h - foot - Math.round(w * 0.024)} textAnchor="middle" className="wz-who-initial" style={{ fontSize: Math.round(Math.min(w * 0.82, (h - foot - air - w * 0.024) / 0.74)) }}>{initialOf(who.name)}</text>{ask && <text x={w / 2} y={air > 100 ? 96 : 56} textAnchor="middle" className="wz-who-shape">{ask}</text>}</>}
      </svg>
      {picture && url && <img className="wz-who-picture" src={url} alt={who.name} style={{ left: side / 2, right: side / 2, bottom: foot, width: `calc(100% - ${side}px)`, maxHeight: h - foot - air }} draggable={false} />}
    </>
  );
}

/** head and shoulders down to the waist, for the family's frames */
export function Bust({ who, w, h }: { who: Likeness; w: number; h: number }) {
  const e = useEngine(isKept(who.kept));
  const url = useFileUrl(who.file);
  const three = useSmall(who.file ? null : figureNumbers(who.kept), 'head');
  const drawn = useDrawn(e, who, `who-kin-${who.name.replace(/[^a-zA-Z0-9]/g, '')}`);
  if (drawn && e) {
    const [l, t, r] = e.roomBox(drawn.p), s = h / 400, vw = w / s;
    return <svg viewBox={`${(l + r) / 2 - vw / 2} ${t - 26} ${vw} 400`} width={w} height={h} preserveAspectRatio="xMidYMin slice" aria-hidden="true" dangerouslySetInnerHTML={drawn.drawing} />;
  }
  if (who.file) return url ? <img src={url} alt="" width={w} height={h} style={{ objectFit: 'cover', objectPosition: 'top' }} draggable={false} /> : null;
  if (three) return <img src={three.url} alt="" width={w} height={h} style={{ objectFit: 'cover', objectPosition: 'top' }} draggable={false} data-who-three="" />;
  return <span className="wz-who-kin-initial" aria-hidden="true">{initialOf(who.name)}</span>;
}
