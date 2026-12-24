import { useRef, type CSSProperties } from 'react';
import type { Box } from '../types';
import { onScreen, useBoardView } from '../components/board/CardTurnHandle';
import { useBoardScale } from '../flux3/boardZoom';
import { CARD_SHAPES, drawnShape, drawnTurn, outerBox, SHAPE_HANDLE, SHAPE_STARS, TURN_OUT, turnPlace, type CardShape } from '../store/cardShape';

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
// The strip stands inside the window for as long as any of its Card is seen: under the Card; where that would fall past the window's foot, above it, clear of its turning handle; with no room there either, at the
// window's foot over the Card. The Board scrolling is a reason to look again (useBoardView)
const STRIP_H = 42, STRIP_REACH = 64 + STRIP_H, STRIP_ABOVE = 66 + STRIP_H;
export function ShapeStrip({ card, pageWidthPx, label, words, onPick }: {
  card: Box; pageWidthPx: number; label: string; words: Record<CardShape | 'none', string>; onPick: (s: CardShape | null) => void;
}) {
  const ref = useRef<HTMLDivElement | null>(null), seen = useBoardView(ref), s = useBoardScale(), shape = drawnShape(card), under = outerBox(card);
  // worked out in screen px, where the strip is one size at every zoom, and handed back in the Board's own
  const wide = pageWidthPx * s, view = onScreen(seen, s);
  const half = Math.min(205, wide / 2);   // its own half width, so it stays on the Board
  const left = Math.min(Math.max((under.x + under.w / 2) * wide, half), wide - half);
  const foot = (under.y + under.h) * wide, head = under.y * wide, turn = turnPlace(card, wide, view);
  const clear = Math.abs(turn) >= (card.h * wide) / 2 + TURN_OUT - 0.5 && Math.cos((drawnTurn(card) * Math.PI) / 180) * turn < 0;   // the handle is under the Card: the strip stands past it
  const falls = !!view && foot > view.top && head < view.bottom && foot + (clear ? 20 : 0) + STRIP_REACH > view.bottom - 8;
  const top = !falls ? foot : head - STRIP_ABOVE >= view!.top + 4 ? head - STRIP_ABOVE : view!.bottom - STRIP_H - 16;
  return (
    <div ref={ref} className="nomad-shape-strip" role="group" aria-label={label} data-clear={clear ? 'true' : undefined} data-placed={falls ? 'true' : undefined} style={{ left: left / s, top: top / s }} onDoubleClick={(e) => e.stopPropagation()}>
      {[null, ...CARD_SHAPES].map((s) => (
        <button key={s ?? 'none'} type="button" data-shape-pick={s ?? 'none'} aria-pressed={shape === s ? 'true' : 'false'} onClick={() => onPick(s)}>{words[s ?? 'none']}</button>
      ))}
    </div>
  );
}
