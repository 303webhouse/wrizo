import { useEffect, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDistractionFree, useFlourishChosen } from '../store/flourish';
import { useWritingGoal } from '../store/writingGoal';
import { useDriveProgress, type Snapshot } from './progress';
import { litCount, lightOrder } from './stars';
import { walkFor, walkMarks, marksShown, clearOf, type Box, type Mark } from './walk';
import { horizonHeight } from './horizon';
import { liftForGoal, reveal } from './calm';
import { onLookUp, setFinishedGoals, onClearSky, onUndoClear, setSkyKept, useShownKept } from './lookUp';
import { figureByName, type Figure } from './figures';
import { goalSeed, seedParts } from './progressMath';
import { clearDocSky, undoDocSky, type Taken } from './keep';
import { readAgain } from './progress';
import { herFigures, herWords } from './duneRoom';
import { between, bright, figureAt, settled, type FigAsk, type Pt } from './constellation';
import { NEW_LAND } from './newLand';
import { GoalMoment } from './goalMoment';

// ONE PROGRESS, TWO PICTURES, ON THEIR OWN LAYER (S3b; sky spec §0a, §0d, §0e). Behind her words and above the room, taking no pointer. It draws from a reading made at her pause (nomad/progress.ts):
// nothing here runs while she types, there is no frame loop, and nothing here is saved (the finished goal is kept by nomad/keep.ts).
//   NIGHT: the figure's stars light one at a time, extra bright, in a scattered order; no lines until the goal. At the goal the lines join once in brass, then fade, and the stars settle to ordinary ones.
//   DAY:   marks pressed into the sand, zig-zagging toward the high horizon. At the goal thin orange lines join them leg by leg; then the marks blow away as the lines fade.
//   Distraction Free and "flourish off" hide all of it (the doors stay; they are chrome, not a flourish).
//   KEPT (S4c): the Doc's finished figures stay in the night sky as ordinary stars, every one; by day its newest few walks stay, faint. Both are drawn from her record, never counted from her words.
//   SHOWN (S4d): while she is on a star of a kept figure (nomad/KeptStars.tsx), its lines are redrawn here, faint, behind her words; a press plays its reveal again.
const MOMENT_MS = 3600;
const KEPT_WALKS = 3;   // the older ones the wind has smoothed away

