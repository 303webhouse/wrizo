import { useState, type ReactNode } from 'react';
import type { CascadeContext } from '../../components/cascade/shared';
import { useTheme } from '../../store/theme';
import { useLexicon } from '../../store/themeLexicon';
import { peekJournalEntries } from '../../store/persistence';
import { firstLine } from '../../store/entryText';
import { wordCount } from '../../store/wordCount';
import { routeForEntry } from '../../store/routeForEntry';
import type { JournalEntry } from '../../types';
import { listOf, railProjects, unfiledMembers, NOTEBOOK, type RailDoc } from '../railData';
import { partsOfDoc } from '../parts';
import { menuTypeOf } from '../docSettings';
import { RailBox } from '../RailBox';
import { useWhereSheIs } from '../ReorgRail';

// ONE LIST (FIX; the menu review's piece E; Fable's build brief, Dec 25): Projects, Pages, Boards, Shelf and Trash on the rail open one panel, 560 wide, at their own tab. Search and + New on top. This Project first
// and open, its Pages by name with their kind's icon, words and when, Sections folded inside; then the other Projects, folded; then what is in no Project.
// FIRST PICTURES ONLY, behind ?onelist=1 (this device): the old panels stand everywhere else until Fable has looked. Nothing here writes.
export type OneTab = 'projects' | 'pages' | 'boards' | 'shelf' | 'trash';
const KEY = 'wrizo-onelist';
if (typeof window !== 'undefined') { const q = new URLSearchParams(window.location.search).get('onelist'); if (q !== null) { try { localStorage.setItem(KEY, q); } catch { /* blocked */ } } }
export const oneListOn = (): boolean => { try { return localStorage.getItem(KEY) === '1'; } catch { return false; } };

const P = { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.7, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const, 'aria-hidden': true };
const Mark = ({ d }: { d: string }) => <svg {...P}><path d={d} /></svg>;
const ICON = {
  find: 'M11 4a7 7 0 1 0 0 14a7 7 0 0 0 0-14M16 16l4 4',
  projects: 'M4 6h11v11H4zM9 6V4h11v11h-5',
  pages: 'M6 3h8l4 4v14H6zM14 3v4h4',
  boards: 'M4 4h6v6H4zM14 4h6v6h-6zM9 15h6v5H9zM7 10v3h10v-3',
  shelf: 'M4 5h16l1 9v5H3v-5zM3 14h5l1 2h6l1-2h5',
  trash: 'M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13',
  story: 'M12 6c-2-2-5-2-8-1v13c3-1 6-1 8 1c2-2 5-2 8-1V5c-3-1-6-1-8 1zM12 6v13',
  paper: 'M2 9l10-5l10 5l-10 5zM6 11v5c3 3 9 3 12 0v-5',
  script: 'M4 9h16v10H4zM4 9l2-4l14 2M8 5l2 4M13 6l2 3',
  poem: 'M5 7h9M5 11h12M5 15h7M5 19h10',
  section: 'M5 5h14v4H5zM5 10h14v4H5zM5 15h14v4H5z',
  board: 'M4 4h6v6H4zM14 14h6v6h-6zM10 7h4v7',
};
const KIND: Record<string, string> = { story: 'Story', paper: 'Paper', script: 'Script', poem: 'Poem', work: 'Work' };

