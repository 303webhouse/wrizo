// THE MAP'S RULER (TUTOR-B; the World room's brief, tip 4, drawings 04a and 04b). One small button beside the zoom (above it lies the Ink panel a Map opens with): while it is pressed, a drag on the sheet measures, in her own unit, in the theme's green. With no
// scale yet her first drag asks what the line stands for, and makes an ordinary line and a #scale Card of it (ruler.ts). The Board loads this only for a Map.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Box, Stroke } from '../../types';
import { makeScale, reading, scaleOf } from './ruler';

type Pt = { x: number; y: number };
export interface RulerWords { ruler: string; none: string; ask: string; set: string }
const long = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

export default function Ruler({ canvas, boxes, strokes, width, height, zTop, night, words, newId, onSet }: {
  canvas: HTMLElement | null; boxes: readonly Box[]; strokes: readonly Stroke[]; width: number; height: number; zTop: number; night: boolean; words: RulerWords;
  newId: () => string; onSet: (stroke: Stroke, card: Box) => void;
}) {
  const [on, setOn] = useState(false);
  const [line, setLine] = useState<{ a: Pt; b: Pt } | null>(null);
  const [asking, setAsking] = useState(false);
  const [unit, setUnit] = useState('');
  const dragging = useRef(false);
  const rest = () => { setLine(null); setAsking(false); setUnit(''); dragging.current = false; };
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (asking || line) rest(); else setOn(false); } };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [on, asking, line]);
  // across and down both a share of the sheet's width, however it is zoomed
  const at = (e: ReactPointerEvent<Element>): Pt => { const r = e.currentTarget.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.width }; };
  const scale = on ? scaleOf(boxes, strokes) : null;
  const green = night ? '#6FBF8F' : '#2A7649', halo = night ? '#20262C' : '#FBFBFA';
  const set = () => {
    if (!line) return;
    const made = makeScale(line.a, line.b, unit, new Date().toISOString(), newId);
    if (!made) return;
    onSet(made.stroke, made.card);
    setAsking(false); setUnit('');
  };
  const px = (p: Pt) => ({ x: p.x * width, y: p.y * width });
  const drawn = line && (() => {
    const a = px(line.a), b = px(line.b), len = Math.hypot(b.x - a.x, b.y - a.y) || 1, nx = (-(b.y - a.y) / len) * 7, ny = ((b.x - a.x) / len) * 7;
    return (
      <g stroke={green} strokeWidth="1.6" fill="none">
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        <line x1={a.x - nx} y1={a.y - ny} x2={a.x + nx} y2={a.y + ny} /><line x1={b.x - nx} y1={b.y - ny} x2={b.x + nx} y2={b.y + ny} />
        {scale && <text data-ruler-says="" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 10} textAnchor="middle" fill={green} stroke={halo} strokeWidth="4" paintOrder="stroke" style={{ font: "600 14px 'IBM Plex Mono', monospace" }}>{reading(long(line.a, line.b), scale)}</text>}
      </g>
    );
  })();
  const end = line && px(line.b);
  return (
    <>
      <div className="board-zoom" data-board-ruler="" style={{ zIndex: zTop, left: 132 }} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        <button type="button" title={words.ruler} aria-label={words.ruler} aria-pressed={on} style={on ? { color: green, borderColor: green } : undefined} onClick={() => { if (on) rest(); setOn(!on); }}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M1.5 11 11 1.5 14.5 5 5 14.5Z M4.5 8l1.6 1.6 M6.5 6l1.6 1.6 M8.5 4l1.6 1.6" /></svg>
        </button>
      </div>
      {on && canvas && createPortal(
        <div data-ruler-sheet="" style={{ position: 'absolute', left: 0, top: 0, width, height, zIndex: 100000 /* over the ink sheet (99999), or a drag would draw */, cursor: 'crosshair', touchAction: 'none' }}
          onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onPointerDown={(e) => { e.stopPropagation(); if (e.button !== 0 || asking) return; e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; const a = at(e); setLine({ a, b: a }); }}
          onPointerMove={(e) => { if (dragging.current) { const b = at(e); setLine((l) => l && { a: l.a, b }); } }}
          onPointerUp={(e) => { if (!dragging.current) return; dragging.current = false; const b = at(e); if (!line || long(line.a, b) <= 0.006) { rest(); return; } setLine({ a: line.a, b }); if (!scaleOf(boxes, strokes)) setAsking(true); }}>
          <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }} aria-hidden="true">{drawn}</svg>
          {asking && end && (
            <form data-ruler-ask="" onSubmit={(e) => { e.preventDefault(); set(); }} onPointerDown={(e) => e.stopPropagation()}
              style={{ position: 'absolute', left: Math.max(8, Math.min(width - 268, end.x - 130)), top: end.y + 16, width: 260, padding: '10px 10px 12px', background: 'var(--paper)', border: '1px solid var(--ink-border-strong)', boxShadow: '0 8px 24px rgba(0,0,0,.35)', font: "13px 'IBM Plex Mono', monospace", color: 'var(--text-mid)', cursor: 'default' }}>
              <div>{words.none}<br />{words.ask}</div>
              <div style={{ display: 'flex', gap: 6, marginTop: 8 }}>
                <input autoFocus aria-label={words.ask} value={unit} onChange={(e) => setUnit(e.target.value)} style={{ flex: 1, minWidth: 0, background: 'transparent', color: 'var(--text-hi)', border: '1px solid var(--ink-border-strong)', padding: '4px 6px', font: 'inherit' }} />
                <button type="submit" className="btn-quiet" style={{ border: '1px solid var(--ink-border-strong)', margin: 0 }}>{words.set}</button>
              </div>
            </form>
          )}
        </div>,
        canvas,
      )}
    </>
  );
}
