import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDistractionFree, useFlourishChosen } from '../store/flourish';
import { useWritingGoal } from '../store/writingGoal';
import { useDriveProgress, type Snapshot } from './progress';
import { litCount, lightOrder } from './stars';
import { walkFor, walkMarks, marksShown, clearOf, type Box, type Mark } from './walk';
import { horizonHeight } from './horizon';
import { liftForGoal, reveal } from './calm';
import { onLookUp, setFinishedGoals } from './lookUp';
import type { Figure } from './figures';

// ONE PROGRESS, TWO PICTURES, ON THEIR OWN LAYER (S3b; sky spec §0a, §0d, §0e). Behind her words and above the room, taking no pointer. It draws from a reading made at her pause (nomad/progress.ts):
// nothing here runs while she types, there is no frame loop, and nothing is saved.
//   NIGHT: the figure's stars light one at a time, extra bright, in a scattered order; no lines until the goal. At the goal the lines join once in brass, then fade, and the stars settle to ordinary ones.
//   DAY:   marks pressed into the sand, zig-zagging toward the high horizon. At the goal thin orange lines join them leg by leg; then the marks blow away as the lines fade.
//   Distraction Free and "flourish off" hide all of it (the doors stay; they are chrome, not a flourish). The finished figures of this Page stay in the night sky as ordinary stars (the last two).
const MOMENT_MS = 3600;

