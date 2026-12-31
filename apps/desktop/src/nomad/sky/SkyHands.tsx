import { useEffect, useRef, useState } from 'react';
import { useDeskLexicon } from '../../store/deskLexicon';
const fill = (s: string, v: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in v ? String(v[k]) : m));
import { keepLit } from '../keep';
import { readAgain } from '../progress';
import { offLine } from './map';
import { setShown, skyPages, useCame, useShown, useStanding } from './skyStore';

// HER HAND ON THE SKY (Nick, Dec 26, 6:02 pm: "if the User holds their mouse for a few seconds over any of the stars in one of the previous constellations, it will pop back out in brass and stay there until the User moves their mouse off of it. They should also be able
// to click on any of the stars in a constellation to keep the brass outline revealed until/unless they unclick one of the stars"). One button for the whole sky: it goes to the star nearest the pointer, so a sky of a hundred constellations costs one element, and it lies
// under every menu: a star a menu covers is not touched. By the keyboard it is one stop: the newest constellation, the arrows go to the ones before and after it, Enter keeps the outline. It hears the pointer, never a key of hers.
const REACH = 18;   // how near a star the pointer must be
const WITHIN = 30;   // and how near its lines, once they are seen, for them to stay: its stars stand far apart since Dec 30, and going from one to the next is not leaving it
export const REST_MS = 1500;   // "a few seconds": long enough that crossing the sky lights nothing
interface On { k: number; i: number }

export function SkyHands() {
  const { t } = useDeskLexicon(), able = useStanding(), shown = useShown(), [on, setOn] = useState<On | null>(null), rest = useRef<number>(), leave = useRef<number>(), focused = useRef(false), hushed = useRef(''), over = useRef(false), showing = useRef(''), letGo = useRef(() => {});
  showing.current = shown;
  const some = able.length > 0;
  useEffect(() => {
    if (!some) { setOn(null); setShown(''); return undefined; }
    let wait = 0, x = 0, y = 0;
    const look = (): void => {
      wait = 0; if (focused.current) return;
      let best: On | null = null, d = REACH * REACH;
      const held = able.find((c) => c.seed === showing.current); over.current = !!held && held.edges.some(([a, b]) => offLine(x, y, held.pts[a]!, held.pts[b]!) < WITHIN); if (held && !over.current) letGo.current();
      able.forEach((c, k) => { if (Math.abs(c.mid[0] - x) > 420 || Math.abs(c.mid[1] - y) > 420) return; c.at.forEach(([a, b], i) => { const q = (a - x) ** 2 + (b - y) ** 2; if (q < d) { d = q; best = { k, i }; } }); });
      setOn((was) => { const next = best as On | null; return was && next && was.k === next.k && was.i === next.i ? was : next; });
    };
    const move = (e: PointerEvent): void => { x = e.clientX; y = e.clientY; if (!wait) wait = requestAnimationFrame(look); };
    window.addEventListener('pointermove', move, { passive: true });
    return () => { window.removeEventListener('pointermove', move); cancelAnimationFrame(wait); };
  }, [able, some]);
  useEffect(() => () => { window.clearTimeout(rest.current); window.clearTimeout(leave.current); setShown(''); }, []);
  // the star she was on is gone (the pointer went, or the sky changed): its outline goes with it, a breath later, so that going from one star of it to the next keeps it
  const spot = on && able[on.k]?.at[on.i] ? on : null, seed = spot ? able[spot.k]!.seed : '';
  useEffect(() => {
    window.clearTimeout(leave.current); if (seed && seed === shown) return undefined;
    window.clearTimeout(rest.current); if (!shown) return undefined;
    // still on one of its lines: it stays, and goes when her hand has left them too (look, above)
    const go = (): void => { window.clearTimeout(leave.current); leave.current = window.setTimeout(() => setShown(''), seed ? 0 : 260); }; letGo.current = go;
    if (seed || !over.current) go();
    return () => { window.clearTimeout(leave.current); letGo.current = () => {}; };
  }, [seed, shown]);
  if (!some) return null;
  const at = spot ?? { k: able.length - 1, i: 0 }, c = able[at.k]!, p = c.at[at.i]!;
  const begin = (soon: number): void => { window.clearTimeout(rest.current); if (c.lit || hushed.current === c.seed) return; rest.current = window.setTimeout(() => setShown(c.seed), soon); };
  const go = (by: number): void => { const k = Math.min(able.length - 1, Math.max(0, at.k + by)); setOn({ k, i: 0 }); setShown(able[k]!.seed); };
  return (
    <div className="nomad-doors" data-kept-only="true">
      <button type="button" className="nomad-sky-star" data-sky-star={c.seed} data-here={spot ? 'true' : undefined} data-lit={c.lit || undefined} aria-pressed={c.lit} style={{ left: p[0], top: p[1] }}
        aria-label={fill(t('nomadSkyStar'), { name: c.title, n: at.k + 1, of: able.length })}
        onPointerEnter={() => begin(REST_MS)} onPointerLeave={() => { window.clearTimeout(rest.current); hushed.current = ''; }}
        onFocus={(e) => { if (!e.currentTarget.matches(':focus-visible')) return; focused.current = true; setOn(at); begin(0); }} onBlur={() => { focused.current = false; setOn(null); }}
        onKeyDown={(e) => { const by = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : 0; if (by) { e.preventDefault(); go(by); } }}
        onClick={() => { window.clearTimeout(rest.current); hushed.current = c.lit ? c.seed : ''; if (c.lit) setShown(''); keepLit(skyPages(), c.seed, !c.lit); readAgain(false); }} />
    </div>
  );
}

/** The name of the one that has just come out, for one who hears the screen. It stands there empty before, so that what comes into it is said. */
export function SkySays() {
  const { t } = useDeskLexicon(), name = useCame();
  return <span className="wz-sr-only" role="status" data-sky-says="">{name ? fill(t('nomadSkyCame'), { name }) : ''}</span>;
}
