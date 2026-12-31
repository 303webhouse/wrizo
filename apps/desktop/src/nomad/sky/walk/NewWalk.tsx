import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDistractionFree, useFlourishChosen } from '../../../store/flourish';
import { prefersReducedMotion } from '../../../store/ambianceDial';
import { dayPic, lie } from '../../dunes';
import { sandNow } from '../../duneRoom';
import { useProgress } from '../../progress';
import { sinceALetter } from '../../../store/lastKey';
import { seedParts } from '../../progressMath';
import { useRoom } from '../../SkyLayer';
import { wordsBox } from '../ground';
import { outBy, rng, seedOf } from '../map';
import { reach, readWalk, treadPixels, walkFor, type Mark, type Walks } from './tread';

// HER WALK (Nick, Dec 26, 6:02 pm: "20(?) different zig-zagging paths through the dunes, crisscrossing the screen as well as staying on just one side. When the goal is met, a brass line should 'connect the dots' the way it does for the constellations and then everything,
// including the prints, should fade away"). One walk to a goal, near to far, a mark for so many of her words; at her pause the new ones are pressed one after another, as if somebody were going there. At the goal the rest are made, a brass line runs along them, and then all of it goes
// and another walk begins. The marks lie on a canvas of their own over the sand, so that they can go without the sand being touched. Nothing here runs while she types: a walk begun is stopped at her next letter and goes on at her next pause.
const FILES: Record<number, () => Promise<{ default: Walks }>> = { 1536: () => import('./1536.json'), 1920: () => import('./1920.json'), 2560: () => import('./2560.json') };
export const WALK_MS = 5100;   // from the line's first moment: it runs, it stands, all of it goes (the sheet's own times, nomad-heaven.css)
const REST_MS = 900;   // at the goal the marks still owed are made in about a second: at a step's pace fifty words were five seconds of steps, and everything went before the line had stood (NOMAD, Dec 26)
const writing = (): boolean => sinceALetter() < 1200;
const lightGoes = (): boolean => !!document.querySelector('.nomad-land-was');   // the light is moving on (nomad/turn.ts): a mark is pressed into what will stand
const HUSH = 0.3;   // how much of a mark is left under her words

interface Laid { key: string; marks: Mark[]; n: number; k: number; ox: number; oy: number }
interface Line { key: string; runs: { d: string; from: number; long: number; hush: boolean }[]; w: number; h: number }

/** The line along the marks she can see, in stretches: down the middle between left and right, a curve rather than a row of corners. It breaks where a dune stands before the next, and is only a breath under her words. */
function lineOver(at: Laid, dpr: number): Line['runs'] {
  const box = wordsBox(), runs: { p: [number, number][]; hush: boolean }[] = [], under = (x: number, y: number): boolean => !!box && x > box.l && x < box.r && y > box.t, ends: { p: [number, number][] }[] = []; let was: Mark | null = null;
  for (const m of at.marks) { const x = (at.ox + m.px * at.k) / dpr, y = (at.oy + m.py * at.k) / dpr; if (!was || Math.hypot(m.x - was.x, m.y - was.y) > 9 * (1 + m.far / 500)) ends.push({ p: [] }); ends[ends.length - 1]!.p.push([x, y]); was = m; }
  for (const e of ends) {
    // the middle of each step and the next, twice over: left and right fall together
    let mid = e.p; for (let r = 0; r < 2; r += 1) mid = mid.length < 3 ? mid : [mid[0]!, ...mid.slice(1).map((q, i) => [(q[0] + mid[i]![0]) / 2, (q[1] + mid[i]![1]) / 2] as [number, number]), mid[mid.length - 1]!];
    let open = false; for (const q of mid) { const hush = under(q[0], q[1]), last = runs[runs.length - 1]; if (!open || !last) { runs.push({ p: [q], hush }); open = true; continue; } last.p.push(q); if (hush !== last.hush) runs.push({ p: [q], hush }); }
  }
  const curve = (p: [number, number][]): string => p.map(([x, y], n) => { if (!n) return `M${x.toFixed(1)} ${y.toFixed(1)}`; const nx = p[n + 1]; return nx ? `Q${x.toFixed(1)} ${y.toFixed(1)} ${((x + nx[0]) / 2).toFixed(1)} ${((y + nx[1]) / 2).toFixed(1)}` : `L${x.toFixed(1)} ${y.toFixed(1)}`; }).join('');
  const long = runs.map((r) => r.p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - r.p[i - 1]![0], q[1] - r.p[i - 1]![1]) : 0), 0)), all = long.reduce((a, b) => a + b, 0) || 1; let sum = 0;
  return runs.flatMap((r, i) => { const from = sum / all; sum += long[i]!; return r.p.length < 2 ? [] : [{ d: curve(r.p), from, long: long[i]! / all, hush: r.hush }]; });
}

