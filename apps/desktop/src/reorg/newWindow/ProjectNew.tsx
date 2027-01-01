// NEW PROJECT, AS PICTURES (Fable, Jan 1, 2027; Nick, Dec 31, 5:41 pm: "preset lists ... are very sparse, text-heavy, uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding through what should feel like tools that guide you"). It was a small
// window of six doors, a second one of names, and Start. Now it stands in the gallery every preset stands in (EveryPreset.tsx, BoardNew.tsx): where she stands at the left; each Project as the Pages and Boards it makes, in the middle; the one she points at large at the
// right, every piece with its name, a field for what she calls it, and the one question two of them ask. A press makes it. "Not Sure?" is the Guide it was before (GuidePanel.tsx). What is made is projectGuideActs.ts's, as it was. Nothing here is saved, and no AI.
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { nameRead } from '../../store/plainQuotes';
import { NamedPieces, ProjectPicture, typePieces, type Pieces } from '../../components/ProjectPieces';
import { allProjectTypes, type ProjectType } from '../projects/projectTypes';
import { planAnswers } from '../projects/projectGuide';
import { PLAN_PRESETS } from '../backMenu/planPresets';
import { readTicksNow } from '../doors/doorMemory';
import '../projects/projectTypesGate';
import { useAim } from './aim';
import '../../styles/69-new-window.css';
import '../../styles/80-preset-gallery.css';
import '../../styles/85-project-gallery.css';

/** The gallery's parts, each named for where she stands. A type none of them names stands in the last, so none can be lost. */
const PARTS: readonly { id: string; word: DeskTermId; line: DeskTermId; of: readonly string[] }[] = [
  { id: 'story', word: 'pnStory', line: 'pnStoryLine', of: ['novel', 'memoir', 'serial', 'book-series', 'nonfiction-book', 'picture-book'] },
  { id: 'screen', word: 'pnScreen', line: 'pnScreenLine', of: ['screenplay', 'tv-series', 'show'] },
  { id: 'world', word: 'needWorld', line: 'pnWorldLine', of: ['worldbuilding', 'tabletop-campaign', 'game'] },
  { id: 'find', word: 'pnFind', line: 'pnFindLine', of: ['research', 'term-paper', 'research-paper', 'thesis', 'investigation'] },
  { id: 'often', word: 'pnOften', line: 'pnOftenLine', of: ['blog', 'column', 'newsletter'] },
  { id: 'gather', word: 'pnGather', line: 'pnGatherLine', of: ['poetry-collection', 'story-collection', 'essay-collection', 'art-collection'] },
  { id: 'school', word: 'pnSchool', line: 'pnSchoolLine', of: ['class-assignments', 'course-i-teach'] },
  { id: 'work', word: 'pnWork', line: 'pnWorkLine', of: ['grant', 'business-proposal', 'book-proposal', 'job-search', 'work-project', 'product-launch'] },
];

export interface ProjectNewProps {
  onStart: (typeId: string, structure: string | null, pilot: string | null, name: string) => void;
  onEmpty: (name: string) => void;
  /** Not Sure?: the three questions */ onGuide: () => void;
  onClose: () => void;
  /** her own Project presets, where there are any to open */ mine?: { count: number; open: () => void };
}

