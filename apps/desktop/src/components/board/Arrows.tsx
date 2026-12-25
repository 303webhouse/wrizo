// ARROWS BETWEEN CARDS (VISUAL-B; Fable, Dec 24, 5:18 pm; Nick's yes of 5:12 pm: the Board remembers which way a line points, and her word on it; no color, kind or date). A Board's line
// (kind 'connection') may carry `arrow` (the end that wears the head) and `word`. With neither it is the plain line it always was, shown as before. With either it is drawn all the time:
// in right angles where one Card stands clear of the other, straight otherwise, the head against the Card it goes to and her word in a gap. An older copy of the app keeps both (a Board's
// boxes are saved whole) and draws the plain line. Press one, or reach it by Tab: by its middle the head, her word and Remove.
import { useMemo, type ClipboardEvent, type DragEvent, type SyntheticEvent } from 'react';
import type { Box } from '../../types/board';
import { useDeskLexicon } from '../../store/deskLexicon';
import { NEW_LAND } from '../../nomad/newLand';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';

export const WORD_MAX = 40;
export const isArrow = (c: Box): boolean => c.kind === 'connection' && (c.arrow === 'a' || c.arrow === 'b' || !!c.word);
/** what one press on the head's button makes of it: none, then toward the second Card, then toward the first */
export const nextHead = (arrow: Box['arrow']): Box['arrow'] => (arrow === 'b' ? 'a' : arrow === 'a' ? undefined : 'b');

export interface Rect { x: number; y: number; w: number; h: number }
export type Pt = [number, number];

const CLEAR = 16, BEND = 48, HEAD = 11, HALF = 4.6;

/** where the line from a Card's middle toward a point leaves its edge */
const edge = (r: Rect, to: Pt): Pt => {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2, dx = to[0] - cx, dy = to[1] - cy;
  if (!dx && !dy) return [cx, cy];
  const k = Math.min(dx ? r.w / 2 / Math.abs(dx) : Infinity, dy ? r.h / 2 / Math.abs(dy) : Infinity);
  return [cx + dx * k, cy + dy * k];
};

/** from a to b: right angles where b stands clear below, above or beside a; else straight, edge to edge */
export function route(a: Rect, b: Rect): Pt[] {
  const ax = a.x + a.w / 2, ay = a.y + a.h / 2, bx = b.x + b.w / 2, by = b.y + b.h / 2;
  const down = b.y >= a.y + a.h + CLEAR, up = b.y + b.h <= a.y - CLEAR;
  if (down || up) {
    const y1 = down ? a.y + a.h : a.y, y2 = down ? b.y : b.y + b.h, bend = y1 + Math.sign(y2 - y1) * Math.min(Math.abs(y2 - y1) * 0.4, BEND);
    // straight down keeps the bend as a point too, so her word stands level with those beside it, clear of their bar
    return Math.abs(ax - bx) < 2 ? [[bx, y1], [bx, bend], [bx, y2]] : [[ax, y1], [ax, bend], [bx, bend], [bx, y2]];
  }
  const right = b.x >= a.x + a.w + CLEAR, left = b.x + b.w <= a.x - CLEAR;
  if (right || left) {
    const x1 = right ? a.x + a.w : a.x, x2 = right ? b.x : b.x + b.w, bend = x1 + Math.sign(x2 - x1) * Math.min(Math.abs(x2 - x1) * 0.4, BEND);
    return Math.abs(ay - by) < 2 ? [[x1, by], [x2, by]] : [[x1, ay], [bend, ay], [bend, by], [x2, by]];
  }
  return [edge(a, [bx, by]), edge(b, [ax, ay])];
}

let pen: CanvasRenderingContext2D | null | undefined;
const wide = (words: string): number => {
  pen ??= document.createElement('canvas').getContext('2d');
  if (!pen) return words.length * 7.5;
  pen.font = '600 16px "Source Sans 3", sans-serif';
  return pen.measureText(words).width;
};

const path = (pts: readonly Pt[]) => pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join('');
const len = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
const along = (p: Pt, q: Pt, d: number): Pt => { const l = len(p, q) || 1; return [p[0] + ((q[0] - p[0]) * d) / l, p[1] + ((q[1] - p[1]) * d) / l]; };