interface Size { w: number; h: number }
const useSize = (): Size => {
  const [s, setS] = useState<Size>(() => ({ w: window.innerWidth, h: window.innerHeight }));
  useEffect(() => { const on = () => setS({ w: window.innerWidth, h: window.innerHeight }); window.addEventListener('resize', on); return () => window.removeEventListener('resize', on); }, []);
  return s;
};
export const useRoom = (): string => {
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
export function place(f: Figure, seed: string, s: Size): [number, number][] {
  const side = unit(`side|${seed}`) < 0.5 ? 0.17 : 0.83;
  const box = Math.min(s.w, s.h) * 0.34;
  const cx = s.w * side, cy = s.h * (0.24 + unit(`high|${seed}`) * 0.3);
  return f.stars.map(([x, y]) => [cx + (x - 0.5) * box, cy + (y - 0.5) * box]);
}

/** A finished goal as it is drawn: its seed places it, its name is its figure. */
interface Done { seed: string; figure: string; again?: true }
export const keptDone = (g: { seed: string; figure?: unknown }): Done => ({ seed: g.seed, figure: typeof g.figure === 'string' ? g.figure : 'abstract' });
export const figureOf = (d: Done): Figure => figureByName(d.figure, seedParts(d.seed).pageId);

function Stars({ snap, s, moment, shown }: { snap: Snapshot; s: Size; moment: Done | null; shown: string }) {
  const { pageId, state, figure, kept } = snap;
  const out: JSX.Element[] = [];
  // her kept figures, as ordinary stars (not the one being joined right now)
  for (const done of kept.map(keptDone)) {
    if (done.seed === moment?.seed) continue;
    place(figureOf(done), done.seed, s).forEach(([x, y], i) => out.push(<circle key={`old${done.seed}-${i}`} className="nomad-star nomad-star-old" cx={x} cy={y} r={1.9} />));
  }
  // the kept figure she is pointing at: its lines again, faint (not while it is being joined)
  const asked = shown && shown !== moment?.seed ? kept.find((g) => g.seed === shown) : undefined;
  if (asked) {
    const done = keptDone(asked), shape = figureOf(done), at = place(shape, done.seed, s);
    out.push(<g key="shown" className="nomad-shown" data-shown={done.seed}>{shape.edges.map(([a, b], i) => <line key={i} className="nomad-shown-line" x1={at[a][0]} y1={at[a][1]} x2={at[b][0]} y2={at[b][1]} />)}
      {at.map(([x, y], i) => <circle key={`s${i}`} className="nomad-star" cx={x} cy={y} r={2.2} />)}</g>);
  }
  const live = goalSeed(pageId, state.number, snap.goalKey);
  const pts = place(figure, live, s);
  const lit = lightOrder(live, pts.length).slice(0, litCount({ frac: state.frac, words: state.wordsInFigure }));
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
    const shape = figureOf(moment);
    const done = place(shape, moment.seed, s);
    out.push(<g key={`join${moment.seed}`} className="nomad-moment">{shape.edges.map(([a, b], i) => <line key={i} className="nomad-join" x1={done[a][0]} y1={done[a][1]} x2={done[b][0]} y2={done[b][1]} />)}
      {done.map(([x, y], i) => <circle key={`d${i}`} className="nomad-star" cx={x} cy={y} r={2.8} />)}</g>);
  }
  return <>{out}</>;
}

const walkOf = (seed: string): Mark[] => { const { pageId, k } = seedParts(seed); return walkMarks(walkFor(pageId, k)); };

/** A point of the ground on the screen: z 0 is near her (the foot of the screen), 1 is the high horizon; far things are smaller and closer to the middle. */
function ground(u: number, z: number, s: Size): { x: number; y: number; k: number } {
  const horizon = s.h * (1 - horizonHeight('day')), near = s.h * 0.965;
  const k = 1 / (1 + 3.5 * z);
  return { x: s.w / 2 + u * (s.w * 0.47) * (0.45 + 0.55 * k), y: horizon + (near - horizon) * ((1 - z) * k), k: 0.28 + 0.72 * k };
}
const Dent = ({ m, s, i, kept }: { m: Mark; s: Size; i: number; kept?: boolean }) => {
  const p = ground(m.u, m.z, s);
  return (
    <g className={kept ? 'nomad-dent nomad-dent-kept' : 'nomad-dent'} data-mark={i} transform={`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${(m.side * 14).toFixed(0)}) scale(${p.k.toFixed(3)})`}>
      <ellipse className="nomad-dent-far" cx={0} cy={-1.4} rx={7} ry={3.6} />
      <ellipse className="nomad-dent-lip" cx={0} cy={1.6} rx={6} ry={2.4} />
    </g>
  );
};