export function ProjectNew({ onStart, onEmpty, onGuide, onClose, mine }: ProjectNewProps) {
  const { t } = useDeskLexicon();
  const root = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null);
  const types = useMemo(() => allProjectTypes(), []);
  const pieces = useRef(new Map<string, Pieces>()), plan = readTicksNow().plan;
  const of = (x: ProjectType): Pieces => { const had = pieces.current.get(x.id); if (had) return had; const made = typePieces(x, t, plan); pieces.current.set(x.id, made); return made; };
  const parts = useMemo(() => {
    const named = new Set(PARTS.flatMap((p) => p.of)), rest = types.filter((x) => !named.has(x.id));
    return PARTS.map((p, i) => ({ p, rows: [...p.of.flatMap((id) => types.filter((x) => x.id === id)), ...(i === PARTS.length - 1 ? rest : [])] })).filter((x) => x.rows.length);
  }, [types]);
  // the one she points at stands at the right; the one she presses stays there, and a second press on it is Start
  const [query, setQuery] = useState(''), [seen, setSeen] = useState<string | null>(null), [picked, setPicked] = useState<string | null>(null), [part, setPart] = useState(parts[0]?.p.id), [name, setName] = useState('');
  const [answer, setAnswer] = useState<Readonly<Record<string, string>>>({});
  const aim = useAim<string>((id) => { if (!picked) setSeen(id); });
  const q = nameRead(query).trim();
  const found = q ? types.filter((x) => { const made = of(x); return [t(x.word), t(x.why), ...made.pages.map((y) => y.name), ...made.boards.map((y) => y.name)].some((w) => nameRead(w).includes(q)); }).sort((a, b) => Number(nameRead(t(b.word)).includes(q)) - Number(nameRead(t(a.word)).includes(q))) : [];
  const shown = (q ? found : types).find((x) => x.id === (picked ?? seen)) ?? (q ? found[0] : parts[0]?.rows[0]);

  // the search takes the keyboard, Tab stays inside, Esc shuts it, and what opened it has the focus again
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    root.current?.querySelector<HTMLElement>('[data-new-search]')?.focus();
    return () => { if (was?.isConnected) was.focus?.(); };
  }, []);
  const onKey = (e: ReactKeyboardEvent) => {
    e.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); onClose(); return; }
    if (e.key !== 'Tab' || !root.current) return;
    const all = [...root.current.querySelectorAll<HTMLElement>('button, input')].filter((x) => !(x as HTMLButtonElement).disabled && x.getClientRects().length), at = all.indexOf(document.activeElement as HTMLElement);
    if (at < 0 || (e.shiftKey ? at === 0 : at === all.length - 1)) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0]?.focus(); }
  };
  const goTo = (id: string) => { setPart(id); const el = list.current?.querySelector<HTMLElement>(`[data-need="${id}"]`); if (el && list.current) list.current.scrollTop = el.offsetTop - 22; const row = parts.find((x) => x.p.id === id)?.rows[0]; if (row) { setPicked(null); setSeen(row.id); } };
  const onScroll = () => { const box = list.current; if (!box) return; const top = box.scrollTop + 60; let now = parts[0]?.p.id; box.querySelectorAll<HTMLElement>('[data-need]').forEach((el) => { if (el.offsetTop <= top) now = el.dataset.need!; }); if (box.scrollTop + box.clientHeight >= box.scrollHeight - 4) now = parts[parts.length - 1]?.p.id; setPart(now); };

  const asks = (x: ProjectType) => planAnswers(x.id), chosen = (x: ProjectType) => { const a = asks(x); return a && (a.answers.find((y) => y.id === answer[x.id]) ?? a.answers.find((y) => y.id === a.first) ?? a.answers[0]); };
  const planName = (id: string | null): string => { const p = id && plan ? PLAN_PRESETS.find((y) => y.id === id) : undefined; return p ? t(p.name) : ''; };   // the Plan an answer begins with
  const start = (x: ProjectType) => { const a = chosen(x); onStart(x.id, a?.structure ?? null, a?.pilot ?? null, name); };
  const tile = (x: ProjectType) => (
    <li key={x.id} className="wz-pg-cell">
      <button type="button" className="wz-pg-tile" data-new-project={x.id} data-shown={shown?.id === x.id ? '' : undefined} aria-pressed={picked === x.id} onPointerEnter={(e) => aim.enter(e, x.id)} onPointerLeave={aim.leave} onFocus={() => { if (!picked) setSeen(x.id); }} onClick={() => { if (picked === x.id) { start(x); return; } setPicked(x.id); const own = parts.find((p) => p.rows.includes(x)); if (own && !q) setPart(own.p.id); }}>
        <ProjectPicture of={of(x)} /><b>{t(x.word)}</b><span>{t(x.why)}</span>
      </button>
    </li>
  );
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => t(n === 1 ? one : many).replace('{n}', String(n));
  const look = shown ? of(shown) : null, ask = shown ? asks(shown) : null;

  return createPortal(
    <div className="wz-new-over" onPointerDown={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }} onMouseDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
      <div ref={root} className="wz-new" role="dialog" aria-modal="true" aria-label={t('guideProjHead')} data-new-window="" data-view="every" data-project-new="" onKeyDown={onKey}>
        <div className="wz-new-head">
          <h2>{t('guideProjHead')}</h2>
          <button type="button" className="wz-new-every-btn wz-np-empty" data-project-empty="" title={t('guideProjEmptyLine')} onClick={() => onEmpty(name)}>{t('guideProjEmpty')}</button>
          <button type="button" className="wz-new-every-btn" data-project-guide="" onClick={onGuide}>{t('nwNotSure')}</button>
          <button type="button" className="wz-new-x" aria-label={t('nwClose')} title={t('nwClose')} data-new-close="" onClick={onClose}>×</button>
        </div>
        <div className="wz-pg" onPointerMove={aim.onMove}>
          <nav className="wz-pg-needs" aria-label={t('guideProjHead')}>
            <input type="search" className="wz-new-search" data-new-search="" value={query} placeholder={t('pnSearch')} aria-label={t('pnSearch')} onChange={(e) => { setQuery(e.target.value); setSeen(null); setPicked(null); if (list.current) list.current.scrollTop = 0; }} />
            {!q && parts.map(({ p }) => <button key={p.id} type="button" className="wz-pg-need" data-need-door={p.id} aria-current={part === p.id ? 'true' : undefined} onClick={() => goTo(p.id)}><b>{t(p.word)}</b><span>{t(p.line)}</span></button>)}
            {!q && mine && mine.count > 0 && <div className="wz-pg-mine"><button type="button" className="wz-new-link" data-new-mine="" onClick={mine.open}>{t('myPresets')}<span> {mine.count}</span></button></div>}
          </nav>
          <div ref={list} className="wz-pg-list" data-new-found="" onScroll={q ? undefined : onScroll}>
            {q ? <section><ul className="wz-pg-tiles">{found.map(tile)}</ul>{!found.length && <p className="wz-new-none">{t('nwNothing')}</p>}</section>
              : parts.map(({ p, rows }) => <section key={p.id} data-need={p.id}><h3>{t(p.word)}</h3><ul className="wz-pg-tiles">{rows.map(tile)}</ul></section>)}
          </div>
          {shown && look && (
            <aside className="wz-pg-look wz-np-look" data-project-look={shown.id} aria-live="polite">
              <h3>{t(shown.word)}</h3>
              <p>{t(shown.why)}</p>
              <NamedPieces of={look} pages={count(look.pages.length, 'olPageOne', 'olPageMany')} boards={count(look.boards.length, 'olBoardOne', 'olBoardMany')} say={t} />
              {ask && (
                <div className="wz-np-ask" role="radiogroup" aria-label={t(ask.word)} data-project-ask="">
                  <h4>{t(ask.word)}</h4>
                  {ask.answers.map((a) => <button key={a.id} type="button" role="radio" aria-checked={chosen(shown)?.id === a.id} data-project-answer={a.id} onClick={() => { setPicked(shown.id); setAnswer((was) => ({ ...was, [shown.id]: a.id })); }}><span>{t(a.word)}{planName(a.structure) && <i>{planName(a.structure)}</i>}</span></button>)}
                </div>
              )}
              <div className="wz-np-foot">
                <label><span>{t('pnName')}</span><input type="text" data-project-name="" value={name} maxLength={120} placeholder={t(shown.word)} autoComplete="off" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); start(shown); } }} /></label>
                <button type="button" className="wz-pg-start" data-preset-start="" data-project-start="" onClick={() => start(shown)}>{t('needGo')}</button>
              </div>
            </aside>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}