interface Size { w: number; h: number }
const useSize = (): Size => {
  const [s, setS] = useState<Size>(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => { const on = () => setS({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  return s;
};
const useRoom = (): string => {
  const [room, setRoom] = useState(() => document.documentElement.getAttribute('data-nomad-room') ?? 'dark');
  useEffect(() => {
    const read = () => setRoom(document.documentElement.getAttribute('data-nomad-room') ?? 'dark');
    const mo = new MutationObserver(read);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-nomad-room'] });
    read();
    return () => mo.disconnect();
  }, []);
  return room;
};

/** Where the word count stands (S3c: a footprint was pressed across it). Measured when the sky is drawn, which is at her pause. */
const readoutBoxes = (): Box[] => [...document.querySelectorAll('.desk-frame-instrument span')].map((e) => e.getBoundingClientRect()).filter((r) => r.width > 0 && r.height > 0);

const unit = (s: string): number => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0) / 4294967296; };

/** Where goal k's figure stands: in one margin or the other, in the sky above the low night horizon, so that most of it is beside her page. */
function place(f: Figure, seed: string, s: Size): [number, number][] {
  const side = unit(`side|${seed}`) < 0.5 ? 0.17 : 0.83;
  const box = Math.min(s.w, s.h) * 0.34;
  const cx = s.w * side, cy = s.h * (0.24 + unit(`high|${seed}`) * 0.3);
  return f.stars.map(([x, y]) => [cx + (x - 0.5) * box, cy + (y - 0.5) * box]);
}

function Stars({ snap, s, moment }: { snap: Snapshot; s: Size; moment: number | null }) {
  const { pageId, state, figure } = snap;
  const out: JSX.Element[] = [];
  // the finished figures of this Page, as ordinary stars (not the one being joined right now)
  for (let k = Math.max(0, state.number - 2); k < state.number; k++) {
    if (k === moment) continue;
    place(figure, `${pageId}|${k}`, s).forEach(([x, y], i) => out.push(<circle key={`old${k}-${i}`} className="nomad-star nomad-star-old" cx={x} cy={y} r={1.9} />));
  }
  const pts = place(figure, `${pageId}|${state.number}`, s);
  const lit = lightOrder(`${pageId}|${state.number}`, pts.length).slice(0, litCount({ frac: state.frac, words: state.wordsInFigure }));
  for (const i of lit) {
    const [x, y] = pts[i];
    out.push(
      <g key={`lit${i}`} className="nomad-lit" data-star={i}>
        <circle className="nomad-halo" cx={x} cy={y} r={9} />
        <path className="nomad-glint" d={`M${x - 8} ${y}H${x + 8}M${x} ${y - 8}V${y + 8}`} />
        <circle className="nomad-star" cx={x} cy={y} r={2.8} />
      </g>,
    );
  }
  if (moment !== null) {
    const done = place(figure, `${pageId}|${moment}`, s);
    out.push(<g key={`join${moment}`} className="nomad-moment">{figure.edges.map(([a, b], i) => <line key={i} className="nomad-join" x1={done[a][0]} y1={done[a][1]} x2={done[b][0]} y2={done[b][1]} />)}
      {done.map(([x, y], i) => <circle key={`d${i}`} className="nomad-star" cx={x} cy={y} r={2.8} />)}</g>);
  }
  return <>{out}</>;
}

/** A point of the ground on the screen: z 0 is near her (the foot of the screen), 1 is the high horizon; far things are smaller and closer to the middle. */
function ground(u: number, z: number, s: Size): { x: number; y: number; k: number } {
  const horizon = s.h * (1 - horizonHeight('day')), near = s.h * 0.965;
  const k = 1 / (1 + 3.5 * z);
  return { x: s.w / 2 + u * (s.w * 0.47) * (0.45 + 0.55 * k), y: horizon + (near - horizon) * ((1 - z) * k), k: 0.28 + 0.72 * k };
}
const Dent = ({ m, s, i }: { m: Mark; s: Size; i: number }) => {
  const p = ground(m.u, m.z, s);
  return (
    <g className="nomad-dent" data-mark={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(m.side * 14).toFixed(0)}) scale(${p.k.toFixed(3)})`}>
      <ellipse className="nomad-dent-far" cx={0} cy={-1.4} rx={7} ry={3.6} />
      <ellipse className="nomad-dent-lip" cx={0} cy={1.6} rx={6} ry={2.4} />
    </g>
  );
};

function WalkByDay({ snap, s, moment }: { snap: Snapshot; s: Size; moment: number | null }) {
  const { pageId, state } = snap;
  // the readout settles a little after the Page does (its page count is measured), so it is looked at twice
  const [boxes, setBoxes] = useState<Box[]>(readoutBoxes);
  useEffect(() => {
    const look = () => setBoxes(readoutBoxes());
    const soon = window.setTimeout(look, 300), later = window.setTimeout(look, 1800);
    return () => { window.clearTimeout(soon); window.clearTimeout(later); };
  }, [snap, s]);
  const clear = (m: Mark) => { const p = ground(m.u, m.z, s); return clearOf(p.x, p.y, boxes); };
  const marks = walkMarks(walkFor(pageId, state.number));
  const frac = state.frac ?? Math.min(1, state.wordsInFigure / 450);
  const shown = marks.slice(0, marksShown(marks.length, frac));
  const done = moment === null ? null : walkMarks(walkFor(pageId, moment));
  return (
    <>
      {shown.map((m, i) => (clear(m) ? <Dent key={i} m={m} s={s} i={i} /> : null))}
      {done && (
        <g key={`walk${moment}`} className="nomad-moment">
          <g className="nomad-blow">{done.map((m, i) => (clear(m) ? <Dent key={i} m={m} s={s} i={i} /> : null))}</g>
          {done.slice(1).map((m, i) => { const a = ground(done[i].u, done[i].z, s), b = ground(m.u, m.z, s); return <line key={i} className="nomad-leg" style={{ '--leg': i / done.length } as CSSProperties} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />; })}
        </g>
      )}
    </>
  );
}

export function SkyLayer() {
  const df = useDistractionFree();
  const chosen = useFlourishChosen('nomad');
  const goal = useWritingGoal();
  const snap = useDriveProgress(goal);
  const s = useSize();
  const room = useRoom();
  const [moment, setMoment] = useState<number | null>(null);

  // the goal moment shows once, at the reading that reached it
  const at = snap?.moment?.at ?? 0;
  useEffect(() => {
    if (!snap?.moment || Date.now() - snap.moment.at > MOMENT_MS) { setMoment(null); return undefined; }
    setMoment(snap.moment.goal);
    liftForGoal();
    const t = window.setTimeout(() => setMoment(null), MOMENT_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  // S3c: "Look up" (the Themes panel) plays her last finished goal again, the calm lifted
  const replay = useRef<number>();
  const finished = snap?.state.number ?? 0;
  useEffect(() => { setFinishedGoals(finished); }, [finished]);
  useEffect(() => onLookUp(() => {
    if (finished < 1) return;
    window.clearTimeout(replay.current);
    setMoment(null);
    reveal(MOMENT_MS);
    // taken down and drawn again a moment later, so its one animation runs from the start
    replay.current = window.setTimeout(() => {
      setMoment(finished - 1);
      replay.current = window.setTimeout(() => setMoment(null), MOMENT_MS);
    }, 30);
  }), [finished]);

  if (df || !chosen) return null;
  if (!snap) return null;
  return (
    <svg className="nomad-sky" width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} aria-hidden="true" focusable="false" data-goal={snap.state.number} data-words={snap.words} data-figure={snap.figure.name}>
      {room === 'dark' ? <Stars snap={snap} s={s} moment={moment} /> : <WalkByDay snap={snap} s={s} moment={moment} />}
    </svg>
  );
}
