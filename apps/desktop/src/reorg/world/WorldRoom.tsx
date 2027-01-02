import { Fragment, Suspense, lazy, useEffect, useLayoutEffect, useReducer, useRef, useState, memo, type CSSProperties } from 'react';
import { Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import type { Box, JournalEntry, StoredFace } from '../../types';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useTheme } from '../../store/theme';
import { useRailNames } from '../railNames';
import { flushNow, generateId, getDrawer, getJournalEntry, getProject, subscribe } from '../../store/persistence';
import { registerFlush } from '../../store/flushRegistry';
import { liveBoxes } from '../../store/boxTombstones';
import { characterOn, characterPath, fromCharacter, goingIn, screenOn, takeLeft } from '../character/door';
import { houseLinkOf } from '../character/kindData';
import { placeOf } from '../character/characterData';
import { openSplit, splitPageNow } from '../split/splitStore';
import { askReturn, getWayBack } from '../../store/wayBack';
import { routeForEntry } from '../../store/routeForEntry';
import { withCardText } from '../../store/textMarks';
import { promptToShow } from '../../store/guided';
import { boardName, firstLine } from '../../store/entryText';
import { ownName } from '../pageHead';
import { sectionsOf } from '../../store/place';
import { tagKey } from '../../store/cardTags';
import { useFileUrl } from '../../store/useFileUrl';
import { ageAt, byWhen, carrying, peopleRows, timelineRows, type EventRow, type PersonRow, type WorldBoard, type WorldSlot } from '../../store/worldRoom';
import { whenOf, withNewEvent } from '../../store/eventKind';
import { DeskFrame, useDeskFrameViewport } from '../../components/DeskFrame';
import { useCascade } from '../../components/Cascade';
import { BoardCardPopup } from '../../components/board/BoardCardPopup';
import { TopRail } from '../TopRail';
import { listOf } from '../railData';
import { CardFace, CardFacts, faceKind } from '../CardFields';
import { SplitBoard } from '../split/SplitBoard';
import { tripBeside } from '../split/fullTrip';
import { boardBoxes, makeBoard, personDraft, startOf, worldIn, worldOn, writeBoard } from './worldData';
import { kindsOn } from '../../store/cardKinds';
import { STUDIO_GATE } from '../../store/studioGate';
import { DiceDoor } from '../../studio/dice/DiceDoor';
import { DieMark } from '../../studio/dice/dieMarks';
import { makeRolled, worldDiceHost } from './worldDice';
import { later } from '../../components/later';
import { useFacesKeeper } from '../../studio/faces/askFaces';
import { LeftOpenRow } from '../LeftOpenRow';
import { KeptFigure } from '../KeptFigure';
import { WhereSaidOnCard } from '../WhereSaid';
import { useWorldTrip, worldTrip } from './worldTrip';
import { landRecord } from '../../store/boardLand';
import { lookInForce } from '../../studio/map/looks/names';
import { placesOn } from '../../studio/atlas/board';
import { SITE } from '../../studio/atlas/signs';
import { atlasOn } from '../../studio/atlas/gate';   // the new map has its own two presses on an empty Map (MAPS)
import { sceneKind } from '../../store/sceneKind';
import { useArriving } from '../../studio/world/arriving';
import { useRoomSearch } from '../search/RoomSearch';

// THE WORLD ROOM (PRESETS-B; Fable, Dec 23; world-room-build-brief-dec23.md tip 1; the Wrizors' picture 01). One table with three things on it: People, the Map and the Timeline, each one of her Project's own
// Boards, live, never a copy. People and the Timeline are lists of her Cards at reading size; only the Map is a Board's canvas. It lays itself out by the room it is GIVEN, never the window's (section 3a):
// the Map takes the left and all the width there is, both lists stand at its right, one above the other (Nick, Dec 31, 1:45 am: "on the same side (right side), making more room for the map"); where the room is
// too low for two, the right side shows one of them, by name; in a narrow room one thing at a time. Nothing is saved by looking.
//
// NO CARD COVERS THE MAP: an opened Card stands in a side panel's place (the pop-up's own "beside" seat).

// a person's road across the Map (MAPS; studio/map/follow/), loaded once she has chosen a person
import '../../styles/82-world-room.css';
const WorldFollow = lazy(() => import('../../studio/map/follow/WorldFollow'));
const RollWindow = later(9, () => import('../../studio/dice/RollWindow').then((m) => m.RollWindow), (p) => p.onShut());   // Roll for Ideas opens on a press

type Side = WorldSlot;
/** what may stand at the Map's right: one at a time, three tabs (Nick, Dec 31: "Let's have People, Places, and Timelines be three tabs that a User switches between instead of having them on top of each other"). Places is the Map's own Board, read as a list */
type Listed = 'people' | 'places' | 'timeline';
const LISTS: readonly Listed[] = ['people', 'places', 'timeline'];
const NAMES: Record<Side | 'places', DeskTermId> = { people: 'guideProjBoardTtPeople', places: 'worldPlaces', map: 'boardKindMap', timeline: 'guideProjBoardTimeline' };
const MID = 1000;    // the Map and its right side
const TALL = 740;    // room for both lists, one above the other
const SAVE_MS = 600;

export default function WorldRoom() {
  const { id = '' } = useParams();
  const theme = useTheme();
  if (!getDrawer(id) || !worldOn(theme)) return <Navigate to="/" replace />;
  return <Room key={id} drawerId={id} />;
}