const when = (iso: string): string => {
  const d = new Date(iso), now = new Date(), days = Math.floor((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
  if (now.getTime() - d.getTime() < 120000) return 'just now';
  if (days <= 0) return 'today';
  if (days === 1) return 'yesterday';
  return days < 7 ? d.toLocaleDateString(undefined, { weekday: 'long' }) : d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};
const many = (n: number, one: string, more: string): string => `${n.toLocaleString()} ${n === 1 ? one : more}`;
const titleOf = (e: JournalEntry): string => (e.text.trim() ? firstLine(e.text).slice(0, 60) : e.pageSettings?.name?.trim() || (e.pageType === 'board' ? 'Untitled Board' : 'Untitled'));
const docName = (d: RailDoc): string => (d.set ? d.set.title : titleOf(d.parts[0]));
const kindOfDoc = (d: RailDoc): string => (d.parts[0].pageType === 'script' ? 'script' : menuTypeOf(d.parts[0].id) ?? '');
const wordsOfDoc = (d: RailDoc): number => d.parts.reduce((n, p) => n + wordCount(p.text), 0);
const changedOf = (d: RailDoc): string => d.parts.map((p) => p.updatedAt).sort().pop() as string;
const More = () => <span className="wz-one-more" aria-hidden="true">⋯</span>;

function Row({ icon, name, meta, right, open, onPress, deep, current, more }: { icon?: string; name: string; meta?: string; right?: string; open?: boolean; onPress: () => void; deep?: boolean; current?: boolean; more?: boolean }) {
  return (
    <li className="wz-one-row" data-deep={deep ? '' : undefined} data-current={current ? '' : undefined}>
      <button type="button" className="wz-one-open" onClick={onPress}>
        {icon ? <span className="wz-one-icon"><Mark d={icon} /></span> : null}
        <span className="wz-one-text"><span className="wz-one-name">{name}</span>{meta ? <span className="wz-one-meta">{meta}</span> : null}</span>
        {right ? <span className="wz-one-right">{right}</span> : null}
        {open !== undefined ? <span className="wz-one-chev" aria-hidden="true">{open ? '⌄' : '›'}</span> : null}
      </button>
      {more ? <More /> : null}
    </li>
  );
}

export function OneList({ ctx, at, old }: { ctx: CascadeContext; at: OneTab; old: ReactNode }) {
  const theme = useTheme();
  if (theme !== 'machina' || !oneListOn()) return <>{old}</>;
  return <OneListBody ctx={ctx} at={at} />;
}

function OneListBody({ ctx, at }: { ctx: CascadeContext; at: OneTab }) {
  const lex = useLexicon();
  const [tab, setTab] = useState<OneTab>(at);
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const [openProject, setOpenProject] = useState<string | null>(null);
  const here = useWhereSheIs(ctx.subject.entry);
  const projects = railProjects(lex.t('journal')).filter((p) => p.id !== NOTEBOOK);
  const go = (e: JournalEntry) => { ctx.closeCascade?.(); ctx.navigate(routeForEntry(e)); };
  const docRows = (id: string) => listOf(id).docs.slice().sort((a, b) => changedOf(b).localeCompare(changedOf(a))).flatMap((d) => {
    const key = d.set?.id ?? d.parts[0].id, mine = d.parts.some((p) => p.id === ctx.subject.entry.id), open = openDoc === key || (openDoc === null && mine && d.parts.length > 1), kind = kindOfDoc(d);
    const row = <Row key={key} icon={ICON[(kind in ICON ? kind : 'pages') as keyof typeof ICON]} name={docName(d)} meta={`${KIND[kind] ?? lex.t('page')}, ${many(wordsOfDoc(d), 'word', 'words')}, ${when(changedOf(d))}`}
      current={mine} open={d.parts.length > 1 ? open : undefined} more={d.parts.length === 1} onPress={() => (d.parts.length > 1 ? setOpenDoc(open ? '' : key) : go(d.parts[0]))} />;
    if (!open || !d.set) return [row];
    return [row, ...partsOfDoc(d.set.id).map((s) => <Row key={s.id} deep icon={ICON.section} name={s.name} right={s.words ? many(s.words, 'word', 'words') : 'Not begun'} current={s.id === ctx.subject.entry.id} onPress={() => go(d.parts.find((p) => p.id === s.id) ?? d.parts[0])} />)];
  });
  const boardsOf = (id: string): JournalEntry[] => { const l = listOf(id); return [...l.docs.flatMap((d) => d.boards), ...l.boards.map((b) => b.board)].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)); };
  const unfiled = unfiledMembers().slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  const project = projects.find((p) => p.id === here);
  const others = projects.filter((p) => p.id !== here);
  const head = project ? (
    <div className="wz-one-project">
      <RailBox id={project.id} name={project.name} size="row" />
      <span className="wz-one-text"><span className="wz-one-name">{project.name}</span><span className="wz-one-meta">Open now</span></span>
      <More />
    </div>
  ) : null;
  const fold = (id: string, name: string, right: string, body: () => ReactNode) => (
    <li key={id} className="wz-one-fold">
      <button type="button" className="wz-one-open" aria-expanded={openProject === id} onClick={() => setOpenProject(openProject === id ? null : id)}>
        <span className="wz-one-name">{name}</span><span className="wz-one-right">{right}</span><span className="wz-one-chev" aria-hidden="true">{openProject === id ? '⌄' : '›'}</span>
      </button>
      {openProject === id ? <ul className="wz-one-rows">{body()}</ul> : null}
    </li>
  );
  const boardRow = (b: JournalEntry) => <Row key={b.id} icon={ICON.board} name={titleOf(b)} meta={`Board, ${when(b.updatedAt)}`} current={b.id === ctx.subject.entry.id} more onPress={() => go(b)} />;
  const entryRow = (e: JournalEntry) => (e.pageType === 'board' ? boardRow(e) : <Row key={e.id} icon={ICON.pages} name={titleOf(e)} meta={`${many(wordCount(e.text), 'word', 'words')}, ${when(e.updatedAt)}`} current={e.id === ctx.subject.entry.id} more onPress={() => go(e)} />);
  const TABS: Array<[OneTab, string]> = [['projects', lex.tMany('drawer')], ['pages', lex.tMany('page')], ['boards', 'Boards'], ['shelf', 'Shelf'], ['trash', 'Trash']];
  return (
    <div className="wz-cascade-panel-body wz-onelist" data-onelist={tab}>
      <div className="wz-one-top">
        <label className="wz-one-find"><Mark d={ICON.find} /><input type="search" placeholder="Find a Page, a Board, a person..." aria-label="Find a Page, a Board, a person" /></label>
        <button type="button" className="wz-one-new" data-new="page">+ New</button>
      </div>
      <div className="wz-one-tabs" role="tablist">
        {TABS.map(([id, label]) => <button key={id} type="button" role="tab" aria-selected={tab === id} aria-label={label} title={label} data-tab={id} onClick={() => setTab(id)}><Mark d={ICON[id]} />{id === 'trash' ? null : <span>{label}</span>}</button>)}
      </div>
      {tab === 'pages' && <>
        {head}
        {project ? <ul className="wz-one-rows">{docRows(project.id)}</ul> : null}
        <ul className="wz-one-folds">
          {others.map((p) => fold(p.id, p.name, many(p.docs, lex.t('page'), lex.tMany('page')), () => docRows(p.id)))}
          {fold('none', 'Not in a Project', `${many(unfiled.filter((e) => e.pageType !== 'board').length, lex.t('page'), lex.tMany('page'))} on the Shelf`, () => unfiled.filter((e) => e.pageType !== 'board').map(entryRow))}
        </ul>
      </>}
      {tab === 'projects' && <ul className="wz-one-rows">{[...(project ? [project] : []), ...others].map((p) => <Row key={p.id} name={p.name} meta={p.id === here ? `Open now, ${many(p.docs, lex.t('page'), lex.tMany('page'))}` : many(p.docs, lex.t('page'), lex.tMany('page'))} current={p.id === here} more onPress={() => { setTab('pages'); setOpenProject(p.id === here ? null : p.id); }} />)}</ul>}
      {tab === 'boards' && <>
        {head}
        {project ? <ul className="wz-one-rows">{boardsOf(project.id).map(boardRow)}</ul> : null}
        <ul className="wz-one-folds">{others.filter((p) => boardsOf(p.id).length).map((p) => fold(p.id, p.name, many(boardsOf(p.id).length, 'Board', 'Boards'), () => boardsOf(p.id).map(boardRow)))}</ul>
      </>}
      {tab === 'shelf' && <ul className="wz-one-rows">{unfiled.map(entryRow)}</ul>}
      {tab === 'trash' && <ul className="wz-one-rows">{(peekJournalEntries() as JournalEntry[]).filter((e) => e.deletedAt && !e.purgedAt).sort((a, b) => (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')).map((e) => <Row key={e.id} icon={e.pageType === 'board' ? ICON.board : ICON.pages} name={titleOf(e)} meta={`In the Trash since ${when(e.deletedAt ?? e.updatedAt)}`} more onPress={() => {}} />)}</ul>}
    </div>
  );
}
