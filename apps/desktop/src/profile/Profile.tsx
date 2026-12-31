// HER PROFILE (Nick, Dec 2, 2:06 pm: "visible even if the User hasn't signed into the social app ... the User should choose what to display with stats hidden by default"; Dec 30, 4:49 and 5:30 pm; drawn anew by Fable, Dec 30). At rest it is hers to read:
// who she is, what she has written drawn in her theme's own manner, her goals, her numbers, what she has reached, the Pages she put here. Customize brings the tools out: her mark, an eye on each thing, where each part stands. An eye is shut until she opens
// it; what has an open one is what the people of her Circles will see, and the button beside Customize shows her the page as they will.
//   A number with nothing behind it is not there (record.ts). Nothing here counts what she did not do, and nothing on it ever comes to her while she writes.
import { useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { useTheme } from '../store/theme';
import { Rings, Signal, Sky, Squares, Strokes, MILES, type ArtProps } from './art';
import { addGoal, keepGoal, progressOf, removeGoal, useGoals, type Goal } from './goals';
import { GoalMaker } from './GoalMaker';
import { ARTS, BLOCKS, LINE_MAX, STATS, WORKS_MAX, initials, setProfile, useProfileLook, type Art, type Block, type Stat } from './look';
import type { HerRecord, PageMark } from './record';

const fill = (s: string, v: Record<string, string | number>): string => Object.entries(v).reduce((a, [k, x]) => a.replace(`{${k}}`, () => String(x)), s);
const num = (n: number): string => Math.round(n).toLocaleString('en-US');
const Eye = ({ on }: { on: boolean }) => <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{on ? <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" /><circle cx="12" cy="12" r="2.8" /></> : <path d="M3 10.5c2.2 2.6 5.4 4.2 9 4.2s6.800-1.600 9-4.200M6.300 13.300 4.600 16M12 14.700V18M17.700 13.300 19.400 16" />}</svg>;
const ART: Record<Art, (p: ArtProps) => ReactNode> = { rings: Rings, squares: Squares, signal: Signal, sky: Sky, strokes: Strokes };
const OWN: Record<string, Art> = { plateau: 'rings', machina: 'squares', flux: 'signal', nomad: 'sky', volant: 'strokes' };
const ART_WORD: Record<Art, DeskTermId> = { rings: 'youArtRings', squares: 'youArtSquares', signal: 'youArtSignal', sky: 'youArtSky', strokes: 'youArtStrokes' };
const BLOCK_WORD: Record<Block, DeskTermId> = { goals: 'youGoals', work: 'youWork', numbers: 'youNumbers', earned: 'youEarned' };
/** Eight colors that read on every theme's ground, light or dark; beside them the theme's own, and any color she picks. */
const COLORS: readonly string[] = ['#B4552D', '#B98A1E', '#6E8B3D', '#2F8A7B', '#3C7DB8', '#6A63C7', '#A34C93', '#C4475F'];

export interface ProfileProps {
  name: string; record: HerRecord; /** all her words, as the account counts them */ total: number; themes: readonly string[];
  projects: readonly { id: string; name: string; words: () => number }[];
  open: (pageId: string) => void; mode: 'mine' | 'theirs' | 'edit';
}

export function Profile({ name, record, total, themes, projects, open, mode }: ProfileProps) {
  const { t } = useDeskLexicon(), theme = useTheme(), look = useProfileLook(), goals = useGoals();
  const edit = mode === 'edit', theirs = mode === 'theirs';
  const [said, setSaid] = useState<string | null>(null), [making, setMaking] = useState(false), [marking, setMarking] = useState(false), [adding, setAdding] = useState(false), [undo, setUndo] = useState<{ line: string; act: () => void } | null>(null);
  useEffect(() => { if (!undo) return undefined; const timer = window.setTimeout(() => setUndo(null), 9000); return () => window.clearTimeout(timer); }, [undo]);
  const isOpen = (id: string): boolean => look.open.includes(id), flip = (id: string): void => setProfile({ open: isOpen(id) ? look.open.filter((x) => x !== id) : [...look.open, id] });
  const eye = (id: string, what: string): ReactNode => (edit ? <button type="button" className="wz-you-eye" data-you-eye={id} aria-pressed={isOpen(id)} aria-label={fill(t(isOpen(id) ? 'youEyeOpen' : 'youEyeShut'), { what })} onClick={() => flip(id)}><Eye on={isOpen(id)} /></button> : null);
  const letters = look.letters || (name === t('youNoName') ? '' : initials(name)) || 'W', art: Art = look.art || OWN[theme] || 'squares', Drawn = ART[art];
  const day = (iso: string | number, year = true): string => new Date(typeof iso === 'string' && iso.length === 10 ? `${iso}T12:00:00` : iso).toLocaleDateString('en-US', { month: 'long', day: 'numeric', ...(year && new Date(iso).getFullYear() !== new Date().getFullYear() ? { year: 'numeric' } : {}) });
  const month = (key: string): string => new Date(`${key}-15T12:00:00`).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const words = (n: number): string => fill(t(n === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), { n: num(n) });
  const since = record.since === null ? null : new Date(record.since).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  const wordsIn = (id: string): number => projects.find((p) => p.id === id)?.words() ?? 0;

  // a goal she has reached is marked once, with its day (the only thing this page writes by itself: her goal's own end)
  const standing = useMemo(() => goals.map((g) => ({ g, p: progressOf(g, record, wordsIn) })), [goals, record, projects]);   // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { for (const { g, p } of standing) if (g.kind === 'words' && p.reached && !g.done) keepGoal({ ...g, done: new Date().toISOString() }); }, [standing]);

  const time = (s: number): string => { const h = Math.floor(s / 3600), m = Math.round((s % 3600) / 60); return h ? fill(t(m ? 'youHoursMinutes' : 'youHours'), { h, m }) : fill(t('youMinutes'), { m }); };
  const hourWord = (h: number): string => new Date(2026, 0, 1, h).toLocaleTimeString('en-US', { hour: 'numeric' }).toLowerCase();
  const stat: Record<Stat, { big: string; small: string; more?: ReactNode } | null> = {
    words: total > 0 ? { big: num(total), small: t('youStatWords') } : null,
    days: record.days ? { big: num(record.days), small: t(record.days === 1 ? 'youStatDay' : 'youStatDays') } : null,
    sittings: record.sittings ? { big: num(record.sittings), small: t(record.sittings === 1 ? 'youStatSitting' : 'youStatSittings') } : null,
    longest: record.longestSec ? { big: time(record.longestSec), small: t('youStatLongest') } : null,
    best: record.bestDay ? { big: num(record.bestDay.words), small: fill(t('youStatBest'), { day: day(record.bestDay.day) }) } : null,
    quickest: record.quickestSec !== null && record.quickestSec < 600 ? { big: record.quickestSec < 60 ? fill(t('youSeconds'), { s: Math.max(1, Math.round(record.quickestSec)) }) : time(record.quickestSec), small: t('youStatQuickest') } : null,
    hour: record.hour !== null ? { big: hourWord(record.hour), small: t('youStatHour'), more: <span className="wz-you-hours" aria-hidden="true">{record.hours.map((n, h) => <i key={h} data-on={h === record.hour ? '' : undefined} style={{ ['--n' as string]: n / Math.max(1, ...record.hours) } as CSSProperties} />)}</span> } : null,
    since: null,
  };
  const block: Record<Block, () => ReactNode> = {
    numbers: () => {
      const shown = STATS.filter((s) => s !== 'words' && s !== 'since' && stat[s] && (!theirs || isOpen(s)));
      if (!shown.length) return theirs ? null : <p className="wz-you-none">{t('youNumbersNone')}</p>;
      return <div className="wz-you-stats">{shown.map((s) => <div key={s} className="wz-you-stat" data-you-stat={s}><b>{stat[s]!.big}</b><span>{stat[s]!.small}</span>{stat[s]!.more}{eye(s, stat[s]!.small)}</div>)}</div>;
    },
    goals: () => {
      const shown = standing.filter(({ g }) => (!theirs || isOpen(g.id)) && !(g.done && !edit));
      if (theirs && !shown.length) return null;
      return (
        <>
          {shown.map(({ g, p }) => <GoalLine key={g.id} g={g} p={p} project={g.kind === 'words' && g.project ? projects.find((x) => x.id === g.project)?.name ?? null : null} t={t} day={day} words={words}
            tools={edit ? <>{eye(g.id, t('youGoal'))}<button type="button" className="wz-you-off" data-you-goal-off={g.id} onClick={() => { const back = removeGoal(g); setUndo({ line: t('youGoalGone'), act: back }); }}>{t('youTakeAway')}</button></> : null} />)}
          {!theirs && (making ? <GoalMaker projects={projects} onSet={(g) => { addGoal(g); setMaking(false); }} onClose={() => setMaking(false)} /> : <button type="button" className={`wz-you-do${shown.length ? ' is-quiet' : ''}`} data-you-set-goal="" onClick={() => setMaking(true)}>{t('youSetGoal')}</button>)}
        </>
      );
    },
    earned: () => {
      if (theirs && !isOpen('earned')) return null;
      const passed = MILES.filter((m) => total >= m), next = MILES.find((m) => total < m), short = (m: number): string => (m >= 1000000 ? `${m / 1000000}M` : m >= 1000 ? `${m / 1000}K` : String(m)), reached = goals.filter((g) => g.done);
      return (
        <ul className="wz-you-seals">
          {passed.map((m) => <li key={m} data-you-seal={m} className="is-mile" title={words(m)}><i>{short(m)}</i><span>{words(m)}</span></li>)}
          {reached.map((g) => <li key={g.id} data-you-seal="goal" className="is-goal"><i aria-hidden="true"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12.5l4.500 4.500L19 7.500" /></svg></i><span>{g.kind === 'words' ? words(g.n) : ''}<br />{fill(t('youReached'), { day: day(Date.parse(g.done!)) })}</span></li>)}
          {themes.map((n) => <li key={n} data-you-seal="theme" className="is-theme"><i aria-hidden="true">{n.slice(0, 1)}</i><span>{fill(t('youThemeOpen'), { theme: n })}</span></li>)}
          {!theirs && next !== undefined && <li className="is-next" data-you-seal="next"><i>{short(next)}</i><span>{fill(t('youNext'), { n: num(next - total) })}</span></li>}
        </ul>
      );
    },
    work: () => {
      const all = look.works.map((id) => record.pages.find((p) => p.id === id)).filter((p): p is PageMark => !!p), shown = all.filter((p) => !theirs || isOpen(p.id));
      if (theirs && !shown.length) return null;
      return (
        <>
          <div className="wz-you-works">{shown.map((p) => (
            <article key={p.id} className="wz-you-work" data-you-work={p.id}>
              <button type="button" className="wz-you-work-open" onClick={() => open(p.id)}><b>{p.name}</b><span>{day(p.at)}</span></button>
              {edit && <span className="wz-you-tools">{eye(p.id, p.name)}<button type="button" className="wz-you-off" onClick={() => { const was = look.works; setProfile({ works: was.filter((x) => x !== p.id) }); setUndo({ line: t('youWorkGone'), act: () => setProfile({ works: was }) }); }}>{t('youTakeAway')}</button></span>}
            </article>
          ))}</div>
          {!theirs && all.length < WORKS_MAX && <button type="button" className={`wz-you-do${all.length ? ' is-quiet' : ''}`} data-you-add-page="" onClick={() => setAdding(true)}>{t('youAddPage')}</button>}
        </>
      );
    },
  };
  const move = (b: Block, act: 'up' | 'down' | 'over'): void => {
    const c: [Block[], Block[]] = [[...look.columns[0]], [...look.columns[1]]], side = c[0].includes(b) ? 0 : 1, at = c[side].indexOf(b);
    if (act === 'over') { c[side].splice(at, 1); c[1 - side]!.push(b); } else { const to = at + (act === 'up' ? -1 : 1); if (to < 0 || to >= c[side].length) return; c[side].splice(at, 1); c[side].splice(to, 0, b); }
    setProfile({ columns: c });
  };
  const ARROW = { up: 'M12 19V5M6 11l6-6 6 6', down: 'M12 5v14M6 13l6 6 6-6', over: 'M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4' } as const;
  const column = (list: Block[], side: 0 | 1): ReactNode => (
    <div className="wz-you-column" data-side={side}>{list.map((b, i) => { const inside = block[b](); return inside ? (
      <section key={b} className="wz-you-block" data-you-block={b} aria-label={t(BLOCK_WORD[b])}>
        <header><h2>{t(BLOCK_WORD[b])}</h2>{edit && <span className="wz-you-tools">{b === 'earned' && eye('earned', t('youEarned'))}
          {(['up', 'down', 'over'] as const).map((a) => <button key={a} type="button" className="wz-you-move" data-you-move={a} disabled={(a === 'up' && i === 0) || (a === 'down' && i === list.length - 1)} aria-label={fill(t(a === 'up' ? 'youMoveUp' : a === 'down' ? 'youMoveDown' : 'youMoveOver'), { what: t(BLOCK_WORD[b]) })} onClick={() => move(b, a)}><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={ARROW[a]} /></svg></button>)}</span>}</header>
        {inside}
      </section>
    ) : null; })}</div>
  );
  return (
    <div className="wz-you" data-profile={mode} data-art={art} style={look.color ? ({ ['--you-own' as string]: look.color } as CSSProperties) : undefined}>
      {edit && <p className="wz-you-hint">{t('youHint')}</p>}
      {theirs && <p className="wz-you-hint" data-you-theirs="">{t('youTheirs')}</p>}
      <header className="wz-you-head">
        <div className="wz-you-who">
          {edit ? <button type="button" className="wz-you-mark" data-you-mark="" aria-expanded={marking} aria-label={t('youMark')} onClick={() => setMarking((v) => !v)}>{letters}</button> : <span className="wz-you-mark" data-you-mark="" aria-hidden="true">{letters}</span>}
          <div className="wz-you-name">
            <h1>{name}</h1>
            <Line value={look.line} edit={!theirs} hint={t('youLineHint')} onKeep={(line) => setProfile({ line })} />
            {since && <p className="wz-you-since">{fill(t('youSince'), { month: since })}</p>}
          </div>
          {marking && edit && <MarkTools letters={look.letters} shown={letters} color={look.color} art={art} own={OWN[theme] ?? 'squares'} t={t} onClose={() => setMarking(false)} />}
        </div>
        {(!theirs || isOpen('words')) && (
          <figure className="wz-you-figure" data-art={art}>
            <Drawn record={record} total={total} say={(m, n) => `${month(m)} \u00b7 ${words(n)}`} sayPage={(p) => `${p.name} \u00b7 ${words(p.words)}`} open={theirs ? () => undefined : open} onSay={setSaid} />
            <figcaption><b data-you-total="">{num(total)}</b> <span>{t(total === 1 ? 'youWord' : 'youWords')}</span><em aria-live="off">{said ?? ''}</em>{eye('words', t('youStatWords'))}</figcaption>
          </figure>
        )}
      </header>
      <div className="wz-you-columns">{column(look.columns[0], 0)}{column(look.columns[1], 1)}</div>
      {adding && <PagePick pages={record.pages.filter((p) => !p.note && !look.works.includes(p.id))} t={t} words={words} onPick={(id) => { setProfile({ works: [...look.works, id] }); setAdding(false); }} onClose={() => setAdding(false)} />}
      {undo && createPortal(<div className="action-toast wz-fill-done" data-shown="true" role="status"><span>{undo.line}</span><button type="button" data-you-undo="" onClick={() => { undo.act(); setUndo(null); }}>{t('graftUndo')}</button></div>, document.body)}
    </div>
  );
}

type T = (id: DeskTermId) => string;
function GoalLine({ g, p, project, t, day, words, tools }: { g: Goal; p: ReturnType<typeof progressOf>; project: string | null; t: T; day: (iso: string | number) => string; words: (n: number) => string; tools: ReactNode }) {
  if (g.kind === 'habit') return (
    <div className="wz-you-goal" data-you-goal={g.id}>
      <b>{fill(t(g.days === 7 ? 'youEveryDay' : g.days === 1 ? 'youOneDay' : 'youDaysWeek'), { n: g.days })}</b>
      <span className="wz-you-week" aria-hidden="true">{Array.from({ length: Math.max(g.days, p.week?.length ?? 0) }, (_, i) => <i key={i} data-on={i < (p.week?.length ?? 0) ? '' : undefined} />)}</span>
      <span className="wz-you-goal-more">{fill(t(p.have === 1 ? 'youDaySoFar' : 'youDaysSoFar'), { n: num(p.have) })}</span>{tools && <span className="wz-you-tools">{tools}</span>}
    </div>
  );
  return (
    <div className={`wz-you-goal${g.done ? ' is-done' : ''}`} data-you-goal={g.id}>
      <b>{project ?? words(g.n)}</b>
      <span className="wz-you-bar" role="img" aria-label={fill(t('youOf'), { n: num(p.have), of: num(g.n) })}><i style={{ width: `${(p.part * 100).toFixed(1)}%` }} /></span>
      <span className="wz-you-goal-more">{fill(t('youOf'), { n: num(p.have), of: num(g.n) })}{g.done ? ` \u00b7 ${fill(t('youReached'), { day: day(Date.parse(g.done)) })}` : g.by ? ` \u00b7 ${fill(t('youBy'), { day: day(g.by) })}` : ''}</span>{tools && <span className="wz-you-tools">{tools}</span>}
    </div>
  );
}

/** Her line about herself: a line she types into where it stands. */
function Line({ value, edit, hint, onKeep }: { value: string; edit: boolean; hint: string; onKeep: (v: string) => void }) {
  const [now, setNow] = useState(value), typing = useRef(false);
  useEffect(() => { if (!typing.current) setNow(value); }, [value]);
  if (!edit) return value ? <p className="wz-you-line">{value}</p> : null;
  const keep = (): void => { typing.current = false; const v = now.replace(/\s+/g, ' ').trim(); setNow(v); if (v !== value) onKeep(v); };
  return <input className="wz-you-line" data-you-line="" value={now} maxLength={LINE_MAX} placeholder={hint} aria-label={hint} onFocus={() => { typing.current = true; }} onChange={(e) => setNow(e.target.value)} onBlur={keep} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') { setNow(value); typing.current = false; window.setTimeout(() => (document.activeElement as HTMLElement | null)?.blur(), 0); } }} />;
}

function MarkTools({ letters, shown, color, art, own, t, onClose }: { letters: string; shown: string; color: string; art: Art; own: Art; t: T; onClose: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const away = (e: PointerEvent): void => { if (!box.current?.contains(e.target as Node) && !(e.target as Element).closest?.('[data-you-mark]')) onClose(); }, esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } };
    document.addEventListener('pointerdown', away, true); document.addEventListener('keydown', esc, true);
    return () => { document.removeEventListener('pointerdown', away, true); document.removeEventListener('keydown', esc, true); };
  }, [onClose]);
  return (
    <div ref={box} className="wz-you-marktools" role="dialog" aria-label={t('youMark')}>
      <label><span>{t('youLetters')}</span><input data-you-letters="" value={letters} placeholder={shown} maxLength={2} onChange={(e) => setProfile({ letters: e.target.value.trim() })} /></label>
      <div role="group" aria-label={t('youColor')}><span>{t('youColor')}</span><span className="wz-you-swatches">
        <button type="button" className="is-own" aria-pressed={!color} aria-label={t('youColorTheme')} title={t('youColorTheme')} onClick={() => setProfile({ color: '' })} />
        {COLORS.map((c) => <button key={c} type="button" data-you-color={c} aria-pressed={color.toUpperCase() === c} aria-label={c} style={{ background: c }} onClick={() => setProfile({ color: c })} />)}
        <input type="color" className={color && !COLORS.includes(color.toUpperCase()) ? 'is-hers' : 'is-any'} aria-label={t('youColorAny')} title={t('youColorAny')} value={color || '#888888'} onChange={(e) => setProfile({ color: e.target.value })} />
      </span></div>
      <div role="group" aria-label={t('youArt')}><span>{t('youArt')}</span><span className="wz-you-arts">{ARTS.map((a) => <button key={a} type="button" data-you-art={a} aria-pressed={art === a} onClick={() => setProfile({ art: a === own ? '' : a })}>{t(ART_WORD[a])}</button>)}</span></div>
    </div>
  );
}

function PagePick({ pages, t, words, onPick, onClose }: { pages: PageMark[]; t: T; words: (n: number) => string; onPick: (id: string) => void; onClose: () => void }) {
  const [want, setWant] = useState(''), first = useRef<HTMLInputElement>(null);
  useEffect(() => { first.current?.focus(); const esc = (e: KeyboardEvent): void => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }; document.addEventListener('keydown', esc, true); return () => document.removeEventListener('keydown', esc, true); }, [onClose]);
  const q = want.trim().toLowerCase(), shown = [...pages].reverse().filter((p) => !q || p.name.toLowerCase().includes(q)).slice(0, 80);
  return createPortal(
    <div className="wz-you-veil" onPointerDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="wz-you-pick" role="dialog" aria-modal="true" aria-label={t('youAddPage')}>
        <h2>{t('youAddPage')}</h2>
        <input ref={first} value={want} onChange={(e) => setWant(e.target.value)} placeholder={t('youFindPage')} aria-label={t('youFindPage')} />
        <div className="wz-you-pick-list">{shown.map((p) => <button key={p.id} type="button" data-you-pick={p.id} onClick={() => onPick(p.id)}><b>{p.name}</b><span>{words(p.words)}</span></button>)}{!shown.length && <p>{t('youNoPage')}</p>}</div>
      </div>
    </div>,
    document.body,
  );
}
void BLOCKS;