/** What the rail and the top row stand on: the Page she left, else the Project's first Page or Board. */
function anchorOf(drawerId: string): JournalEntry | null {
  const trip = worldTrip();
  const page = trip?.drawerId === drawerId ? getJournalEntry(trip.pageId) : null;
  if (page && !page.deletedAt) return page;
  const list = listOf(drawerId);
  return list.docs[0]?.parts[0] ?? list.boards[0]?.board ?? null;
}

function Room({ drawerId }: { drawerId: string }) {
  const [anchor] = useState(() => anchorOf(drawerId));
  const entry = anchor ? getJournalEntry(anchor.id) ?? anchor : null;
  return entry ? <Framed drawerId={drawerId} entry={entry} /> : <Navigate to="/" replace />;
}

function Framed({ drawerId, entry }: { drawerId: string; entry: JournalEntry }) {
  const navigate = useNavigate();
  const { t } = useDeskLexicon();
  const framed = useDeskFrameViewport();   // under 1100 px the frame is not shown at all (its own gate), so the room stands without it
  const project = (entry.projectId ? getProject(entry.projectId) : null) ?? null;
  const cascade = useCascade({ subject: { kind: 'page', entry, homeLabel: firstLine(entry.text), memberships: [], onOpenPortToBoard: () => {}, onOpenPin: () => {} }, project, navigate });
  const roomSearch = useRoomSearch(entry);   // Search opens here too (reorg/search/RoomSearch.tsx)
  // Pages → and Esc: the Page she left, her caret where it was (the app's own way back, store/wayBack.ts)
  const goBack = () => {
    flushNow();
    const trip = worldTrip();
    const page = trip?.drawerId === drawerId ? getJournalEntry(trip.pageId) : null;
    if (page && !page.deletedAt) {
      const wb = getWayBack();
      if (trip?.beside && !trip.noSplit) tripBeside(page.id, `world:${drawerId}`);   // she came from the World beside her Page: it stands there again
      askReturn(page.id);
      navigate(wb && wb.entryId === page.id ? wb.route : routeForEntry(page));
      return;
    }
    navigate(routeForEntry(entry));
  };
  const left = useWorldTrip();
  const fromPage = left?.drawerId === drawerId && !getJournalEntry(left.pageId)?.deletedAt && getJournalEntry(left.pageId) ? left : null;
  const goBeside = () => {
    if (!fromPage) return;
    flushNow();
    tripBeside(fromPage.pageId, `world:${drawerId}`);
    askReturn(fromPage.pageId);
    navigate(routeForEntry(getJournalEntry(fromPage.pageId) as JournalEntry));
  };
  const back = useRef(goBack);
  back.current = goBack;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || e.defaultPrevented) return;
      if ((e.target as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"], [role="dialog"], [data-split-board]')) return;
      // something that Esc shuts first is open: a Card, a pop-out, the top row's drop
      if (document.querySelector('[role="dialog"], [data-world-menu], [data-world-tag-off], [data-reorg-rail] .wz-strip-item.active:not([data-world-door]), [data-top-parts-drop]')) return;
      back.current();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);
  return (
    <div className="desk-frame-host wz-world-host">
      <div className="chrome-fade chrome-top sprint-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12 }} data-reorg-top-row="true">
        <TopRail kind="view" entry={entry} boardName={<span className="crumb-here" data-said="">{t('worldRoom')}</span>}
          views={<>
            <button type="button" className="reorg-top-back wz-world-pages" data-world-pages="" onClick={goBack}>{t('worldToPages')}</button>
            {/* the whole World beside the Page she came from (the brief, 3a) */}
            {fromPage && !fromPage.noSplit && <button type="button" className="wz-world-add" data-world-split="all" aria-label={t('reorgSplitOpen')} title={t('reorgSplitOpen')} onClick={goBeside}><SplitMark /></button>}
          </>} />
      </div>
      <div style={{ height: 16 }} />
      {framed ? (
        <DeskFrame pageKind="board" strip={cascade.strip} cascadeLayers={cascade.layers} tutor={roomSearch}>
          <Table drawerId={drawerId} />
        </DeskFrame>
      ) : <div className="wz-world-bare"><Table drawerId={drawerId} /></div>}
    </div>
  );
}

/** An opened Card: on a Board, or not written yet (a person, an event of an empty place). */
// `draft`: a Card not written yet. `trial` is what its Board will hold with it, in memory only: the Card is drawn from it as it will be, its fields usable, before her first word; `tried` is what she has set in them, done once more on the Board when that word comes (NOMAD, Dec 27: it was blank until then)
interface Opened { slot: Side; board: string | null; card: string; draft?: Box; trial?: Box[]; tried?: ((was: Box[]) => Box[])[] }
interface Seat { top: number; right: number; width: number; bottom: number }

const LIST_MARK: Record<Side | 'places', string> = {
  people: 'M12 11.500a3.600 3.600 0 1 0 0-7.200 3.600 3.600 0 0 0 0 7.200zM5 20c.5-3.800 3.300-5.700 7-5.700s6.500 1.900 7 5.700', places: 'M12 21s6.300-6.200 6.300-11.100a6.300 6.300 0 1 0-12.600 0C5.700 14.800 12 21 12 21zM12 12.300a2.400 2.400 0 1 0 0-4.800 2.400 2.400 0 0 0 0 4.800z',
  timeline: 'M6 3.500v17M6 7.500h.01M10.500 7.500h9M6 12.500h.01M10.500 12.500h6M6 17.500h.01M10.500 17.500h8', map: 'M3.500 6.500l5.500-2 6 2 5.500-2v13l-5.500 2-6-2-5.500 2zM9 4.500v13M15 6.500v13',
};
const ListMark = ({ of }: { of: Side | 'places' }) => <svg className="wz-world-mark" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={LIST_MARK[of]} /></svg>;
const SplitMark = () => <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M3 5h18v14H3zM12 5v14" /></svg>;

