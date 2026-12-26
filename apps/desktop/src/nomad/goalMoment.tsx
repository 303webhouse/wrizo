import { useState } from 'react';
import type { CSSProperties } from 'react';
import { walkedSoFar } from './duneRoom';
import { between, figureAt } from './constellation';
import type { Figure } from './figures';

// AT HER GOAL, ON THE NEW LAND (Nick, Nov 28; Fable's redraw brief, order 7: "the figure and the path as Nick ruled: it lights once in orange, then fades"). By night the figure of what she wrote joins in the sky beside her Page; by day a thin
// orange line runs along the marks she has walked so far, one leg after another. It is asked for at her pause, by the reading that reached the goal (SkyLayer.tsx), drawn once, and gone in under four seconds. No star of it and no line stands
// behind her words, under an open menu or on the rail. Nothing here is saved. nomad-goal-dec25.mjs

const RUN = 10;   // marks to one stretch of the line
/** The line along her walk, in stretches; none where a dune stands between one mark and the next. */
function stretches(m: [number, number, number][]): { at: [number, number][]; r: number }[] {
  const out: { at: [number, number][]; r: number }[] = [];
  let now: [number, number][] = [];
  m.forEach(([x, y, r], i) => {
    const b = m[i - 1];
    if (b && Math.hypot(x - b[0], y - b[1]) > 3.2 * (r + b[2]) + 4) { if (now.length > 1) out.push({ at: now, r: b[2] }); now = []; }
    now.push([x, y]);
    if (now.length > RUN) { out.push({ at: now, r }); now = [[x, y]]; }
  });
  if (now.length > 1) out.push({ at: now, r: m[m.length - 1]![2] });
  return out;
}

export function GoalMoment({ figure, seed, w, h, room }: { figure: Figure; seed: string; w: number; h: number; room: string }) {
  // measured once, as it is asked for: she is not writing then
  const [at] = useState(() => (room === 'dark' ? { stars: figureAt(figure, seed, w, h, true), marks: null } : { stars: null, marks: walkedSoFar() }));
  if (at.stars) {
    const p = at.stars;
    return (
      <svg className="nomad-goal" data-goal-moment="figure" width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
        <defs><radialGradient id="nomad-goal-glow"><stop offset="0" stopColor="var(--nomad-act)" stopOpacity=".62" /><stop offset=".34" stopColor="var(--nomad-act)" stopOpacity=".17" /><stop offset="1" stopColor="var(--nomad-act)" stopOpacity="0" /></radialGradient></defs>
        <g className="nomad-goal-lit">
          {figure.edges.map(([a, b], i) => { const [x1, y1, x2, y2] = between(p[a]!, p[b]!); return <line key={i} className="nomad-join" pathLength={1} style={{ '--leg': i / figure.edges.length } as CSSProperties} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
          {p.map(([x, y], i) => <g key={i} className="nomad-goal-star" style={{ transformOrigin: `${x}px ${y}px` }}><circle className="nomad-goal-glow" cx={x} cy={y} r={15} fill="url(#nomad-goal-glow)" /><circle cx={x} cy={y} r={2.5} /></g>)}
        </g>
      </svg>
    );
  }
  const m = at.marks ?? [], runs = stretches(m);
  if (!runs.length) return null;
  return (
    <svg className="nomad-goal" data-goal-moment="walk" data-marks={m.length} width={w} height={h} viewBox={`0 0 ${w} ${h}`} aria-hidden="true" focusable="false">
      {runs.map((q, i) => <polyline key={i} className="nomad-leg" pathLength={1} style={{ '--leg': i / runs.length, strokeWidth: (0.75 + Math.min(22, q.r) * 0.04).toFixed(2) } as CSSProperties} points={q.at.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ')} />)}
    </svg>
  );
}
