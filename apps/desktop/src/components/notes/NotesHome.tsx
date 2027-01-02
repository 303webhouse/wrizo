import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { flushNow, getJournalEntry, getProject, getSystemKind, restoreDeletedBox, restoreEntry, saveJournalEntry, softDeleteEntry, stashDeletedBoxes, subscribe } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { getNotes, type Note } from '../../store/notes';
import { notesShown } from '../../store/noteMoves';
import { getNotePages, type PageNote } from '../../store/notePages';
import { PageFace } from './PageFace';
import { openNewNote } from '../../store/newNote';
import { tagsIn, herTags } from '../../store/cardTags';
import { moveCards, boardPlaces, planPlaces, planRows, removeTag, type CardAt, type Done, type Place } from '../../store/tagActs';
import { requestDelete } from '../../store/deleteGate';
import { openContextMenu } from '../../store/contextMenu';
import { withCardText } from '../../store/textMarks';
import { saveBoardBoxes } from '../../store/persistence';
import { toggleTick } from '../../store/tickLines';
import { cardTypeStyle } from '../../store/fontRoster';
import { boardName, firstLine } from '../../store/entryText';
import { routeForEntry } from '../../store/routeForEntry';
import { placesBut } from '../../store/lastPlaces';
import { markNotesOpened } from '../../store/notesOpened';
import { entryName } from '../../reorg/pins';
import { projectOfEntry } from '../../reorg/railData';
import { useWhereSheIs } from '../../reorg/ReorgRail';
import { TopRail, useReorgTop } from '../../reorg/TopRail';
import { Editor } from '../../reorg/tags/TagView';
import { DeskFrame, useDeskFrameViewport } from '../DeskFrame';
import { useCascade } from '../Cascade';
import { BoardEditor } from '../BoardEditor';
import { BoardTextBox, NoteDrawn } from '../board/BoardBoxes';
import { InkTip } from '../ink/InkTip';
import { NoteGlyph } from './NoteGlyph';
import { BlankNote } from './BlankNote';
import type { JournalEntry } from '../../types';
import '../../styles/85-notes-home.css';
import { useRoomSearch } from '../../reorg/search/RoomSearch';

// THE NOTES HOME (INK, slice 2; Fable, Dec 17, 1:51 pm; the picture wrizors-dec16-notes R3). The Notes Board is shown as her notes, newest first, each with its date and the Page it came from: no canvas and none of a Board's doors
// that add something other than a note. The Cards, the grid and the bar are a tag's view's own (reorg/tags/TagView.tsx and 46-tag-view.css), so every theme dresses them as it dresses those. Nothing is saved for this screen.

const fill = (s: string, vals: Record<string, string | number>): string => Object.entries(vals).reduce((acc, [k, v]) => acc.replace(`{${k}}`, () => String(v)), s);
const keyOf = (c: CardAt): string => `${c.boardId}:${c.boxId}`;
const atOf = (n: Note): CardAt => ({ boardId: n.boardId, boxId: n.box.id });
const BATCH = 60;
const AHEAD = '900px';
type Act = 'move' | 'rows' | 'remove';
type View = 'grid' | 'list';
let lastView: View = 'grid';   // this session's own; nothing is stored

