import type { CSSProperties } from 'react';
import type { Box } from '../types';
import { CARD_SHAPES, drawnShape, drawnTurn, SHAPE_HANDLE, SHAPE_STARS, type Area, type CardShape } from '../store/cardShape';

// NOMAD N3: A CARD AS A SHAPE, AND TURNED (Nick, Dec 18, note E: "make cards into various shapes: squares, circles, triangles, etc., and be able to rotate them as they see fit. The look of these shapes should parallel the
// constellation look of the progress flourish"; the Wrizors' picture 06; Fable, Dec 22, 12:05 pm: "`rotate` on `.board-box`, the shape on an inner face. The box takes no press, the face and the handles do").
// The Board (components/BoardEditor.tsx, reorg/split/SplitBoard.tsx) spreads what cardLook gives onto the Card; styles/nomad-board.css draws it, under Nomad alone. Nothing here runs while she types.

const STOP = 9;     // a line stops this short of a star, px
const STAR = 2.5;   // a star's radius, px
const pct = (n: number): string => `${Math.round(n * 1e4) / 100}%`;

export interface CardLook { shape: CardShape | null; marks: Record<string, string>; style: CSSProperties }
const PLAIN: CardLook = { shape: null, marks: {}, style: {} };
/** What the Card's own element wears: its turn, its outline for the face to be cut to, and where its handle stands. */
export function cardLook(b: Box): CardLook {
  const shape = drawnShape(b), turn = drawnTurn(b);
  if (!shape && !turn) return PLAIN;
  const style: Record<string, string> = {};
  if (turn) style['--card-turn'] = `${turn}deg`;
  if (shape) {
    style['--card-face'] = `polygon(${SHAPE_STARS[shape].map(([x, y]) => `${pct(x)} ${pct(y)}`).join(', ')})`;
    style['--card-hx'] = pct(SHAPE_HANDLE[shape][0]); style['--card-hy'] = pct(SHAPE_HANDLE[shape][1]);
  }
  return { shape, marks: { ...(shape ? { 'data-shape': shape } : {}), ...(turn ? { 'data-turned': String(turn) } : {}) }, style: style as CSSProperties };
}

/** The outline: a star at each corner and thin lines between them that stop short of every star. */
export function CardLines({ shape, w, h }: { shape: CardShape; w: number; h: number }) {
  const at = SHAPE_STARS[shape].map(([x, y]) => [x * w, y * h] as const);
  return (
    <svg className="nomad-card-lines" width={w} height={h} aria-hidden="true">
      {at.map(([x, y], i) => {
        const [p, q] = at[(i + 1) % at.length], len = Math.hypot(p - x, q - y);
        if (len <= STOP * 2) return null;
        const ux = ((p - x) / len) * STOP, uy = ((q - y) / len) * STOP;
        return <line key={i} x1={x + ux} y1={y + uy} x2={p - ux} y2={q - uy} />;
      })}
      {at.map(([x, y], i) => <circle key={i} className="nomad-card-star" cx={x} cy={y} r={STAR} />)}
    </svg>
  );
}

/** The strip under the selected Card: None and the four shapes, in words. It stands upright, whatever the Card's turn. */
// A Card low on the Board: where the strip would fall past what is seen of it (`view`, px down the Board), it stands above the Card, clear of its turning handle; with no room there either, over the Card's foot
const STRIP_H = 42, STRIP_REACH = 64 + STRIP_H, STRIP_ABOVE = 66 + STRIP_H;
export function ShapeStrip({ shape, under, pageWidthPx, clear, view, label, words, onPick }: {
  shape: CardShape | null; under: Area; pageWidthPx: number; clear: boolean; view: { top: number; bottom: number } | null; label: string; words: Record<CardShape | 'none', string>; onPick: (s: CardShape | null) => void;
}) {
  const half = Math.min(205, pageWidthPx / 2);   // its own half width, so it stays on the Board
  const left = Math.min(Math.max((under.x + under.w / 2) * pageWidthPx, half), pageWidthPx - half);
  const foot = (under.y + under.h) * pageWidthPx, head = under.y * pageWidthPx;
  const falls = !!view && foot + (clear ? 20 : 0) + STRIP_REACH > view.bottom - 8;
  const top = !falls ? foot : head - STRIP_ABOVE >= view!.top + 4 ? head - STRIP_ABOVE : view!.bottom - STRIP_H - 16;
  return (
    <div className="nomad-shape-strip" role="group" aria-label={label} data-clear={clear ? 'true' : undefined} data-placed={falls ? 'true' : undefined} style={{ left, top }} onDoubleClick={(e) => e.stopPropagation()}>
      {[null, ...CARD_SHAPES].map((s) => (
        <button key={s ?? 'none'} type="button" data-shape-pick={s ?? 'none'} aria-pressed={shape === s ? 'true' : 'false'} onClick={() => onPick(s)}>{words[s ?? 'none']}</button>
      ))}
    </div>
  );
}
