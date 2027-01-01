// THE MAP'S RULER (TUTOR-B; the World room's brief, tip 4, drawings 04a and 04b). One small button beside the zoom (above it lies the Ink panel a Map opens with): while it is pressed, a drag on the sheet measures, in her own unit, in the theme's green. With no
// scale yet her first drag asks what the line stands for, and makes an ordinary line and a #scale Card of it (ruler.ts). The Board loads this only for a Map.
import { useEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import type { Box, Stroke } from '../../types';
import { makeScale, reading, scaleOf } from './ruler';
import { darkSheetInk } from '../../store/ink';
import type { LookName } from './looks/names';

type Pt = { x: number; y: number };
const ONE = null;
export interface RulerWords { ruler: string; none: string; ask: string; set: string }
/** each look's own paper, round the words of a measure that lies on its land (howlong/howlong.css has the same) */
const PAPER: Partial<Record<LookName, string>> = { ink: '#F3EAD6', chart: '#F6F4EA', hex: '#F1EAD6', arbor: '#EFE4CB', flux: '#0A1420', sand: '#FAF1D8' };
const long = (a: Pt, b: Pt) => Math.hypot(b.x - a.x, b.y - a.y);

export default function Ruler({ canvas, boxes, strokes, width, height, zTop, on, setOn, words, newId, onSet, land, look, over = ONE }: {
  canvas: HTMLElement | null; boxes: readonly Box[]; strokes: readonly Stroke[]; width: number; height: number; zTop: number; words: RulerWords;
  /** whether the ruler is the tool in hand: the Board keeps that, so that one tool at a time is in hand */
  on: boolean; setOn: (on: boolean) => void;
  newId: () => string; onSet: (stroke: Stroke, card: Box) => void;
  /** how far the map reaches, in shares of `width` from the sheet's own top left: land added at its sides lies under nought or past one (studio/atlas/more.ts) */
  over?: { x: number; y: number; w: number; h: number } | null;
  /** whether the Map keeps a land, and the look it is drawn in */
  land?: boolean; look?: LookName;
}) {
  const [line, setLine] = useState<{ a: Pt; b: Pt } | null>(null);
  const [asking, setAsking] = useState(false);
  const [unit, setUnit] = useState('');
  const dragging = useRef(false);
  const rest = () => { setLine(null); setAsking(false); setUnit(''); dragging.current = false; };
  useEffect(() => { if (!on) rest(); }, [on]);   // put away, by its own button or because she took up another tool
  useEffect(() => {
    if (!on) return;
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); if (asking || line) rest(); else setOn(false); } };
    window.addEventListener('keydown', key, true);
    return () => window.removeEventListener('keydown', key, true);
  }, [on, asking, line]);
  // across and down both a share of the sheet's width, however it is zoomed
  const at = (e: ReactPointerEvent<Element>): Pt => { const r = e.currentTarget.getBoundingClientRect(); const k = (over?.w ?? 1) / r.width; return { x: (over?.x ?? 0) + (e.clientX - r.left) * k, y: (over?.y ?? 0) + (e.clientY - r.top) * k }; };
  const scale = on ? scaleOf(boxes, strokes) : null;
  // green for what the ruler answers, brass while her line is hers to name, each dark enough for the sheet or the button it lies on: a light sheet in a dark room kept the room's pale ones (Fable, Dec 23, 9:16 pm)
  // a land drawn dark (Flux) takes the light ones, and so does a dark sheet with no land; every look drawn light keeps the dark ones, whatever the room (Fable, Dec 24, 11:18 pm)
  const night = !!darkSheetInk(canvas), onDark = land && look !== 'sand' && look !== 'machina' ? look === 'flux' : night;
  const green = onDark ? '#7FB069' : '#256238', brass = onDark ? '#FFB347' : '#8A5300';
  const paper = (land && look === 'sand' && night ? '#190809' : land && look && PAPER[look]) || 'var(--paper)';
  const button = useRef<HTMLButtonElement>(null), bar = useRef<HTMLDivElement>(null);
  const [lightButton, setLightButton] = useState(false);
  // read when the ruler is first drawn and when the theme or the room changes (Fable, Dec 23, 9:32 pm), not at every drawing
  const [turned, setTurned] = useState(0);
  useEffect(() => {
    const watch = new MutationObserver(() => setTurned((n) => n + 1));
    watch.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'data-page', 'data-room', 'data-nomad-room'] });
    return () => watch.disconnect();
  }, []);
  // a button with no ground of its own (Nomad's) stands on the room: the room is light where its words are dark, and those are what the bar is lettered in below
  useEffect(() => {
    if (!button.current || !bar.current) return;
    const lum = (c: string): [number, number] => { const [r = 0, g = 0, b = 0, a = 1] = (c.match(/[\d.]+/g) ?? []).map(Number); return [(0.2126 * r + 0.7152 * g + 0.0722 * b) / (Math.max(r, g, b) <= 1 ? 1 : 255), a]; };
    const [own, solid] = lum(getComputedStyle(button.current).backgroundColor);
    setLightButton(solid < 0.5 ? lum(getComputedStyle(bar.current).color)[0] < 0.5 : own > 0.45);
  }, [turned]);
  const mark = lightButton ? '#256238' : '#7FB069';
  // beside the zoom; where an open side menu reaches down over that place (Flux's does), just past the menu
  const [left, setLeft] = useState(132);
  useEffect(() => {
    // Nomad hangs the zoom and the ruler from the window itself (a fixed bar has no offset parent), and its zoom stands further along: the ruler lay on its "100%" (Fable, Dec 25)
    const at = bar.current, within = at?.offsetParent ?? at?.parentElement, menu = document.querySelector('.wz-drawer-slide--left');
    if (!at || !within) return;
    const m = menu?.parentElement?.getAttribute('data-open') === 'true' ? menu.getBoundingClientRect() : null, x0 = at.offsetParent ? within.getBoundingClientRect().left : 0, mine = at.getBoundingClientRect();
    const zoom = at.parentElement?.querySelector('[data-board-zoom]')?.getBoundingClientRect(), beside = Math.max(132, zoom?.width ? Math.round(zoom.right - x0) + 8 : 0);
    const next = m && m.bottom > mine.top + 2 && m.right > x0 + beside ? Math.round(m.right - x0) + 8 : beside;
    // 2D, 3D and Look stand beside the ruler: when it moves past a menu they move with it, or it would lie under them (VISUAL-B's walk, Dec 24)
    (within as HTMLElement).style.setProperty('--map-foot-shift', `${next - 132}px`);
    if (next !== left) setLeft(next);
  });
  // the panel is the room's, in the room's face and sizes
  const colour = scale ? green : brass, wide = window.innerWidth >= 1900, size = wide ? 15 : 13, panel = wide ? 380 : 320;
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
      <g style={{ stroke: colour }} strokeWidth="1.6" fill="none" data-ruler-line={scale ? 'measure' : 'hers'}>
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} />
        <line x1={a.x - nx} y1={a.y - ny} x2={a.x + nx} y2={a.y + ny} /><line x1={b.x - nx} y1={b.y - ny} x2={b.x + nx} y2={b.y + ny} />
        {scale && <text data-ruler-says="" x={(a.x + b.x) / 2} y={(a.y + b.y) / 2 - 10} textAnchor="middle" strokeWidth="4" paintOrder="stroke" style={{ fill: green, stroke: paper, fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, fontWeight: 600 }}>{reading(long(line.a, line.b), scale)}</text>}
      </g>
    );
  })();
  const end = line && px(line.b);
  return (
    <>
      <div ref={bar} className="board-zoom" data-board-ruler="" style={{ zIndex: zTop, left, color: 'var(--text-hi)' }} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}>
        <button ref={button} type="button" title={words.ruler} aria-label={words.ruler} aria-pressed={on} style={on ? { color: mark, borderColor: mark } : { color: lightButton ? 'var(--ink-on-paper, #1B1E21)' : 'var(--text-hi)' }} onClick={() => setOn(!on)}>
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true"><path d="M1.5 11 11 1.5 14.5 5 5 14.5Z M4.5 8l1.6 1.6 M6.5 6l1.6 1.6 M8.5 4l1.6 1.6" /></svg>
        </button>
      </div>
      {on && canvas && createPortal(
        <div data-ruler-sheet="" style={{ position: 'absolute', left: (over?.x ?? 0) * width, top: (over?.y ?? 0) * width, width: over ? over.w * width : width, height: over ? over.h * width : height, zIndex: zTop, cursor: 'crosshair', touchAction: 'none' }}
          onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onPointerDown={(e) => { e.stopPropagation(); if (e.button !== 0 || asking) return; e.currentTarget.setPointerCapture(e.pointerId); dragging.current = true; const a = at(e); setLine({ a, b: a }); }}
          onPointerMove={(e) => { if (dragging.current) { const b = at(e); setLine((l) => l && { a: l.a, b }); } }}
          onPointerUp={(e) => { if (!dragging.current) return; dragging.current = false; const b = at(e); if (!line || long(line.a, b) <= 0.006) { rest(); return; } setLine({ a: line.a, b }); if (!scaleOf(boxes, strokes)) setAsking(true); }}>
          <svg width={width} height={height} style={{ display: 'block', overflow: 'visible', ...(over ? { position: 'absolute', left: -over.x * width, top: -over.y * width } : {}) }} aria-hidden="true">{drawn}</svg>
          {asking && end && (
            <form data-ruler-ask="" onSubmit={(e) => { e.preventDefault(); set(); }} onPointerDown={(e) => e.stopPropagation()}
              style={{ position: 'absolute', left: Math.max(8, Math.min((over ? over.w * width : width) - panel - 8, end.x - (over?.x ?? 0) * width - panel / 2)), top: end.y - (over?.y ?? 0) * width + 16, width: panel, boxSizing: 'border-box', padding: '10px 10px 12px', background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', boxShadow: '0 8px 24px rgba(0,0,0,.35)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: size, lineHeight: 1.45, color: 'var(--text-hi)', cursor: 'default' }}>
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
