import { Fragment, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { useDistractionFree, useFlourishChosen } from '../../store/flourish';
import { useWritingGoal } from '../../store/writingGoal';
import { herStars } from '../duneRoom';
import { clearDocSky, undoDocSky, type Taken } from '../keep';
import { onClearSky, onLookUp, onUndoClear, setFinishedGoals, setSkyKept } from '../lookUp';
import { readAgain, useDriveProgress } from '../progress';
import { goalSeed } from '../progressMath';
import { useRoom } from '../SkyLayer';
import { figureNamed } from './choose';
import { measure, menusOpen, wordsBox } from './ground';
import { between, figureStars, HUES, mapOf, outBy, place, type Box, type Ground, type MapStar, type Placed, type Pt, type Sky } from './map';
import { setCame, setStanding, useShown, useStanding, type Standing } from './skyStore';

// THE NIGHT SHE WRITES (Nick, Dec 26, 6:02 pm). Stars of every brightness and hue come out over her goal, the constellation's own hidden among them (sky/map.ts). At the goal it shows itself in brass, briefly; then the outline goes, and with it every star that was not part
// of it, and a new map begins. The constellations she has finished stay: painted into the land's own picture (duneRoom.ts), pointed at and clicked by SkyHands.tsx, outlined here. Everything is drawn from a reading made at her pause (progress.ts): nothing here runs
// while she types, there is no frame loop, and what moves is moved by the style sheet (nomad-heaven.css). Distraction Free, and the sky's own switch, hide all of it.
export const MOMENT_MS = 5400;   // it is drawn, it stands, it goes (the sheet's own times)

interface Moment { seed: string; figure: string; at: number; again?: true }
const same = (a: Box | null, b: Box | null): boolean => (!a || !b ? a === b : Math.abs(a.l - b.l) < 6 && Math.abs(a.r - b.r) < 6);
const inside = (b: Box | null, x: number, y: number): boolean => !!b && x > b.l && x < b.r && y > b.t && y < b.b;

/** A star as the sheet moves it: a hot point and, for the brighter ones, light round it. */
function Star({ s, cls, late = 0, off }: { s: Sky; cls?: string; late?: number; off?: boolean }) {
  return (
    <g className={`nomad-s${cls ? ` ${cls}` : ''}`} data-off={off || undefined} style={{ '--late': `${late.toFixed(2)}s` } as CSSProperties}>
      {s.f > 0.3 && <circle cx={s.x} cy={s.y} r={5 + 17 * s.f} fill={`url(#nomad-hue-${s.h})`} opacity={(0.12 + 0.5 * s.f).toFixed(2)} />}
      <circle cx={s.x} cy={s.y} r={(0.55 + 1.25 * Math.sqrt(s.f)).toFixed(2)} fill={HUES[s.h]} opacity={Math.min(1, 0.34 + 0.95 * s.f).toFixed(2)} />
      {s.f > 0.86 && <path d={`M${s.x - 7} ${s.y}H${s.x + 7}M${s.x} ${s.y - 7}V${s.y + 7}`} stroke={HUES[s.h]} strokeWidth={0.6} opacity={0.6} />}
    </g>
  );
}

/** A constellation's lines in brass and its stars lit; no name (Nick, Dec 30: "Each of the shapes should be obvious enough to any normal user"): it is said to one who hears the screen (SkyHands.tsx). A line stops short of a star and runs on through a bend; a point of the drawing that no line reaches (a key, a pip) is a dot of the same brass. */
function Outline({ p, kind }: { p: { seed: string; pts: readonly Pt[]; edges: readonly [number, number][]; lit: readonly number[] }; kind: 'goal' | 'shown' | 'lit' }) {
  const star = new Set(p.lit), gap = (i: number): number => (star.has(i) ? 6 : 0), joined = new Set(p.edges.flat());
  return (
    <g className="nomad-lines" data-kind={kind} data-outline={p.seed}>
      {p.edges.map(([a, b], i) => { const [x1, y1, x2, y2] = between(p.pts[a]!, p.pts[b]!, gap(a), gap(b)); return <line key={i} pathLength={1} style={{ '--leg': i / p.edges.length } as CSSProperties} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      {p.pts.map(([x, y], i) => (star.has(i) || joined.has(i) ? null : <circle key={`d${i}`} className="nomad-dot" cx={x} cy={y} r={3} />))}
      {p.lit.map((i) => <circle key={i} cx={p.pts[i]![0]} cy={p.pts[i]![1]} r={2.4} />)}
    </g>
  );
}

export function NewSky() {
  const df = useDistractionFree(), chosen = useFlourishChosen('nomad'), goal = useWritingGoal(), snap = useDriveProgress(goal), room = useRoom();
  const shows = !df && chosen, night = shows && room === 'dark' && !!snap, pageId = snap?.pageId ?? '';

  // the window, measured when the land is laid (never while she writes)
  const [ground, setGround] = useState<Ground | null>(null), [words, setWords] = useState<Box | null>(null);
  useEffect(() => {
    const read = (): void => { const g = measure(), now = wordsBox(); setWords((was) => (same(was, now) ? was : now)); setGround((was) => (was && was.w === g.w && was.h === g.h && was.signed === g.signed && (menusOpen() || (same(was.page, g.page) && same(was.far ?? null, g.far ?? null))) ? was : g)); };
    const soon = window.setTimeout(read, 160); document.addEventListener('wz-nomad-laid', read); document.addEventListener('wz-nomad-sign', read);   // (her floating sign comes a moment after the Page: measured without it, a star lay under it)
    return () => { window.clearTimeout(soon); document.removeEventListener('wz-nomad-laid', read); document.removeEventListener('wz-nomad-sign', read); };
  }, [pageId, room]);

  // the goal just reached, once; or one she asked to see again (Customize Nomad, Look up)
  const [moment, setMoment] = useState<Moment | null>(null), clock = useRef<number>(), done = snap?.moment ?? null, doneAt = done?.at ?? 0;
  const show = (m: Moment): void => { window.clearTimeout(clock.current); setMoment(m); clock.current = window.setTimeout(() => setMoment(null), MOMENT_MS); };
  // (before it is painted: a step later the next map stood there first, for a frame or, on a slow machine, for longer, and her own stars blinked out and in at the very goal. NOMAD, Dec 27; nomad-goal-calm-dec27.mjs)
  useLayoutEffect(() => { if (done && Date.now() - done.at < 2000) show({ seed: done.seed, figure: done.figure, at: done.at }); else setMoment(null);   // (another Page opened in that moment: nothing of it goes with her)
    return () => window.clearTimeout(clock.current); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [doneAt]);
  const kept = useMemo(() => (snap?.kept ?? []).map((g) => ({ seed: g.seed, figure: typeof g.figure === 'string' ? g.figure : 'star', lit: g.lit === true })), [snap?.kept]), last = kept[kept.length - 1];
  useEffect(() => { setFinishedGoals(last ? 1 : 0); }, [last]);
  useEffect(() => onLookUp(() => { if (last) { setMoment(null); window.setTimeout(() => show({ seed: last.seed, figure: last.figure, at: Date.now(), again: true }), 30); } }), [last]);

  // Clear the Sky, and its Undo (Customize Nomad asks; keep.ts writes). What was cleared is held for this sitting only
  const [taken, setTaken] = useState<Taken[]>([]), here = (snap?.partIds ?? []).join(), canUndo = taken.some((q) => here.split(',').includes(q.id));
  useEffect(() => { setSkyKept(kept.length, canUndo); }, [kept.length, canUndo]);
  useEffect(() => onClearSky(() => { if (!pageId) return; window.clearTimeout(clock.current); setMoment(null); const gone = clearDocSky(pageId); if (gone.length) setTaken(gone); readAgain(true); }), [pageId]);
  useEffect(() => onUndoClear(() => { undoDocSky(taken); setTaken([]); readAgain(false); }), [taken]);

  // where everything stands: the finished ones in the order she earned them, then the one she is on. A goal in its moment stands where it stood while it grew
  const live = snap ? goalSeed(snap.pageId, snap.state.number, snap.goalKey) : '', figure = snap?.figure.name ?? '';
  const standing = useMemo(() => {
    if (!ground || !live) return null;
    const list = kept.map((k) => ({ seed: k.seed, f: figureNamed(k.figure) }));
    if (moment && !moment.again && !list.some((k) => k.seed === moment.seed)) list.push({ seed: moment.seed, f: figureNamed(moment.figure) });   // "Clear the sky at each goal": it is kept nowhere
    if (!list.some((k) => k.seed === live)) list.push({ seed: live, f: figureNamed(figure) });
    return new Map(place(ground, list).map((p, i) => [list[i]!.seed, p] as const));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ground, live, figure, moment?.seed, kept]);
  const points = useMemo(() => new Map([...(standing ?? [])].flatMap(([seed, p]) => (p ? [[seed, p.at] as const] : []))), [standing]);
  const mapFor = (seed: string): MapStar[] => (ground ? mapOf(ground, seed, standing?.get(seed) ?? null, kept.filter((k) => k.seed !== seed).flatMap((k) => points.get(k.seed) ?? [])) : []);
  /* eslint-disable react-hooks/exhaustive-deps */
  const now = useMemo(() => (night && standing ? mapFor(live) : []), [night, standing, live]), ending = useMemo(() => (night && standing && moment && !moment.again ? mapFor(moment.seed) : []), [night, standing, moment]);
  /* eslint-enable react-hooks/exhaustive-deps */
  const out = moment && !moment.again ? 0 : outBy(now.length, snap?.state.frac ?? 0);

  // the finished ones are part of the picture (duneRoom.ts), and can be pointed at (SkyHands.tsx)
  useEffect(() => {
    const stars = new Map<string, Sky>(), can: Standing[] = [], seen = ([x, y]: Pt): boolean => !inside(words, x, y);   // (what her words lie on is put out: Free Write's are wider than Draft's)
    if (night && standing) for (const k of kept) { const p = standing.get(k.seed); if (!p) continue; figureStars(p).forEach((s, i) => { if (seen([s.x, s.y])) stars.set(`${k.seed}#${i}`, s); }); if (k.seed !== moment?.seed) can.push({ seed: k.seed, title: p.f.title, at: p.at.filter(seen), pts: p.pts, edges: p.f.edges, mid: p.mid, lit: k.lit }); }
    herStars(stars); setStanding(can.filter((c) => c.at.length > 0), snap?.partIds ?? []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [night, standing, kept, moment?.seed, words]);
  useEffect(() => () => { herStars(new Map()); setStanding([], []); setCame(''); }, []);
  // its name, said once as it comes (and when she asks to see the last one again)
  const coming = night && moment && standing?.get(moment.seed) ? standing.get(moment.seed)!.f.title : '';
  useEffect(() => { setCame(coming); }, [coming]);

  // which stars are new since she last looked: they come out one after another. Those that were there when she opened the Page stand
  const had = useRef({ seed: '', n: 0 }), from = had.current.seed === live ? Math.min(had.current.n, out) : out;
  useEffect(() => { had.current = { seed: live, n: out }; }, [live, out]);

  const shown = useShown(), able = useStanding();
  if (!night || !ground || !standing) return null;
  const at = moment ? standing.get(moment.seed) ?? null : null, lines = (p: Placed) => ({ seed: p.seed, pts: p.pts, edges: p.f.edges, lit: p.f.lit });
  return (
    <svg className="nomad-heaven" width={ground.w} height={ground.h} viewBox={`0 0 ${ground.w} ${ground.h}`} aria-hidden="true" focusable="false" data-goal={snap!.state.number} data-out={out} data-of={now.length} data-figure={figure} data-kept={kept.length}>
      <defs>{HUES.map((c, i) => <radialGradient key={c} id={`nomad-hue-${i}`}><stop offset="0" stopColor={c} stopOpacity=".85" /><stop offset=".16" stopColor={c} stopOpacity=".34" /><stop offset=".45" stopColor={c} stopOpacity=".09" /><stop offset="1" stopColor={c} stopOpacity="0" /></radialGradient>)}</defs>
      {now.slice(0, out).map((s, i) => <Star key={`${live}:${i}`} s={s} cls={i >= from ? 'nomad-s-new' : undefined} late={i >= from ? Math.min(3, (i - from) * 0.26) : 0} off={inside(words, s.x, s.y)} />)}
      {ending.map((s, i) => <Star key={`end:${i}`} s={s} cls={s.i < 0 || !kept.some((k) => k.seed === moment!.seed) ? 'nomad-s-gone' : 'nomad-s-stays'} off={inside(words, s.x, s.y)} />)}
      {at && <Outline key={`${moment!.seed}:${moment!.at}`} p={lines(at)} kind="goal" />}
      {able.filter((k) => k.lit || k.seed === shown).map((k) => { const p = standing.get(k.seed); return p && k.seed !== moment?.seed ? <Fragment key={k.seed}><Outline p={lines(p)} kind={k.lit ? 'lit' : 'shown'} /></Fragment> : null; })}
    </svg>
  );
}
