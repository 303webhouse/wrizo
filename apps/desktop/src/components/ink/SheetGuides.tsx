import { useEffect, useRef, type PointerEvent as Press } from 'react';
import { darkSheetInk, inkColor, onBrushes, brushesFor, renderStroke } from '../../store/ink';
import { anyGuide, gridLines, hexes, nearestNode, stepOf, WAYS, type Pt } from '../../store/inkGuides';
import type { Stroke } from '../../types';
import { useDeskLexicon } from '../../store/deskLexicon';
import { setGuides, useGuides } from './guideTool';

// WHAT THE GUIDES LOOK LIKE (INK, Dec 24): laid over the Sheet's drawing, in the app's green, faint. It takes no press but on the ruler and the vanishing points, which she drags; it is no part of the drawing,
// so it never prints and never goes into a file. The Sheet before this one (Ghost) is painted fainter still.
export function SheetGuides({ w, h, k, sheetRef, ghost }: { w: number; h: number; k: number; sheetRef: React.RefObject<HTMLElement>; ghost: Stroke[] | null }) {
  const { t } = useDeskLexicon();
  const { set } = useGuides();
  const box = useRef<HTMLDivElement>(null), canvas = useRef<HTMLCanvasElement>(null);
  const drag = useRef<{ id: number; what: number | 'a' | 'b' | 'body'; from: Pt; ruler: { a: Pt; b: Pt } | null } | null>(null);
  const showGhost = set.ghost && !!ghost;
  useEffect(() => {
    if (!showGhost || !ghost) return;
    const paint = () => {
      // its own sizing: the painter's file (InkStratum) is fetched only where there is ink, and this file rides with the Sheet
      const el = canvas.current, dpr = window.devicePixelRatio || 1;
      if (!el) return;
      el.width = Math.round(w * dpr); el.height = Math.round(h * dpr);
      const ctx = el.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const dark = darkSheetInk(sheetRef.current);
      for (const st of ghost) renderStroke(ctx, st, w, inkColor(), undefined, dark);
    };
    paint();
    void brushesFor(ghost).then(paint);
    return onBrushes(paint);
  }, [showGhost, ghost, w, h, sheetRef]);

  if (!anyGuide(set)) return null;

  const at = (e: Press): Pt => { const r = box.current!.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1), y: (e.clientY - r.top) / (r.width || 1) }; };
  const start = (what: number | 'a' | 'b' | 'body') => (e: Press) => {
    e.preventDefault(); e.stopPropagation();
    drag.current = { id: e.pointerId, what, from: at(e), ruler: set.ruler };
    try { (e.target as Element).setPointerCapture(e.pointerId); } catch { /* best effort */ }
  };
  const move = (e: Press) => {
    const d = drag.current; if (!d || e.pointerId !== d.id) return;
    e.preventDefault(); e.stopPropagation();
    const p = at(e);
    if (typeof d.what === 'number') { setGuides({ points: set.points.map((q, i) => (i === d.what ? p : q)) }); return; }
    const r = d.ruler; if (!r) return;
    const by = { x: p.x - d.from.x, y: p.y - d.from.y }, moved = (q: Pt) => ({ x: q.x + by.x, y: q.y + by.y });
    setGuides({ ruler: d.what === 'body' ? { a: moved(r.a), b: moved(r.b) } : d.what === 'a' ? { a: p, b: r.b } : { a: r.a, b: p } });
  };
  const end = (e: Press) => { if (drag.current?.id === e.pointerId) drag.current = null; };
  const handle = (key: string, p: Pt, name: string, what: number | 'a' | 'b') => (
    <circle key={key} className="wz-guide-handle" data-guide-handle={key} cx={p.x * w} cy={p.y * w} r={9 / k} role="button" aria-label={name} onPointerDown={start(what)} onPointerMove={move} onPointerUp={end} onPointerCancel={end}><title>{name}</title></circle>
  );
  const step = set.grid ? stepOf(set.grid, set.cell) : 0;
  const dots: Pt[] = [];
  if (set.grid === 'dots') for (let x = 0; x <= w; x += step) for (let y = 0; y <= h; y += step) dots.push(nearestNode('dots', step, { x, y }));
  const line = (a: Pt, b: Pt, key: string) => <line key={key} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />;
  return (
    <div ref={box} className="wz-guides" data-guides="" style={{ width: w, height: h, transform: `scale(${k})` }}>
      {showGhost && <canvas ref={canvas} className="wz-guides-ghost" data-guide="ghost" aria-hidden="true" />}
      <svg className="wz-guides-lines" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true">
        {set.grid && (set.grid === 'square' || set.grid === 'slanted') && (
          <g data-guide={set.grid}>{WAYS[set.grid].map((deg) => gridLines(set.grid!, step, deg, w, h).map(([a, b], i) => line(a, b, `${deg}-${i}`)))}</g>
        )}
        {set.grid === 'dots' && <g data-guide="dots">{dots.map((p, i) => <circle key={i} className="wz-guides-dot" cx={p.x} cy={p.y} r={1.6} />)}</g>}
        {set.grid === 'hex' && <g data-guide="hex">{hexes(step, w, h).map((q, i) => <polygon key={i} points={q.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ')} />)}</g>}
        {set.points.length > 0 && (
          <g data-guide="perspective">{set.points.map((v, i) => Array.from({ length: 24 }, (_, n) => {
            const a = (n * Math.PI) / 12;
            return line({ x: v.x * w, y: v.y * w }, { x: v.x * w + Math.cos(a) * 4000, y: v.y * w + Math.sin(a) * 4000 }, `${i}-${n}`);
          }))}</g>
        )}
        {set.mirror && <line className="wz-guides-mirror" data-guide="mirror" x1={w / 2} y1={0} x2={w / 2} y2={h} />}
      </svg>
      <svg className="wz-guides-held" width={w} height={h} viewBox={`0 0 ${w} ${h}`} overflow="visible">
        {set.ruler && (
          <g data-guide="ruler">
            <line className="wz-guides-edge" x1={set.ruler.a.x * w} y1={set.ruler.a.y * w} x2={set.ruler.b.x * w} y2={set.ruler.b.y * w} />
            <line className="wz-guide-handle wz-guides-grip" data-guide-handle="body" x1={set.ruler.a.x * w} y1={set.ruler.a.y * w + 14 / k} x2={set.ruler.b.x * w} y2={set.ruler.b.y * w + 14 / k} strokeWidth={12 / k} aria-label={t('inkGuideRuler')} onPointerDown={start('body')} onPointerMove={move} onPointerUp={end} onPointerCancel={end} />
            {handle('a', set.ruler.a, t('inkGuideEnd'), 'a')}{handle('b', set.ruler.b, t('inkGuideEnd'), 'b')}
          </g>
        )}
        {set.points.map((v, i) => handle(`p${i}`, v, t('inkGuidePoint'), i))}
      </svg>
    </div>
  );
}
