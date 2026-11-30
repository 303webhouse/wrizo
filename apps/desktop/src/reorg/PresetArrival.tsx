import { useEffect, useState, type CSSProperties } from 'react';
import { useTheme } from '../store/theme';
import { effectiveAmbianceDial } from '../store/ambianceDial';
import { useDistractionFree } from '../store/flourish';
import { MARKS, ShapeMark, type MarkName } from './doors/shapeMarks';

// THE SECOND AFTER SHE PRESSES (PRESETS-B, Nov 28; presets-look-part2-brief-nov28.md section B4). One motion, about 1.1 s, once, and only because she pressed: the new Doc's page is already there; the preset's mark is drawn once at its head,
// one line runs from it to the gutter for each Part, which arrives at its end, then mark and lines fade and leave the plain page with her caret. It is an OVERLAY: it takes no room, moves nothing, catches no pointer and is not read aloud.
// A key or a press ends it at once. Nothing plays under reduced motion, Distraction Free or Ambiance 0, and a preset with no drawn mark plays nothing. No sound, no score, no confetti.

export interface ArrivalAsk { pageId: string; mark: MarkName; parts: readonly string[] }
const EVENT = 'wz-preset-arrival';
const LIFE_MS = 1100;
const SETTLE_MS = 140;   // the Docs tab is closing behind her press: the page is measured once it has stopped
const MAX_LINES = 8;
export function playPresetArrival(ask: ArrivalAsk): void { window.dispatchEvent(new CustomEvent<ArrivalAsk>(EVENT, { detail: ask })); }

interface Shot extends ArrivalAsk { page: DOMRect; left: number; late: number }

const MARK_H = 44;
/** Where line `i` of `n` leaves the mark: its nodes in turn, else points spread along it (the 40 x 24 box, in screen px). */
function origins(mark: MarkName, n: number, x: number, y: number): [number, number][] {
  const nodes = ((MARKS[mark] as { n?: readonly (readonly [number, number])[] }).n ?? []);
  const at = (px: number, py: number): [number, number] => [x + (px / 24) * MARK_H, y + (py / 24) * MARK_H];
  return Array.from({ length: n }, (_, i) => (i < nodes.length ? at(nodes[i][0], nodes[i][1]) : at(6 + ((i + 0.5) / n) * 28, 18)));
}
/** each theme's line from the mark to the gutter: Machina square leaders, Arbor a vine's curve, Flux a chamfered trace */
function path(theme: string, [sx, sy]: [number, number], gx: number, gy: number): string {
  if (theme === 'plateau') return `M${sx} ${sy} C ${sx} ${gy + 14}, ${gx + (sx - gx) * 0.45} ${gy - 10}, ${gx} ${gy}`;
  if (theme === 'flux') return `M${sx} ${sy} L${sx} ${gy - 8} L${sx - 8} ${gy} L${gx} ${gy}`;
  return `M${sx} ${sy} L${sx} ${gy} L${gx} ${gy}`;
}

export function PresetArrivalHost() {
  const theme = useTheme();
  const distraction = useDistractionFree();
  const [shot, setShot] = useState<Shot | null>(null);

  useEffect(() => {
    let wait = 0, end = 0, gone = false;
    const clear = () => { gone = true; window.clearTimeout(wait); window.clearTimeout(end); setShot(null); };
    const onAsk = (e: Event) => {
      const ask = (e as CustomEvent<ArrivalAsk>).detail;
      clear();
      if (distraction || effectiveAmbianceDial() === 0 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      gone = false;
      const from = performance.now();
      end = window.setTimeout(clear, LIFE_MS);   // from the press, whatever happens
      // wait for the new Doc's page to be on the screen and still (by timer: a window that is not being drawn runs no animation frames)
      let was = '';
      const look = () => {
        if (gone) return;
        const page = location.hash.includes(ask.pageId) && document.querySelector('.forward-only-editor, .mode-page [contenteditable]') ? document.querySelector('.mode-page') : null;
        const r = page?.getBoundingClientRect();
        const now = r ? [r.left, r.top, r.width].map(Math.round).join() : '';
        const late = performance.now() - from;
        if (r && now === was && late >= SETTLE_MS) {
          const rail = document.querySelector('[data-reorg-rail]')?.getBoundingClientRect();
          setShot({ ...ask, page: r, left: rail ? rail.right : 0, late });
        } else if (late < 600) { was = now; wait = window.setTimeout(look, 30); }
      };
      wait = window.setTimeout(look, 20);
    };
    // she types or presses: it is gone at once, and the key or press goes where it was going
    const stop = () => { if (!gone) clear(); };
    window.addEventListener(EVENT, onAsk);
    window.addEventListener('keydown', stop, true);
    window.addEventListener('pointerdown', stop, true);
    return () => { clear(); window.removeEventListener(EVENT, onAsk); window.removeEventListener('keydown', stop, true); window.removeEventListener('pointerdown', stop, true); };
  }, [distraction]);

  if (!shot) return null;
  const { page, mark, parts, left } = shot;
  const markW = (MARK_H * 40) / 24;
  const mx = Math.round(page.left + page.width * 0.56 - markW / 2), my = Math.round(page.top + 14);
  const gx = Math.round(page.left - 12);
  const room = page.left - left;
  const names = room >= 120 ? parts.slice(0, MAX_LINES) : [];
  const starts = origins(mark, names.length, mx, my);
  return (
    <div className="wz-arrive" data-preset-arrival={mark} aria-hidden="true" style={{ '--wz-late': `${Math.round(shot.late)}ms` } as CSSProperties}>
      <svg className="wz-arrive-lines" width="100%" height="100%">
        {names.map((name, i) => {
          const gy = Math.round(page.top + 76 + i * 24);
          const d = path(theme, starts[i], gx, gy);
          const delay = { '--wz-i': i } as CSSProperties;
          return (
            <g key={`${i}-${name}`} style={delay}>
              <path className="wz-arrive-line" d={d} pathLength={1} />
              {theme === 'flux' && i === names.length - 1 && <circle className="wz-arrive-spark" r="2.5"><animateMotion dur="0.45s" begin="0.4s" fill="freeze" path={d} /></circle>}
              <g className="wz-arrive-part" data-arrive-part={name}>
                <rect x={gx - 8} y={gy - 4} width={theme === 'flux' ? 3 : 7} height={theme === 'flux' ? 10 : 7} />
                <text x={gx - 14} y={gy + 4} textAnchor="end">{theme === 'flux' ? `${String(i + 1).padStart(2, '0')} · ${name}` : name}</text>
              </g>
            </g>
          );
        })}
      </svg>
      <span className="wz-arrive-mark" style={{ left: mx, top: my }}><ShapeMark name={mark} theme={theme} size={MARK_H} draw /></span>
    </div>
  );
}
