import { useEffect, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { CategoryId, CascadeContext } from '../../components/cascade/shared';
import { openTrashBoard } from '../../components/cascade/shared';
import { PlanPanel } from '../../components/cascade/PlanPanel';
import { AddToSheet } from '../../components/AddToSheet';
import { useTheme } from '../../store/theme';
import { useLexicon } from '../../store/themeLexicon';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { getJournalEntries, getJournalEntry, getSystemKind, isPairedPlanBoard, peekJournalEntries, subscribe } from '../../store/persistence';
import { firstLine } from '../../store/entryText';
import { wordsInTotal } from '../../store/wordsInTotal';
import { sectionScenes } from '../../store/scriptScenes';
import { holdsSheets } from '../../store/inkSheet';
import type { ContextMenuItem } from '../../store/contextMenu';
import type { JournalEntry } from '../../types';
import { allDocRows, listOf, railProjects, unfiledMembers, type RailDoc, type RailProject } from '../railData';
import { partsOfDoc } from '../parts';
import { menuTypeOf } from '../docSettings';
import { isPinned, togglePin } from '../railMemory';
import { togglePinSaved } from '../railSaved';
import { usePinnedHere } from '../pins';
import { RailBox } from '../RailBox';
import { useWhereSheIs } from '../ReorgRail';
import { useReorgPiece } from '../themeGate';
import { openExportWindow } from '../exportDoor';
import { openRoom, useRoomOn } from '../room/roomDoor';
import { askNew } from '../newWindow/newAsk';
import { openFind } from '../find/FindOrDo';
import { findInWork } from '../find/findWork';
import { wantCard } from '../cardJump';
import { ContinueGuide } from './ContinueGuide';
import { ProjectsPanel } from './ProjectsPanel';
import { RowMenu, RowTag } from './RowMenu';
import { MoreMenu } from './MoreMenu';

// ONE LIST (FIX; the menu review's piece E; Fable's build brief and 1:43 am note, Dec 25): Projects, Pages, Boards, Shelf and Trash on the rail open one panel, 560 wide, at their own tab; the tab and the
// rail's light are one thing. Find and + New on top. PAGES: this Project first and open, its Pages by name with their kind's icon, words and when, Sections folded inside; then the other Projects, folded;
// then what is in no Project. The other tabs hold what their pop-outs held (nothing is lost): a row's pin, room, Move, Copy, Export and Take Out stand in its ⋯. Nothing new is kept: what is open, the sort
// and the typed letters live while the list does. Nomad waits and keeps its own pop-outs (rule 8).
export type OneTab = 'projects' | 'pages' | 'boards' | 'shelf' | 'trash';
const CATEGORY: Record<OneTab, CategoryId> = { projects: 'reorg-projects', pages: 'reorg-docs', boards: 'plan', shelf: 'reorg-unfiled', trash: 'trash' };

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
  work: 'M4 8h16v11H4zM9 8V5h6v3M4 13h16',
  section: 'M5 5h14v4H5zM5 10h14v4H5zM5 15h14v4H5z',
  board: 'M4 4h6v6H4zM14 14h6v6h-6zM10 7h4v7',
  person: 'M12 4a4 4 0 1 0 0 8a4 4 0 0 0 0-8M4 20c1-4 4-6 8-6s7 2 8 6',
};
type Icon = keyof typeof ICON;
const KIND_WORD: Record<string, DeskTermId> = { story: 'doorStory', script: 'doorScript', paper: 'doorPaper', work: 'doorWork', poem: 'nwPoem' };
type Sort = 'changed' | 'name' | 'words';
const SORT_WORD: Record<Sort, DeskTermId> = { changed: 'olSortChanged', name: 'olSortName', words: 'olSortWords' };

const fill = (s: string, map: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (all, k) => (k in map ? String(map[k]) : all));
const num = (n: number): string => n.toLocaleString('en-US');
const newest = (a: JournalEntry, b: JournalEntry): number => b.updatedAt.localeCompare(a.updatedAt) || a.id.localeCompare(b.id);
const live = (e: JournalEntry): boolean => !e.deletedAt && !e.purgedAt && !getSystemKind(e);

