// HER FIGURE, THREE WAYS (VISUAL-B; the Character screen): large on its sheet, head and shoulders in the family's small frames, and whole in the Cast, all on one ground line. A picture of hers is shown whole, never
// cut at the head; else the person she kept (INK's figures, drawn by INK's own engine); else her initial, standing on the line. The drawing engine loads once, when a kept person is on the screen.
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useFileUrl } from '../../store/useFileUrl';
import { isDrawn, plainInk } from '../../store/ownPicture';
import { useTheme } from '../../store/theme';
import { faceOf, isKept } from '../../store/keptPerson';
import { useFaceUrl } from '../../studio/faces/useFaceUrl';
import { useCastHand } from '../../store/castHand';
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

/** WHO HAS NO PORTRAIT YET (the Wrizors' round two, Dec 24): a plain shape in a coat, made of INK's own parts and drawn in one pale tone, on this screen only */
const NOBODY = { face: 'plain', hair: 'none', beard: 'none', hat: 'none', build: 'even', clothes: 'overcoat', item: 'none' } as Person;
export const nobodyBox = (e: Engine): [number, number, number, number] => e.roomBox(NOBODY);
export const nobodyDrawing = (e: Engine, id: string): { __html: string } => ({ __html: e.svg(NOBODY, id) });
/** the middle of the body on INK's canvas: a figure stands by it, so a raised arm or a scarf hangs over and their feet stay put */
export const MID = 270;

/** what one person is drawn from, in this order */
export interface Likeness { file?: string; kept?: unknown; name: string; /** their Board: how its cast is drawn */ of?: string }

const personFor = (e: Engine | null, l: Likeness, tried?: Person | null): Person | null => tried ?? (e && !l.file && isKept(l.kept) ? e.personOfKept(l.kept) : null);
/** them and their drawing, made again only when what they are drawn from changes (a letter typed beside them draws nothing) */
function useDrawn(e: Engine | null, l: Likeness, id: string, tried?: Person | null): { p: Person; drawing: { __html: string } } | null {
  return useMemo(() => { const p = personFor(e, l, tried); return p && e ? { p, drawing: { __html: e.svg(p, id) } } : null; }, [e, l.kept, l.file, id, tried]);   // eslint-disable-line react-hooks/exhaustive-deps
}

/** where a drawing of hers stands on the floor itself, with no paper behind it: the looks whose floor is one even ground (in Flux a dark one, so only what is drawn in the app's own inks, which turn light there). In Nomad (the moon above, the dark land below) and in Fugue it keeps its sheet */
export const standsFree = (theme: string, ref: string | undefined): boolean => isDrawn(ref) && (theme === 'plateau' || theme === 'machina' || (theme === 'flux' && plainInk(ref!)));

