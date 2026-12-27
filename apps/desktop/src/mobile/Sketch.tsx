// SKETCH (Fable, Dec 3: the phone's Sketch, while photos wait): a drawing pad like Write: Back, Undo, Done and the page. The drawing is a new Journal Page's `strokes`, saved as the desk saves them (the default pen:
// no tip, nib or ink is written), each point measured in PAGE WIDTHS on both axes (store/ink.ts), so the desk draws it at its own width. Kept and sent as Write's words are (sendNote.openPage): on the phone at each stroke,
// sent when she leaves. NOT here: colours, an eraser, a drawing onto a Board. Once a pen has been seen, a finger no longer draws (a resting hand is not a line).
import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent, ReactNode } from 'react';
import type { DeskTermId } from '../store/deskLexicon';
import { onBrushes, renderStroke } from '../store/ink';
import type { Stroke, StrokePoint } from '../types';
import { Icon, Sign } from './icons';
import { openPage } from './sendNote';

/** Paint the strokes into the canvas at its own size, in the page's own ink; a colour she picked herself (hex) stays hers. The desk's named inks are not defined on the phone. `top` shifts a drawing that starts above the page. */
function paint(canvas: HTMLCanvasElement, strokes: readonly Stroke[], top = 0, inks = false): void {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = window.devicePixelRatio || 1;
  const bw = Math.round(w * dpr), bh = Math.round(h * dpr);
  if (canvas.width !== bw || canvas.height !== bh) { canvas.width = bw; canvas.height = bh; }
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, w, h);
  ctx.translate(0, top * w);
  const ink = getComputedStyle(canvas).color;
  // in a list her teal and red stay teal and red (the room's own inks, mobile.css); her dark ink, and on a sheet of paper every ink, is the letters' color
  for (const s of strokes) renderStroke(ctx, !s.ink || (inks && (s.ink === 'sea' || s.ink === 'oxblood')) ? s : { ...s, ink: undefined }, w, ink);
}

/** Paint again when the canvas changes size (a turned phone), or the dress or the light changes its ink. Returns what stops watching. */
function watch(canvas: HTMLCanvasElement | null, draw: () => void): () => void {
  if (!canvas) return () => {};
  const size = new ResizeObserver(draw);
  size.observe(canvas);
  const dress = new MutationObserver(draw);
  dress.observe(document.documentElement, { attributes: true, attributeFilter: ['data-dress'] });
  const light = window.matchMedia('(prefers-color-scheme: light)');
  light.addEventListener?.('change', draw);
  draw();
  const library = onBrushes(draw);
  return () => { library(); size.disconnect(); dress.disconnect(); light.removeEventListener?.('change', draw); };
}

const round = (n: number, places: number): number => Math.round(n * places) / places;

export function Sketch({ t, place, onLeave }: { t: (term: DeskTermId) => string; place: string; onLeave: () => void }): ReactNode {
  const [page] = useState(openPage);
  const canvas = useRef<HTMLCanvasElement | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const live = useRef<{ id: number; stroke: Stroke } | null>(null);
  const penSeen = useRef(false);
  const [count, setCount] = useState(0);
  const [kept, setKept] = useState(true);
  const draw = useCallback(() => { if (canvas.current) paint(canvas.current, live.current ? [...strokes.current, live.current.stroke] : strokes.current); }, []);
  useEffect(() => () => page.finish(), [page]);
  useEffect(() => watch(canvas.current, draw), [draw]);

  const commit = (next: Stroke[]): void => { strokes.current = next; setCount(next.length); setKept(page.keep('', next)); draw(); };
  const point = (e: ReactPointerEvent<HTMLCanvasElement>): StrokePoint => {
    const r = e.currentTarget.getBoundingClientRect();
    const p: StrokePoint = { x: round((e.clientX - r.left) / r.width, 10000), y: round((e.clientY - r.top) / r.width, 10000) };
    if (e.pressure > 0) p.p = round(e.pressure, 1000);
    return p;
  };
  const down = (e: ReactPointerEvent<HTMLCanvasElement>): void => {
    if (e.pointerType === 'pen') penSeen.current = true;
    else if (e.button > 0 || (e.pointerType === 'touch' && penSeen.current) || live.current) return;   // one line at a time; a pen takes over from a resting hand
    e.preventDefault();
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* the pointer has already gone */ }
    live.current = { id: e.pointerId, stroke: { points: [point(e)] } };
    draw();
  };
  const move = (e: ReactPointerEvent<HTMLCanvasElement>): void => { if (live.current?.id !== e.pointerId) return; live.current.stroke.points.push(point(e)); draw(); };
  const up = (e: ReactPointerEvent<HTMLCanvasElement>): void => { if (live.current?.id !== e.pointerId) return; const { stroke } = live.current; live.current = null; commit([...strokes.current, stroke]); };
  const cancel = (e: ReactPointerEvent<HTMLCanvasElement>): void => { if (live.current?.id !== e.pointerId) return; live.current = null; draw(); };
  // a drawing the phone could not keep stays on the screen: she is not taken away from the only copy
  const leave = (): void => { if (page.keep('', strokes.current)) onLeave(); else setKept(false); };

  return (
    <div className="mc-write">
      <header className="mc-head">
        <div className="mc-top">
          <button type="button" className="mc-back mc-ib" aria-label={t('mobileBack')} onClick={leave}><Icon name="back" /></button>
          <div className="mc-ttl"><h1 className="mc-h">{t('mobileSketch')}</h1><span className="mc-sub">{place}</span></div>
          <button type="button" className="mc-btn mc-iconbtn mc-undo mc-tipped" data-undo aria-label={t('mobileUndo')} disabled={count === 0} onClick={() => commit(strokes.current.slice(0, -1))}><Sign icon="undo" name={t('mobileUndo')} /></button>
          <button type="button" className="mc-btn mc-done" data-done onClick={leave}>{t('mobileDone')}</button>
        </div>
      </header>
      {!kept && <p className="mc-dim mc-unkept" role="alert">{t('mobileNotKept')}</p>}
      <canvas ref={canvas} className="mc-sketchpad" data-sketch-page role="img" aria-label={t('mobileSketch')} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel} />
    </div>
  );
}

/** A page's drawing, to read: as wide as the phone's page, as tall as it was drawn. */
export function Drawing({ strokes, label, inks, crop }: { strokes: Stroke[]; label: string; /** in a list: keep her teal and red */ inks?: boolean; /** a small sheet: her marks alone, without the blank above them */ crop?: boolean }): ReactNode {
  const canvas = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    let low = crop ? Number.MAX_VALUE : 0, high = 0;
    for (const s of strokes) { if (s.eraser) continue; for (const p of s.points) { if (p.y < low) low = p.y; if (p.y > high) high = p.y; } }
    if (low === Number.MAX_VALUE) low = 0;
    else if (crop) low -= 0.02;   // room for the nib
    return watch(canvas.current, () => {
      const c = canvas.current;
      if (!c) return;
      const tall = Math.ceil((high - low) * c.clientWidth) + 12 + 'px';
      if (c.style.height !== tall) c.style.height = tall;
      paint(c, strokes, -low, inks);
    });
  }, [strokes, inks, crop]);
  return <canvas ref={canvas} className="mc-drawing" data-drawing role="img" aria-label={label} />;
}
