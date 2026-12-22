import { SHAPE_ASPECT, type CardShape } from '../../store/cardShape';
import { MIN_TEXT_W } from './geometry';

// NOMAD N3: HOW LARGE A SHAPE MUST BE FOR HER WORDS. In a circle, a triangle or a hexagon the words sit in the shape's inner box (the face's padding, styles/nomad-board.css), so when they fit the face without scrolling
// every one of them is inside the outline. Read off the real face, in one pass: nothing is painted between the first size tried and the last, and the Card is left as it was found.

/** The least width a shape is drawn at when nothing in it asks for more, as a fraction of the Board's width (picture 06's proportions). */
export const SHAPE_LEAST_W: Record<CardShape, number> = { square: MIN_TEXT_W, circle: 0.15, triangle: 0.21, hexagon: 0.17 };

/** The narrowest this Card can be, from `leastPx` to `mostPx`, with every word inside the outline (`mostPx` when even that is too small). */
export function shapeWidthPx(face: HTMLElement, shape: CardShape, leastPx: number, mostPx: number): number {
  const host = face.parentElement, aspect = SHAPE_ASPECT[shape];
  if (!host || !aspect) return leastPx;
  const holds = (): boolean => face.scrollHeight <= face.clientHeight + 1 && face.scrollWidth <= face.clientWidth + 1;
  const wore = host.getAttribute('data-shape'), wide = host.style.width, high = host.style.height;
  if (wore === shape && Math.abs(host.offsetWidth - leastPx) <= 1 && Math.abs(host.offsetHeight - leastPx * aspect) <= 1 && holds()) return leastPx;   // it stands so already: nothing is written
  const at = (px: number): boolean => { host.style.width = `${px}px`; host.style.height = `${px * aspect}px`; return holds(); };
  host.setAttribute('data-shape', shape);
  let px = leastPx;
  if (!at(leastPx)) {
    let short = Math.floor(leastPx), long = Math.max(short + 1, Math.floor(mostPx));
    if (at(long)) while (long - short > 2) { const mid = Math.floor((short + long) / 2); if (at(mid)) long = mid; else short = mid; }
    px = long;
  }
  host.style.width = wide; host.style.height = high;
  if (wore === null) host.removeAttribute('data-shape'); else host.setAttribute('data-shape', wore);
  return px;
}