/** THE LARGE FIGURE on its sheet of paper: `w` by `h` px, `foot` px of floor under the ground line, `air` px kept above and beside her. */
export function BigFigure({ who, tried, w, h, foot, air, side, ask }: { who: Likeness; tried: Person | null; w: number; h: number; foot: number; air: number; side: number; ask: ReactNode }) {
  const face = !who.file && !tried ? faceOf(who.kept) : null;   // a face she kept stands as a picture of them does
  const hand = useCastHand(who.of), faceSrc = useFaceUrl(face, 'large', hand);
  const e = useEngine(!!tried || (!who.file && !face));
  const theme = useTheme(), free = standsFree(theme, who.file);
  const url = useFileUrl(tried ? undefined : free ? `${who.file}:clear${theme === 'flux' ? ':light' : ''}` : who.file);
  const drawn = useDrawn(e, who, `who-big${tried ? '-t' : ''}-${who.name.replace(/[^a-zA-Z0-9]/g, '')}`, tried), p = drawn?.p ?? null;
  const floor = <><rect x="0" y={h - foot} width={w} height={foot} className="wz-who-floor" /><line x1="0" x2={w} y1={h - foot} y2={h - foot} className="wz-who-ground" /></>;
  if (w <= 0 || h <= 0) return null;
  if (p && e) {
    const [l, t, r] = e.roomBox(p), tall = GROUND - t, cx = MID, s = Math.min((h - foot - air) / tall, (w - side) / (2 * Math.max(cx - l, r - cx)));
    const vw = w / s, vh = h / s, y0 = GROUND + foot / s - vh;
    return (
      <svg className="wz-who-big" viewBox={`${cx - vw / 2} ${y0} ${vw} ${vh}`} width={w} height={h} data-who-figure={tried ? 'tried' : 'kept'} role="img" aria-label={who.name}>
        <rect x={cx - vw / 2} y={GROUND} width={vw} height={foot / s} className="wz-who-floor" />
        <line x1={cx - vw / 2} x2={cx + vw / 2} y1={GROUND} y2={GROUND} className="wz-who-ground" strokeWidth={2 / s} />
        <g dangerouslySetInnerHTML={drawn!.drawing} />
      </svg>
    );
  }
  const picture = !!(who.file && !tried) || !!faceSrc, shown = faceSrc ?? url;
  return (
    <>
      <svg className="wz-who-big" width={w} height={h} data-who-figure={faceSrc ? 'kept' : picture ? 'picture' : 'initial'} role="img" aria-label={who.name}>
        {floor}
        {!picture && e && (() => {
          // nobody yet: the shape at a grown person's height, the question over its head (the shape keeps the initial's class: sheets that placed their things by the initial still find them)
          const [, t] = nobodyBox(e), over = air > 100 ? air : air + (h > 600 ? 44 : 20), k = (h - foot - over) / (GROUND - t);
          return <><g className="wz-who-nobody wz-who-initial" transform={`translate(${w / 2} ${h - foot}) scale(${k}) translate(${-MID} ${-GROUND})`} dangerouslySetInnerHTML={nobodyDrawing(e, 'who-nobody')} />{ask && <text x={w / 2} y={over - (h > 600 ? 30 : 16)} textAnchor="middle" className="wz-who-shape">{ask}</text>}</>;
        })()}
      </svg>
      {picture && shown && <img className="wz-who-picture" data-face={faceSrc ? '' : undefined} data-drawn={free ? '' : undefined} src={shown} alt={who.name} style={{ left: side / 2, right: side / 2, bottom: foot, width: `calc(100% - ${side}px)`, maxHeight: h - foot - air }} draggable={false} />}
    </>
  );
}

/** head and shoulders, for the family's frames */
export function Bust({ who, w, h }: { who: Likeness; w: number; h: number }) {
  const hand = useCastHand(who.of), face = who.file ? null : faceOf(who.kept), faceSrc = useFaceUrl(face, 'head', hand);
  const e = useEngine(!face && isKept(who.kept));
  const url = useFileUrl(who.file);
  const drawn = useDrawn(e, who, `who-kin-${who.name.replace(/[^a-zA-Z0-9]/g, '')}`);
  if (drawn && e) {
    const [l, t, r] = e.roomBox(drawn.p), s = h / 268, vw = w / s;
    return <svg viewBox={`${(l + r) / 2 - vw / 2} ${t - 22} ${vw} 268`} width={w} height={h} preserveAspectRatio="xMidYMin slice" aria-hidden="true" dangerouslySetInnerHTML={drawn.drawing} />;
  }
  if (faceSrc) return <img src={faceSrc} data-face="" alt="" width={w} height={h} style={{ objectFit: 'cover', objectPosition: 'top' }} draggable={false} />;
  if (who.file) return url ? <img src={url} alt="" width={w} height={h} style={{ objectFit: 'cover', objectPosition: 'top' }} draggable={false} /> : null;
  return <span className="wz-who-kin-initial" aria-hidden="true">{initialOf(who.name)}</span>;
}
