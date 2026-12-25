import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { notesIn } from '../../store/notesGate';
import { useTheme } from '../../store/theme';
import { flushNow, getJournalEntry, getProject, saveBoardBoxes, subscribe } from '../../store/persistence';
import { DeskFrame, useDeskFrameViewport } from '../../components/DeskFrame';
import { useCascade } from '../../components/Cascade';
import { TopRail } from '../TopRail';
import { registerFlush } from '../../store/flushRegistry';
import { liveBoxes } from '../../store/boxTombstones';
import { withCardText } from '../../store/textMarks';
import { cardTypeStyle } from '../../store/fontRoster';
import { firstLine } from '../../store/entryText';
import { routeForEntry } from '../../store/routeForEntry';
import { tagKey } from '../../store/cardTags';
import { tagList, tagName } from '../../store/tagOps';
import { listOf, projectOfEntry } from '../railData';
import { addTag, boardPlaces, canMove, copyCards, moveCards, pagePlaces, placeOnPage, planPlaces, planRows, removeTag, viewCards, type CardAt, type Done, type Place, type ViewCard } from '../../store/tagActs';
import { BoardTextBox } from '../../components/board/BoardBoxes';
import { BoardCardPopup } from '../../components/board/BoardCardPopup';
import { InkTip } from '../../components/ink/InkTip';
import { toggleTick } from '../../store/tickLines';
import { useTagViewTrip } from '../split/fullTrip';
import type { Box, JournalEntry } from '../../types';
import { useRoomSearch } from '../search/RoomSearch';

// ONE TAG'S CARDS, AS A VIEW (T4; the notes brief of Dec 9, drawing N5; Fable, 4:53 pm: Grid only for now). Every Card that says the tag, from every Board, drawn as a Card and naming its Board. Looking
// moves and copies nothing. A press selects; the bar's acts are the app's own (store/tagActs.ts); a double press opens the Card's editor. Reached from Search's Tags tab, and Back returns to where she was,
// with the search still open on its tags. Behind ?notes=1, Machina.

const fill = (s: string, vals: Record<string, string | number>): string => Object.entries(vals).reduce((acc, [k, v]) => acc.replace(`{${k}}`, () => String(v)), s);
const keyOf = (c: CardAt): string => `${c.boardId}:${c.boxId}`;
const noMeasure = (): void => {};
const BATCH = 60;       // Cards drawn at once: more than a screenful, so a tag on thousands of Cards opens as fast as one on sixty
const AHEAD = '900px';  // and the next batch is drawn before she reaches the end of this one
type Act = 'move' | 'copy' | 'page' | 'rows' | 'tag' | 'remove';

const ICON: Record<Act | 'close', string> = {
  move: 'M4 5h8v14H4zM14 12h7M18 9l3 3-3 3',
  copy: 'M9 9h11v11H9zM5 15V4h11',
  page: 'M6 3h8l4 4v14H6zM12 11v6M9 14h6',
  rows: 'M4 7h13M4 12h13M4 17h8M18 14v6M15 17h6',
  tag: 'M3 12V4h8l9 9-8 8zM15 4h6M18 1v6',
  remove: 'M3 12V4h8l9 9-8 8zM7.5 8.5h.01',
  close: 'M6 6l12 12M18 6L6 18',
};
const Icon = ({ of }: { of: Act | 'close' }) => <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true"><path d={ICON[of]} /></svg>;

export function TagView() {
  const { tag: asked = '' } = useParams<{ tag: string }>();
  const theme = useTheme();
  if (!notesIn(theme)) return <Navigate to="/" replace />;
  return <View key={tagKey(asked)} asked={asked} />;
}

const nothing = (): void => {};

/** One change to one Card, saved on its own Board. */
function writeCard(at: CardAt, change: (b: Box) => Box): void {
  const board = getJournalEntry(at.boardId);
  if (board) saveBoardBoxes(at.boardId, liveBoxes(board.boxes).map((b) => (b.id === at.boxId ? change(b) : b)));
}

/** A Board's own frame (BoardEditor's: the top bar, the rail and its pop-outs) round the view. No Tools sliver and no Tutor panel: both act on one Board. */
function Framed({ entry, viewKey, name, count, back, onEscape, children }: { entry: JournalEntry; viewKey: string; name: string; count: string; back: React.ReactNode; onEscape: (e: React.KeyboardEvent) => void; children: React.ReactNode }) {
  const navigate = useNavigate();
  const project = (entry.projectId ? getProject(entry.projectId) : null) ?? null;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: '', memberships: [], onOpenPortToBoard: nothing, onOpenPin: nothing }, project, navigate });
  const roomSearch = useRoomSearch(entry);   // Search opens here too (reorg/search/RoomSearch.tsx)
  return (
    <div className="desk-frame-host wz-tagview-host" data-tag-view={viewKey} onKeyDown={onEscape}>
      <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row="true">
        <TopRail kind="view" entry={entry} boardName={<span className="crumb-here">{name}</span>} boardAfter={<span data-view-count>{count}</span>} views={back} />
      </div>
      <div style={{ height: 16 }} />
      <DeskFrame pageKind="board" strip={cascade.strip} cascadeLayers={cascade.layers} tutor={roomSearch}>
        <div className="wz-tagview is-framed">{children}</div>
      </DeskFrame>
    </div>
  );
}