/** the drawing of one line: the whole of it (to press), the stroke with its gap, the head, where the word stands, and which way it runs at its end (in degrees) */
export function drawn(pts: readonly Pt[], head: boolean, words: string) {
  const n = pts.length - 1, tip = pts[n]!, before = pts[n - 1]!, turn = (Math.atan2(tip[1] - before[1], tip[0] - before[0]) * 180) / Math.PI;
  // the stroke stops at the head's back, so the point stays sharp
  const body: Pt[] = head ? [...pts.slice(0, n), along(tip, before, Math.min(HEAD - 1, len(tip, before)))] : [...pts];
  // the word on the last run where it has the room (in rows, the drop into the Card), else on the longest
  const need = (p: Pt, q: Pt) => (Math.abs(q[0] - p[0]) > Math.abs(q[1] - p[1]) ? (words ? wide(words) : 0) / 2 + 8 : 12);
  let at = body.length - 2;
  if (len(body[at]!, body[at + 1]!) < 2 * need(body[at]!, body[at + 1]!) + 6) for (let i = 0; i < body.length - 1; i += 1) if (len(body[i]!, body[i + 1]!) > len(body[at]!, body[at + 1]!)) at = i;
  const p = body[at]!, q = body[at + 1]!, l = len(p, q), mid = along(p, q, l / 2);
  const half = words ? Math.min(need(p, q), l / 2) : 0;
  const line = words ? `${path([...body.slice(0, at + 1), along(p, q, l / 2 - half)])}${path([along(p, q, l / 2 + half), ...body.slice(at + 1)])}` : path(body);
  const back = along(tip, before, HEAD), ux = (tip[0] - back[0]) / HEAD, uy = (tip[1] - back[1]) / HEAD;
  const headPath = head ? `${path([tip, [back[0] - uy * HALF, back[1] + ux * HALF], [back[0] + uy * HALF, back[1] - ux * HALF]])}Z` : '';
  return { full: path(pts), line, head: headPath, at: mid, turn };
}

/** the route of a line between its two Cards, the head's end last */
export const routeOf = (conn: Box, a: Rect, b: Rect): Pt[] => (conn.arrow === 'a' ? route(b, a) : route(a, b));

export function ArrowLine({ conn, a, b, label, selected, onPick }: { conn: Box; a: Rect; b: Rect; label: string; selected: boolean; onPick: (id: string) => void }) {
  // on Nomad's new land a line runs straight, with a point of light at each end that wears no head (Fable's redraw brief: "A Board")
  const lit = NEW_LAND && document.documentElement.getAttribute('data-theme') === 'nomad', whole = routeOf(conn, a, b), pts = lit ? [whole[0]!, whole[whole.length - 1]!] : whole;
  const d = drawn(pts, !!conn.arrow, conn.word ?? '');
  return (
    <g className="wz-arrow" data-connection-id={conn.id} data-arrow={conn.arrow ?? ''} data-word={conn.word ? '' : undefined} data-selected={selected ? 'true' : undefined} tabIndex={0} role="button" aria-label={label} aria-pressed={selected}
      onClick={() => onPick(conn.id)} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPick(conn.id); } }}>
      <path className="board-connection-hit wz-arrow-hit" d={d.full} style={{ pointerEvents: 'stroke', cursor: 'pointer' }} />
      <path className="wz-arrow-line" d={d.line} />
      {d.head && <path className="wz-arrow-head" d={d.head} />}
      {lit && pts.slice(0, conn.arrow ? 1 : 2).map((p, i) => <g key={i} className="nomad-point"><circle cx={p[0]} cy={p[1]} r={7} /><circle cx={p[0]} cy={p[1]} r={2.4} /></g>)}
      {conn.word && <text className="wz-arrow-word" x={d.at[0]} y={d.at[1]} textAnchor="middle" dominantBaseline="central" style={{ pointerEvents: 'all', cursor: 'pointer' }}>{conn.word}</text>}
    </g>
  );
}

const stop = (e: SyntheticEvent) => e.stopPropagation();
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

/** the three small things by a chosen line's middle */
export function ArrowBar({ conn, a, b, onHead, onWord, onRemove, onClose }: { conn: Box; a: Rect; b: Rect; onHead: () => void; onWord: (word: string) => void; onRemove: () => void; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const d = useMemo(() => drawn(routeOf(conn, a, b), !!conn.arrow, conn.word ?? ''), [conn, a, b]);
  return (
    <div className="wz-arrow-bar" data-arrow-bar={conn.id} style={{ left: d.at[0], top: d.at[1] }} onPointerDown={stop} onDoubleClick={stop} onContextMenu={stop}>
      <button type="button" data-arrow-turn={conn.arrow ?? ''} aria-label={t('arrowTurn')} title={t('arrowTurn')} onClick={onHead}>
        <svg viewBox="0 0 18 18" width="18" height="18" aria-hidden="true"><g transform={`rotate(${d.turn} 9 9)`}><path d="M2 9h14" />{conn.arrow && <path d="M11 4.5 16 9l-5 4.5" />}</g></svg>
      </button>
      <input data-arrow-word="" aria-label={t('arrowWord')} placeholder={t('arrowWord')} maxLength={WORD_MAX} value={conn.word ?? ''} onChange={(e) => onWord(e.target.value)} onPaste={wall} onDrop={wall}
        onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); onClose(); } }} />
      <button type="button" data-arrow-remove="" aria-label={t('arrowRemove')} title={t('arrowRemove')} onClick={onRemove}>×</button>
    </div>
  );
}
