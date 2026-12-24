// THE ARRIVAL AND THE TURN (VISUAL-B; the brief, "The arrival"): the small figure grows into the large one's place, the words coming up behind it; turning to another person, the one they leave goes back to their
// place in the line while the new one grows out of theirs. It ends at her first key or press. With motion off, or in Minimal, nothing moves (store/ambianceDial.ts decides). Nothing else moves.
import { prefersReducedMotion } from '../../store/ambianceDial';

export interface Seed { l: number; t: number; w: number; h: number; turn?: boolean }
type Figure = SVGGraphicsElement | HTMLElement;
const EASE = 'cubic-bezier(.2,.7,.2,1)';
export const ARRIVE_MS = 420, TURN_MS = 320;

/** the drawn figure itself (not its sheet): a kept person, a picture, or the initial */
export const figureOf = (root: Element): Figure | null => root.querySelector<Figure>('[data-who-fig] svg[data-who-figure="kept"] > g, [data-who-fig] img.wz-who-picture, [data-who-fig] .wz-who-initial');

/** feet and centre line are what the two places share; the height says the scale */
const feet = (r: { left: number; width: number; bottom: number }) => ({ x: r.left + r.width / 2, y: r.bottom });

function grow(el: Figure, from: Seed, ms: number): Animation | null {
  const r = el.getBoundingClientRect();
  if (!r.height || !from.h) return null;
  const k = from.h / r.height, a = feet(r), b = { x: from.l + from.w / 2, y: from.t + from.h };
  let unit = 1, origin = 'center bottom';
  if (el instanceof SVGElement) {
    // inside a drawing, a transform counts in the drawing's own units
    const svg = el.ownerSVGElement as SVGSVGElement, box = svg.getBoundingClientRect(), vb = svg.viewBox.baseVal;
    unit = vb && vb.width ? box.width / vb.width : 1;
    origin = `${(vb?.x ?? 0) + (a.x - box.left) / unit}px ${(vb?.y ?? 0) + (a.y - box.top) / unit}px`;
  }
  return el.animate([{ transformOrigin: origin, transform: `translate(${(b.x - a.x) / unit}px, ${(b.y - a.y) / unit}px) scale(${k})` }, { transformOrigin: origin, transform: 'none' }], { duration: ms, easing: EASE });
}

/** NOMAD'S ARRIVAL (NOMAD; Fable, Dec 24, 10:15 am): from the World or a Card she comes up over the crest of the dune as the moon rises behind her. The sheet is cut at her ground line while she climbs. */
function overTheCrest(root: Element, el: Figure, ms: number): Animation[] {
  const sheet = (el instanceof SVGElement ? el.ownerSVGElement : el) as Element | null, fig = root.querySelector('[data-who-fig]');
  if (!sheet || !fig) return [];
  const r = el.getBoundingClientRect(), box = sheet.getBoundingClientRect(), below = Math.max(0, box.bottom - r.bottom), up = Math.min(r.height * 0.34, 220), side = 'inset(-400px -400px';
  const opts = { duration: ms, easing: EASE };
  return [
    sheet.animate([{ clipPath: `${side} ${below + up}px)`, transform: `translateY(${up}px)`, opacity: 0.2 }, { clipPath: `${side} ${below + up * 0.3}px)`, transform: `translateY(${up * 0.3}px)`, opacity: 1, offset: 0.35 }, { clipPath: `${side} ${below}px)`, transform: 'none', opacity: 1 }], opts),
    fig.animate([{ transform: `translateY(${up * 0.4}px)`, opacity: 0 }, { transform: 'none', opacity: 1 }], { ...opts, pseudoElement: '::before' }),
  ];
}

/** the figure she comes to grows out of `from`, the words behind it; the returned end() finishes all of it at once */
export function arrive(root: Element, from: Seed): (() => void) | null {
  const el = figureOf(root);
  if (!el) return null;
  if (prefersReducedMotion() || typeof el.animate !== 'function') return () => {};
  const ms = from.turn ? TURN_MS : ARRIVE_MS, moves: Animation[] = [];
  if (!from.turn && document.documentElement.dataset.theme === 'nomad') moves.push(...overTheCrest(root, el, ms));
  else { const g = grow(el, from, ms); if (g) moves.push(g); }
  if (!from.turn) for (const part of root.querySelectorAll('[data-who-words]')) moves.push(part.animate([{ opacity: 0 }, { opacity: 1 }], { duration: ms - 120, delay: 120, fill: 'backwards' }));
  const end = () => { moves.forEach((a) => a.finish()); off(); };
  const off = () => { window.removeEventListener('keydown', end, true); window.removeEventListener('pointerdown', end, true); };
  window.addEventListener('keydown', end, true);
  window.addEventListener('pointerdown', end, true);
  moves[0]?.finished.then(off, off);
  return end;
}

/** the one she leaves: a copy of their figure, without its floor, going back to their place in the line (`to`), then gone */
export function goBack(root: Element, to: Element | null | undefined): void {
  const el = figureOf(root);
  if (!el || !to || prefersReducedMotion() || typeof el.animate !== 'function') return;
  const sheet = el instanceof SVGElement ? (el.ownerSVGElement as SVGSVGElement) : el, at = sheet.getBoundingClientRect(), r = el.getBoundingClientRect(), t = to.getBoundingClientRect();
  if (!r.height || !t.height) return;
  const ghost = sheet.cloneNode(true) as SVGSVGElement | HTMLElement;
  ghost.removeAttribute('data-who-figure');
  ghost.setAttribute('aria-hidden', 'true');
  ghost.setAttribute('data-who-ghost', '');
  for (const floor of ghost.querySelectorAll('.wz-who-floor, .wz-who-ground, .wz-who-shape')) floor.remove();
  Object.assign((ghost as HTMLElement).style, { position: 'fixed', left: `${at.left}px`, top: `${at.top}px`, width: `${at.width}px`, height: `${at.height}px`, margin: '0', right: 'auto', bottom: 'auto', maxHeight: 'none', pointerEvents: 'none', zIndex: '40' });
  document.body.appendChild(ghost);
  const a = feet(r), b = feet(t), origin = `${a.x - at.left}px ${a.y - at.top}px`;
  const move = ghost.animate([{ transformOrigin: origin, transform: 'none', opacity: 1 }, { transformOrigin: origin, transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(${t.height / r.height})`, opacity: 0.4 }], { duration: TURN_MS, easing: EASE });
  const gone = () => ghost.remove();
  move.finished.then(gone, gone);
}