function WalkByDay({ snap, s, moment }: { snap: Snapshot; s: Size; moment: Done | null }) {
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
  const done = moment === null ? null : walkOf(moment.seed);
  const old = snap.kept.filter((g) => g.seed !== moment?.seed).slice(-KEPT_WALKS);
  return (
    <>
      {old.map((g) => <g key={`kept${g.seed}`}>{walkOf(g.seed).map((m, i) => (clear(m) ? <Dent key={i} m={m} s={s} i={i} kept /> : null))}</g>)}
      {shown.map((m, i) => (clear(m) ? <Dent key={i} m={m} s={s} i={i} /> : null))}
      {done && (
        <g key={`walk${moment?.seed}`} className="nomad-moment">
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
  const [moment, setMoment] = useState<Done | null>(null);

  // the goal moment shows once, at the reading that reached it
  const at = snap?.moment?.at ?? 0;
  useEffect(() => {
    if (!snap?.moment || Date.now() - snap.moment.at > MOMENT_MS) { setMoment(null); return undefined; }
    setMoment({ seed: snap.moment.seed, figure: snap.moment.figure });
    liftForGoal();
    const t = window.setTimeout(() => setMoment(null), MOMENT_MS);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [at]);

  // S3c: "Look up" (the Themes panel) plays her last finished goal again, the calm lifted: this sitting's, else the newest kept. S4d: a press on a kept star asks for that figure.
  const shown = useShownKept();
  const replay = useRef<number>();
  const newest = snap?.kept.length ? keptDone(snap.kept[snap.kept.length - 1]) : null;
  const last: Done | null = snap?.moment ?? newest;
  const lastSeed = last?.seed ?? '', lastFigure = last?.figure ?? '';
  useEffect(() => { setFinishedGoals(lastSeed ? 1 : 0); }, [lastSeed]);
  const keptNow = snap?.kept;
  useEffect(() => onLookUp((seed) => {
    const asked = seed ? keptNow?.find((g) => g.seed === seed) : undefined;
    const pick: Done | null = asked ? keptDone(asked) : lastSeed ? { seed: lastSeed, figure: lastFigure } : null;
    if (!pick) return;
    window.clearTimeout(replay.current);
    setMoment(null);
    reveal(MOMENT_MS);
    // taken down and drawn again a moment later, so its one animation runs from the start
    replay.current = window.setTimeout(() => {
      setMoment({ ...pick, again: true });
      replay.current = window.setTimeout(() => setMoment(null), MOMENT_MS);
    }, 30);
  }), [lastSeed, lastFigure, keptNow]);

  // S4c: "Clear the sky" and its Undo (the Themes panel asks; nomad/keep.ts writes). What was cleared is held for this sitting only, and offered on its own Doc.
  const [taken, setTaken] = useState<Taken[]>([]);
  const pageId = snap?.pageId ?? '';
  const here = (snap?.partIds ?? []).join();
  const keptCount = snap?.kept.length ?? 0;
  const canUndo = taken.some((t) => here.split(',').includes(t.id));
  useEffect(() => { setSkyKept(keptCount, canUndo); }, [keptCount, canUndo]);
  useEffect(() => onClearSky(() => {
    if (!pageId) return;
    window.clearTimeout(replay.current);
    setMoment(null);
    const gone = clearDocSky(pageId);
    if (gone.length) setTaken(gone);
    readAgain(true);
  }), [pageId]);
  useEffect(() => onUndoClear(() => { undoDocSky(taken); setTaken([]); readAgain(false); }), [taken]);

  // THE LAND DRAWN AGAIN (nomad/newLand.ts): its stars and its walk are the land's own (nomad/duneRoom.ts), told her whole Page's words at the same pause
  const docId = snap?.docId ?? '', docWords = snap?.docWords ?? 0, shows = !df && chosen;
  useEffect(() => { if (NEW_LAND) herWords(docId, docWords, shows); }, [docId, docWords, shows]);

  // HER CONSTELLATION THERE (nomad/constellation.ts): by night the stars of the figure she is on, one more for each ninth of her goal, and as ordinary stars those of every one she has finished. While a goal is lighting its nine all shine
  const night = NEW_LAND && shows && room === 'dark' && !!snap;
  const live = snap ? goalSeed(snap.pageId, snap.state.number, snap.goalKey) : '', nine = snap?.figure.stars.length ?? 0;
  const lighting = moment && !moment.again ? moment : null;   // the goal itself, not one she asked to see again
  const lit = night && !lighting ? lightOrder(live, nine).slice(0, litCount({ frac: snap!.state.frac, words: snap!.state.wordsInFigure })) : [];
  const litKey = `${live}:${lit.join()}`, keptKey = snap?.kept.map((g) => g.seed).join(';') ?? '';
  useEffect(() => {
    if (!NEW_LAND) return;
    const out = new Map<string, FigAsk>();
    const add = (d: Done, i: number, how: typeof bright) => { const f = figureOf(d); out.set(`${how === bright ? '*' : ''}${d.seed}#${i}`, { seed: d.seed, i, how, at: () => figureAt(f, d.seed, window.innerWidth, window.innerHeight) }); };
    if (night && snap) {
      for (const g of snap.kept.map(keptDone)) if (g.seed !== lighting?.seed) figureOf(g).stars.forEach((_, i) => add(g, i, settled));
      if (lighting) figureOf(lighting).stars.forEach((_, i) => add(lighting, i, bright));
      for (const i of lit) add({ seed: live, figure: snap.figure.name }, i, bright);
    }
    herFigures(out);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [night, litKey, keptKey, lighting?.seed, snap?.figure.name]);
  // a star comes out: it blooms once, where it stands
  const [bloom, setBloom] = useState<{ key: string; at: Pt[] } | null>(null);
  const had = useRef<{ live: string; lit: number[] }>({ live: '', lit: [] });
  useEffect(() => {
    const was = had.current; had.current = { live, lit };
    if (!night || !snap || was.live !== live) return;
    const fresh = lit.filter((i) => !was.lit.includes(i)), at = fresh.length ? figureAt(snap.figure, live, window.innerWidth, window.innerHeight) : null;
    if (at) setBloom({ key: litKey, at: fresh.map((i) => at[i]!) });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [night, litKey]);

  if (df || !chosen) return null;
  if (NEW_LAND) {
    const asked = night && shown && shown !== moment?.seed ? snap!.kept.find((g) => g.seed === shown) : undefined;
    const seen = asked ? { f: figureOf(keptDone(asked)), at: figureAt(figureOf(keptDone(asked)), asked.seed, s.w, s.h) } : null;
    return (
      <>
        {night && (bloom || seen?.at) && (
          <svg className="nomad-figs" width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} aria-hidden="true" focusable="false">
            <defs><radialGradient id="nomad-fig-glow"><stop offset="0" stopColor="#FFF3E2" stopOpacity=".9" /><stop offset=".16" stopColor="#FFE3C4" stopOpacity=".34" /><stop offset="1" stopColor="#FFD9B4" stopOpacity="0" /></radialGradient></defs>
            {bloom?.at.map(([x, y], i) => <circle key={`${bloom.key}:${i}`} className="nomad-bloom" style={{ transformOrigin: `${x}px ${y}px` }} cx={x} cy={y} r={22} fill="url(#nomad-fig-glow)" />)}
            {seen?.at && <g key={asked!.seed} className="nomad-shown" data-shown={asked!.seed}>
              {seen.f.edges.map(([a, b], i) => { const [x1, y1, x2, y2] = between(seen.at![a]!, seen.at![b]!); return <line key={i} className="nomad-shown-line" x1={x1} y1={y1} x2={x2} y2={y2} />; })}
              {seen.at.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={10} fill="url(#nomad-fig-glow)" />)}
            </g>}
          </svg>
        )}
        {moment && <GoalMoment key={moment.seed} figure={figureOf(moment)} seed={moment.seed} w={s.w} h={s.h} room={room} />}
      </>
    );
  }
  if (!snap) return null;
  return (
    <svg className="nomad-sky" width={s.w} height={s.h} viewBox={`0 0 ${s.w} ${s.h}`} aria-hidden="true" focusable="false" data-goal={snap.state.number} data-words={snap.words} data-figure={snap.figure.name} data-kept={snap.kept.length}>
      {room === 'dark' ? <Stars snap={snap} s={s} moment={moment} shown={shown} /> : <WalkByDay snap={snap} s={s} moment={moment} />}
    </svg>
  );
}