const ICON: Record<Act | View | 'close' | 'board' | 'back', string> = {
  move: 'M4 5h8v14H4zM14 12h7M18 9l3 3-3 3',
  rows: 'M4 7h13M4 12h13M4 17h8M18 14v6M15 17h6',
  remove: 'M3 12V4h8l9 9-8 8zM7.5 8.5h.01',
  close: 'M6 6l12 12M18 6L6 18',
  grid: 'M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z',
  list: 'M4 5h16v5H4zM4 14h16v5H4z',
  board: 'M3 5h18v14H3zM7 9h5v4H7zM15 13h3v3h-3z',
  back: 'M20 12H5M11 6l-6 6 6 6',
};
const Icon = ({ of }: { of: keyof typeof ICON }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={ICON[of]} /></svg>;

/** When a note was made, as short as it can be said: the time today, Yesterday, the weekday this week, then the date. */
function when(iso: string | undefined, yesterday: string): string {
  const d = iso ? new Date(iso) : null;
  if (!d || Number.isNaN(d.getTime())) return '';
  const now = new Date();
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime()) / 86400000);
  if (days === 0) return d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  if (days === 1) return yesterday;
  if (days > 1 && days < 7) return d.toLocaleDateString([], { weekday: 'short' });
  return d.toLocaleDateString([], { month: 'short', day: 'numeric', ...(d.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}

/** The living Page a note was made on, if it has one. */
function pageOf(n: Note): JournalEntry | null {
  const e = n.box.fromPage ? getJournalEntry(n.box.fromPage) : null;
  return e && !e.deletedAt && !e.purgedAt && e.pageType !== 'board' && !getSystemKind(e) ? e : null;
}

/** The Board of hers a note stands on, if it is on one (store/noteMoves.ts). */
function boardOf(n: Note): JournalEntry | null { const e = getJournalEntry(n.boardId); return e && !getSystemKind(e) ? e : null; }

/** A Card on a Notes Board that is not words (something she put there while it was drawn as a Board). It is never out of her reach: the home offers the Board itself. */
function holdsMore(): boolean {
  const boards = new Set(getNotes().map((n) => n.boardId));
  return [...boards].some((id) => liveBoxes(getJournalEntry(id)?.boxes).some((b) => !['text', 'board-meta', 'connection'].includes(b.kind)));
}

export function NotesHome({ id }: { id: string }) {
  const [asBoard, setAsBoard] = useState(false);
  const redesign = useReorgTop();   // built into today's bars; the old look keeps the Board it had
  const entry = getJournalEntry(id);
  if (!entry || entry.deletedAt) return <Navigate to="/" replace />;
  if (asBoard || !redesign) return <BoardEditor key={id} id={id} />;
  return <Home entry={entry} onBoard={() => { flushNow(); setAsBoard(true); }} />;
}

function Framed({ entry, name, views, children }: { entry: JournalEntry; name: string; views: React.ReactNode; children: React.ReactNode }) {
  const navigate = useNavigate();
  const project = (entry.projectId ? getProject(entry.projectId) : null) ?? null;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: name, memberships: [], onOpenPortToBoard: () => {}, onOpenPin: () => {} }, project, navigate });
  const roomSearch = useRoomSearch(entry);   // Search opens here too (reorg/search/RoomSearch.tsx)
  return (
    <div className="desk-frame-host wz-tagview-host wz-noteshome-host">
      <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row="true">
        <TopRail kind="notes" entry={entry} boardName={<span className="crumb-here" data-said="">{name}</span>} views={views} />
      </div>
      <div style={{ height: 16 }} />
      <DeskFrame pageKind="board" strip={cascade.strip} cascadeLayers={cascade.layers} tutor={roomSearch}>
        {children}
      </DeskFrame>
    </div>
  );
}

