// DRAW TERRAIN ON HER MAP BOARD (TUTOR-B; terrain-build-brief-dec23.md, part D): the eleven. Land, Water, Raise and Lower press her stroke into the same heights a random land has (studio/land/hand.ts); Woods and
// Marsh work on what grows there (studio/land/cover.ts); River, Road and Border are lines of her own pen, marked for what they are (a river ends at the shore, a road's end catches on a place); Place asks a kind
// and a name and makes an ordinary Place Card; Clear takes away woods, marshes and lines, never land and never a place. What she does is shown as it goes and kept when she lifts: each stroke one Undo. An outline
// of Land whose ends meet fills. The ring on the land is the brush at its true size. The brushes stand in a column beside the map, two across, each shown as the map will draw it. The Board keeps which tool is in
// her hand, so that taking the pen or the ruler puts these down.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import { createPortal } from 'react-dom';
import { hold, read, type Land } from '../land/land';
import { add, begin, blank, closes, fill, type P, type Stroke, type Tool } from '../land/hand';
import { clear, emptyCover, holdCover, paint as sow, readCover, riverLine, roadLine, MARSH, WOODS, type Cover } from '../land/cover';
import { linesOf } from '../land/lines';
import { coverOf } from './draw';
import BrushPicture, { type Brush } from './BrushPicture';
import { lineLookOn, paintMapLine, MAP_LINES, type MapLine } from '../../store/mapLines';
import { signShapes, type SignKind } from '../../store/placeSigns';
import { darkSheetInk, inkColor } from '../../store/ink';
import type { Stroke as InkStroke } from '../../types';

export const PLACE_KINDS: readonly SignKind[] = ['hamlet', 'village', 'town', 'city', 'tower', 'bridge', 'ruin'];
export interface DrawWords { door: string; land: string; water: string; raise: string; lower: string; woods: string; marsh: string; river: string; road: string; border: string; place: string; clear: string; size: string; close: string; random: string; name: string; kinds: Record<string, string> }
/** the land and what grows on it, as her stroke makes them: handed over as they are, packed only when she lifts */
export interface Trying { land: Land; cover: string }

const BRUSHES: readonly Brush[] = ['land', 'water', 'raise', 'lower', 'woods', 'marsh', 'river', 'road', 'border', 'place', 'clear'];
const isLine = (b: Brush): b is MapLine => (MAP_LINES as readonly string[]).includes(b);
/** whether a line passes within `r` of her path, both in map units */
const touches = (line: readonly P[], path: readonly P[], r: number): boolean => line.some(([x, y]) => path.some(([px, py]) => (x - px) * (x - px) + (y - py) * (y - py) <= r * r));
const onHeights = (b: Brush): b is Tool => b === 'land' || b === 'water' || b === 'raise' || b === 'lower';

/** a stroke that works on what grows: the land under it, the cover before it, and where the app's own streams run */
interface Growing { brush: Brush; land: Land; was: Cover; streams: ReadonlySet<number>; path: P[] }
const made = (g: Growing, r: number): Cover => (g.brush === 'clear' ? clear(g.was, g.path, r, g.streams) : sow(g.was, g.land, g.path, r, g.brush === 'woods' ? WOODS : MARSH));

/** a place's sign as the column shows it, in the ink of the words beside it */
function Sign({ kind }: { kind: SignKind }) {
  return (
    <svg aria-hidden="true" width="24" height="24" viewBox="-20 -20 40 40" style={{ display: 'block' }}>
      {signShapes(kind).map((q, i) => (q.what === 'path'
        ? <path key={i} d={q.d} fill="none" stroke="currentColor" strokeWidth={q.line} />
        : <rect key={i} x={q.x} y={q.y} width={q.w} height={q.h} fill={q.what === 'square' ? 'currentColor' : 'none'} stroke={q.what === 'frame' ? 'currentColor' : 'none'} strokeWidth={q.line} strokeDasharray={q.dash} />))}
    </svg>
  );
}

