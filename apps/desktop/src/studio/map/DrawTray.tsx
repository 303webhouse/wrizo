// DRAW TERRAIN, THE BRUSHES' FIRST TOUCH (TUTOR-B; terrain-build-brief-dec23.md, part D). Land, Water, Raise and Lower: her stroke is pressed into the same heights a random land has (studio/land/hand.ts), shown
// as it goes, and kept when she lifts: each stroke one Undo. An outline of Land whose ends meet fills. The ring on the land is the brush at its true size. The Board keeps which tool is in her hand, so that taking
// the pen or the ruler puts these down. The eleven and their pictures come after; this is what she can feel first.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { hold, read, type Land } from '../land/land';
import { add, begin, blank, closes, fill, type P, type Stroke, type Tool } from '../land/hand';

export interface DrawWords { door: string; land: string; water: string; raise: string; lower: string; size: string; close: string }
const TOOLS: readonly Tool[] = ['land', 'water', 'raise', 'lower'];

export default function DrawTray({ canvas, held, width, zTop, words, onTry, onKeep, onShut }: {
  canvas: HTMLElement | null;
  /** her kept land, '' when the Map has none yet */
  held: string; width: number; zTop: number; words: DrawWords;
  /** the land as the stroke makes it, or null for hers: handed over as it is, packed only when she lifts */
  onTry: (land: Land | null) => void;
  onKeep: (held: string) => void;
  onShut: () => void;
}) {
  const [tool, setTool] = useState<Tool>('land');
  const [size, setSize] = useState(40);   // the brush's radius, in the map's own units: 1600 across
  const [over, setOver] = useState<{ x: number; y: number } | null>(null);
  const stroke = useRef<Stroke | null>(null);
  const latest = useRef<Land | null>(null);
  const frame = useRef(0);
  useEffect(() => () => { window.cancelAnimationFrame(frame.current); onTry(null); }, []);
  const unit = width / 1600;
  // her point in map units, however the sheet is zoomed: across and down both by the sheet's width
  const at = (e: ReactPointerEvent<Element>): P => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1600, ((e.clientY - r.top) / r.width) * 1600]; };
  const shown = () => { if (frame.current) return; frame.current = window.requestAnimationFrame(() => { frame.current = 0; if (latest.current) onTry(latest.current); }); };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const base = (held ? read(held) : null) ?? blank();
    stroke.current = begin(tool, base, size);
    latest.current = add(stroke.current, at(e));
    shown();
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = at(e);
    setOver({ x: p[0] * unit, y: p[1] * unit });
    if (!stroke.current) return;
    latest.current = add(stroke.current, p);
    shown();
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = stroke.current;
    if (!s) return;
    stroke.current = null;
    window.cancelAnimationFrame(frame.current); frame.current = 0;
    let done = add(s, at(e));
    if (s.tool === 'land' && s.path.length > 8 && closes(s.path, s.r)) done = fill(done, s.path, s.r);
    latest.current = null;
    onKeep(hold(done));
  };
  const word: Record<Tool, string> = { land: words.land, water: words.water, raise: words.raise, lower: words.lower };
  const wide = window.innerWidth >= 1900, font = wide ? 13.5 : 11.5;
  const button = { border: '1px solid var(--ink-border-strong)', background: 'transparent', color: 'var(--text-hi)', padding: '6px 12px', margin: 0, font: 'inherit', cursor: 'pointer' } as const;
  return (
    <>
      {canvas && createPortal(
        <div data-draw-sheet={tool} style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: zTop, cursor: 'crosshair', touchAction: 'none' }}
          onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (!stroke.current) setOver(null); }}>
          {over && <svg width={width} height={width / 1.6} style={{ display: 'block', overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true"><circle data-draw-ring="" cx={over.x} cy={over.y} r={size * unit} fill="none" style={{ stroke: 'var(--brass)' }} strokeWidth="1.5" /></svg>}
        </div>,
        canvas,
      )}
      <div data-draw-tray="" role="group" aria-label={words.door} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
        style={{ position: 'absolute', left: '50%', transform: 'translateX(-50%)', width: 'max-content', bottom: 56, zIndex: zTop + 1, display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px',
          background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', color: 'var(--text-mid)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: font, userSelect: 'none', boxShadow: '0 8px 24px rgba(0,0,0,.35)' }}>
        {TOOLS.map((t) => (
          <button key={t} type="button" data-draw-tool={t} aria-pressed={tool === t} style={{ ...button, ...(tool === t ? { borderColor: 'var(--brass)', color: 'var(--brass)' } : {}) }} onClick={() => setTool(t)}>{word[t]}</button>
        ))}
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, marginLeft: 8 }}>{words.size}<input type="range" data-draw-size="" min={12} max={120} value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>
        <button type="button" data-draw-close="" title={words.close} aria-label={words.close} style={{ ...button, border: 0 }} onClick={onShut}>×</button>
      </div>
    </>
  );
}
