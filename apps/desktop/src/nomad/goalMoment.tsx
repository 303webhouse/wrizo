import { useState } from 'react';
import type { CSSProperties } from 'react';
import { walkedSoFar } from './duneRoom';
import type { Figure } from './figures';

// AT HER GOAL, ON THE NEW LAND (Nick, Nov 28; Fable's redraw brief, order 7: "the figure and the path as Nick ruled: it lights once in orange, then fades"). By night the figure of what she wrote joins in the sky beside her Page; by day a thin
// orange line runs along the marks she has walked so far, one leg after another. It is asked for at her pause, by the reading that reached the goal (SkyLayer.tsx), drawn once, and gone in under four seconds. No star of it and no line stands
// behind her words, under an open menu or on the rail. Nothing here is saved. nomad-goal-dec25.mjs

const part = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i += 1) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };
const box = (sel: string): DOMRect | null => { const r = document.querySelector(sel)?.getBoundingClientRect(); return r && r.width > 0 && r.height > 0 ? r : null; };

/** The two clear strips of sky beside her words: past the rail or an open menu on the left, short of an open menu or the window's edge on the right. */
function strips(w: number): { from: number; to: number }[] {
  const words = box('.forward-only-editor') ?? box('.desk-frame-stage--screenplay .mode-pagecol') ?? box('.mode-page');
  const l = words ? words.left : w * 0.32, r = words ? words.right : w * 0.68;
  const left = Math.max(box('.wz-reorg-rail')?.right ?? 0, box(".wz-sliver-panel[data-open='true']")?.right ?? 0, box(".wz-cascade-panel[data-visible='true']")?.right ?? 0) + 24;
  const right = Math.min(w, box(".wz-tutor-panel[data-open='true']")?.left ?? w) - 24;
  return [{ from: left, to: l - 28 }, { from: r + 28, to: right }];
}

function figureAt(f: Figure, seed: string, w: number, h: number): [number, number][] | null {
  const two = strips(w), wide = (s: { from: number; to: number }) => s.to - s.from, first = part(`side|${seed}`) < 0.5 ? 0 : 1;
  const room = wide(two[first]!) >= 150 ? two[first]! : wide(two[1 - first]!) > wide(two[first]!) ? two[1 - first]! : two[first]!;
  if (wide(room) < 90) return null;   // no clear sky to stand in (both menus open on a small window): it is not drawn over anything
  const size = Math.min(Math.min(w, h) * 0.34, wide(room) * 0.94), cx = (room.from + room.to) / 2, cy = Math.min(h * 0.72 - size / 2, Math.max(120 + size / 2, h * (0.26 + part(`high|${seed}`) * 0.24)));
  return f.stars.map(([x, y]) => [cx + (x - 0.5) * size, cy + (y - 0.5) * size]);
}

export function GoalMoment({ figure, seed, w, h, room }: { figure: Figure; seed: string; w: number; h: number; room: string }) {
  // measured once, as it is asked for: she is not writing then
  const [at] = useState(() => (room === 'dark' ? { stars: figureAt(figure, seed, w, h), marks: null } : { stars: null, marks: walkedSoFar() }));
  if (at.stars) {
    const p = at.stars;
    return (
      <svg className="nomad-goal" data-goal-moment="figure" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
        {figure.edges.map(([a, b], i) => <line key={i} className="nomad-join" x1={p[a]![0]} y1={p[a]![1]} x2={p[b]![0]} y2={p[b]![1]} />)}
        {p.map(([x, y], i) => <circle key={i} className="nomad-goal-star" cx={x} cy={y} r={2.6} />)}
      </svg>
    );
  }
  const m = at.marks ?? [];
  if (m.length < 2) return null;
  return (
    <svg className="nomad-goal" data-goal-moment="walk" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      {m.slice(1).map((q, i) => <line key={i} className="nomad-leg" style={{ '--leg': i / m.length } as CSSProperties} x1={m[i]![0]} y1={m[i]![1]} x2={q[0]} y2={q[1]} />)}
    </svg>
  );
}