export default function DrawTray({ canvas, area, held, cover, look, night, width, zTop, words, strokes, places, onTry, onKeep, onLine, onPlace, onShut, onRandom, picked, onPicked, only }: {
  /** the brush her Map's strip has taken up, and the ones to show with it; without them the tray keeps its own, and shows all */
  picked?: Brush; onPicked?: (brush: Brush) => void; only?: readonly Brush[];
  canvas: HTMLElement | null;
  /** the Board's area: the column stands beside it */
  area: HTMLElement | null;
  /** her kept land, '' when the Map has none yet; and her woods and marshes, where the land keeps them */
  held: string; cover?: string;
  /** the look picked for this map, if one is */
  look?: string; night: boolean;
  width: number; zTop: number; words: DrawWords;
  /** her pen's strokes on this Board, and where her places stand (map units), where a road's end may catch */
  strokes: readonly InkStroke[]; places: readonly P[];
  /** the land as the stroke makes it, or null for hers */
  onTry: (trying: Trying | null) => void;
  /** keep the land; `left`: her pen's strokes that stay, where Clear has taken a line away */
  onKeep: (held: string, cover?: string, left?: InkStroke[]) => void;
  onLine: (stroke: InkStroke) => void;
  /** a Place Card where she pressed, `x`, `y` in shares of the sheet's width */
  onPlace: (name: string, kind: string, x: number, y: number) => void;
  onShut: () => void;
  /** the five random lands, in the brushes' place */
  onRandom: () => void;
}) {
  const [own, setOwn] = useState<Brush>('land');
  const brush = picked ?? own, setBrush = onPicked ?? setOwn;
  const [size, setSize] = useState(40);   // the brush's radius, in the map's own units: 1600 across
  const [over, setOver] = useState<{ x: number; y: number } | null>(null);
  const stroke = useRef<Stroke | null>(null);
  const growing = useRef<Growing | null>(null);
  const before = useRef('');   // what grows, as it stood when a stroke on the heights began: it holds still under her hand
  const latest = useRef<Land | null>(null);
  const frame = useRef(0);
  const line = useRef<P[] | null>(null);   // a river, road or border as she draws it
  const preview = useRef<HTMLCanvasElement>(null);
  const [kind, setKind] = useState<SignKind>('village');
  const [naming, setNaming] = useState<{ x: number; y: number } | null>(null);   // where a place waits for its name, in map units
  useEffect(() => { setNaming(null); }, [brush]);
  useEffect(() => () => { window.cancelAnimationFrame(frame.current); onTry(null); }, []);
  const unit = width / 1600;
  // her point in map units, however the sheet is zoomed: across and down both by the sheet's width
  const at = (e: ReactPointerEvent<Element>): P => { const r = e.currentTarget.getBoundingClientRect(); return [((e.clientX - r.left) / r.width) * 1600, ((e.clientY - r.top) / r.width) * 1600]; };
  /** her line as it will lie: a river stops at the shore, a road's ends catch on places */
  const laid = (path: P[]): P[] => {
    if (brush === 'road') return roadLine(path, places);
    const land = brush === 'river' && held ? read(held) : null;
    return land ? riverLine(path, land).points : path;
  };
  const sketch = (path: P[] | null) => {
    const c = preview.current, ctx = c?.getContext('2d');
    if (!c || !ctx) return;
    ctx.clearRect(0, 0, c.width, c.height);
    if (path && isLine(brush)) paintMapLine(ctx, brush, laid(path).map(([x, y]) => ({ x: x * unit, y: y * unit })), width, darkSheetInk(c) || inkColor(), night, lineLookOn(canvas));   // the ink it will have: a look's own paper says it (map-looks.css)
  };
  const clearPath = useRef<P[]>([]);
  const shown = () => {
    if (frame.current) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = 0;
      const g = growing.current;
      if (g) onTry({ land: g.land, cover: holdCover(made(g, size)) });
      else if (latest.current) onTry({ land: latest.current, cover: before.current });
    });
  };
  const down = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (e.button !== 0) return;
    if (brush === 'place') { e.preventDefault(); const [x, y] = at(e); setNaming({ x, y }); return; }   // kept from moving the focus off the name's field
    if (isLine(brush)) {
      if (brush === 'river' && !held) return;   // a river runs on land
      line.current = [at(e)];
      e.currentTarget.setPointerCapture(e.pointerId);
      return;
    }
    const land = held ? read(held) : null;
    // what grows on her land now; null where it is written in a later way, which is left as it is
    const now = !land ? emptyCover() : cover === undefined ? coverOf(land) ?? emptyCover() : readCover(cover);
    if (onHeights(brush)) {
      before.current = holdCover(now ?? emptyCover());
      stroke.current = begin(brush, land ?? blank(), size);
      latest.current = add(stroke.current, at(e));
    } else {
      if (brush === 'clear') clearPath.current = [at(e)];
      // nothing grows on open sea; Clear still takes a line away there
      if (brush === 'clear' && !land) { e.currentTarget.setPointerCapture(e.pointerId); return; }
      if (!land || !now) return;
      growing.current = { brush, land, was: now, streams: new Set(brush === 'clear' ? linesOf(land).rivers.flatMap((r) => r.cells) : []), path: [at(e)] };
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    shown();
  };
  const move = (e: ReactPointerEvent<HTMLDivElement>) => {
    const p = at(e);
    setOver({ x: p[0] * unit, y: p[1] * unit });
    if (line.current) { line.current.push(p); sketch(line.current); return; }
    if (brush === 'clear' && clearPath.current.length) clearPath.current.push(p);
    if (stroke.current) latest.current = add(stroke.current, p);
    else if (growing.current) growing.current.path.push(p);
    else return;
    shown();
  };
  const up = (e: ReactPointerEvent<HTMLDivElement>) => {
    const s = stroke.current, g = growing.current, l = line.current, wiped = clearPath.current;
    stroke.current = null; growing.current = null; latest.current = null; line.current = null; clearPath.current = [];
    window.cancelAnimationFrame(frame.current); frame.current = 0;
    if (l && isLine(brush)) {
      l.push(at(e));
      const path = laid(l);
      sketch(null);
      if (path.length > 1 && path.some(([x, y]) => Math.abs(x - path[0][0]) + Math.abs(y - path[0][1]) > 8)) onLine({ line: brush, points: path.map(([x, y]) => ({ x: x / 1600, y: y / 1600 })) });
      return;
    }
    // her lines under the eraser: taken away whole, as an eraser of lines
    const gone = wiped.length ? strokes.filter((k) => k.line && touches(k.points.map((q): P => [q.x * 1600, q.y * 1600]), [...wiped, at(e)], size)) : [];
    const left = gone.length ? strokes.filter((k) => !gone.includes(k)) : undefined;
    if (g) {
      g.path.push(at(e));
      const grown = holdCover(made(g, size));
      onTry({ land: g.land, cover: grown });
      onKeep(hold(g.land), grown, left);
      return;
    }
    if (!s && wiped.length) { if (left) onKeep(held, cover, left); return; }
    if (!s) return;
    let done = add(s, at(e));
    if (s.tool === 'land' && s.path.length > 8 && closes(s.path, s.r)) done = fill(done, s.path, s.r);
    onTry({ land: done, cover: before.current });
    onKeep(hold(done), cover);
  };
  const word: Record<Brush, string> = { land: words.land, water: words.water, raise: words.raise, lower: words.lower, woods: words.woods, marsh: words.marsh, river: words.river, road: words.road, border: words.border, place: words.place, clear: words.clear };
  const sized = !isLine(brush) && brush !== 'place';
  // the Wrizors' two sizes: each picture 85 by 73 on a laptop, 145 by 130 on a large screen
  const wide = window.innerWidth >= 1900, tw = wide ? 145 : 85, gap = wide ? 15 : 8, font = wide ? 13.5 : 11.5, rows = wide ? 12 : 6, under = wide ? 5 : 2, kindPx = wide ? 46 : 33;
  // the whole column is seen at once: where the Board is short (or a place's kinds stand in it) the pictures give up a little of their height, never their width
  const fixed = 100 + (brush === 'place' ? kindPx * 2 + 34 : 0), tall = wide ? 130 : 73, room = area?.clientHeight ?? 0;
  const summed = room ? Math.max(52, Math.min(tall, Math.floor((room - fixed - 6 * (under + font * 1.25) - 5 * rows) / 5.5))) : tall;
  // THE SUM IS A GUESS AT WHAT THE THEMES' TYPE MAKES (Fable, Dec 24: the last button is never cut at the foot): what still runs over is measured, and the pictures give up that much more, down to their least
  const tray = useRef<HTMLDivElement>(null), of = `${brush} ${room} ${wide}`;
  const [cut, setCut] = useState({ of: '', by: 0 });
  const by = cut.of === of ? cut.by : 0, th = Math.max(52, summed - by);
  useLayoutEffect(() => {
    const c = tray.current, over = c ? c.scrollHeight - c.clientHeight : 0;
    if (over > 0 && th > 52) setCut({ of, by: by + Math.ceil(over / 5.5) });
  });
  const filled = 'color-mix(in srgb, var(--text-hi) 10%, transparent)';
  const column = (
    <div ref={tray} data-draw-tray="" role="group" aria-label={words.door} onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()}
      style={{ position: 'absolute', top: 0, left: '100%', maxHeight: '100%', overflowY: 'auto', overflowX: 'hidden', width: tw * 2 + gap + 16, boxSizing: 'border-box', padding: 8, zIndex: zTop + 1,
        background: 'var(--chrome-surface)', border: '1px solid var(--ink-border-strong)', color: 'var(--text-mid)', fontFamily: 'var(--font-chromeLabel, var(--font-ui))', fontSize: font, userSelect: 'none' }}>
      <div data-draw-head="" style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ flex: 1, color: 'var(--text-hi)', whiteSpace: 'nowrap' }}>{words.door}</span>
        <button type="button" data-draw-close="" title={words.close} aria-label={words.close} style={{ border: 0, background: 'transparent', color: 'var(--text-hi)', padding: '0 4px', margin: 0, font: 'inherit', cursor: 'pointer' }} onClick={onShut}>×</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: `${tw}px ${tw}px`, columnGap: gap, rowGap: rows }}>
        {BRUSHES.filter((b) => !only || only.includes(b)).map((b) => {
          const across = b === 'clear' ? tw * 2 + gap : tw, down_ = b === 'clear' ? Math.round(th / 2) : th;
          return (
            <button key={b} type="button" data-draw-tool={b} aria-pressed={brush === b} onClick={() => setBrush(b)}
              style={{ gridColumn: b === 'clear' ? '1 / -1' : 'auto', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: under, padding: 0, margin: 0, border: 0, background: 'transparent', font: 'inherit', cursor: 'pointer', color: brush === b ? 'var(--text-hi)' : 'var(--text-mid)' }}>
              <span data-draw-tile="" style={{ display: 'block', width: across, height: down_, outline: brush === b ? '2px solid var(--brass)' : 'none', background: b === 'clear' ? filled : 'transparent', overflow: 'hidden' }}>
                <BrushPicture brush={b} wide={across} tall={down_} sheet={width} look={look} night={night} />
              </span>
              <span>{word[b]}</span>
            </button>
          );
        })}
      </div>
      {brush === 'place' && (
        <div role="group" aria-label={words.place} style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 8 }}>
          {PLACE_KINDS.map((k) => (
            <button key={k} type="button" data-draw-kind={k} aria-pressed={kind === k} title={words.kinds[k]} aria-label={words.kinds[k]} onClick={() => setKind(k)}
              style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: kindPx, height: kindPx, padding: 0, margin: 0, cursor: 'pointer', background: filled, color: 'var(--text-hi)', border: 0, outline: kind === k ? '2px solid var(--brass)' : undefined }}>
              <Sign kind={k} />
            </button>
          ))}
          <span data-draw-kind-word="" style={{ width: '100%', color: 'var(--text-hi)' }}>{words.kinds[kind]}</span>
        </div>
      )}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, flex: 1, minWidth: 0, visibility: sized ? 'visible' : 'hidden' }}>{words.size}<input type="range" data-draw-size="" min={12} max={120} value={size} onChange={(e) => setSize(Number(e.target.value))} style={{ flex: 1, minWidth: 0 }} /></label>
      </div>
      <button type="button" data-draw-random="" onClick={onRandom} style={{ display: 'block', width: '100%', marginTop: 8, padding: '5px 8px', font: 'inherit', cursor: 'pointer', background: 'transparent', color: 'var(--text-hi)', border: '1px solid var(--ink-border-strong)' }}>{words.random}</button>
    </div>
  );
  return (
    <>
      {canvas && createPortal(
        <div data-draw-sheet={brush} style={{ position: 'absolute', left: 0, top: 0, width, height: width / 1.6, zIndex: zTop, cursor: 'crosshair', touchAction: 'none' }}
          onClick={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onContextMenu={(e) => { e.preventDefault(); e.stopPropagation(); }}
          onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onPointerLeave={() => { if (!stroke.current && !growing.current) setOver(null); }}>
          <canvas ref={preview} data-draw-line="" width={Math.round(width)} height={Math.round(width / 1.6)} aria-hidden="true" style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none' }} />
          {over && <svg width={width} height={width / 1.6} style={{ position: 'relative', display: 'block', overflow: 'visible', pointerEvents: 'none' }} aria-hidden="true"><circle data-draw-ring="" cx={over.x} cy={over.y} r={sized ? size * unit : 4} fill="none" style={{ stroke: 'var(--brass)' }} strokeWidth="1.5" /></svg>}
          {naming && (
            <input data-draw-name="" autoFocus aria-label={words.name} placeholder={words.name} onPointerDown={(e) => e.stopPropagation()}
              onKeyDown={(e) => {
                e.stopPropagation();
                if (e.key !== 'Enter' && e.key !== 'Escape') return;
                const name = e.key === 'Enter' ? e.currentTarget.value.trim() : '';
                e.currentTarget.value = '';   // so that the blur of its going places nothing twice
                setNaming(null);
                if (name) onPlace(name, words.kinds[kind], naming.x / 1600, naming.y / 1600);
              }}
              onBlur={(e) => { const name = e.currentTarget.value.trim(); e.currentTarget.value = ''; if (name) onPlace(name, words.kinds[kind], naming.x / 1600, naming.y / 1600); setNaming(null); }}
              style={{ position: 'absolute', left: naming.x * unit + 10, top: naming.y * unit - 14, width: 180, padding: '4px 8px', font: 'inherit', fontSize: 14, color: 'var(--text-hi)', background: 'var(--chrome-surface)', border: '1px solid var(--brass)' }} />
          )}
        </div>,
        canvas,
      )}
      {area && createPortal(column, area)}
    </>
  );
}