export function OneList({ ctx, at, old }: { ctx: CascadeContext; at: OneTab; old: ReactNode }) {
  const theme = useTheme();
  if (theme === 'nomad') return <>{old}</>;
  return <OneListBody ctx={ctx} at={at} />;
}

function OneListBody({ ctx, at }: { ctx: CascadeContext; at: OneTab }) {
  const lex = useLexicon();
  const { t } = useDeskLexicon();
  const theme = useTheme();
  const canExport = useReorgPiece('uplink');   // where a theme has the Export window
  const roomOn = useRoomOn();
  const here = useWhereSheIs(ctx.subject.entry);
  const { pathname } = useLocation();
  const currentId = ctx.subject.entry.id;
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('changed');
  const [openProject, setOpenProject] = useState<string | null | undefined>(undefined);
  const [openDoc, setOpenDoc] = useState<Record<string, boolean>>({});
  const [newTick, setNewTick] = useState(0);
  const [filing, setFiling] = useState<string | null>(null);
  const [, bump] = useState(0);
  // an act in a row's menu (Trash, Move, a pin, a colour) shows at once
  useEffect(() => subscribe(() => bump((n) => n + 1)), []);

  const projects = railProjects(lex.t('journal'));
  const project = projects.find((p) => p.id === here);
  const others = projects.filter((p) => p.id !== here);
  const unfiled = unfiledMembers().slice().sort(newest);
  const unfiledPages = unfiled.filter((e) => e.pageType !== 'board');
  const unfiledBoards = unfiled.filter((e) => e.pageType === 'board');
  const openFold = openProject === undefined ? (project ? null : 'none') : openProject;

  const go = (e: JournalEntry) => ctx.travelFromCascade(e);
  const countOf = (n: number, term: 'page' | 'board'): string => `${num(n)} ${n === 1 ? lex.t(term) : lex.tMany(term)}`;
  const wordsStr = (n: number): string => fill(t(n === 1 ? 'reorgWordsOne' : 'reorgWordsMany'), { n: num(n) });
  const when = (iso: string): string => {
    const d = new Date(iso), now = new Date(), days = Math.round((new Date(now.toDateString()).getTime() - new Date(d.toDateString()).getTime()) / 86400000);
    if (now.getTime() - d.getTime() < 120000) return t('olJustNow');
    if (days <= 0) return t('olToday');
    if (days === 1) return t('olYesterday');
    return days < 7 ? d.toLocaleDateString('en-US', { weekday: 'long' }) : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };
  const titleOf = (e: JournalEntry): string => {
    if (e.text.trim()) return firstLine(e.text).slice(0, 80);
    if (e.pageSettings?.name?.trim()) return e.pageSettings.name.trim();
    if (e.pageType === 'board') return t('reorgUntitledBoard');
    return (e.strokes?.length ?? 0) > 0 ? t('reorgSketch') : t('reorgUntitled');
  };

  // ---- a Page (a Doc): its kind, its words, when, its Sections folded inside ----
  const docName = (d: RailDoc): string => (d.set ? d.set.title : titleOf(d.parts[0]));
  const kindOfDoc = (d: RailDoc): string => (d.parts[0].pageType === 'script' ? 'script' : menuTypeOf(d.parts[0].id) ?? '');
  const wordsOfDoc = (d: RailDoc): number => d.parts.reduce((n, p) => n + wordsInTotal(p), 0);
  const changedOf = (d: RailDoc): string => d.parts.map((p) => p.updatedAt).sort().pop() as string;
  const metaOf = (d: RailDoc): string => {
    const kind = kindOfDoc(d), word = KIND_WORD[kind] ? t(KIND_WORD[kind]) : lex.t('page');
    if (kind === 'script') {
      const scenes = d.parts.reduce((n, p) => n + sectionScenes(p.id).length, 0);
      return scenes ? `${word}, ${fill(t(scenes === 1 ? 'olSceneOne' : 'olSceneMany'), { n: num(scenes) })}, ${when(changedOf(d))}` : word;
    }
    const words = wordsOfDoc(d);
    return words ? `${word}, ${wordsStr(words)}, ${when(changedOf(d))}` : word;
  };
  const sorted = (docs: RailDoc[]): RailDoc[] => {
    const by = docs.slice().sort((a, b) => changedOf(b).localeCompare(changedOf(a)) || a.parts[0].id.localeCompare(b.parts[0].id));
    if (sort === 'name') return by.sort((a, b) => docName(a).localeCompare(docName(b), undefined, { numeric: true, sensitivity: 'base' }));
    if (sort === 'words') return by.sort((a, b) => wordsOfDoc(b) - wordsOfDoc(a));
    return by;
  };
  const exportLine = (e: JournalEntry): ContextMenuItem[] => (canExport && (e.pageType !== 'board' || holdsSheets(e)) ? [{ label: t('exportTitle'), onSelect: () => openExportWindow(e.id) }] : []);
  const pageMenu = (e: JournalEntry, name: string) => <RowMenu entry={e} name={name} open={() => go(e)} acts={{ here }} extra={() => exportLine(e)} />;
  const docRows = (docs: RailDoc[]): ReactNode[] => sorted(docs).flatMap((d) => {
    const key = d.set?.id ?? d.parts[0].id;
    const mine = d.parts.find((p) => p.id === currentId);
    const lead = mine ?? d.parts.slice().sort(newest)[0];
    const many = d.parts.length > 1;
    const open = many && (openDoc[key] ?? !!mine);
    const kind = kindOfDoc(d);
    const name = docName(d);
    const row = (
      <Row key={key} icon={(kind in ICON ? kind : 'pages') as Icon} name={name} meta={metaOf(d)} current={!!mine} open={many ? open : undefined}
        entryId={many ? undefined : d.parts[0].id} docId={key} onPress={() => (many ? setOpenDoc((m) => ({ ...m, [key]: !open })) : go(d.parts[0]))} menu={pageMenu(lead, name)} />
    );
    if (!open || !d.set) return [row];
    return [row, ...partsOfDoc(d.set.id).map((s) => {
      const e = d.parts.find((p) => p.id === s.id);
      if (!e) return null;
      return (
        <Row key={s.id} deep icon="section" name={s.name} right={s.words ? wordsStr(s.words) : t('olNotBegun')} current={s.id === currentId} entryId={s.id} onPress={() => go(e)}
          menu={<SectionMenu entry={e} name={s.name} open={() => go(e)} extra={exportLine(e)} />} />
      );
    })];
  });

  // ---- a Board, and anything that is in no Project ----
  const boardsOf = (id: string): JournalEntry[] => { const l = listOf(id); return [...l.docs.flatMap((d) => d.boards), ...l.boards.map((b) => b.board)].sort(newest); };
  const entryRow = (e: JournalEntry) => {
    const name = titleOf(e), board = e.pageType === 'board', words = board ? 0 : wordsInTotal(e);
    return (
      <Row key={e.id} icon={board ? 'board' : 'pages'} name={name} tag={<RowTag entry={e} />} entryId={e.id} current={e.id === currentId} onPress={() => go(e)}
        meta={board ? `${lex.t('board')}, ${when(e.updatedAt)}` : words ? `${wordsStr(words)}, ${when(e.updatedAt)}` : lex.t('page')}
        menu={<RowMenu entry={e} name={name} open={() => go(e)} file={() => setFiling(e.id)} extra={() => exportLine(e)} />} />
    );
  };

  // ---- the Projects she has ----
  const pickProject = (id: string) => { setOpenProject(id === here ? null : id); ctx.openCategory?.('reorg-docs'); };
  const projectItems = (p: RailProject, sorts: boolean) => (): ContextMenuItem[] => [
    { label: t(isPinned(p.id) ? 'rowActUnpin' : 'rowActPin'), onSelect: () => { togglePin(p.id); bump((n) => n + 1); } },
    ...(roomOn && p.drawer ? [{ label: fill(t('reorgRoomOpen'), { name: p.name }), onSelect: () => { ctx.closeCascade(); openRoom(p.id, pathname); } }] : []),
    ...(sorts ? [null, ...(['changed', 'name', 'words'] as Sort[]).filter((s) => s !== sort).map((s): ContextMenuItem => ({ label: t(SORT_WORD[s]), onSelect: () => setSort(s) }))] : []),
  ];
  const head = (sorts: boolean) => (project ? (
    <div className="wz-one-project" data-reorg-project={project.id}>
      <RailBox id={project.id} name={project.name} size="row" />
      <span className="wz-one-text"><span className="wz-one-name">{project.name}</span><span className="wz-one-meta">{t('olOpenNow')}</span></span>
      <MoreMenu id={project.id} name={project.name} items={projectItems(project, sorts)} row=".wz-one-project" />
    </div>
  ) : null);
  const fold = (id: string, name: string, right: string, body: () => ReactNode, p?: RailProject) => (
    <li key={id} className="wz-one-fold" data-fold={id} data-reorg-project={p ? p.id : undefined}>
      <div className="wz-one-fold-head">
        <button type="button" className="wz-one-open" aria-expanded={openFold === id} onClick={() => setOpenProject(openFold === id ? null : id)}>
          <span className="wz-one-name">{name}</span><span className="wz-one-right">{right}</span><span className="wz-one-chev" aria-hidden="true">{openFold === id ? '⌄' : '›'}</span>
        </button>
        {p ? <MoreMenu id={p.id} name={p.name} items={projectItems(p, false)} row=".wz-one-fold-head" /> : null}
      </div>
      {openFold === id ? <ul className="wz-one-rows wz-reorg-rows">{body()}</ul> : null}
    </li>
  );
  // a Project's count in its own words: "12 poems" where every Page there is one, else Pages
  const countLine = (p: RailProject): string => {
    const docs = listOf(p.id).docs, kinds = new Set(docs.map(kindOfDoc));
    const one = docs.length > 0 && kinds.size === 1 ? [...kinds][0] : '';
    if (one === 'poem') return fill(t(docs.length === 1 ? 'olPoemOne' : 'olPoemMany'), { n: num(docs.length) });
    if (one === 'script') return fill(t(docs.length === 1 ? 'olScriptOne' : 'olScriptMany'), { n: num(docs.length) });
    return countOf(docs.length, 'page');
  };

  // ---- Find: by name, as she types ----
  const word = q.trim().toLowerCase();
  const has = (s: string) => s.toLowerCase().includes(word);
  const results = (): ReactNode[] => {
    const rows: ReactNode[] = [];
    projects.filter((p) => has(p.name)).slice(0, 6).forEach((p) => rows.push(<Row key={`j${p.id}`} icon="projects" name={p.name} meta={countLine(p)} onPress={() => { setQ(''); pickProject(p.id); }} />));
    let pages = 0;
    for (const d of allDocRows()) {
      if (pages >= 12) break;
      const whole: RailDoc = { set: d.set, parts: d.parts, boards: [] };
      if (has(docName(whole))) { rows.push(<Row key={`d${d.lead.id}`} icon="pages" name={docName(whole)} meta={metaOf(whole)} entryId={d.lead.id} onPress={() => go(d.lead)} />); pages += 1; }
      if (!d.set || d.parts.length < 2) continue;
      for (const s of partsOfDoc(d.set.id)) {
        const e = d.parts.find((p) => p.id === s.id);
        if (pages < 12 && e && has(s.name)) { rows.push(<Row key={`s${s.id}`} icon="section" name={s.name} meta={docName(whole)} entryId={s.id} onPress={() => go(e)} />); pages += 1; }
      }
    }
    getJournalEntries().filter((e) => live(e) && e.pageType === 'board' && !isPairedPlanBoard(e.id) && has(titleOf(e))).sort(newest).slice(0, 8)
      .forEach((e) => rows.push(<Row key={`b${e.id}`} icon="board" name={titleOf(e)} meta={`${lex.t('board')}, ${when(e.updatedAt)}`} entryId={e.id} onPress={() => go(e)} />));
    findInWork(q).filter((f) => f.kind === 'person').forEach((f) => rows.push(
      <Row key={f.key} icon="person" name={f.text} meta={f.where} onPress={() => { const e = getJournalEntry(f.entryId); if (!e) return; if (f.boxId) wantCard(f.entryId, f.boxId); go(e); }} />));
    return rows;
  };
  const onFindKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'Enter') { ev.preventDefault(); (ev.currentTarget.closest('.wz-onelist')?.querySelector('.wz-one-found .wz-one-open') as HTMLButtonElement | null)?.click(); }
    else if (ev.key === 'Escape' && q) { ev.preventDefault(); ev.stopPropagation(); ev.nativeEvent.stopImmediatePropagation(); setQ(''); }
  };

  const trashed = at === 'trash' ? (peekJournalEntries() as JournalEntry[]).filter((e) => e.deletedAt && !e.purgedAt && !getSystemKind(e)).sort((a, b) => (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')) : [];
  const toTrash = () => openTrashBoard(ctx.navigate);
  const TABS: Array<[OneTab, string]> = [['projects', lex.tMany('drawer')], ['pages', lex.tMany('page')], ['boards', t('stripPlan')], ['shelf', t('reorgUnfiled')], ['trash', t('drawerPlaceTrash')]];
  const find = fill(t('olFind'), { page: lex.t('page'), board: lex.t('board') });

  return (
    <div className={`wz-cascade-panel-body wz-onelist${at === 'pages' ? ' wz-reorg-docs' : ''}`} data-onelist={at} data-theme-list={theme}>
      <div className="wz-one-top">
        <label className="wz-one-find"><Mark d={ICON.find} /><input type="search" value={q} placeholder={`${find}…`} aria-label={find} data-one-find="" onChange={(e) => setQ(e.target.value)} onKeyDown={onFindKey} /></label>
        {at === 'projects'
          ? <button type="button" className="wz-one-new" data-new="project" onClick={() => setNewTick((n) => n + 1)}><span aria-hidden="true">+</span> {t('nwNew')}</button>
          : <button type="button" className="wz-one-new" data-new="window" onClick={() => askNew()}><span aria-hidden="true">+</span> {t('nwNew')}</button>}
      </div>
      <div className="wz-one-tabs" role="tablist">
        {TABS.map(([id, label]) => (
          <button key={id} type="button" role="tab" aria-selected={at === id} aria-label={label} title={label} data-tab={id} onClick={() => { setQ(''); ctx.openCategory?.(CATEGORY[id]); }}>
            <Mark d={ICON[id]} />{id === 'trash' ? null : <span>{label}</span>}
          </button>
        ))}
      </div>
      {word ? (
        <ul className="wz-one-rows wz-one-found" data-one-found="">
          {results()}
          <li className="wz-one-row"><button type="button" className="wz-one-open wz-one-words" data-look-words="" onClick={() => openFind(q.trim())}><span className="wz-one-name">{t('olLookWords')}</span><span className="wz-one-chev" aria-hidden="true">›</span></button></li>
        </ul>
      ) : at === 'pages' ? (
        <>
          <ContinueGuide closeCascade={ctx.closeCascade} />
          {head(true)}
          {project ? <ul className="wz-one-rows wz-reorg-rows" data-this-project="">{docRows(listOf(project.id).docs)}</ul> : null}
          <ul className="wz-one-folds">
            {others.map((p) => fold(p.id, p.name, countLine(p), () => docRows(listOf(p.id).docs), p))}
            {unfiledPages.length > 0 && fold('none', fill(t('olNotIn'), { project: lex.t('drawer') }), fill(t('olOnShelf'), { pages: countOf(unfiledPages.length, 'page'), shelf: t('reorgUnfiled') }), () => unfiledPages.map(entryRow))}
          </ul>
        </>
      ) : at === 'projects' ? (
        <div className="wz-one-held"><ProjectsPanel {...ctx} inList newTick={newTick} onPick={pickProject} /></div>
      ) : at === 'boards' ? (
        <>
          {head(false)}
          <div className="wz-one-held"><PlanPanel {...ctx} inList /></div>
          <ul className="wz-one-folds">
            {others.filter((p) => boardsOf(p.id).length).map((p) => fold(p.id, p.name, countOf(boardsOf(p.id).length, 'board'), () => boardsOf(p.id).map(entryRow), p))}
            {project && unfiledBoards.length > 0 && fold('none', fill(t('olNotIn'), { project: lex.t('drawer') }), countOf(unfiledBoards.length, 'board'), () => unfiledBoards.map(entryRow))}
          </ul>
        </>
      ) : at === 'shelf' ? (
        <section className="wz-one-held wz-reorg-unfiled" data-reorg-group="unfiled">
          <ul className="wz-one-rows wz-reorg-rows">{unfiled.map(entryRow)}</ul>
        </section>
      ) : (
        <>
          <button type="button" className="wz-cascade-action wz-one-trashdoor" data-open-trash="" onClick={toTrash}>{t('cascadeTrashOpen')} →</button>
          <ul className="wz-one-rows">
            {trashed.map((e) => (
              <Row key={e.id} icon={e.pageType === 'board' ? 'board' : 'pages'} name={titleOf(e)} meta={fill(t('olInTrash'), { when: when(e.deletedAt ?? e.updatedAt) })} onPress={toTrash}
                menu={<MoreMenu id={e.id} name={titleOf(e)} items={() => [{ label: t('cascadeTrashOpen'), onSelect: toTrash }]} />} />
            ))}
          </ul>
        </>
      )}
      {filing && <AddToSheet sourceIds={[filing]} onClose={() => setFiling(null)} onDone={() => { setFiling(null); bump((n) => n + 1); }} />}
    </div>
  );
}

function Row({ icon, name, meta, right, tag, open, onPress, deep, current, entryId, docId, menu }: {
  icon: Icon; name: string; meta?: string; right?: string; tag?: ReactNode; open?: boolean; onPress: () => void; deep?: boolean; current?: boolean; entryId?: string; docId?: string; menu?: ReactNode;
}) {
  return (
    <li className="wz-one-row wz-reorg-list-row" data-deep={deep ? '' : undefined} data-current={current ? '' : undefined} data-entry-id={entryId} data-doc-row={docId} aria-current={current ? 'page' : undefined}>
      <button type="button" className="wz-one-open wz-reorg-list-open" aria-expanded={open} onClick={onPress}>
        <span className="wz-one-icon"><Mark d={ICON[icon]} /></span>
        <span className="wz-one-text"><span className="wz-one-name">{tag}<span className="wz-reorg-list-title">{name}</span></span>{meta ? <span className="wz-one-meta wz-reorg-row-meta">{meta}</span> : null}</span>
        {right ? <span className="wz-one-right">{right}</span> : null}
        {open !== undefined ? <span className="wz-one-chev" aria-hidden="true">{open ? '⌄' : '›'}</span> : null}
      </button>
      {menu}
    </li>
  );
}

// A Section's own ⋯: open and pin (its Move, Trash and the rest stand on the Page's row above and in the Sections list on the Page)
function SectionMenu({ entry, name, open, extra }: { entry: JournalEntry; name: string; open: () => void; extra: ContextMenuItem[] }) {
  const { t } = useDeskLexicon();
  const pinned = usePinnedHere(entry.id);
  return <MoreMenu id={entry.id} name={name} items={() => [{ label: t('rowActOpen'), onSelect: open }, { label: t(pinned ? 'rowActUnpin' : 'rowActPin'), onSelect: () => togglePinSaved(entry.id, 'page') }, ...extra]} />;
}
