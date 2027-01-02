import { oldNomad } from '../../nomad/newLand';
import { useEffect, useState, useSyncExternalStore, type KeyboardEvent, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import type { CategoryId, CascadeContext } from '../../components/cascade/shared';
import { openTrashBoard } from '../../components/cascade/shared';
import { PlanPanel } from '../../components/cascade/PlanPanel';
import { useTheme } from '../../store/theme';
import { flushNow, getDeletedEntries, getJournalEntries, getJournalEntry, getSystemKind, projectGoneWith, renameDrawer, restoreWholeProject, subscribe, trashWholeProject } from '../../store/persistence';
import { requestDelete } from '../../store/deleteGate';
import { afterTrash, setPageTrashed } from '../../store/pageTrashed';
import { setsOfDrawer } from '../../store/place';
import { ProjectNameField } from './ProjectNameField';
import { restoreTogether } from '../../store/persistence/restore';
import { wordsInTotal } from '../../store/wordsInTotal';
import { goesOut } from '../../store/boardGoesOut';
import type { ContextMenuItem } from '../../store/contextMenu';
import type { JournalEntry } from '../../types';
import { isPlanBoard, PlanFlag } from '../../components/PlanFlag';
import { KindMark, listMarkOf } from '../boardKinds/kindParts';
import { allDocRows, listOf, plansOfPages, projectOfEntry, unfiledDocs, unfiledMembers, NOTEBOOK, type RailDoc, type RailProject } from '../railData';
import { partsOfDoc } from '../parts';
import { isPinned, togglePin } from '../railMemory';
import { togglePinSaved } from '../railSaved';
import { usePinnedHere } from '../pins';
import { RailBox } from '../RailBox';
import { useWhereSheIs } from '../ReorgRail';
import { useReorgPiece } from '../themeGate';
import { exportProject, openExportWindow } from '../exportDoor';
import { openRoom, useRoomOn } from '../room/roomDoor';
import { askNew } from '../newWindow/newAsk';
import { openFind } from '../find/findDoor';
import { findInWork } from '../find/findWork';
import { wantCard } from '../cardJump';
import { plansOn } from '../../store/plansGate';
import { SaveProjectPreset } from '../backMenu/saveProjectPresetLater';
import { BoxSettings } from './BoxSettings';
import { ContinueGuide } from './ContinueGuide';
import { liveBoxes } from '../../store/boxTombstones';
import { PinnedGroup } from './PinnedGroup';
import { ProjectsPanel } from './ProjectsPanel';
import { RowMenu, RowTag } from './RowMenu';
import { MoreMenu } from './MoreMenu';
import { nameRow, Fold, ICON, Mark, PagesList, Row, fill, newest, useDocRows, useOneWords, useProjects, type Sort } from './onePages';

// ONE LIST (FIX; the menu review's piece E; Fable's build brief and 1:43 am note, Dec 25): Projects, Pages, Boards, Shelf and Trash on the rail open one panel, 560 wide, at their own tab; the tab and the
// rail's light are one thing. Find and + New on top. PAGES: onePages.tsx. The other tabs hold what their pop-outs held (nothing is lost): a row's pin, room, Box Settings, Save as Preset, Move, Copy, Export
// and Take Out stand in its ⋯ and its right-click; the list holds only things to open (Fable, 4:05 am). One set of words in every look. Nothing new is kept: what is open, the sort and the typed letters
// live while the list does. Nomad waits and keeps its own pop-outs (rule 8).
export type OneTab = 'projects' | 'pages' | 'boards' | 'shelf' | 'trash';
const CATEGORY: Record<OneTab, CategoryId> = { projects: 'reorg-projects', pages: 'reorg-docs', boards: 'plan', shelf: 'reorg-unfiled', trash: 'trash' };
const live = (e: JournalEntry): boolean => !e.deletedAt && !e.purgedAt && !getSystemKind(e);
/** which name is a field: a Project's, at one of the three places it stands */
interface Naming { id: string; where: 'row' | 'head' | 'fold' }
const LAPTOP = '(max-width: 2299px)';   // the list is 320 wide at 1920 and 560 at 2560: the long hint is whole from about 460
const isLaptop = (): boolean => typeof window !== 'undefined' && window.matchMedia(LAPTOP).matches;
const onLaptop = (changed: () => void): (() => void) => { const m = window.matchMedia(LAPTOP); m.addEventListener('change', changed); return () => m.removeEventListener('change', changed); };

export function OneList({ ctx, at, old }: { ctx: CascadeContext; at: OneTab; old: ReactNode }) {
  const theme = useTheme();
  if (oldNomad(theme)) return <>{old}</>;
  return <OneListBody ctx={ctx} at={at} />;
}

function OneListBody({ ctx, at }: { ctx: CascadeContext; at: OneTab }) {
  const w = useOneWords();
  const { t } = w;
  const theme = useTheme();
  const canExport = useReorgPiece('uplink');   // where a theme has the Export window
  const roomOn = useRoomOn();
  const here = useWhereSheIs(ctx.subject.entry);
  const { pathname } = useLocation();
  const currentId = ctx.subject.entry.id;
  const laptop = useSyncExternalStore(onLaptop, isLaptop);   // where the long hint would be cut the field says "Find" (Fable, Dec 25)
  const [q, setQ] = useState('');
  const [sort, setSort] = useState<Sort>('changed');
  const [openProject, setOpenProject] = useState<string | null | undefined>(undefined);
  const [newTick, setNewTick] = useState(0);
  const [boxFor, setBoxFor] = useState<string | null>(null);
  const [saving, setSaving] = useState<string | null>(null);
  const [saved, setSaved] = useState<string | null>(null);
  const [naming, setNaming] = useState<Naming | null>(null);
  const [, bump] = useState(0);
  // an act in a row's menu (Trash, Move, a pin, a colour) shows at once
  useEffect(() => subscribe(() => bump((n) => n + 1)), []);
  useEffect(() => { setBoxFor(null); setSaved(null); }, [at]);
  // ESCAPE, FROM WHEREVER THE KEYBOARD IS (Fable, Dec 25, 10:59): a box open inside the list goes first, then the words in Find; with neither, the list's own Escape shuts it (components/Cascade.tsx). A menu takes its own
  // before this is asked, and a box over the whole window is that box's
  useEffect(() => {
    if (!boxFor && !saving && !q) return undefined;
    const esc = (e: globalThis.KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented || document.querySelector('.wz-delete-dialog, [aria-modal="true"]')) return;
      e.preventDefault(); e.stopImmediatePropagation();
      if (boxFor || saving) { setBoxFor(null); setSaving(null); } else setQ('');
    };
    document.addEventListener('keydown', esc, true);
    return () => document.removeEventListener('keydown', esc, true);
  }, [boxFor, saving, q]);

  const projects = useProjects();
  const project = projects.find((p) => p.id === here);
  const others = projects.filter((p) => p.id !== here);
  const unfiled = unfiledMembers().slice().sort(newest);
  const plans = plansOfPages();
  const unfiledBoards = [...unfiled.filter((e) => e.pageType === 'board'), ...(plans.get(null) ?? [])].sort(newest);   // a loose Page's own Board is a Board too: here, never on the Shelf
  const openFold = openProject === undefined ? (project ? null : 'none') : openProject;
  const go = (e: JournalEntry) => ctx.travelFromCascade(e);

  // Export from a Project's own ⋯: the window on This Project, opened by a Page of it (a Project with no Page has nothing to send, and no line)
  const exportProjectLine = (p: RailProject): ContextMenuItem[] => {
    if (!canExport || !p.drawer || p.id === NOTEBOOK) return [];
    const parts = listOf(p.id).docs.flatMap((d) => d.parts);
    const first = parts.find((e) => e.pageType !== 'script') ?? parts[0];
    return first ? [{ label: t('exportTitle'), onSelect: () => exportProject(first.id) }] : [];
  };
  const exportLine = (e: JournalEntry): ContextMenuItem[] => (canExport && (e.pageType !== 'board' || goesOut(e)) ? [{ label: t('exportTitle'), onSelect: () => openExportWindow(e.id) }] : []);
  const boardsOf = (id: string): JournalEntry[] => { const l = listOf(id); return [...l.docs.flatMap((d) => d.boards), ...l.boards.map((b) => b.board), ...(plans.get(id) ?? [])].sort(newest); };
  // what is in no Project is a Page too: Move and Copy To stand in its ⋯ as for any other (a Board has neither)
  const entryMenu = (e: JournalEntry, name: string) => <RowMenu entry={e} name={name} open={() => go(e)} acts={{ here }} loose={projectOfEntry(e) === null} rename={() => nameRow(e.id)} extra={() => exportLine(e)} />;
  const entryRow = (e: JournalEntry) => {
    const name = w.titleOf(e), board = e.pageType === 'board', words = board ? 0 : wordsInTotal(e);
    return (
      <Row key={e.id} icon={board ? 'board' : 'pages'} mark={board ? <KindMark kind={listMarkOf(liveBoxes(e.boxes))} size={18} /> : undefined} name={name} tag={<>{isPlanBoard(e) && <PlanFlag />}<RowTag entry={e} /></>} entryId={e.id} current={e.id === currentId} onPress={() => go(e)}
        meta={board ? `${t('olBoard')}, ${w.when(e.updatedAt)}` : words ? `${w.wordsStr(words)}, ${w.when(e.updatedAt)}` : t('olPage')} menu={entryMenu(e, name)} />
    );
  };

  const pageMenu = (lead: JournalEntry, name: string, key: string) => <RowMenu entry={lead} name={name} open={() => go(lead)} acts={{ here }} loose={projectOfEntry(lead) === null} rename={() => nameRow(key)} extra={() => exportLine(lead)} />;
  const sectionMenu = (e: JournalEntry, name: string) => <SectionMenu entry={e} name={name} open={() => go(e)} extra={exportLine(e)} />;
  const docRows = useDocRows({ currentId, sort, onOpen: go, pageMenu, sectionMenu });
  // THE SHELF: what Pages shows as not in a Project (a document made On Its Own is one row), and her Boards that are in none, newest first
  const shelf = (): ReactNode[] => [
    ...unfiledDocs().map((d) => ({ at: d.parts.map((p) => p.updatedAt).sort().pop() as string, rows: () => (d.set ? docRows([d]) : [entryRow(d.parts[0])]) })),
    ...unfiled.filter((e) => e.pageType === 'board').map((e) => ({ at: e.updatedAt, rows: () => [entryRow(e)] })),
  ].sort((a, b) => b.at.localeCompare(a.at)).flatMap((x): ReactNode[] => x.rows());

  // ---- a Project's own menu: its ⋯ and its right-click, wherever it stands ----
  const pickProject = (id: string) => { setOpenProject(id === here ? null : id); ctx.openCategory?.('reorg-docs'); };
  // ONE LIST FOR A PROJECT, wherever it stands (Fable, Dec 26: she could make one five ways and never throw it away): open it, change it, send it out, Trash
  const nameField = (p: RailProject, where: Naming['where']): ReactNode => (naming?.id !== p.id || naming.where !== where ? null : (
    <ProjectNameField name={p.name} label={fill(t('myPresetRename'), { name: p.name })}
      onDone={(next) => { if (next != null && next.trim()) { renameDrawer(p.id, next); flushNow(); } setNaming(null); bump((n) => n + 1); }} />
  ));
  // all of it at one moment, asked first by the gate every delete goes through; where she stood in it she is taken on, with Put It Back
  const trashProject = (p: RailProject) => {
    const pages = listOf(p.id).docs.length, boards = new Set(boardsOf(p.id).map((b) => b.id)).size;
    const said = [pages ? w.count(pages, 'olPageOne', 'olPageMany') : '', boards ? w.count(boards, 'olBoardOne', 'olBoardMany') : ''].filter(Boolean);
    const title = said.length === 2 ? fill(t('projTrashAskBoth'), { name: p.name, p: said[0], b: said[1] }) : said.length ? fill(t('projTrashAskOne'), { name: p.name, what: said[0] }) : fill(t('pageActTrashAsk'), { name: p.name });
    requestDelete(() => {
      const sets = new Set(setsOfDrawer(p.id).map((s) => s.id));
      const inIt = getJournalEntries().filter((e) => live(e) && e.projectId != null && sets.has(e.projectId));
      trashWholeProject(p.id, [...inIt.map((e) => e.id), ...boardsOf(p.id).map((b) => b.id), ...inIt.flatMap((e) => (e.planBoardId ? [e.planBoardId] : []))]);
      flushNow();
      const gone = afterTrash(ctx.subject.entry.id);
      if (gone?.project === p.id) { ctx.closeCascade(); setPageTrashed(gone); ctx.navigate(gone.to); } else bump((n) => n + 1);
    }, { title });
  };
  const projectItems = (p: RailProject, sorts: boolean, where: Naming['where']) => (): ContextMenuItem[] => [
    { label: t('rowActOpen'), onSelect: () => pickProject(p.id) },
    ...(roomOn && p.drawer ? [{ label: t('rowActRoom'), group_: 'open' as const, icon: 'open' as const, onSelect: () => { ctx.closeCascade(); openRoom(p.id, pathname); } }] : []),
    ...(p.drawer && p.id !== NOTEBOOK ? [{ label: t('reorgTagsRename'), group_: 'change' as const, icon: 'edit' as const, onSelect: () => setNaming({ id: p.id, where }) }] : []),
    { label: t(isPinned(p.id) ? 'rowActUnpin' : 'rowActPin'), onSelect: () => { togglePin(p.id); bump((n) => n + 1); } },
    ...(p.drawer && p.id !== NOTEBOOK ? [{ label: t('olBoxSettings'), onSelect: () => { setSaved(null); setBoxFor(p.id); } }] : []),
    ...(p.drawer && p.id !== NOTEBOOK && plansOn(theme) ? [{ label: t('myPresetSave'), onSelect: () => { setSaved(null); setSaving(p.id); } }] : []),
    ...exportProjectLine(p),
    ...(p.drawer && p.id !== NOTEBOOK ? [{ label: t('rowActTrash'), onSelect: () => trashProject(p) }] : []),
    ...(sorts ? [null, ...(['changed', 'name', 'words'] as Sort[]).filter((s) => s !== sort).map((s): ContextMenuItem => ({ label: t(s === 'changed' ? 'olSortChanged' : s === 'name' ? 'olSortName' : 'olSortWords'), onSelect: () => setSort(s) }))] : []),
  ];
  const head = (sorts: boolean) => (project ? (
    <div className="wz-one-project" data-reorg-project={project.id}>
      <RailBox id={project.id} name={project.name} size="row" />
      <span className="wz-one-text">{nameField(project, 'head') ?? <span className="wz-one-name">{project.name}</span>}<span className="wz-one-meta">{t('olOpenNow')}</span></span>
      <MoreMenu id={project.id} name={project.name} items={projectItems(project, sorts, 'head')} row=".wz-one-project" />
    </div>
  ) : null);
  const foldMenu = (p: RailProject) => <MoreMenu id={p.id} name={p.name} items={projectItems(p, false, 'fold')} row=".wz-one-fold-head" />;
  const boxed = boxFor ? projects.find((p) => p.id === boxFor) : undefined;

  // ---- Find: by name, as she types ----
  const word = q.trim().toLowerCase();
  const has = (s: string) => s.toLowerCase().includes(word);
  const results = (): ReactNode[] => {
    const rows: ReactNode[] = [];
    projects.filter((p) => has(p.name)).slice(0, 6).forEach((p) => rows.push(<Row key={`j${p.id}`} icon="projects" name={p.name} meta={w.countLine(p.id)} onPress={() => { setQ(''); pickProject(p.id); }} />));
    let pages = 0;
    for (const d of allDocRows()) {
      if (pages >= 12) break;
      const whole: RailDoc = { set: d.set, parts: d.parts, boards: [] };
      if (has(w.docName(whole))) { rows.push(<Row key={`d${d.lead.id}`} icon="pages" name={w.docName(whole)} meta={w.metaOf(whole)} entryId={d.lead.id} onPress={() => go(d.lead)} />); pages += 1; }
      if (!d.set || d.parts.length < 2) continue;
      for (const s of partsOfDoc(d.set.id)) {
        const e = d.parts.find((p) => p.id === s.id);
        if (pages < 12 && e && has(s.name)) { rows.push(<Row key={`s${s.id}`} icon="section" name={s.name} meta={w.docName(whole)} entryId={s.id} onPress={() => go(e)} />); pages += 1; }
      }
    }
    getJournalEntries().filter((e) => live(e) && e.pageType === 'board' && has(w.titleOf(e))).sort(newest).slice(0, 8)
      .forEach((e) => rows.push(<Row key={`b${e.id}`} icon="board" name={w.titleOf(e)} meta={`${t('olBoard')}, ${w.when(e.updatedAt)}`} entryId={e.id} onPress={() => go(e)} />));
    findInWork(q).filter((f) => f.kind === 'person').forEach((f) => rows.push(
      <Row key={f.key} icon="person" name={f.text} meta={f.where} onPress={() => { const e = getJournalEntry(f.entryId); if (!e) return; if (f.boxId) wantCard(f.entryId, f.boxId); go(e); }} />));
    return rows;
  };
  // Down goes from Find into what it found, Up from the first back to Find, Enter opens the one she is on, as in Find or Do (Fable, Dec 25, 4:36)
  const onFoundKey = (ev: KeyboardEvent<HTMLUListElement>) => {
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    const rows = [...ev.currentTarget.querySelectorAll<HTMLButtonElement>('.wz-one-open')];
    const at = rows.indexOf(document.activeElement as HTMLButtonElement);
    if (at < 0) return;
    ev.preventDefault();
    if (ev.key === 'ArrowUp' && at === 0) ev.currentTarget.closest('.wz-onelist')?.querySelector<HTMLInputElement>('[data-one-find]')?.focus();
    else rows[Math.min(rows.length - 1, Math.max(0, at + (ev.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  };
  const onFindKey = (ev: KeyboardEvent<HTMLInputElement>) => {
    if (ev.key === 'ArrowDown') { ev.preventDefault(); ev.currentTarget.closest('.wz-onelist')?.querySelector<HTMLButtonElement>('.wz-one-found .wz-one-open')?.focus(); return; }
    if (ev.key === 'Enter') { ev.preventDefault(); (ev.currentTarget.closest('.wz-onelist')?.querySelector('.wz-one-found .wz-one-open') as HTMLButtonElement | null)?.click(); }
    else if (ev.key === 'Escape' && q) { ev.preventDefault(); ev.stopPropagation(); ev.nativeEvent.stopImmediatePropagation(); setQ(''); }
  };

  const trashed = at === 'trash' ? getDeletedEntries().sort((a, b) => (b.deletedAt ?? '').localeCompare(a.deletedAt ?? '')) : [];
  const toTrash = () => openTrashBoard(ctx.navigate);
  const TABS: Array<[OneTab, string]> = [['projects', t('olProjects')], ['pages', t('olPages')], ['boards', t('olBoards')], ['shelf', t('olShelf')], ['trash', t('olTrash')]];

  return (
    <div className="wz-cascade-panel-body wz-onelist" data-onelist={at} data-theme-list={theme}>
      <div className="wz-one-top">
        <label className="wz-one-find"><Mark d={ICON.find} /><input type="search" value={q} placeholder={`${t(laptop ? 'olFindShort' : 'olFind')}…`} aria-label={t('olFind')} data-one-find="" onChange={(e) => setQ(e.target.value)} onKeyDown={onFindKey} /></label>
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
      {boxed ? <div className="wz-one-box"><BoxSettings key={boxed.id} id={boxed.id} name={boxed.name} startOpen onClose={() => setBoxFor(null)} /></div> : null}
      {saved ? <p className="wz-save-project-done" role="status" data-project-saved="">{fill(t('myPresetSaved'), { name: saved })}</p> : null}
      {word ? (
        <ul className="wz-one-rows wz-one-found" data-one-found="" onKeyDown={onFoundKey}>
          {results()}
          <li className="wz-one-row"><button type="button" className="wz-one-open wz-one-words" data-look-words="" onClick={() => openFind(q.trim())}><span className="wz-one-name" data-said="">{t('olLookWords')}</span><span className="wz-one-chev" aria-hidden="true">›</span></button></li>
        </ul>
      ) : at === 'pages' ? (
        <div className="wz-one-pages wz-reorg-docs">
          <ContinueGuide closeCascade={ctx.closeCascade} />
          <PagesList currentId={currentId} here={here} sort={sort} onOpen={go} fold={openProject} onFold={setOpenProject} head={head(true)} projectMenu={foldMenu} projectField={(p) => nameField(p, 'fold')}
            pageMenu={pageMenu}
            sectionMenu={sectionMenu}
            entryMenu={entryMenu} />
        </div>
      ) : at === 'projects' ? (
        <div className="wz-one-held"><PinnedGroup projectName={(id) => projects.find((p) => p.id === id)?.name ?? ''} onOpen={(p) => { const e = p.kind === 'project' ? null : getJournalEntry(p.id); if (e) go(e); else if (p.kind === 'project') pickProject(p.id); }} /><ProjectsPanel {...ctx} inList newTick={newTick} onPick={pickProject} menuFor={(p) => projectItems(p, false, 'row')} fieldFor={(p) => nameField(p, 'row')} /></div>
      ) : at === 'boards' ? (
        <div className="wz-one-pages">
          {head(false)}
          <div className="wz-one-held"><PlanPanel {...ctx} inList zoneOnly={!project} /></div>
          {project && plans.has(project.id) && <ul className="wz-one-rows wz-reorg-rows">{plans.get(project.id)!.slice().sort(newest).map(entryRow)}</ul>}
          <ul className="wz-one-folds">
            {others.filter((p) => boardsOf(p.id).length).map((p) => <Fold key={p.id} id={p.id} name={p.name} nameField={nameField(p, 'fold')} right={w.count(boardsOf(p.id).length, 'olBoardOne', 'olBoardMany')} open={openFold === p.id} onToggle={() => setOpenProject(openFold === p.id ? null : p.id)} projectId={p.id} menu={foldMenu(p)}>{() => boardsOf(p.id).map(entryRow)}</Fold>)}
            {unfiledBoards.length > 0 && <Fold id="none" name={t('olNotIn')} right={w.count(unfiledBoards.length, 'olBoardOne', 'olBoardMany')} open={openFold === 'none'} onToggle={() => setOpenProject(openFold === 'none' ? null : 'none')}>{() => unfiledBoards.map(entryRow)}</Fold>}
          </ul>
        </div>
      ) : at === 'shelf' ? (
        <section className="wz-one-held wz-reorg-unfiled" data-reorg-group="unfiled">
          <ul className="wz-one-rows wz-reorg-rows">{shelf()}</ul>
        </section>
      ) : (
        <div className="wz-one-pages">
          <button type="button" className="wz-cascade-action wz-one-trashdoor" data-open-trash="" onClick={toTrash}>{t('cascadeTrashOpen')} →</button>
          <ul className="wz-one-rows">
            {trashed.map((e) => (
              <Row key={e.id} icon={e.pageType === 'board' ? 'board' : 'pages'} name={w.titleOf(e)} meta={fill(t('olInTrash'), { when: w.when(e.deletedAt ?? e.updatedAt) })} onPress={toTrash}
                // (Fable, Dec 25, 4:36: "Put It Back" in the row's menu, for the mouse as much as for the keys - it is where anyone would look; a Page the bin took whole comes back whole)
                menu={<MoreMenu id={e.id} name={w.titleOf(e)} items={() => { const went = projectGoneWith(e.id); return [{ label: t('reorgPartPutBack'), onSelect: () => { restoreTogether(e.id); bump((n) => n + 1); } }, ...(went ? [{ label: fill(t('restoreAllOf'), { name: went.name }), group_: 'open' as const, icon: 'restore' as const, onSelect: () => { restoreWholeProject(went.id); flushNow(); bump((n) => n + 1); } }] : []), { label: t('cascadeTrashOpen'), onSelect: toTrash }]; }} />} />
            ))}
          </ul>
        </div>
      )}
      {saving && <SaveProjectPreset drawerId={saving} onClose={() => setSaving(null)} onSaved={(name) => { setSaving(null); setSaved(name); }} />}
    </div>
  );
}

// A Section's own ⋯: open and pin (its Move, Trash and the rest stand on the Page's row above and in the Sections list on the Page)
function SectionMenu({ entry, name, open, extra }: { entry: JournalEntry; name: string; open: () => void; extra: ContextMenuItem[] }) {
  const { t } = useOneWords();
  const pinned = usePinnedHere(entry.id);
  return <MoreMenu id={entry.id} name={name} items={() => [{ label: t('rowActOpen'), onSelect: open }, { label: t('reorgTagsRename'), group_: 'change' as const, icon: 'edit' as const, onSelect: () => nameRow(entry.id) }, { label: t(pinned ? 'rowActUnpin' : 'rowActPin'), onSelect: () => togglePinSaved(entry.id, 'page') }, ...extra]} />;
}