function Home({ entry, onBoard }: { entry: JournalEntry; onBoard: () => void }) {
  const framed = useDeskFrameViewport();
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const here = useWhereSheIs(entry);
  const inProject = here != null && here !== 'notebook';

  const [tick, setTick] = useState(0);
  // her Project's notes first, where it has any: an empty Project hid every note she has behind "Everything" (Fable, Dec 31)
  const [reach, setReach] = useState<'project' | 'all'>(() => (inProject && notesShown().some((n) => { const p = pageOf(n) ?? boardOf(n); return !!p && projectOfEntry(p) === here; }) ? 'project' : 'all'));
  const [view, setView] = useState<View>(lastView);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [choosing, setChoosing] = useState<Act | null>(null);
  const [want, setWant] = useState('');
  const [said, setSaid] = useState<{ line: string; undo?: () => boolean } | null>(null);
  const [editing, setEditing] = useState<CardAt | null>(null);
  const [blank, setBlank] = useState<CardAt | null>(null);   // the note she is typing in the blank one (BlankNote)
  const [limit, setLimit] = useState(BATCH);
  const [end, setEnd] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!end) return;
    const watch = new IntersectionObserver((seen) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      watch.disconnect();
      setLimit((n) => n + BATCH);
    }, { root: end.closest('.wz-tagview'), rootMargin: `0px 0px ${AHEAD} 0px` });
    watch.observe(end);
    return () => watch.disconnect();
  }, [end, limit]);
  const editingRef = useRef(false);
  editingRef.current = !!editing || !!blank;
  // while a note's editor is open the notes behind it are left as they are, so her typing never re-reads them
  useEffect(() => subscribe(() => { if (!editingRef.current) setTick((n) => n + 1); }), []);
  const foot = useRef<HTMLDivElement>(null);
  const root = useRef<HTMLDivElement>(null);
  // she has opened Notes: what the pop-out counts as new starts again from here, and from where she leaves
  useEffect(() => { markNotesOpened(); return markNotesOpened; }, []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => notesShown(), [tick]);
  // her notes that are Pages (a drawing or a picture from the phone's Note; store/notePages.ts) stand among her Cards, newest first; they are in no Project
  const sheets = useMemo(() => getNotePages(), [tick]);   // eslint-disable-line react-hooks/exhaustive-deps
  const effective = inProject ? reach : 'all';
  const isHere = (n: Note): boolean => { const p = pageOf(n) ?? boardOf(n); return !!p && projectOfEntry(p) === here; };
  // ONE TAG, OR SOME WORDS, AT A PRESS (Nick, Dec 31: "very sparse"): the tags her notes here wear, the most used first, and a field once there are enough to look through. Nothing is saved: it is this sitting's view
  const [onlyTag, setOnlyTag] = useState<string | null>(null), [seek, setSeek] = useState('');
  const reached = effective === 'project' ? all.filter(isHere) : all;
  const worn = new Map<string, number>(); for (const n of reached) for (const k of new Set(tagsIn(n.box.text ?? '').map((x) => x.key))) worn.set(k, (worn.get(k) ?? 0) + 1);
  const shelf = [...worn].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 12);
  const tagNow = onlyTag && worn.has(onlyTag) ? onlyTag : null, wanted = seek.trim().toLowerCase();
  const notes = reached.filter((n) => (!tagNow || tagsIn(n.box.text ?? '').some((x) => x.key === tagNow)) && (!wanted || (n.box.text ?? '').toLowerCase().includes(wanted)));
  const chosen = notes.filter((n) => picked.has(keyOf(atOf(n))));
  const pages = effective === 'project' || tagNow ? [] : wanted ? sheets.filter((x) => (x.words ?? '').toLowerCase().includes(wanted)) : sheets;
  const total = notes.length + pages.length;
  const items: Array<{ at: string; card?: Note; page?: PageNote }> = [...notes.map((card) => ({ at: card.box.madeAt ?? card.box.updatedAt ?? '', card })), ...pages.map((page) => ({ at: page.at, page }))].sort((a, b) => b.at.localeCompare(a.at));

  // a note that arrives and would not be seen (one she keeps here has no Page, so it is in no Project) turns the switch to Everything: what she just kept is on the screen
  const known = useRef<Set<string> | null>(null);
  useEffect(() => {
    const before = known.current;
    known.current = new Set(all.map((n) => keyOf(atOf(n))));
    if (before && effective === 'project' && all.some((n) => !before.has(keyOf(atOf(n))) && !isHere(n))) setReach('all');
  });

  const clear = () => { setPicked(new Set()); setChoosing(null); };
  const toggle = (c: CardAt) => { setChoosing(null); setPicked((was) => { const next = new Set(was); if (next.has(keyOf(c))) next.delete(keyOf(c)); else next.add(keyOf(c)); return next; }); };
  const finish = (done: Done, one: DeskTermId, many: DeskTermId, vals: Record<string, string>) => {
    setSaid(done.n ? { line: fill(t(done.n === 1 ? one : many), { ...vals, n: done.n }), undo: done.undo } : { line: t('reorgViewNothing') });
    clear();
    setTick((n) => n + 1);
  };
  const named = (text: string | undefined): string => ((text ?? '').trim() ? firstLine(text ?? '') : t('reorgUntitled'));
  const land = (act: Act, place: Place) => {
    const cards = chosen.map(atOf);
    const where = named(place.text);
    if (act === 'move') finish(moveCards(cards, place.id), 'notesMovedToOne', 'notesMovedTo', { where });
    else if (act === 'rows') finish(planRows(cards, place.id), 'reorgViewRowsOne', 'reorgViewRows', { where });
  };
  const tags = [...new Set(chosen.flatMap((n) => tagsIn(n.box.text ?? '').map((x) => x.key)))];
  const spelled = (key: string): string => `#${herTags().find((x) => x.key === key)?.tag ?? key}`;
  const untag = (key: string) => finish(removeTag(chosen.map(atOf), key), 'notesUntaggedOne', 'notesUntagged', { tag: spelled(key) });
  const press = (act: Act) => {
    if (act === 'remove' && tags.length === 1) { untag(tags[0]); return; }
    setWant('');
    setChoosing((was) => (was === act ? null : act));
  };
  const undo = () => {
    if (!said?.undo) return;
    setSaid({ line: t(said.undo() ? 'reorgReplaceUndone' : 'reorgReplaceUndoNo') });
    setTick((n) => n + 1);
  };
  const trash = (cards: CardAt[]) => {
    if (!cards.length) return;
    requestDelete(() => {
      const gone: CardAt[] = [];
      for (const at of cards) if (stashDeletedBoxes(at.boardId, [at.boxId]).length) gone.push(at);
      flushNow();
      finish({ n: gone.length, undo: gone.length ? () => { for (const at of gone) restoreDeletedBox(at.boardId, at.boxId); flushNow(); return true; } : undefined }, 'notesTrashedOne', 'notesTrashed', {});
    });
  };

  const places = (): Place[] => {
    if (choosing !== 'move' && choosing !== 'rows') return [];
    const list = choosing === 'rows' ? planPlaces() : boardPlaces();
    const q = want.trim().toLowerCase();
    return list.filter((p) => !q || `${p.text} ${p.pageText ?? ''}`.toLowerCase().includes(q));
  };

  const openPage = (page: JournalEntry) => { flushNow(); navigate(routeForEntry(page)); };
  const openSheet = (id: string) => { const page = getJournalEntry(id); if (page) openPage(page); };
  // she says it is a Page now: only the type goes, so it stands among her Pages; Undo gives it back
  const makePage = (id: string) => {
    const page = getJournalEntry(id);
    if (!page) return;
    saveJournalEntry({ ...page, pageType: undefined });   // (her words and her picture stay in the order she gave them: a drawing on the note keeps its place by them)
    flushNow();
    finish({ n: 1, undo: () => { const now = getJournalEntry(id); if (!now) return false; saveJournalEntry({ ...now, pageType: 'note' }); flushNow(); return true; } }, 'copyMade', 'copyMade', { name: named(sheets.find((s) => s.id === id)?.words) });
  };
  // a note that is a Page goes to the Trash as a Page does, and comes back by Undo
  const trashSheet = (id: string) => requestDelete(() => {
    softDeleteEntry(id);
    flushNow();
    finish({ n: 1, undo: () => { restoreEntry(id); flushNow(); return true; } }, 'notesTrashedOne', 'notesTrashed', {});
  });
  const tickOn = (n: Note, line: number) => {
    const board = getJournalEntry(n.boardId);
    if (board) saveBoardBoxes(n.boardId, liveBoxes(board.boxes).map((b) => (b.id === n.box.id ? withCardText(b, toggleTick(b.text ?? '', line)) : b)));
  };
  const openTag = (tag: string) => { flushNow(); navigate(`/tags/${encodeURIComponent(tag)}`, { state: { fromId: entry.id } }); };
  const face = (n: Note) => {
    const at = atOf(n);
    const page = pageOf(n), board = boardOf(n);
    return (
      <div key={keyOf(at)} className="wz-tagview-card wz-noteshome-note" data-note-card={n.box.id} data-tag={n.box.color || undefined} style={n.box.color ? { ['--frame-tag' as string]: `var(--reorg-tag-${n.box.color}-fill, var(--reorg-tag-${n.box.color}-edge))` } : undefined} role="button" tabIndex={0} aria-pressed={picked.has(keyOf(at))}
        onClick={() => toggle(at)} onDoubleClick={() => { clear(); setEditing(at); }}
        onContextMenu={(e) => { e.preventDefault(); openContextMenu(e.clientX, e.clientY, [{ label: t('ctxDelete'), onSelect: () => trash(picked.has(keyOf(at)) ? chosen.map(atOf) : [at]) }]); }}
        onKeyDown={(e) => {
          if (e.target !== e.currentTarget) return;
          if (e.key === ' ') { e.preventDefault(); toggle(at); }
          else if (e.key === 'Enter') { e.preventDefault(); clear(); setEditing(at); }
          else if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); trash(picked.has(keyOf(at)) ? chosen.map(atOf) : [at]); }
        }}>
        <BoardTextBox boxId={n.box.id} initialText={n.box.text ?? ''} textMarks={n.box.textMarks} file={n.box.file} talk={n.box.talk} measureRef={() => {}} typeStyle={cardTypeStyle(n.box.fontFace, n.box.fontSize)}
          onTick={(line) => tickOn(n, line)} onTag={openTag} />
        {!!n.box.strokes?.length && <NoteDrawn strokes={n.box.strokes} />}
        <div className="wz-noteshome-foot">
          {board && (
            <button type="button" className="wz-noteshome-from" data-note-on-board={board.id} onClick={(e) => { e.stopPropagation(); flushNow(); navigate(routeForEntry(board), { state: { openCardId: n.box.id } }); }} onDoubleClick={(e) => e.stopPropagation()}>
              {fill(t('noteOnBoard'), { name: boardName(board.text, t('reorgUntitled')) })}
            </button>
          )}
          {page && !board && (
            <button type="button" className="wz-noteshome-from" data-note-from onClick={(e) => { e.stopPropagation(); openPage(page); }} onDoubleClick={(e) => e.stopPropagation()}>
              {fill(t('notesFrom'), { name: entryName(page, t('reorgUntitled')) })}
            </button>
          )}
          <span className="wz-noteshome-when" data-note-when>{when(n.box.madeAt ?? n.box.updatedAt, t('notesYesterday'))}</span>
        </div>
      </div>
    );
  };

  // each note is as tall as its words, and the next stands close under it, whatever its neighbor's height
  const grid = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const g = grid.current; if (!g) return;
    if (view === 'list') { for (const el of g.children) (el as HTMLElement).style.gridRowEnd = ''; return; }
    const lay = () => { for (const el of g.children) { const e = el as HTMLElement; e.style.gridRowEnd = ''; } for (const el of g.children) { const e = el as HTMLElement; e.style.gridRowEnd = `span ${Math.ceil((e.offsetHeight + 16) / 4)}`; } };
    lay(); const watch = new ResizeObserver(lay); watch.observe(g); const typed = () => lay(); g.addEventListener('input', typed); return () => { watch.disconnect(); g.removeEventListener('input', typed); };
  });

  const show = (v: View) => { lastView = v; setView(v); };
  // the Page she came from this session, if there is one: the way back to it
  const came = placesBut(entry.id).map((x) => getJournalEntry(x)).find((e) => !!e && !e.deletedAt && !e.purgedAt && e.pageType !== 'board') ?? null;
  const views = (
    <div className="wz-noteshome-views">
      {(['grid', 'list'] as const).map((v) => (
        <button key={v} type="button" data-notes-view={v} aria-pressed={view === v} aria-label={t(v === 'grid' ? 'notesGrid' : 'notesList')} title={t(v === 'grid' ? 'notesGrid' : 'notesList')} onClick={() => show(v)}><Icon of={v} /></button>
      ))}
      {came && (
        <button type="button" data-notes-back aria-label={fill(t('reorgSearchBack'), { where: entryName(came, t('reorgUntitled')) })} title={fill(t('reorgSearchBack'), { where: entryName(came, t('reorgUntitled')) })} onClick={() => openPage(came)}><Icon of="back" /></button>
      )}
    </div>
  );

  const acts: [Act, string, boolean][] = [
    ['move', t('reorgViewMove'), false],
    ['rows', t('reorgViewMakeRows'), false],
    ['remove', t('notesRemoveTag'), tags.length === 0],
  ];
  const listed = places();
  const onKeyDown = (e: React.KeyboardEvent) => { if (e.key === 'Escape' && !editing && (choosing || picked.size)) { e.preventDefault(); if (choosing) setChoosing(null); else clear(); } };

  const body = (
    <div ref={root} className={`wz-tagview wz-noteshome${framed ? ' is-framed' : ''}`} data-notes-home={view} onKeyDown={onKeyDown}>
      <div className="wz-tagview-head">
        <h1 className="wz-tagview-tag">{t('drawerPlaceNotes')}</h1>
        {/* the count and This Project / Everything come with the first note: with none anywhere there is nothing to count or choose between */}
        {total > 0 && <span className="wz-tagview-count" data-notes-count>{total === 1 ? t('notesCountOne') : fill(t('notesCount'), { n: total })}</span>}
        {all.length + sheets.length > 0 && <div className="wz-noteshome-reach" role="group" aria-label={t('reorgSearchReachLabel')}>
          {(['project', 'all'] as const).map((r) => (
            <button key={r} type="button" data-notes-reach={r} aria-pressed={effective === r} disabled={r === 'project' && !inProject} onClick={() => { clear(); setLimit(BATCH); setReach(r); }}>{t(r === 'project' ? 'reorgSearchReachProject' : 'reorgSearchReachAll')}</button>
          ))}
        </div>}
        {reached.length > 9 && <input type="search" className="wz-noteshome-seek" data-notes-seek="" value={seek} placeholder={t('notesFindHere')} aria-label={t('notesFindHere')} onChange={(e) => { clear(); setLimit(BATCH); setSeek(e.target.value); }} />}
        <div className="wz-noteshome-doors">
          {!framed && views}
          {holdsMore() && <button type="button" data-notes-as-board aria-label={t('notesAsBoard')} title={t('notesAsBoard')} onClick={onBoard}><Icon of="board" /></button>}
          <button type="button" className="wz-noteshome-new" data-notes-add onClick={openNewNote}><NoteGlyph size={18} />{t('notesNew')}</button>
        </div>
      </div>
      {shelf.length > 0 && (
        <div className="wz-noteshome-tags" role="group" aria-label={t('notesTagsHere')}>
          {shelf.map(([key, n]) => <button key={key} type="button" data-notes-tag={key} aria-pressed={tagNow === key} onClick={() => { clear(); setLimit(BATCH); setOnlyTag(tagNow === key ? null : key); }}>{spelled(key)}<i>{n}</i></button>)}
        </div>
      )}
      <div ref={grid} className={view === 'list' ? 'wz-tagview-grid wz-noteshome-list' : 'wz-tagview-grid wz-noteshome-grid'}>
        {/* the blank one stands first always, ready for the next (rule 3); only what she looks for by a tag or a word stands alone */}
        {((!tagNow && !wanted) || blank) && <BlankNote key="blank" waits={all.length + sheets.length > 0} at={blank} onMade={(at) => { setBlank(at); setTick((n) => n + 1); }} onLeave={() => { setBlank(null); setTick((n) => n + 1); }} />}
        {items.slice(0, limit).filter((x) => !x.card || !blank || keyOf(atOf(x.card)) !== keyOf(blank)).map((x) => (x.card ? face(x.card) : <PageFace key={x.page!.id} note={x.page!} when={when(x.page!.at, t('notesYesterday'))} onOpen={openSheet} onTrash={trashSheet} onMake={makePage} label={t('ctxDelete')} makes={t('copyMakePage')} />))}
      </div>
      {limit < total && <div ref={setEnd} className="wz-tagview-more" aria-hidden="true" />}

      <div className="wz-tagview-foot" ref={foot}>
        {said && (
          <div className="wz-tagview-said">
            <span data-view-said role="status">{said.line}</span>
            {said.undo && <button type="button" data-view-undo onClick={undo}>{t('reorgReplaceUndo')}</button>}
          </div>
        )}
        {choosing && chosen.length > 0 && (
          <div className="wz-tagview-choose" data-view-choose={choosing}>
            {choosing === 'remove' ? (
              <div className="wz-tagview-places is-tags">
                {tags.map((key) => <button key={key} type="button" data-notes-tag-choice={key} onClick={() => untag(key)}>{spelled(key)}</button>)}
              </div>
            ) : (
              <>
                <input type="text" autoFocus autoComplete="off" value={want} onChange={(e) => setWant(e.target.value)} aria-label={t('reorgViewFind')} placeholder={t('reorgViewFind')} />
                <div className="wz-tagview-places">
                  {listed.length === 0 && <div className="wz-tagview-note">{t(choosing === 'rows' ? 'reorgViewNoPlan' : 'reorgViewNoPlace')}</div>}
                  {listed.map((p) => (
                    <button key={p.id} type="button" data-view-choice={p.id} onClick={() => land(choosing, p)}>
                      {p.pageText !== undefined ? `${named(p.text)} · ${named(p.pageText)}` : named(p.text)}
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
        )}
        {chosen.length > 0 && (
          <div className="wz-tagview-bar" data-view-bar role="toolbar" aria-label={fill(t('reorgViewSelected'), { n: chosen.length })}>
            <span data-view-many>{fill(t('reorgViewSelected'), { n: chosen.length })}</span>
            {acts.map(([act, word, off]) => (
              <button key={act} type="button" data-view-act={act} aria-label={word} data-tip={word} disabled={off} aria-pressed={choosing === act} onClick={() => press(act)}><Icon of={act} /></button>
            ))}
            <button type="button" data-view-clear aria-label={t('reorgViewClear')} data-tip={t('reorgViewClear')} onClick={clear}><Icon of="close" /></button>
          </div>
        )}
      </div>
      <InkTip root={foot} />
      {editing && <Editor at={editing} onClose={() => { setEditing(null); setTick((n) => n + 1); }} onPlace={getSystemKind(getJournalEntry(editing.boardId)) === 'notes' ? () => { const at = editing; setPicked(new Set([keyOf(at)])); setWant(''); setChoosing('move'); } : undefined} />}
    </div>
  );
  return framed ? <Framed entry={entry} name={t('drawerPlaceNotes')} views={views}>{body}</Framed> : body;
}