/** The whole World beside her Page (the brief, 3a; reorg/split/SplitHost.tsx): the same table, laid out by the width of the split's side. Her Page saves as she types; this draws again only when a Board of her
 *  Project has changed, never for her words. */
export const WorldBeside = memo(function WorldBeside({ drawerId }: { drawerId: string }) {
  return <Table drawerId={drawerId} inSplit />;
});

function Table({ drawerId, inSplit = false }: { drawerId: string; inSplit?: boolean }) {
  const { t } = useDeskLexicon();
  const [, bump] = useReducer((n: number) => n + 1, 0);
  // drawn again when a Board of this Project changes, not at every save (a save of the Page she is writing changes none)
  const boardsNow = () => { const l = listOf(drawerId); return [...l.docs.flatMap((d) => d.boards), ...l.boards.map((b) => b.board)].map((e) => `${e.id}:${e.updatedAt}:${liveBoxes(e.boxes).length}:${e.strokes?.length ?? 0}`).join('|'); };
  const boardsSeen = useRef<string | null>(null);
  if (boardsSeen.current === null) boardsSeen.current = boardsNow();
  useEffect(() => subscribe(() => { const next = boardsNow(); if (next !== boardsSeen.current) { boardsSeen.current = next; bump(); } }), [drawerId]);   // eslint-disable-line react-hooks/exhaustive-deps
  const [table, setTable] = useState<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(0), [height, setHeight] = useState(0);
  useLayoutEffect(() => {
    if (!table) return;
    const read = () => { setWidth(table.clientWidth); setHeight(table.clientHeight); };
    const watch = new ResizeObserver(read);
    watch.observe(table);
    read();
    return () => watch.disconnect();
  }, [table]);
  const theme = useTheme(), named = useRailNames() && theme === 'plateau';   // Arbor's rail has its words beside it: with them on, the room begins after them (CHAT 1 saw them printed over the first head, Dec 31)
  const tier = (width < MID ? 'narrow' : 'mid') as 'narrow' | 'mid' | 'both';   // (until Dec 31 a tall window stacked the two lists, 'both')
  // sizes go by the width the room is given: 0 at a 1366 screen's, 1 at a 2560's, even between (the stylesheet's --wt)
  const given = Math.min(1, Math.max(0, (width - 1366) / 1194));
  const [side, setSide] = useState<Listed>('people');
  const [one, setOne] = useState<Side | 'places'>('map');
  const [open, setOpen] = useState<Opened | null>(null);
  const [seat, setSeat] = useState<Seat | null>(null);

  const { boards, room } = worldIn(drawerId, t);
  const byId = (id: string | null | undefined): WorldBoard | undefined => (id ? boards.find((b) => b.id === id) : undefined);
  // ▾: another of her Boards in a place, for this visit only; nothing is saved (the brief, section 3)
  const [picked, setPicked] = useState<Partial<Record<Side, string>>>({});
  const [menu, setMenu] = useState<Side | null>(null);
  useEffect(() => {
    if (!menu) return undefined;
    const away = (e: Event) => { if (e.type === 'keydown' ? (e as KeyboardEvent).key === 'Escape' : !(e.target as Element).closest?.('[data-world-menu], [data-world-pick]')) setMenu(null); };
    document.addEventListener('keydown', away);
    document.addEventListener('pointerdown', away);
    return () => { document.removeEventListener('keydown', away); document.removeEventListener('pointerdown', away); };
  }, [menu]);
  const standing = (slot: Side): WorldBoard | undefined => byId(picked[slot]) ?? byId(room[slot].board);
  const [roadStands, setRoadStands] = useState(false);   // MAPS: a person's road is drawn on today's map
  const peopleBoard = standing('people'), mapBoard = standing('map'), timelineBoard = standing('timeline');
  // she has just come in: the theme's own arrival, once (studio/world/arriving.ts). Where it uncovers the land it waits for the land's picture; Machina's lays three sheets on the table, so it plays at once
  const land = mapBoard ? landRecord(liveBoxes(getJournalEntry(mapBoard.id)?.boxes).find((b) => b.kind === 'board-meta')?.land) : null;
  useArriving(table, { off: inSplit, picture: !land?.held || theme === 'machina' ? null : atlasOn() && !sceneKind(land.held) ? '[data-atlas][data-stands]' : lookInForce(land.look, theme) === 'machina' ? '[data-map-land][data-painted]' : '[data-map-look]' });
  // the Page she came from: the split mark puts a panel's Board beside it, and her there
  const trip = worldTrip();
  const came = !inSplit && trip?.drawerId === drawerId && !trip.noSplit ? getJournalEntry(trip.pageId) : null;
  const beside = (boardId: string) => {
    if (!came || came.deletedAt) return;
    flushRef.current();
    flushNow();
    tripBeside(came.id, boardId);
    askReturn(came.id);
    navigate(routeForEntry(came));
  };
  // ---- one tag (05), and how old someone was (03c): for this visit only ----
  const [tag, setTag] = useState<string | null>(null);
  const toggleTag = (x: string) => setTag((was) => (was !== null && tagKey(was) === tagKey(x) ? null : x));
  const asked = (useLocation().state as { follow?: { board: string; card: string } } | null)?.follow;   // from a person's own screen, asking for their road
  const [aged, setAged] = useState<string | null>(asked?.card ?? null);   // the person she last opened: the Timeline says their age until she puts it away
  const chose = useRef(false);
  if (aged !== null) chose.current = true;
  useEffect(() => {
    if (tag === null) return undefined;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' && !e.defaultPrevented && !document.querySelector('.board-popup-backdrop [role="dialog"], [data-world-menu]')) setTag(null); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [tag]);
  const words = { event: t('eventKind'), when: t('eventFieldWhen') };
  // nothing is listed before the room has been measured: that first drawing shows no panel
  const people: PersonRow[] = peopleBoard && width ? peopleRows(peopleBoard, boards) : [];
  const events: EventRow[] = timelineBoard && width ? timelineRows(timelineBoard, boards, words) : [];
  const places = mapBoard && width ? placesOn(liveBoxes(mapBoard.boxes)) : [];
  const counts: Record<Side | 'places', number> = { people: people.length, places: places.length, map: 0, timeline: events.length };
  const carried = tag !== null && width ? carrying(tag, { has: true, people: { board: peopleBoard?.id ?? null, others: [] }, map: { board: mapBoard?.id ?? null, others: [] }, timeline: { board: timelineBoard?.id ?? null, others: [] } }, boards) : null;
  const off = (slot: Side, card: string): '' | undefined => (carried && !carried[slot].includes(card) ? '' : undefined);
  const quietOnMap = carried && mapBoard ? new Set(liveBoxes(mapBoard.boxes).filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta' && !carried.map.includes(b.id)).map((b) => b.id)) : undefined;
  const agedRow = aged ? people.find((r) => r.card === aged && r.born) : undefined;

  // where an opened Card stands: it takes a panel's place whole (picture 06a), never the Map's: where both lists show, the other one's, and more of the side than that list had, so that the list she pressed stays in sight; else the list that shows
  // narrow: one panel at a time, the Map first; a list's opened Card keeps its list in view while the grip narrows the room
  const shown: Side | 'places' = open && open.slot !== 'map' && tier === 'narrow' ? open.slot : one;
  const seatSlot: Side | 'places' = tier === 'both' ? (open?.slot === 'timeline' ? 'people' : 'timeline') : tier === 'mid' ? side : shown;
  const pickNarrow = (s: Side | 'places') => { setOne(s); if (s !== 'map') setSide(s); };
  const seatAt = (): void => {
    const at = table?.querySelector<HTMLElement>(`[data-world-panel="${seatSlot}"] [data-world-body]`);
    if (!at) return;
    const r = at.getBoundingClientRect();
    setSeat({ top: Math.round(r.top), right: Math.round(window.innerWidth - r.right), width: Math.round(r.width), bottom: Math.round(window.innerHeight - r.bottom) });   // its foot goes to the pop-up too, so the Card fills the body with nothing written on the page's root
  };
  useLayoutEffect(() => { if (open) seatAt(); }, [open?.card, tier, width, height, seatSlot]);   // eslint-disable-line react-hooks/exhaustive-deps
  // her list gives most of the side to the Card: the row she pressed stays in sight in what is left of it
  useLayoutEffect(() => { if (open && tier === 'both') table?.querySelector(`.wz-world-row:has(> [data-world-card="${CSS.escape(open.card)}"])`)?.scrollIntoView({ block: 'nearest' }); }, [open?.card, tier]);   // eslint-disable-line react-hooks/exhaustive-deps

  // ---- the opened Card's words: held for a moment, written on close, on the timer, on leaving and on the sign-out flush ----
  const openRef = useRef(open);
  openRef.current = open;
  const held = useRef<{ card: string; board: string; text: string } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const h = held.current;
    held.current = null;
    if (h && boardBoxes(h.board).some((b) => b.id === h.card && b.text !== h.text)) writeBoard(h.board, (was) => was.map((b) => (b.id === h.card ? withCardText(b, h.text) : b)));
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(() => {
    const unregister = registerFlush(() => flushRef.current());
    return () => { unregister(); flushRef.current(); };
  }, []);
  const onText = (text: string) => {
    const o = openRef.current;
    if (!o) return;
    if (o.draft) {
      // HER FIRST WORD: only now is the person written, and only now is an empty place given its Board
      if (!text.trim()) return;
      const board = o.board ?? makeBoard(drawerId, o.slot, t);
      if (!board) return;
      const card = o.draft;
      writeBoard(board, (was) => (o.tried ?? []).reduce((boxes, set) => set(boxes), o.slot === 'timeline' ? withNewEvent(was, { after: null, id: card.id, say: t, now: new Date().toISOString() }) : [...was, card]).map((b) => (b.id === card.id ? withCardText(b, text) : b)));
      const written: Opened = { slot: o.slot, board, card: card.id };
      openRef.current = written;
      setOpen(written);
      return;
    }
    held.current = { card: o.card, board: o.board as string, text };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => flushRef.current(), SAVE_MS);
  };
  const onType = (patch: { fontFace?: StoredFace; fontSize?: number }) => {
    const o = openRef.current;
    if (!o || o.draft || !o.board) return;
    flushRef.current();
    writeBoard(o.board, (was) => was.map((b) => (b.id === o.card ? { ...b, ...patch } : b)));
  };
  const shut = () => {
    const o = openRef.current;
    flushRef.current();
    // an event made between two Cards and left with no word and no When was never written
    if (o?.board && !o.draft && o.slot === 'timeline') {
      const boxes = boardBoxes(o.board);
      const card = boxes.find((b) => b.id === o.card);
      if (card && !card.text?.trim() && !whenOf(boxes, card, words) && !card.deckStep) writeBoard(o.board, (was) => was.filter((b) => b.id !== o.card));
    }
    openRef.current = null;
    setOpen(null);
    // the keyboard goes back to the row the Card was opened from, and the row into sight: it was nowhere, and a person just made stood under the list's foot (NOMAD, Dec 26)
    if (o) standAt(o.card);
  };
  const standAt = (card: string) => window.requestAnimationFrame(() => window.requestAnimationFrame(() => {
    const row = table?.querySelector<HTMLElement>(`[data-world-card="${CSS.escape(card)}"]`);
    if (!row || openRef.current) return;
    (row.closest('.wz-world-row') ?? row).scrollIntoView({ block: 'nearest' });   // the whole row: the name's own button is shorter
    if (!document.activeElement || document.activeElement === document.body) row.focus({ preventScroll: true });
  }));
  // back from a person's own screen: the list stands where they are
  const listed = !inSplit && people.length > 0 && peopleBoard ? peopleBoard.id : null;
  useEffect(() => { const card = listed ? takeLeft(listed) : null; if (card) standAt(card); }, [listed]);   // eslint-disable-line react-hooks/exhaustive-deps
  const press = (slot: Side, board: string, card: string) => { flushRef.current(); if (slot === 'people') setAged(card); setOpen({ slot, board, card }); };
  const addPerson = () => {
    flushRef.current();
    const there = peopleBoard ? boardBoxes(peopleBoard.id) : startOf('people', t), draft = personDraft(there);
    setOpen({ slot: 'people', board: peopleBoard?.id ?? null, card: draft.id, draft, trial: [...there, draft], tried: [] });
  };
  // a + on the Timeline: on a Board, the Card is made there at once, her caret in its words (Fable, Dec 26); in an empty place nothing is written until her first word
  const addEvent = (after: string | null) => {
    flushRef.current();
    const id = generateId();
    if (!timelineBoard) {
      const trial = withNewEvent(startOf('timeline', t), { after: null, id, say: t, now: new Date().toISOString() });
      setOpen({ slot: 'timeline', board: null, card: id, draft: trial.find((b) => b.id === id) ?? { id, kind: 'text', x: 0.05, y: 0.05, w: 0.28, h: 0.1, z: 1, text: '' }, trial, tried: [] });
      return;
    }
    writeBoard(timelineBoard.id, (was) => withNewEvent(was, { after, id, say: t, now: new Date().toISOString() }));
    setOpen({ slot: 'timeline', board: timelineBoard.id, card: id });   // the caret goes to its words, as on every Card (Fable, Dec 26)
  };
  // her first mark on an empty Map is the Board itself, opened on its own screen, where Ink is
  const navigate = useNavigate();
  const drawMap = () => {
    const board = mapBoard?.id ?? makeBoard(drawerId, 'map', t);
    const made = board ? getJournalEntry(board) : null;
    if (made) { flushNow(); navigate(routeForEntry(made)); }
  };

  // the pop-up keeps the callbacks it was mounted with: they are read through refs
  const onTextRef = useRef(onText);
  onTextRef.current = onText;
  const onTypeRef = useRef(onType);
  onTypeRef.current = onType;
  const shutRef = useRef(shut);
  shutRef.current = shut;
  const openBoxes = open?.trial ?? (open?.board ? boardBoxes(open.board) : []);
  const openBox = open ? (openBoxes.find((b) => b.id === open.card) ?? open.draft) : undefined;
  // what she sets in a Card's fields: on its Board at once, or, before her first word, in memory
  const setFact = (fn: (was: Box[]) => Box[]) => { const o = openRef.current; if (!o) return; if (!o.draft) { writeBoard(o.board as string, fn); bump(); return; } const next: Opened = { ...o, trial: fn(o.trial ?? [o.draft]), tried: [...(o.tried ?? []), fn] }; openRef.current = next; setOpen(next); };
  const place = { kind: 'drawer' as const, id: drawerId };
  // what the opened Card is, for its panel's head
  const kindName = !open || !openBox ? '' : open.draft ? t(open.slot === 'timeline' ? 'eventKind' : 'peopleKindPerson') : kindsOn(openBoxes).find((k) => k.id === openBox.cardKind)?.name ?? t(NAMES[open.slot]);
  // the die stands by the + of People and Places (Jan 1): at the map's foot it lay on the legend's own button, and there nobody knew what it was for. It opens a window that says what it is (studio/dice/RollWindow.tsx)
  const [rollAt, setRollAt] = useState<'person' | 'place' | null>(null);
  // the dice at the Map's foot: a press that changes the open Card makes its editor again, on what it now says
  const [stamp, setStamp] = useState(0);
  const dice = worldDiceHost({ drawerId, mapBoard: mapBoard?.id ?? null, peopleBoard: peopleBoard?.id ?? null, show: (board, card) => press('people', board, card), open: open && !open.draft && open.board && openBox ? { board: open.board, box: openBox } : null, t, wrote: () => { held.current = null; setStamp((n) => n + 1); } });
  useFacesKeeper(dice.keep, peopleBoard?.id);   // Faces, asked for from Find in her World, keeps here

  // the pressed tag stands by the Map's name; where the Map is not shown, by the name that is
  const chipIn: Side | 'places' = tier === 'narrow' && shown !== 'map' ? side : 'map';
  const head = (panel: Side | 'places', names: readonly (Side | 'places')[], on: Side | 'places', pick: (s: Side | 'places') => void, add?: { label: string; act: () => void }) => {
    const slot: Side = panel === 'places' ? 'map' : panel, here = standing(slot);
    const choices = panel === 'places' ? [] : [room[slot].board, ...room[slot].others].map(byId).filter((b): b is WorldBoard => !!b);
    const split = came && here && <button type="button" className="wz-world-add" data-world-split={panel} aria-label={t('reorgSplitOpen')} title={t('reorgSplitOpen')} onClick={() => beside(here.id)}>
      <SplitMark />
    </button>;
    if (open && openBox && panel === seatSlot && panel !== 'map') {
      return (
        <header className="wz-world-head">
          <h2 data-world-name={panel}>{kindName}</h2>
          <span className="wz-world-spring" />
          {split}
          <button type="button" className="wz-world-add" data-world-close="" aria-label={t('boardPopupClose')} title={t('boardPopupClose')} onClick={() => shutRef.current()}>×</button>
        </header>
      );
    }
    return (
      <>
        <header className="wz-world-head">
          {names.map((n) => (n === on
            ? <Fragment key={n}>
                <h2 data-world-name={n}>{names.length > 1 && <ListMark of={n} />}{t(NAMES[n])}{counts[n] ? <span className="wz-world-count">{counts[n]}</span> : null}</h2>
                {choices.length > 1 && <button type="button" className="wz-world-pick" data-world-pick={panel} aria-haspopup="menu" aria-expanded={menu === panel} aria-label={t('worldOtherBoard')} title={t('worldOtherBoard')} onClick={() => setMenu(menu === slot ? null : slot)}>▾</button>}
              </Fragment>
            : <button key={n} type="button" className="wz-world-other" data-world-other={n} onClick={() => pick(n)}><ListMark of={n} />{t(NAMES[n])}</button>))}
          {panel === chipIn && tag !== null && <button type="button" className="wz-world-tagoff" data-world-tag-off="" aria-label={`#${tag}: ${t('boardPopupClose')}`} title={t('boardPopupClose')} onClick={() => setTag(null)}>#{tag} <span aria-hidden="true">×</span></button>}
          <span className="wz-world-spring" />
          {panel === 'timeline' && on === 'timeline' && agedRow && <button type="button" className="wz-world-builtin" data-world-ages-off="" title={t('boardPopupClose')} onClick={() => setAged(null)}>{t('worldBuiltIn')} <span aria-hidden="true">×</span></button>}
          {add && panel !== 'map' && <button type="button" className="wz-world-add" data-world-add={panel} aria-label={add.label} title={add.label} onClick={add.act}>+</button>}
          {STUDIO_GATE && on !== 'timeline' && (panel !== 'map' || tier === 'narrow') && <button type="button" className="wz-world-add wz-world-die" data-dice-mark="" aria-haspopup="dialog" aria-label={t('worldRoll')} title={t('worldRoll')} onClick={() => setRollAt(on === 'people' ? 'person' : 'place')}><DieMark /></button>}
          {split}
        </header>
        {menu === slot && panel !== 'places' && (
          <div className="wz-world-menu" data-world-menu="" role="menu">
            {choices.map((b) => <button key={b.id} type="button" role="menuitemradio" aria-checked={here?.id === b.id} data-world-board={b.id} onClick={() => { flushRef.current(); setOpen(null); setPicked((p) => ({ ...p, [slot]: b.id })); setMenu(null); }}>{b.name}</button>)}
          </div>
        )}
        {here && here.id !== room[slot].board && <p className="wz-world-note" data-world-note={panel}>{t('worldBackNext').replace('{name}', () => t(NAMES[panel]))}</p>}
      </>
    );
  };

  const peopleList = () => (
    <div className="wz-world-body" data-world-body="" data-world-rows="people">
      {people.map((r) => (
        <div key={r.card} className="wz-world-row wz-world-person" data-world-off={off('people', r.card)} data-world-lit={open?.card === r.card || agedRow?.card === r.card ? '' : undefined} data-world-aged={agedRow?.card === r.card ? '' : undefined}>
          <button type="button" className="wz-world-open" data-world-card={r.card} aria-pressed={open?.card === r.card} onClick={(e) => {
            // a press on the figure opens their whole screen (reorg/character/), on their House's name the House's; on the name or the words, the Card, as ever
            const house = screenOn('house', theme) && (e.target as Element).closest('.wz-world-house');
            const fig = house || (characterOn(theme) && (e.target as Element).closest('.wz-world-portrait'));
            const at = inSplit ? splitPageNow() : null;
            const stands = house ? placeOf(peopleBoard!.id, r.card) : null;
            const to = house ? (stands ? houseLinkOf(stands) : null) : { boardId: peopleBoard!.id, card: r.card };
            if (!fig || !to || (inSplit && !at)) { press('people', peopleBoard!.id, r.card); return; }
            flushRef.current();
            if (at) { openSplit(at, { entryId: fromCharacter(to.boardId, to.card) }); return; }   // beside her Page: in one column there
            goingIn(`/world/${drawerId}`, fig); navigate(characterPath(to.boardId, to.card));
          }}>
            <Portrait file={r.picture} kept={r.kept} of={peopleBoard!.id} name={r.name} />
            <span className="wz-world-words">
              {r.house && <span className="wz-world-house">{r.house.crest && <Crest file={r.house.crest} />}{r.house.name}</span>}
              <span className="wz-world-name">{plain(r.name) || t('reorgUntitled')}</span>
              {r.words && <span className="wz-world-line">{plain(r.words)}</span>}
            </span>
          </button>
          <Tags tags={r.tags} on={tag} press={toggleTag} />
        </div>
      ))}
      {!people.length && (
        <button type="button" className="wz-world-row wz-world-first" data-world-first="people" onClick={addPerson}>
          <span className="wz-world-portrait" aria-hidden="true">+</span><span className="wz-world-ask">{t('worldWhoLives')}</span>
        </button>
      )}
    </div>
  );

  const timelineList = () => (
    <div className="wz-world-body" data-world-body="" data-world-rows="timeline">
      {byWhen(events).map((line, i, lines) => (
        <div key={line.rows[0].card} className="wz-world-when" data-world-when={line.when ?? ''}>
          <p className="wz-world-when-words">{line.when ?? t('worldNoWhen')}
            {(() => { const n = agedRow && line.when ? ageAt(agedRow.born as string, line.when) : null; return n === null ? null : <span className="wz-world-age" data-world-age="">{calledBy(agedRow!.name)}, {n}</span>; })()}
          </p>
          {line.rows.map((r, j) => (
            <div key={r.card} className="wz-world-slot">
              <div className="wz-world-row wz-world-event" data-world-off={off('timeline', r.card)} data-world-lit={open?.card === r.card ? '' : undefined}>
                <button type="button" className="wz-world-open" data-world-card={r.card} aria-pressed={open?.card === r.card} onClick={() => press('timeline', timelineBoard!.id, r.card)}>
                  <span className="wz-world-words">
                    {plain(r.name) ? <span className="wz-world-name">{plain(r.name)}</span> : null}
                    {r.asks ? <span className="wz-world-asks">{r.asks}</span> : r.words ? <span className="wz-world-line">{plain(r.words)}</span> : null}
                  </span>
                </button>
                <Tags tags={r.tags} on={tag} press={toggleTag} />
              </div>
              {!(i === lines.length - 1 && j === line.rows.length - 1) && <button type="button" className="wz-world-between" data-world-add-after={r.card} aria-label={t('worldAddEvent')} title={t('worldAddEvent')} onClick={() => addEvent(r.card)}>+</button>}
            </div>
          ))}
        </div>
      ))}
      {!events.length && (
        <button type="button" className="wz-world-row wz-world-first" data-world-first="timeline" onClick={() => addEvent(null)}>
          <span className="wz-world-portrait" aria-hidden="true">+</span><span className="wz-world-ask">{t('worldWhatHappened')}</span>
        </button>
      )}
    </div>
  );

  // HER PLACES, each with the sign it wears on the map: the map's own legend, and the way to a place. A press opens its note; the map brings it into view (studio/atlas)
  const placesList = () => (
    <div className="wz-world-body" data-world-body="" data-world-rows="places">
      {places.map((r) => (
        <div key={r.card} className="wz-world-row wz-world-place" data-world-off={off('map', r.card)} data-world-lit={open?.card === r.card ? '' : undefined}>
          <button type="button" className="wz-world-open" data-world-card={r.card} aria-pressed={open?.card === r.card} onClick={() => press('map', mapBoard!.id, r.card)}>
            <span className="wz-world-sign" aria-hidden="true"><svg viewBox="-1 -4 50 50" dangerouslySetInnerHTML={{ __html: (SITE[r.sign] ?? SITE.village).art }} /></span>
            <span className="wz-world-words"><span className="wz-world-name">{plain(r.name) || t('reorgUntitled')}</span><span className="wz-world-house">{(SITE[r.sign] ?? SITE.village).name}</span>{r.words && <span className="wz-world-line">{plain(r.words)}</span>}</span>
          </button>
        </div>
      ))}
      {!places.length && <p className="wz-world-none">{t('worldNoPlaces')}</p>}
    </div>
  );

  const panel = (slot: Side | 'places', names: readonly (Side | 'places')[], pick: (s: Side | 'places') => void) => {
    if (slot === 'map') {
      const map = mapBoard ? getJournalEntry(mapBoard.id) : null;
      return (
        <section key="map" className="wz-world-panel wz-world-map" data-world-panel="map" aria-label={t('boardKindMap')}>
          {head('map', names, 'map', pick)}
          <div className="wz-world-canvas" data-world-body="">
            {map && <SplitBoard key={map.id} entry={map} mapOnly fills={!inSplit} quiet={quietOnMap} plain={roadStands} onTag={toggleTag} beside={seat ?? undefined} onOpenCard={(card) => press('map', map.id, card)} />}
            {/* a Map with nothing on it shows its door, whether or not it has its Board yet; a land is something on it (it is held in the Board's settings, not as a stroke or a Card) */}
            {!land?.held && !(map && atlasOn()) && (!map || (!(map.strokes?.length) && liveBoxes(map.boxes).every((b) => b.kind === 'connection' || b.kind === 'board-meta'))) && <button type="button" className="wz-world-draw" data-world-first="map" onClick={drawMap}>{t('inkGroupDraw')}</button>}
            {/* the tray itself comes only when a person's Note asks for its Silhouettes */}
            {STUDIO_GATE && <DiceDoor key={drawerId} mark={false} host={dice} cardOpen={openBox?.id ?? null} zTop={4} />}
          </div>
        </section>
      );
    }
    return (
      <section key={tier === 'both' ? slot : 'side'} className={`wz-world-panel wz-world-side wz-world-${slot}`} data-world-panel={slot} aria-label={t(NAMES[slot])}>
        {head(slot, names, slot, pick, slot === 'places' ? undefined : slot === 'people' ? { label: t('worldAddPerson'), act: addPerson } : { label: t('worldAddEvent'), act: () => addEvent(events[events.length - 1]?.card ?? null) })}
        {slot === 'people' ? peopleList() : slot === 'places' ? placesList() : timelineList()}
      </section>
    );
  };

  return (
    <div ref={setTable} className="wz-world" data-world="" data-words={named ? '' : undefined} data-tier={width ? tier : undefined} style={{ '--wt': given } as CSSProperties}>
      <div className="wz-world-rule" data-world-rule="" aria-hidden="true" />
      {/* two places that keep their keys through every width, so the grip never makes the Map again: a place not shown is not drawn over */}
      {width > 0 && [
        <div key="map" className="wz-world-mapcell" hidden={tier === 'narrow' && shown !== 'map'}>{panel('map', tier === 'narrow' ? ['map', ...LISTS] : ['map'], pickNarrow)}</div>,
        tier === 'both' ? <div key="p" className="wz-world-cell" data-lists={open && openBox ? (seatSlot === 'timeline' ? 'people' : 'timeline') : 'both'}>{panel('people', ['people'], () => {})}{panel('timeline', ['timeline'], () => {})}</div>
          : tier === 'mid' ? <div key="p" className="wz-world-cell">{panel(side, LISTS, (s) => setSide(s as Listed))}</div>
            : <div key="p" className="wz-world-cell" hidden={shown === 'map'}>{panel(shown === 'map' ? side : shown, ['map', ...LISTS], pickNarrow)}</div>,
      ]}
      {width > 0 && chose.current && <Suspense fallback={null}><WorldFollow onStands={setRoadStands} room={table} boards={boards} people={peopleBoard?.id ?? null} map={mapBoard?.id ?? null} timeline={timelineBoard?.id ?? null}
        chosen={aged} asked={asked} onStart={() => shutRef.current()} onPlay={tier === 'mid' ? () => setSide('timeline') : undefined} /></Suspense>}
      {rollAt && <RollWindow t={t} world={drawerId} at={rollAt} names={people.map((p) => p.name).filter(Boolean)} onShut={() => setRollAt(null)} onMake={(of) => { flushRef.current(); setRollAt(null); const got = makeRolled({ drawerId, board: (of.set === 'person' ? peopleBoard?.id : mapBoard?.id) ?? null, ...of, t }); if (got) press(of.set === 'person' ? 'people' : 'map', got.board, got.card); }} />}
      {open && openBox && seat && (
        <BoardCardPopup key={`${open.card}:${stamp}`} scoped={inSplit} beside={seat}
          initialText={openBox.text ?? ''}
          talk={openBox.talk}
          tagCard={!open.draft && open.board && !openBox.sourceEntryId ? { boardId: open.board, boxId: openBox.id } : undefined}
          // a new event's words had no mark at all: she typed what happened into its When (the walk, Dec 24)
          prompt={promptToShow({ ...openBox, text: '' }) ?? (open.slot === 'timeline' ? t('worldWhatHappened') : open.draft ? t('cardTableName') : t(open.slot === 'people' ? 'worldWhoTheyAre' : 'worldWhatItIsLike'))}
          whole={!openBox.deckStep && !(openBox.prompt && openBox.cardKind === 'person')}   // (a person from Roll for Ideas: what was rolled stays in grey under the name until she writes there)
          where={open.board ? boardName(getJournalEntry(open.board)?.text ?? '', '') : undefined}
          {...(open.trial || open.board ? {
            face: faceKind(openBoxes, openBox) ? <CardFace key={`face-${openBox.id}`} boxes={openBoxes} card={openBox} apply={setFact} boardId={open.board ?? ''} unwritten={!!open.draft} /> : undefined,
            // (what it is, its tab says: the list named "Kind" is not asked here; Nick, Dec 31)
            facts: <><CardFacts key={openBox.id} bare face={!!faceKind(openBoxes, openBox)} boardId={open.board ?? ''} boxes={openBoxes} card={openBox} apply={setFact}
              pages={() => sectionsOf(place, 'pages').flatMap((g) => g.items).map((e) => ({ id: e.id, title: firstLine(ownName(e) || e.text) }))}
              boards={() => boards.filter((b) => b.id !== open.board).map((b) => ({ id: b.id, title: b.name, boxes: liveBoxes(b.boxes) }))} />
              {!open.draft && open.board && <WhereSaidOnCard key={`said-${openBox.id}`} boardId={open.board} cardId={openBox.id} world={drawerId} />}
              {!open.draft && <LeftOpenRow key={`open-${openBox.id}`} boxes={openBoxes} card={openBox} />}</>,
          } : {})}
          fontFace={openBox.fontFace} fontSize={openBox.fontSize}
          onCommit={(text) => onTextRef.current(text)}
          onType={(patch) => onTypeRef.current(patch)}
          onClose={() => shutRef.current()} />
      )}
    </div>
  );
}

// her words without the tags that stand beside them
const plain = (words: string): string => words.replace(/(\s*#[^\s#]+)+\s*$/, '');
// a row's tags, each a press of its own: what carries it stays bright in all three (the brief, tip 5). Nothing is saved
const Tags = ({ tags, on, press }: { tags: string[]; on: string | null; press: (tag: string) => void }) => (tags.length ? (
  <span className="wz-world-tags">{tags.map((x) => <button key={x} type="button" className="wz-world-tag" data-world-tag={tagKey(x)} aria-pressed={on !== null && tagKey(on) === tagKey(x)} onClick={() => press(x)}>#{x}</button>)}</span>
) : null);
// the name an age is said of: the first of a name, unless the first word is only "The" or "A"
const calledBy = (name: string): string => { const at = name.indexOf(' '), first = name.slice(0, at); return at > 0 && !/^(the|a|an)$/i.test(first) ? first : name; };

function Portrait({ file, name, kept, of }: { file?: string; name: string; kept?: unknown; of?: string }) {
  const url = useFileUrl(file);
  return <span className="wz-world-portrait" aria-hidden="true"><KeptFigure value={kept} of={of} fallback={url ? <img src={url} alt="" draggable={false} /> : (name.trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase()} /></span>;
}
function Crest({ file }: { file: string }) {
  const url = useFileUrl(file);
  return url ? <img className="wz-world-crest" src={url} alt="" draggable={false} /> : null;
}