function View({ asked }: { asked: string }) {
  const framed = useDeskFrameViewport();
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const from = (useLocation().state as { fromId?: string } | null)?.fromId;
  const came = from ? getJournalEntry(from) : null;
  const project = came ? projectOfEntry(came) : null;   // the app's Project, as Search reads it (its drawer, or the Journal), not one story's set
  const key = tagKey(asked);
  useTagViewTrip();   // she may have come through a chip beside a Page

  const [tick, setTick] = useState(0);
  const [reach, setReach] = useState<'all' | 'project'>('all');
  const [grouped, setGrouped] = useState(false);
  const [picked, setPicked] = useState<ReadonlySet<string>>(new Set());
  const [choosing, setChoosing] = useState<Act | null>(null);
  const [want, setWant] = useState('');
  const [said, setSaid] = useState<{ line: string; undo?: () => boolean } | null>(null);
  const [editing, setEditing] = useState<CardAt | null>(null);
  const [limit, setLimit] = useState(BATCH);
  const [end, setEnd] = useState<HTMLDivElement | null>(null);   // a mark after the last Card drawn
  useEffect(() => {
    if (!end) return;
    // a new watch for each batch: it looks once at the start, so a mark still in reach draws the next one too
    const watch = new IntersectionObserver((seen) => {
      if (!seen.some((s) => s.isIntersecting)) return;
      watch.disconnect();
      setLimit((n) => n + BATCH);
    }, { root: end.closest('.wz-tagview'), rootMargin: `0px 0px ${AHEAD} 0px` });
    watch.observe(end);
    return () => watch.disconnect();
  }, [end, limit]);
  const editingRef = useRef(false);
  const foot = useRef<HTMLDivElement>(null);   // the bar's icons name themselves (InkTip)
  editingRef.current = !!editing;
  // the store tells every screen after any save; while a Card's editor is open the Cards behind it are left as they are, so her typing never re-reads every Board
  useEffect(() => subscribe(() => { if (!editingRef.current) setTick((n) => n + 1); }), []);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const all = useMemo(() => viewCards(key), [key, tick]);
  const inProject = reach === 'project' && project != null ? listOf(project) : null;
  const here = inProject ? new Set([...inProject.docs.flatMap((d) => d.boards), ...inProject.boards.map((b) => b.board)].map((b) => b.id)) : null;
  const cards = all.filter((c) => !here || here.has(c.boardId));
  const chosen = cards.filter((c) => picked.has(keyOf(c)));
  // one spelling everywhere (cardTags.ts herTags). tagList() reads every Card, so it is asked when the Cards change, never on each press or scroll
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const spelled = useMemo(() => tagList().find((x) => x.key === key)?.tag, [key, tick]);
  const shown = spelled ?? asked;
  const name = `#${shown}`;
  const named = (text: string | undefined): string => ((text ?? '').trim() ? firstLine(text ?? '') : t('reorgUntitled'));
  const boards = new Set(cards.map((c) => c.boardId)).size;
  const countLine = cards.length === 1 ? t('reorgViewCountOne') : fill(t(boards === 1 ? 'reorgViewCountOneBoard' : 'reorgViewCount'), { n: cards.length, m: boards });

  const toggle = (c: CardAt) => { setChoosing(null); setPicked((was) => { const next = new Set(was); if (next.has(keyOf(c))) next.delete(keyOf(c)); else next.add(keyOf(c)); return next; }); };
  const clear = () => { setPicked(new Set()); setChoosing(null); };

  const finish = (done: Done, one: DeskTermId, many: DeskTermId, vals: Record<string, string>) => {
    setSaid(done.n ? { line: fill(t(done.n === 1 ? one : many), { ...vals, n: done.n }), undo: done.undo } : { line: t('reorgViewNothing') });
    clear();
    setTick((n) => n + 1);
  };
  const land = (act: Act, place: Place) => {
    const where = named(place.text);
    if (act === 'copy') finish(copyCards(chosen, place.id), 'reorgViewCopiedOne', 'reorgViewCopied', { where });
    else if (act === 'move') finish(moveCards(chosen, place.id), 'reorgViewMovedOne', 'reorgViewMoved', { where });
    else if (act === 'rows') finish(planRows(chosen, place.id), 'reorgViewRowsOne', 'reorgViewRows', { where });
    else if (act === 'page') finish(placeOnPage(chosen, place.id), 'reorgViewPlacedOne', 'reorgViewPlaced', { where });
  };
  const press = (act: Act) => {
    if (act === 'remove') { finish(removeTag(chosen, key), 'reorgViewRemovedOne', 'reorgViewRemoved', { tag: name }); return; }
    setWant('');
    setChoosing((was) => (was === act ? null : act));
  };
  const writeTag = () => {
    const next = tagName(want);
    if (!next) return;
    finish(addTag(chosen, next), 'reorgViewTaggedOne', 'reorgViewTagged', { tag: `#${next}` });
  };
  const undo = () => {
    if (!said?.undo) return;
    setSaid({ line: t(said.undo() ? 'reorgReplaceUndone' : 'reorgReplaceUndoNo') });
    setTick((n) => n + 1);
  };
  const back = () => { flushNow(); if (came) navigate(routeForEntry(came)); else navigate(-1); };

  const places = (): Place[] => {
    if (!choosing || choosing === 'tag' || choosing === 'remove') return [];
    const list = choosing === 'rows' ? planPlaces() : choosing === 'page' ? pagePlaces() : boardPlaces();
    const q = want.trim().toLowerCase();
    return list.filter((p) => !q || `${p.text} ${p.pageText ?? ''}`.toLowerCase().includes(q));
  };

  // a tick box ticks here as on its Board; a chip is a door to its own tag's view (this view's own tag is open already, so its chip is the Card)
  const tickOn = (c: ViewCard, line: number) => writeCard(c, (b) => withCardText(b, toggleTick(b.text ?? '', line)));
  const openTag = (c: ViewCard, other: string) => { if (other === key) toggle(c); else { flushNow(); navigate(`/tags/${encodeURIComponent(other)}`, { state: { fromId: from } }); } };
  const face = (c: ViewCard) => (
    <div key={keyOf(c)} className="wz-tagview-card" data-view-card={c.boxId} role="button" tabIndex={0} aria-pressed={picked.has(keyOf(c))}
      onClick={() => toggle(c)} onDoubleClick={() => { clear(); setEditing(c); }}
      onKeyDown={(e) => { if (e.key === ' ') { e.preventDefault(); toggle(c); } else if (e.key === 'Enter') { e.preventDefault(); clear(); setEditing(c); } }}>
      <BoardTextBox boxId={c.boxId} initialText={c.box.text ?? ''} textMarks={c.box.textMarks} file={c.box.file} talk={c.box.talk} measureRef={noMeasure} typeStyle={cardTypeStyle(c.box.fontFace, c.box.fontSize)}
        onTick={(line) => tickOn(c, line)} onTag={(other) => openTag(c, other)} />
      <div className="wz-tagview-on" data-view-on>{fill(t('reorgViewOn'), { name: named(c.boardText) })}</div>
    </div>
  );
  const groups = grouped
    ? [...new Set(cards.map((c) => c.boardId))].map((id) => ({ id, name: named(cards.find((c) => c.boardId === id)?.boardText), cards: cards.filter((c) => c.boardId === id) })).sort((a, b) => a.name.localeCompare(b.name))
    : null;
  // only the first `limit` Cards are drawn; the acts, the counts and the groups are worked from all of them
  let room = limit;
  const drawnGroups = groups?.flatMap((g) => { const part = g.cards.slice(0, room); room -= part.length; return part.length ? [{ ...g, cards: part }] : []; }) ?? null;

  const acts: [Act, string, boolean][] = [
    ['move', t('reorgViewMove'), chosen.some((c) => !canMove(c))],
    ['copy', t('reorgViewCopy'), false],
    ['page', t('reorgViewPlace'), false],
    ['rows', t('reorgViewMakeRows'), false],
    ['tag', t('reorgViewAddTag'), false],
    ['remove', fill(t('reorgViewRemove'), { tag: name }), false],
  ];
  const listed = places();

  const onEscape = (e: React.KeyboardEvent) => { if (e.key === 'Escape' && !editing) { e.preventDefault(); if (choosing) setChoosing(null); else clear(); } };
  const backChip = <button type="button" className="wz-tagview-back" data-view-back onClick={back}>{came ? fill(t('reorgSearchBack'), { where: named(came.text) }) : t('reorgSearchClose')}</button>;
  // the rail speaks for the Page she came from; opened by its address or after a reload, for the Board of the first Card
  const stands = framed ? came ?? (all[0] ? getJournalEntry(all[0].boardId) : null) : null;
  const head = (
      <div className="wz-tagview-head">
        {!stands && backChip}
        {!stands && <h1 className="wz-tagview-tag">{name}</h1>}
        {!stands && <span className="wz-tagview-count" data-view-count>{countLine}</span>}
        <select className="wz-tagview-reach" data-view-reach aria-label={t('reorgSearchReachLabel')} value={reach} onChange={(e) => { clear(); setLimit(BATCH); setReach(e.target.value as 'all' | 'project'); }}>
          <option value="all">{t('reorgSearchReachAll')}</option>
          <option value="project" disabled={project == null}>{t('reorgSearchReachProject')}</option>
        </select>
        <button type="button" className="wz-tagview-group-by" data-view-group-by aria-pressed={grouped} onClick={() => { setLimit(BATCH); setGrouped(!grouped); }}>{t('reorgViewGroupBy')}</button>
      </div>
  );
  const body = (
    <>
      {head}
      {cards.length === 0 && <div className="wz-tagview-none">{t('reorgViewNone')}</div>}
      {drawnGroups
        ? drawnGroups.map((g) => (
          <section key={g.id} className="wz-tagview-group" data-view-group={g.id}>
            <h2>{g.name}</h2>
            <div className="wz-tagview-grid">{g.cards.map(face)}</div>
          </section>
        ))
        : <div className="wz-tagview-grid">{cards.slice(0, limit).map(face)}</div>}
      {limit < cards.length && <div ref={setEnd} className="wz-tagview-more" data-view-more aria-hidden="true" />}

      <div className="wz-tagview-foot" ref={foot}>
        {said && (
          <div className="wz-tagview-said">
            <span data-view-said role="status">{said.line}</span>
            {said.undo && <button type="button" data-view-undo onClick={undo}>{t('reorgReplaceUndo')}</button>}
          </div>
        )}
        {choosing && chosen.length > 0 && (
          <div className="wz-tagview-choose" data-view-choose={choosing}>
            <input type="text" autoFocus autoComplete="off" data-view-newtag={choosing === 'tag' ? '' : undefined} value={want} onChange={(e) => setWant(e.target.value)}
              aria-label={t(choosing === 'tag' ? 'boardFilterTag' : 'reorgViewFind')} placeholder={t(choosing === 'tag' ? 'boardFilterTag' : 'reorgViewFind')}
              onKeyDown={(e) => { if (e.key === 'Enter' && choosing === 'tag') { e.preventDefault(); writeTag(); } }} />
            {choosing === 'tag' && want.trim() !== '' && !tagName(want) && <div className="wz-tagview-note" role="status">{t('reorgTagsBadName')}</div>}
            {choosing !== 'tag' && (
              <div className="wz-tagview-places">
                {listed.length === 0 && <div className="wz-tagview-note">{t(choosing === 'rows' ? 'reorgViewNoPlan' : 'reorgViewNoPlace')}</div>}
                {listed.map((p) => (
                  <button key={p.id} type="button" data-view-choice={p.id} onClick={() => land(choosing, p)}>
                    {p.pageText !== undefined ? `${named(p.text)} · ${named(p.pageText)}` : named(p.text)}
                  </button>
                ))}
              </div>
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
      {editing && <Editor at={editing} onClose={() => { setEditing(null); setTick((n) => n + 1); }} />}
    </>
  );
  return stands
    ? <Framed entry={stands} viewKey={key} name={name} count={countLine} back={backChip} onEscape={onEscape}>{body}</Framed>
    : <div className="wz-tagview" data-tag-view={key} onKeyDown={onEscape}>{body}</div>;
}

/** The Card's own editor, as on its Board: her words are saved there, a moment after she stops and when it closes. */
export function Editor({ at, onClose }: { at: CardAt; onClose: () => void }) {
  const [box] = useState<Box | undefined>(() => liveBoxes(getJournalEntry(at.boardId)?.boxes).find((b) => b.id === at.boxId));
  const pending = useRef<string | null>(null);
  const timer = useRef(0);
  const write = useCallback((change: (b: Box) => Box) => writeCard(at, change), [at]);
  const save = useCallback(() => {
    window.clearTimeout(timer.current);
    const words = pending.current;
    pending.current = null;
    if (words !== null) write((b) => withCardText(b, words));
  }, [write]);
  useEffect(() => {
    const hide = () => { if (document.visibilityState === 'hidden') { save(); flushNow(); } };
    document.addEventListener('visibilitychange', hide);
    const unregister = registerFlush(save);
    return () => { unregister(); document.removeEventListener('visibilitychange', hide); save(); flushNow(); };
  }, [save]);
  if (!box) return null;
  return (
    <BoardCardPopup
      initialText={box.text ?? ''}
      talk={box.talk}
      whole={!box.deckStep}
      fontFace={box.fontFace}
      fontSize={box.fontSize}
      onCommit={(text) => { pending.current = text; window.clearTimeout(timer.current); timer.current = window.setTimeout(save, 800); }}
      onType={(patch) => write((b) => ({ ...b, ...patch }))}
      onClose={() => { save(); flushNow(); onClose(); }}
    />
  );
}