export function NewWalk() {
  const df = useDistractionFree(), chosen = useFlourishChosen('nomad'), snap = useProgress(), room = useRoom(), day = !df && chosen && room === 'light' && !!snap;
  const cloth = useRef<HTMLCanvasElement>(null), laid = useRef<Laid | null>(null), timer = useRef<number>(), [again, setAgain] = useState(0), [line, setLine] = useState<Line | null>(null), [going, setGoing] = useState(false);
  useEffect(() => { const on = (): void => setAgain((n) => n + 1); document.addEventListener('wz-nomad-laid', on); return () => document.removeEventListener('wz-nomad-laid', on); }, []);

  // the goal just reached: its walk stands whole until the line has run and all of it is gone. The end is counted from the line, so that a writer who goes on writing at her goal sees it when she rests; another Page, or the night, ends it at once
  const [moment, setMoment] = useState<{ seed: string; at: number } | null>(null), done = snap?.moment ?? null, doneAt = done?.at ?? 0, ends = useRef<number>();
  const over = (): void => { window.clearTimeout(ends.current); setMoment(null); setLine(null); setGoing(false); laid.current = null; const c = cloth.current; c?.getContext('2d')?.clearRect(0, 0, c.width, c.height); };
  useEffect(() => () => window.clearTimeout(ends.current), []);
  useLayoutEffect(() => {   // before the walk is laid below, as in NewSky.tsx: a moment later the next goal's walk had been laid in its place, wiped, and hers laid again (Fable, Dec 31; nomad-goal-calm-dec27 B2)
    if (!day || !done || Date.now() - done.at > 2000) over(); else { window.clearTimeout(ends.current); setMoment({ seed: done.seed, at: done.at }); }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doneAt]);

  const page = snap?.pageId ?? '', goal = moment ? seedParts(moment.seed).k : snap?.state.number ?? 0, frac = moment ? 1.1 : snap?.state.frac ?? 0;
  useEffect(() => {
    let off = false; const c = cloth.current, sand = sandNow(); window.clearTimeout(timer.current);
    if (!day || !c || !sand) { if (!day) { if (moment) over(); if (c) { c.width = 1; c.height = 1; laid.current = null; } } return undefined; }
    const p = dayPic(sand.W), l = lie(p, sand.W, sand.H, 'top');
    void FILES[p.w]!().then((f) => {
      if (off) return; const file = f.default, which = walkFor((s) => rng(seedOf(s)), page, goal, file.walks.length), key = [page, goal, which, sand.W, sand.H, sand.dpr, sand.minute, sand.step, again].join('|');
      if (laid.current?.key !== key) {
        c.width = Math.round(sand.W * sand.dpr); c.height = Math.round(sand.H * sand.dpr);
        laid.current = { key, marks: readWalk(file, which, p.w, p.h), n: 0, k: l.k * sand.dpr, ox: l.x * sand.dpr, oy: l.y * sand.dpr }; c.dataset.walk = String(which);
      }
      const at = laid.current, ink = c.getContext('2d') as CanvasRenderingContext2D, want = moment ? at.marks.length : outBy(at.marks.length, frac), lights = [0, 1, 2, 3, 4].map((n) => (n === sand.step ? 1 : 0)), first = at.n === 0 && !moment, box = wordsBox();
      const one = (m: Mark): void => {
        const r = reach(m, at.k, at.ox, at.oy), x = Math.max(0, r.x), y = Math.max(0, r.y), w = Math.min(c.width, r.x + r.w) - x, h = Math.min(c.height, r.y + r.h) - y; if (w < 1 || h < 1) return;
        const wx = (at.ox + m.px * at.k) / sand.dpr, wy = (at.oy + m.py * at.k) / sand.dpr, px = treadPixels(m, sand.ink.getImageData(x, y, w, h), { x, y }, at.k, at.ox, at.oy, lights, sand.warm, box && wx > box.l && wx < box.r && wy > box.t ? HUSH : 1);
        const t = document.createElement('canvas'); t.width = w; t.height = h; t.getContext('2d')!.putImageData(px, 0, 0); ink.drawImage(t, x, y);
      };
      // those that were there when she came are laid at once, a few at a time; new ones one after another, as steps
      const owed = want - at.n, pace = first || prefersReducedMotion() || owed > 60 ? 0 : moment ? Math.min(85, REST_MS / Math.max(1, owed)) : 85;
      const go = (): void => {
        if (off || laid.current !== at) return; if (writing() || lightGoes()) { timer.current = window.setTimeout(go, 400); return; }
        const until = performance.now() + 7; while (at.n < want) { one(at.marks[at.n]!); at.n += 1; if (pace || performance.now() > until) break; }
        c.dataset.marks = String(at.n); c.dataset.of = String(at.marks.length);
        if (at.n < want) timer.current = window.setTimeout(go, pace); else if (moment) { setLine({ key: key + moment.at, runs: lineOver(at, sand.dpr), w: sand.W, h: sand.H }); setGoing(true); window.clearTimeout(ends.current); ends.current = window.setTimeout(over, WALK_MS); }
      };
      go();
    }).catch(() => { /* a file that did not come: the sand stands bare */ });
    return () => { off = true; window.clearTimeout(timer.current); };
  }, [day, page, goal, frac, again, moment]);

  return (
    <>
      <canvas ref={cloth} className="nomad-prints" data-going={going || undefined} data-ends={!!moment || undefined} aria-hidden="true" width={1} height={1} />
      {day && line && <svg key={line.key} className="nomad-trace" width={line.w} height={line.h} viewBox={`0 0 ${line.w} ${line.h}`} aria-hidden="true" focusable="false">
        {line.runs.map((r, i) => <path key={i} d={r.d} pathLength={1} data-hush={r.hush || undefined} style={{ '--from': r.from.toFixed(3), '--long': Math.max(0.02, r.long).toFixed(3) } as CSSProperties} />)}
      </svg>}
    </>
  );
}
