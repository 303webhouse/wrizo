// THE COMPANION'S SCREENS (MOBILE slice 1, items 1 to 3), drawn as the test version Nick approved (Machina's dress there; Arbor and Flux have their own since step 3, and the colours and WORDS follow the theme her desk saves, mobile/dress.ts): Desk · a big + · Library at the bottom;
// a Doc with Read · Plan · Assets and a strip of Parts; a Board as a wall or a list, a card opened; Library with Docs · Projects · Unfiled and Find. What each screen LISTS is read in shelf.ts, by the desk's own rules.
// Every word comes from the lexicon; the + has none. The phone only READS her work, and ADDS a note. It also WRITES a new Journal Page (Write.tsx) and DRAWS one (Sketch.tsx). NOT here (not built, so not drawn, never greyed): Photo, Voice, Show, Picture, New Doc,
// "from phone" (M1 unruled), ticking the Plan, Find inside a Doc, the room switch (the room follows the phone's own light or dark setting).
import { useEffect, useLayoutEffect, useMemo, useReducer, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { followDesk, minimalNow, setPhoneMinimal } from './dress';
import { PhoneThemes } from './PhoneThemes';
import { PhoneSettings } from './PhoneSettings';
import { openingDue, PhoneOpening } from './PhoneOpening';
import { PhoneRoom } from './PhoneRoom';
import { useDeskLexicon } from '../store/deskLexicon';
import type { DeskTermId } from '../store/deskLexicon';
import { useLexicon } from '../store/themeLexicon';
import { subscribe, getJournalEntries, getJournalEntry, getSystemKind, isPairedPlanBoard, flushForReload } from '../store/persistence';
import { startSync, stopSync } from '../store/sync';
import { useStaleClient } from '../store/staleClient';
import { SIGNED_OUT_KEY } from '../store/signedOutHere';
import { INTAKE_GATE } from '../store/intakeGate';
import { liveBoxes } from '../store/boxTombstones';
import { titleOfText } from '../reorg/backMenu/planOps';
import { boardElsewhere, cardFacts, pageElsewhere, phoneMap, phonePage } from './phonePage';
import { PhoneLand } from './PhoneLand';
import { paintPhoneMarks, phoneMarks, type PhoneMark } from './phoneMarks';
import { markable, PhoneMarking } from './PhoneMarking';
import { keepTheDrawing, ownPage, PhonePerson } from './PhonePerson';
import { showWanted } from './wantLine';
import { PhoneAloud, readable } from './PhoneAloud';
import { onVoices, voicesNow } from '../reorg/readVoices';
import { PhoneShare } from './PhoneShare';
import { PhonePlay } from './PhonePlay';
import { Reader, ShowPicker } from './ShowScreens';
import { endShowing, handOverOn, showing, startShowing, type Showing } from './handOver';
import { DESK_MIN_WIDTH } from './wide';
import { TWO, useTwoPanes } from './panes';
import { PhoneRow, anewHere, anewOn, type RowButton } from './PhoneRow';
import { Blank } from './Blank';
import { useBackCloses } from './backCloses';
import { PhoneNote } from './PhoneNote';
import { Peek } from './peeks';
import { PhonePages } from './PhonePages';
import { PhoneTop } from './PhoneTop';
import { PhoneNewBoard } from './PhoneNewBoard';
import { PhoneHits } from './PhoneHits';
import { Face, pictureOf } from './faces';
import { firstPlainLine } from '../store/entryText';
import { useSwipe, type SwipeTo } from './swipe';
import { getNotePages, isNotePageId } from './notePages';
import { openItems, PhoneOpen, type OpenItem } from './PhoneOpen';
import { dropShared, sharedNote, takeShared } from '../store/shareHold';
import { buildsOf } from '../store/worldSections';
import type { Box, Stroke } from '../types';
import { Icon, Sign, type IconName } from './icons';
import { redrawPhoto, PHOTO_NAME, type Photo } from './photo';
import { fileUrl, startFiles } from '../store/files';
import { nameOfFigure } from '../store/ownPicture';
import { useFileUrl } from '../store/useFileUrl';
import { whoIsHere, type Who } from './session';
import { sendPhoto, sendWaiting, waitingNotes, writeNote, keptNote } from './sendNote';
import { ACCOUNT_POINTER_KEY, type WaitingNote, type NoteTarget } from './noteQueue';
import { findMobileBoard, MOBILE_BOARD_NAME } from './mobileBoard';
import { noteText } from './noteText';
import { getNotes } from '../store/notes';
import { Write } from './Write';
import { PhoneAppend, writable, writeOn } from './PhoneAppend';
import { Drawing, Sketch } from './Sketch';
import { allBoardLines, assetsView, boardDocName, boardName, homeOf, cardColour, docCounts, docLines, docView, findLines, onDeskDoc, partColours, pinnedLines, placesFor, planView, projectContents, projectCounts, projectLines, unfiledLines, type AssetList, type Line } from './shelf';

type T = (term: DeskTermId) => string;
/** The words every screen needs besides its own: the stand-in for a nameless thing, and the two Project names that are not hers. */
interface Words { untitled: string; notebook: string; root: string }
type Tab = 'docs' | 'projects' | 'unfiled';
type View = 'read' | 'plan' | 'assets';
type Route =
  | { at: 'desk' }
  | { at: 'library'; tab: Tab }
  | { at: 'project'; id: string }
  | { at: 'find'; q: string }
  | { at: 'doc'; id: string; view: View; part?: string }
  | { at: 'board'; id: string; as: 'wall' | 'list' }
  | { at: 'card'; board: string; box: string }
  | { at: 'show'; id: string }
  | { at: 'notes' }
  | { at: 'write' }
  | { at: 'note' }
  | { at: 'append'; id: string }
  | { at: 'newboard' }
  | { at: 'sketch' }
  | { at: 'themes' } | { at: 'settings' };

// ---- the address: #/desk, #/library/<tab>, #/project/<id>, #/find/<q>, #/doc/<id>/<view>/<part>, #/board/<id>/<as>, #/card/<board>/<box>, #/notes, #/write, #/sketch  (the phone's Back button walks it) ----
function parse(hash: string): Route {
  const p = hash.replace(/^#\/?/, '').split('/').map((s) => { try { return decodeURIComponent(s); } catch { return s; } });
  if (p[0] === 'notes') return { at: 'notes' };
  if (p[0] === 'write') return { at: 'write' };
  if (p[0] === 'note' && anewOn()) return { at: 'note' };
  if ((p[0] === 'themes' || p[0] === 'settings') && anewOn()) return { at: p[0] };
  if (p[0] === 'append' && p[1] && writeOn()) return { at: 'append', id: p[1] };
  if (p[0] === 'newboard' && anewOn()) return { at: 'newboard' };
  if (p[0] === 'sketch') return { at: 'sketch' };
  if (p[0] === 'library') return { at: 'library', tab: p[1] === 'projects' || p[1] === 'unfiled' ? p[1] : 'docs' };
  if (p[0] === 'project' && p[1]) return { at: 'project', id: p[1] };
  if (p[0] === 'find') return { at: 'find', q: p[1] ?? '' };
  if (p[0] === 'doc' && p[1]) return { at: 'doc', id: p[1], view: p[2] === 'plan' || p[2] === 'assets' ? p[2] : 'read', part: p[3] || undefined };
  if (p[0] === 'board' && p[1]) return { at: 'board', id: p[1], as: p[2] === 'list' ? 'list' : 'wall' };
  if (p[0] === 'card' && p[1] && p[2]) return { at: 'card', board: p[1], box: p[2] };
  if (p[0] === 'show' && p[1] && handOverOn()) return { at: 'show', id: p[1] };
  return { at: 'desk' };
}
/** A screen that is a list of hers: in two panes it stands at the left. */
const listed = (r: Route): boolean => r.at === 'desk' || r.at === 'library' || r.at === 'project' || r.at === 'find' || r.at === 'notes';
const address = (parts: string[]) => '#/' + parts.map(encodeURIComponent).join('/');
const go = (...parts: string[]) => { window.location.hash = address(parts); };
/** The same screen shown another way (a tab, a Part, wall or list): it does not add a step for Back to walk. */
const turn = (...parts: string[]) => { window.location.replace(address(parts)); };

// ---- the readouts, in the desk's own words ----
const many = (n: number, one: string, more: string): string => `${n} ${n === 1 ? one : more}`;
const partsSay = (t: T, n: number): string => many(n, t('mobilePart'), t('reorgFrontParts'));
const boardsSay = (t: T, n: number): string => many(n, t('mobileBoard'), t('mobileBoards'));
const docSays = (t: T, id: string): string => { const c = docCounts(id); return [partsSay(t, c.parts), c.boards ? boardsSay(t, c.boards) : ''].filter(Boolean).join(' · '); };
const projectSays = (t: T, id: string): string => { const c = projectCounts(id); return [many(c.docs, t('mobileDoc'), t('mobileDocs')), c.boards ? boardsSay(t, c.boards) : ''].filter(Boolean).join(' · '); };
const numbered = (t: T, n: number): string => t('reorgPartN').replace('{n}', String(n));
/** When it last changed: today, yesterday, the day's name inside a week, else its date. Read from the entry; nothing is saved. */
function when(t: T, iso: string): string {
  const then = new Date(iso), now = new Date();
  const days = Math.round((new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime() - new Date(then.getFullYear(), then.getMonth(), then.getDate()).getTime()) / 86400000);
  if (Number.isNaN(days)) return '';
  if (days <= 0) return t('mobileToday');
  if (days === 1) return t('mobileYesterday');
  return then.toLocaleDateString('en-US', days < 7 ? { weekday: 'long' } : { day: 'numeric', month: 'short', ...(then.getFullYear() === now.getFullYear() ? {} : { year: 'numeric' }) });
}

/** A Section's name as its Doc's screen says it: the Doc's own where it has one Section. */
const nameOnDoc = (id: string, untitled: string): string => { const d = docView(id, untitled); return (d && d.parts.length > 1 ? d.parts.find((p) => p.id === id)?.name : d?.name) ?? untitled; };

const cardsOf = (boxes: Box[] | undefined): Box[] => liveBoxes(boxes).filter((b) => b.kind === 'text' || b.kind === 'page-pin').sort((a, b) => a.y - b.y || a.x - b.x);
const cardText = (c: Box): string => (c.kind === 'page-pin' ? titleOfText(c.entryId ? getJournalEntry(c.entryId)?.text : '') : c.text ?? '');

export function Companion(): ReactNode {
  const { t } = useDeskLexicon();
  const lex = useLexicon();
  const words: Words = { untitled: t('reorgUntitled'), notebook: t('drawerPlaceNotes'), root: t('placeRootName') };
  const [rev, bump] = useReducer((n: number) => n + 1, 0);
  useEffect(() => { keepTheDrawing(); }, [rev]);
  const [who, setWho] = useState<Who | null>(null);
  // the new phone opens on its Note (PhoneNote.tsx): an address with no screen named is that
  const [route, setRoute] = useState<Route>(() => { if (anewHere() && !window.location.hash) window.history.replaceState(null, '', '#/note'); return parse(window.location.hash); });
  const [noteSeq, setNoteSeq] = useState(0);
  const [boardSeq, setBoardSeq] = useState(0);                  // New > Board: a fresh one each time
  const [madeBoard, setMadeBoard] = useState<string | null>(null);   // the new Board once something is on it
  const [minimal, setMinimal] = useState(() => minimalNow());
  useEffect(() => { setMinimal(minimalNow()); }, [route]);   // Themes has the same switch
  const wantsFresh = useRef(false);   // New, until the blank Note it asks for has stood up: coming Back to a Note takes up the one she was on
  const [sheet, setSheet] = useState(false);
  // the row's Photo asks the phone for the picture at once, from her press; the note opens with it
  const rowPick = useRef<HTMLInputElement | null>(null);
  const [rowShot, setRowShot] = useState<File | null>(null);
  const [drawing, setDrawing] = useState(false);   // the Note's Draw is lit (PhoneNote.tsx draws the row then)
  // a long press on the app's icon offers New Note, Photo, Drawing and Pages (public/m/manifest.webmanifest): New Note and Photo bring the note's sheet up over the Desk. On the new phone they open a blank
  // Note instead (never two ways round); for Photo no keyboard comes up and the row's Photo holds the focus, since a phone opens its camera only at her press
  const [photoFirst, setPhotoFirst] = useState(false);
  useEffect(() => {
    const open = () => {
      const on = anewOn() && !window.matchMedia(TWO).matches;
      const drawIcon = on && window.location.hash === '#/sketch';   // the icon's Drawing: on the new phone, a blank Note with Draw lit
      const m = /^#\/new(\/photo)?$/.exec(window.location.hash); if (!m && !drawIcon) return;
      setPhotoFirst(!!m?.[1]);
      if (on) { wantsFresh.current = true; setRowShot(null); setNoteSeq((n) => n + 1); setDrawing(drawIcon); window.location.replace('#/note'); return; }
      setSheet(true); window.location.replace('#/desk');
    };
    open();
    window.addEventListener('hashchange', open);
    return () => window.removeEventListener('hashchange', open);
  }, []);
  useEffect(() => { if (photoFirst && route.at === 'note') document.querySelector<HTMLElement>('[data-row-photo]')?.focus(); }, [photoFirst, noteSeq, route.at, !who]);   // (the row stands once the app knows who she is)
  const wasNote = useRef(false);   // Draw goes out as she leaves the Note (not before it has stood: the icon's Drawing lights it on the way there)
  useEffect(() => { if (wasNote.current && route.at !== 'note') setDrawing(false); wasNote.current = route.at === 'note'; }, [route.at]);
  // a photo the account would not take after she had left its note: said on the screen she is on, until she puts it away
  const [lost, setLost] = useState<DeskTermId | null>(null);
  const [waiting, setWaiting] = useState<WaitingNote[]>([]);
  const [rail, setRail] = useState<unknown>(null);
  const [adding, setAdding] = useState<string | null>(null);   // Add Card on a Board
  const [toDesk, setToDesk] = useState<string | null>(null);   // Send To on the Desk's On Your Desk row: the Doc she is sending a note to
  const stale = useStaleClient();
  // two panes on a tablet (./panes.ts): the list she came from, and what she had open, held in memory only
  const two = useTwoPanes();
  // the new phone's own rooms (mobile.css :root[data-anew]), on while this is the new one; the phone's status bar takes the room's bar colour with them
  useEffect(() => {
    document.documentElement.toggleAttribute('data-anew', anewOn() && !two);
    const bar = getComputedStyle(document.documentElement).getPropertyValue('--mc-bar').trim();
    if (bar) document.querySelector('meta[name="theme-color"]')?.setAttribute('content', bar);
  }, [two]);
  const lastList = useRef<Route>({ at: 'desk' });
  const lastOpen = useRef<Route | null>(null);

  // the screen is drawn again only when what waits has changed: with many Pages a draw is felt, and the 8-second look comes often
  const refreshWaiting = () => { const next = waitingNotes(); setWaiting((was) => (JSON.stringify(was) === JSON.stringify(next) ? was : next)); };
  // HAND OVER: while her phone is a reader's, nothing but the reader's page is drawn, and no sync runs (no word changes under them)
  const [reading, setReading] = useState<Showing | null>(showing);
  // SHARE INTO WRIZO (store/shareHold.ts): what another app shared opens on the Add sheet. Signed out, it waits in this window for the sign-in; handed over, nothing comes in; kept only until she sends.
  const [shared, setShared] = useState<Given | null>(null);
  // the phone's own Back closes the sheet before it moves her anywhere (./backCloses.ts; the new phone)
  const sheetUp = !!(sheet || adding || toDesk || shared);
  const shutSheet = useBackCloses(anewOn() && sheetUp, () => { setRowShot(null); setPhotoFirst(false); setSheet(false); setAdding(null); setToDesk(null); setShared(null); refreshWaiting(); });
  const lookedForShared = useRef(false);
  useEffect(() => {
    if (!who || lookedForShared.current) return;
    const arrived = window.location.hash.startsWith('#/share');
    if (showing()) { void dropShared(); return; }
    let mine = false;
    try { mine = sessionStorage.getItem(SHARE_MINE) === '1'; } catch { /* blocked storage: only what has just arrived */ }
    if (who.state === 'anon') { if (arrived) try { sessionStorage.setItem(SHARE_MINE, '1'); } catch { /* it is not held past the sign-in */ } return; }
    lookedForShared.current = true;   // once a sitting: a later word on who she is must not sweep what is being taken
    if (!arrived && !mine) { void dropShared(); return; }   // left from a window she closed
    try { sessionStorage.removeItem(SHARE_MINE); } catch { /* nothing kept */ }
    void takeShared().then((all) => {
      if (arrived) turn('desk');
      const photos = all.flatMap((s) => s.files).filter((f) => f.type.startsWith('image/'));
      const words = sharedNote(all);
      setShared({ ...words, photos, cant: !photos.length && !words.text });
    });
  }, [who]);
  useEffect(() => subscribe(bump), []);
  useEffect(() => {
    const on = () => {
      const next = parse(window.location.hash);
      setRoute(next);
      window.scrollTo(0, 0);
      document.querySelector(listed(next) ? '.mc-left' : '.mc-right')?.scrollTo(0, 0);   // two panes: only the one that changed goes to its top
    };
    window.addEventListener('hashchange', on);
    return () => window.removeEventListener('hashchange', on);
  }, []);
  useEffect(() => {
    let live = true;
    const pins = () => {
      void fetch('/api/rail', { credentials: 'include' }).then(async (r) => (r.ok ? ((await r.json()) as { rail?: unknown }).rail ?? null : null)).then((x) => { if (live && x) setRail(x); }).catch(() => { /* no signal: no Pinned this time */ });
    };
    const send = () => { void sendWaiting().then(() => { if (live) refreshWaiting(); }); refreshWaiting(); };
    let me: string | null = null;
    const dress = () => { if (me) void followDesk(me); };   // her desk's theme (mobile/dress.ts): asked on opening, when the signal returns and when she comes back to the phone
    const back = () => { if (!showing()) void startSync(); pins(); send(); dress(); };   // the signal returned (startSync does nothing when it is already running)
    const shown = () => { if (document.visibilityState === 'visible') dress(); };
    document.addEventListener('visibilitychange', shown);
    void whoIsHere().then((w) => {
      if (!live) return;
      setWho(w);
      if (w.state !== 'authed') return;
      startFiles();   // photos that waited on this phone go up, now and whenever the signal returns
      refreshWaiting();
      me = w.user.id;
      if (w.online) { if (!showing()) void startSync(); pins(); dress(); }
      send();
    });
    window.addEventListener('online', back);
    window.addEventListener('wz-notes-sent', refreshWaiting);   // a run of sending has ended (./sendNote.ts): what has gone stops saying Waiting
    const tick = window.setInterval(() => { if (waitingNotes().length) send(); else refreshWaiting(); }, 8000);
    // signed out, or another account in, in another window of this phone: this screen is no longer hers to show
    const other = (e: StorageEvent) => { if (e.key === SIGNED_OUT_KEY || (e.key === ACCOUNT_POINTER_KEY && e.oldValue && e.newValue !== e.oldValue)) window.location.reload(); };
    window.addEventListener('storage', other);
    return () => { live = false; document.removeEventListener('visibilitychange', shown); window.removeEventListener('online', back); window.removeEventListener('wz-notes-sent', refreshWaiting); window.removeEventListener('storage', other); window.clearInterval(tick); stopSync(); };
  }, []);
  // a newer build of Wrizo is out: this one has stopped syncing, so it reloads itself, once nothing is being typed
  useEffect(() => { if (stale && !reading && !shared && !sheet && !adding && !toDesk && route.at !== 'write' && route.at !== 'sketch' && route.at !== 'append') { flushForReload(); window.location.reload(); } }, [stale, sheet, adding, toDesk, route.at]);

  // Listen is drawn only where the phone has a voice to say her words with
  const [voices, setVoices] = useState(() => !!window.speechSynthesis && voicesNow().length > 0);
  useEffect(() => onVoices(() => setVoices(!!window.speechSynthesis && voicesNow().length > 0)), []);
  // ---- a long pull moves her (./swipe.tsx): her Notes in Open's order, her last Page and her last Board ----
  const newNote = () => { brought.current = null; wantsFresh.current = true; setRowShot(null); setPhotoFirst(false); setDrawing(false); setNoteSeq((n) => n + 1); go('note'); };
  const noteWho = useRef<(() => { id: string | null; has: boolean }) | null>(null);
  const brought = useRef<string | null>(null);      // the Note a pull asks the screen to stand up
  const pulled = useRef<string | null>(null);       // the Page or Board she reached by a pull: it goes back by one
  const leftNote = useRef<OpenItem | null>(null);   // the Note she pulled away from, for its look as it comes back
  const peek = (item: OpenItem | null) => <Peek item={item} t={t} kept={t('mobileKeptIn').replace('{name}', words.notebook)} />;
  // stand that Note up where she writes (from a pull, or from her Notes)
  const bringNote = (id: string) => { brought.current = id; wantsFresh.current = false; setRowShot(null); setPhotoFirst(false); setDrawing(false); setNoteSeq((k) => k + 1); };
  const pull = useSwipe(anewOn() && !two, drawing && route.at === 'note', (axis, sign): SwipeTo | null => {
    if (route.at === 'doc' || route.at === 'board') {
      const back = axis === 'y' && pulled.current === route.id && sign === (route.at === 'doc' ? 1 : -1);
      return back ? { peek: peek(leftNote.current), go: () => { pulled.current = null; window.history.back(); } } : null;
    }
    if (route.at !== 'note') return null;
    const items = openItems(words.untitled, waiting), notes = items.filter((i) => i.kind === 'note');
    const on = noteWho.current?.(), i = on?.id ? notes.findIndex((n) => n.id === on.id) : -1;
    if (axis === 'y') {
      const to = items.find((x) => x.kind === (sign < 0 ? 'page' : 'board'));
      return to ? { peek: peek(to), go: () => { pulled.current = to.to[1]!; leftNote.current = i < 0 ? null : notes[i]!; go(...(to.to as Parameters<typeof go>)); } } : null;
    }
    const bring = (n: OpenItem): SwipeTo => ({ peek: peek(n), go: () => bringNote(n.id) });
    if (sign > 0) return notes[i + 1] ? bring(notes[i + 1]!) : null;   // the one before (from a blank one, the newest)
    if (i > 0) return bring(notes[i - 1]!);
    return on?.has ? { peek: peek(null), go: newNote } : null;          // past the newest, a blank one
  });

  if (reading) {
    const doc = docView(reading.doc, words.untitled);
    const parts = doc?.parts ?? [], shown = parts.filter((p) => reading.parts.includes(p.id));
    const ids = shown.map((p) => p.id);
    // a wide screen came from the desk: it goes back there, to the Page it left (only ever an address of this app's own)
    const out = () => {
      endShowing();
      const from = new URLSearchParams(window.location.search).get('from') ?? '';
      if (window.matchMedia(`(min-width: ${DESK_MIN_WIDTH}px)`).matches) { window.location.replace(from.startsWith('#/') ? `/${from}` : '/'); return; }
      setReading(null); void startSync(); turn('doc', reading.doc, 'read');
    };
    return (
      <Reader t={t} name={doc?.name ?? words.untitled} onOut={out}>
        {shown.map((p, i) => <ReadPart key={p.id} plain ids={ids} t={t} id={p.id} before={parts.slice(0, parts.findIndex((x) => x.id === p.id)).map((x) => x.id)} after={ids.slice(i + 1)} name={p.name} script={p.script} heading={p.name} />)}
      </Reader>
    );
  }
  if (!who) return <div className="mc-shell" aria-busy="true" />;
  if (who.state === 'anon') {
    return (
      <div className="mc-shell"><main className="mc-main mc-signin">
        <span className="mc-brand">WRIZO</span>
        <a className="mc-btn mc-primary" href="/?back=m">{t('mobileSignIn')}</a>
        {/* WHAT SOMEONE NEW SEES (Fable, Dec 5): there is no intake on the phone, so the line shows only where the intake is on (store/intakeGate.ts) */}
        {INTAKE_GATE && <p className="mc-newhere">{t('mobileNewHere')}</p>}
      </main></div>
    );
  }

  // the + on a Board, or on one of its cards, is addressed to that Board; never to a Plan (read only on the phone), a system Board or one that has gone
  const on = route.at === 'board' ? route.id : route.at === 'card' ? route.board : null;
  const onBoard = on ? getJournalEntry(on) : null;
  const sheetBoard = onBoard && onBoard.pageType === 'board' && !onBoard.purgedAt && !getSystemKind(onBoard) && !isPairedPlanBoard(onBoard.id) ? onBoard.id : null;
  const openBoard = route.at === 'board' && onBoard && onBoard.pageType === 'board' && !onBoard.purgedAt ? onBoard.id : null;

  const bare = route.at === 'write' || route.at === 'sketch' || route.at === 'append';   // her page and nothing else: no bottom bar
  const leavePage = () => { if (window.history.length > 1) window.history.back(); else go(anewHere() ? 'note' : 'desk'); };
  const screen = (r: Route): ReactNode => (
    <>
        {r.at === 'write' && <Write t={t} onLeave={leavePage} />}
        {r.at === 'themes' && <PhoneThemes t={t} onPicked={() => { openingDue(); newNote(); }} />}
        {r.at === 'settings' && <PhoneSettings t={t} name={who?.state === 'authed' ? who.user.name || who.user.email : ''} account={who?.state === 'authed' ? who.user.id : null} />}
        {r.at === 'note' && <PhoneOpening key={`open-${noteSeq}`} />}
        {r.at === 'note' && <PhoneNote key={noteSeq} t={t} untitled={words.untitled} notesName={words.notebook} fresh={wantsFresh.current} start={brought.current} who={noteWho} onStood={() => { wantsFresh.current = false; brought.current = null; }} quiet={photoFirst} drawing={drawing} onDrawing={setDrawing} shot={rowShot} onShot={() => setRowShot(null)} onFresh={newNote} onLost={setLost} />}
        {r.at === 'newboard' && <><PhoneTop t={t} back={{ word: t('mobilePages'), press: () => (window.history.length > 1 ? window.history.back() : go('note')) }} /><h1 className="mc-bigname">{t('mobileBoard')}</h1><PhoneNewBoard key={boardSeq} t={t} onMade={setMadeBoard} /></>}
        {r.at === 'append' && <PhoneAppend key={r.id} t={t} id={r.id} name={getJournalEntry(r.id)?.pageSettings?.name?.trim() || nameOnDoc(r.id, words.untitled)} onLeave={leavePage} />}
        {r.at === 'sketch' && <Sketch t={t} place={t('reorgUnfiled')} onLeave={leavePage} />}
        {r.at === 'desk' && <Desk t={t} words={words} waiting={waiting} rail={rail} onSend={setToDesk} anew={anew} onNew={newNote} />}
        {r.at === 'notes' && <Notes t={t} words={words} waiting={waiting} onNew={newNote} onOpen={anewOn() && !two ? (id) => { bringNote(id); go('note'); } : undefined} />}
        {r.at === 'library' && <Library t={t} words={words} tab={r.tab} anew={anew} rail={rail} />}
        {r.at === 'project' && <ProjectScreen t={t} words={words} id={r.id} />}
        {r.at === 'find' && <Find key={r.q} t={t} words={words} q={r.q} anew={anew} />}
        {r.at === 'doc' && <Doc key={r.id} t={t} words={words} route={r} anew={anewOn() && !two} />}
        {r.at === 'board' && <Board t={t} words={words} route={r} waiting={waiting} onAdd={setAdding} anew={anewOn() && !two} />}
        {r.at === 'card' && <Card t={t} words={words} board={r.board} box={r.box} anew={anewOn() && !two} />}
        {r.at === 'show' && (() => {
          const doc = docView(r.id, words.untitled);
          return <><Head t={t} title={t('mobileShow')} sub={doc?.name} />{doc && <ShowPicker t={t} parts={doc.parts} onGo={(ids, code) => { stopSync(); startShowing(r.id, ids, code); setReading(showing()); }} />}</>;
        })()}
    </>
  );
  const panes = two && route.at !== 'show';
  // a Doc's Plan and Assets are lists: they stand at the left, with its words at the right
  const aside = route.at === 'doc' && route.view !== 'read';
  if (listed(route) || aside) lastList.current = route; else if (route.at !== 'show') lastOpen.current = route;
  if (aside && route.at === 'doc') lastOpen.current = { ...route, view: 'read' };
  // going to a list leaves a page or a pad she was writing, as on a phone (it is kept and sent as she leaves)
  if (listed(route) && (lastOpen.current?.at === 'write' || lastOpen.current?.at === 'sketch' || lastOpen.current?.at === 'append')) lastOpen.current = null;
  const leftAt = panes ? lastList.current : route;
  const hereOf = (r: Route) => (r.at === 'desk' || r.at === 'notes' ? 'desk' : r.at === 'library' || r.at === 'find' || r.at === 'project' ? 'library' : null);
  const here = hereOf(leftAt);
  const door = (name: 'desk' | 'library', word: string, to: () => void): ReactNode => (
    <button type="button" className="mc-door" data-door={name} aria-current={here === name ? 'page' : undefined} onClick={to}><Icon name={name} /><span>{word}</span></button>
  );
  // ONE ROW, FOUR BUTTONS on the phone (./PhoneRow.tsx): what she can do here, then Menu. Behind the old bar until the new phone is whole; on a tablet the old bar stands until its own drawing.
  const anew = anewOn() && !panes;
  const rowed = anew && !bare;
  const rowAll: RowButton[] = [
    openBoard ? { key: 'card', word: t('mobileNewCard'), mark: 'plus', onPress: () => setAdding(openBoard), data: { 'data-add-card': '' } }
      : { key: 'note', word: t('mobileNewNote'), mark: 'plus', onPress: newNote, data: { 'data-new-note': '' } },
    { key: 'photo', word: t('mobilePhoto'), mark: 'cam', onPress: () => rowPick.current?.click(), data: { 'data-row-photo': '' }, now: true },
  ];
  // on the Note: Draw, which lights a drawing row on the same sheet, and Photo
  const draw: RowButton = { key: 'draw', word: t('mobileDraw'), mark: 'nib', onPress: () => setDrawing(true), data: { 'data-row-draw': '' } };
  // on a Page: Edit (writing at its end) and Listen (./PhoneAloud.tsx's own mark, pressed for her)
  const onPageRoute = anew && route.at === 'doc' && route.view === 'read' ? route : null;
  const docAt = onPageRoute ? docView(onPageRoute.id, words.untitled) : null;
  const partAt = docAt ? docAt.parts.find((p) => p.id === onPageRoute?.part) ?? docAt.parts.find((p) => p.id === onPageRoute?.id) ?? docAt.parts[0] ?? null : null;
  const partEntry = partAt ? getJournalEntry(partAt.id) : undefined;
  const pageRow: RowButton[] = partAt ? [
    ...(writeOn() && writable(partEntry) ? [{ key: 'edit', word: t('mobileEdit'), mark: 'edit' as const, onPress: () => go('append', partAt.id), data: { 'data-row-edit': '' } }] : []),
    ...(voices && readable(partAt.id) && partEntry?.text?.trim() ? [{ key: 'listen', word: t('mobileListen'), mark: 'listen' as const, now: true, onPress: () => document.querySelector<HTMLButtonElement>('#mc-main [data-mc-aloud]')?.click(), data: { 'data-row-listen': '' } }] : []),
  ] : [];
  const rowButtons = route.at === 'note' ? [draw, ...rowAll.filter((b) => b.key === 'photo')] : docAt ? pageRow
    : route.at === 'newboard' ? (madeBoard ? [{ key: 'card', word: t('mobileNewCard'), mark: 'plus' as const, onPress: () => { const id = madeBoard; go('board', id, 'wall'); setAdding(id); }, data: { 'data-add-card': '' } }] : []) : rowAll;
  const newBoard = () => { setMadeBoard(null); setBoardSeq((n) => n + 1); go('newboard'); };
  return (
    <div className={panes ? 'mc-shell mc-two' : rowed ? (drawing && route.at === 'note' ? 'mc-shell mc-has-row mc-drawing-on' : 'mc-shell mc-has-row') : 'mc-shell'}>
      {anew && <PhoneRoom />}
      {/* the same two places either way, so a tablet turned keeps what she has open (and what she is writing) standing; on a phone the first is empty and the second is no box at all */}
      <div className={panes ? 'mc-pane mc-left' : 'mc-noleft'}>{panes && <main className="mc-main">{screen(leftAt)}</main>}</div>
      <div className={panes ? 'mc-pane mc-right' : 'mc-solo'}><main className="mc-main" id="mc-main" data-bare={(!panes && bare) || undefined}>{!panes ? screen(route) : lastOpen.current ? screen(lastOpen.current) : <span className="mc-brand mc-nothing-open">WRIZO</span>}</main></div>
      {/* the bottom row, in thumb reach: Desk and Library where she is finding her way; Add Card on a Board; the + everywhere. A door that is not built is not drawn. */}
      {!anew && (!bare || panes) && <nav className="mc-bar" aria-label="Wrizo">
        <div className="mc-slot">
          {here && door('desk', t('mobileDesk'), () => go('desk'))}
          {openBoard && <button type="button" className="mc-door mc-tipped" data-tip-up data-add-card aria-label={t('mobileAddCard')} onClick={() => setAdding(openBoard)}><Sign icon="addCard" name={t('mobileAddCard')} /></button>}
        </div>
        <button type="button" className={here ? 'mc-plus mc-plus-big' : 'mc-plus'} aria-label={t('mobileAddName')} onClick={() => setSheet(true)}><Icon name="plus" size={here ? 40 : 36} stroke={2.4} /></button>
        <div className="mc-slot">{here && door('library', t('mobileLibrary'), () => go('library', 'docs'))}</div>
      </nav>}
      {rowed && <PhoneRow t={t} buttons={rowButtons} onThemes={() => go('themes')} onSettings={() => go('settings')} minimal={minimal} onMinimal={() => { setPhoneMinimal(!minimal); setMinimal(!minimal); }} onNote={newNote} onPage={() => go('write')} onBoard={newBoard} onNotes={() => go('notes')} onPages={() => go('library', 'docs')} onSearch={() => go('find')} onShow={route.at === 'doc' && handOverOn() ? () => go('show', route.id) : undefined}
        onShare={(route.at === 'doc' && !!partEntry?.text?.trim()) || (!!openBoard && liveBoxes(onBoard?.boxes ?? []).length > 0) ? () => document.querySelector<HTMLButtonElement>('#mc-main [data-mc-share]')?.click() : undefined}
        recent={(leave) => <PhoneOpen t={t} items={openItems(words.untitled, waiting)} when={(iso) => when(t, iso)} onPick={(it) => leave(() => go(...(it.to as Parameters<typeof go>)))} onNew={() => leave(newNote)} />} />}
      {pull}
      {rowed && <input ref={rowPick} type="file" accept="image/*" data-row-input hidden onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; if (!file) return; setRowShot(file); if (route.at === 'note') return; if (openBoard) setAdding(openBoard); else setSheet(true); }} />}
      {lost && !(sheet || adding || toDesk || shared) && <p className="mc-lost" role="alert" data-mc-lost><span>{t(lost)}</span><button type="button" className="mc-ib" aria-label={t('mobileClose')} onClick={() => setLost(null)}><Icon name="x" /></button></p>}
      {(sheet || adding || toDesk || shared) && <AddSheet key={shared ? 'shared' : 'own'} onLost={setLost} given={shared ?? undefined} photoFirst={photoFirst} first={rowShot ?? undefined} t={t} words={words} defaultBoard={adding ?? (toDesk ? null : sheetBoard)} defaultDoc={toDesk} onSketch={adding || toDesk || shared ? undefined : () => { setSheet(false); go('sketch'); }} onClose={() => shutSheet()} onSent={() => shutSheet()} />}
    </div>
  );
}

// ---- the pieces every screen shares ----
/** The dark bar at the top: Back, the screen's name, a line under it, and whatever rides with it (tabs, Find, Show As). */
function Head({ t, title, sub, back = true, act, children }: { t: T; title: string; sub?: string; back?: boolean; /** at the right end of the title's own line */ act?: ReactNode; children?: ReactNode }): ReactNode {
  return (
    <header className="mc-head">
      <div className="mc-top">
        {back && <button type="button" className="mc-back mc-ib" aria-label={t('mobileBack')} onClick={() => (window.history.length > 1 ? window.history.back() : go(anewHere() ? 'note' : 'desk'))}><Icon name="back" /></button>}
        <div className="mc-ttl"><h1 className="mc-h">{title}</h1>{sub && <span className="mc-sub">{sub}</span>}</div>
        {act}
      </div>
      {children}
    </header>
  );
}
/** A row's words: its name, and under it what it is (the test version's readouts). */
function Named({ name, kind }: { name: string; kind?: string }): ReactNode {
  return <span className="mc-tx"><span className="mc-name">{name}</span>{kind && <span className="mc-where">{kind}</span>}</span>;
}
/** Her colour where she picked one, else a grey rule. */
function Rule({ colour }: { colour?: string | null }): ReactNode {
  return <span className="mc-c" style={colour ? { background: colour } : undefined} aria-hidden="true" />;
}
function Row({ id, name, kind, colour, icon, onClick }: { id?: string; name: string; kind?: string; colour?: string | null; icon?: IconName; onClick: () => void }): ReactNode {
  return (
    <li>
      <button type="button" className="mc-row mc-line" data-row={id} onClick={onClick}>
        {icon ? <Icon name={icon} /> : <Rule colour={colour} />}<Named name={name} kind={kind} /><span className="mc-chev"><Icon name="chevron" size={20} /></span>
      </button>
    </li>
  );
}
function Rows({ rows, to, kind, icon }: { rows: Array<{ id: string; name: string }>; to: (id: string) => string[]; kind?: (id: string) => string; icon?: IconName }): ReactNode {
  return <ul className="mc-list">{rows.map((r) => <Row key={r.id} id={r.id} name={r.name} kind={kind?.(r.id)} icon={icon} onClick={() => go(...to(r.id))} />)}</ul>;
}
const toDoc = (id: string) => ['doc', id, 'read'];
const toBoard = (id: string) => ['board', id, 'wall'];
const toProject = (id: string) => ['project', id];
function Section({ title, hers, children }: { title: string; /** the head is a name she gave */ hers?: boolean; children: ReactNode }): ReactNode {
  return <section className="mc-section"><h2 className="mc-h2" data-hers={hers ? '' : undefined}>{title}</h2>{children}</section>;
}
/** An empty place. On the new phone (Fable, Dec 26, 10:16 pm) there is no "Nothing here yet": the blank thing itself and one press where something can be made here, and nothing where it cannot. */
function Nothing({ t, make, what }: { t: T; make?: () => void; what?: DeskTermId }): ReactNode {
  if (!document.documentElement.hasAttribute('data-anew')) return <p className="mc-dim">{t('mobileNothingHere')}</p>;
  return make && what ? <Blank label={t(what)} onPress={make} /> : null;
}

// ---- Desk, as the test version lays it out: Find at the top; notes still waiting; Pinned; Recent Docs and Boards together, newest first; the Mobile Board at the end ----
function Desk({ t, words, waiting, rail, onSend, anew, onNew }: { t: T; words: Words; waiting: WaitingNote[]; rail: unknown; onSend: (docId: string) => void; /** the new phone: this is Menu > Open */ anew: boolean; onNew: () => void }): ReactNode {
  const mobile = findMobileBoard();
  const onDesk = onDeskDoc(words.untitled);   // the Doc she was last working in at the desk
  const pinned = pinnedLines(rail, words.notebook, words.root);
  // Recent shows what she wrote last, first, wherever it went (Fable, Dec 26): her newest note stands among the Docs and Boards too, by its own time
  const note = getNotes()[0];
  const recent = [
    ...docLines(words.untitled).map((d) => ({ ...d, to: toDoc(d.id), kind: t('mobileDoc') })),
    ...allBoardLines(words.untitled).filter((b) => b.id !== mobile).map((b) => ({ ...b, to: toBoard(b.id), kind: t(b.plan ? 'boardPlanFlag' : 'mobileBoard') })),
    ...(note ? [{ id: note.box.id, name: noteName(note.box.text || words.untitled), updatedAt: note.box.madeAt ?? note.box.updatedAt ?? '', to: ['card', note.boardId, note.box.id] as Parameters<typeof go>, kind: t('drawerPlaceNotes') }] : []),
  ].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 8);
  return (
    <>
      {anew ? <Head t={t} title={t('mobileOpen')} back={false} /> : <header className="mc-head">
        <div className="mc-top mc-brandbar">
          <h1 className="mc-brand">WRIZO</h1>
          <button type="button" className="mc-ib mc-find-door" data-find aria-label={t('mobileFind')} onClick={() => go('library', 'docs')}><Icon name="search" /></button>
        </div>
      </header>}
      <div className="mc-body">
        {!anew && <button type="button" className="mc-btn mc-solid mc-write-door" data-write onClick={() => go('write')}><Icon name="write" /><span>{t('mobileWrite')}</span></button>}
        {!anew && <ul className="mc-list mc-notes-door"><li><button type="button" className="mc-row mc-line" data-notes onClick={() => go('notes')}><Icon name="note" /><Named name={t('drawerPlaceNotes')} /><span className="mc-chev"><Icon name="chevron" size={20} /></span></button></li></ul>}
        {waiting.length > 0 && <WaitingList t={t} notes={waiting} />}
        {onDesk && (
          <Section title={t('mobileOnDesk')}>
            <div className="mc-ondesk" data-on-desk>
              <button type="button" className="mc-row mc-line" data-row={onDesk.id} onClick={() => go(...toDoc(onDesk.id))}><Rule /><Named name={onDesk.name} kind={[t('mobileDoc'), when(t, onDesk.updatedAt)].filter(Boolean).join(' · ')} /><span className="mc-chev"><Icon name="chevron" size={20} /></span></button>
              <button type="button" className="mc-btn" data-send-desk onClick={() => onSend(onDesk.id)}>{t('mobileSendTo')}</button>
            </div>
          </Section>
        )}
        {pinned.length > 0 && (
          <Section title={t('mobilePinned')}>
            <ul className="mc-tiles">{pinned.map((p) => <li key={p.id}><button type="button" className="mc-row mc-tile" data-row={p.id} onClick={() => go(...toProject(p.id))}><Named name={p.name} kind={projectSays(t, p.id)} /></button></li>)}</ul>
          </Section>
        )}
        <Section title={t('mobileRecent')}>
          <ul className="mc-list">
            {recent.map((r) => <Row key={r.id} id={r.id} name={r.name} kind={[r.kind, when(t, r.updatedAt)].filter(Boolean).join(' · ')} onClick={() => go(...r.to)} />)}
            {mobile && <li><button type="button" className="mc-row mc-line" data-mobile-board onClick={() => go('board', mobile, 'wall')}><Rule /><Named name={t('mobileMobile')} kind={t('mobileBoard')} /><span className="mc-chev"><Icon name="chevron" size={20} /></span></button></li>}
          </ul>
          {recent.length === 0 && !mobile && <Nothing t={t} make={onNew} what="mobileNewNote" />}
        </Section>
      </div>
    </>
  );
}

// a note's row in Recent goes by its first line
const noteName = (text: string): string => { const line = text.trim().split('\n')[0] ?? ''; return line.length > 60 ? line.slice(0, 60) + '…' : line; };

function WaitingList({ t, notes }: { t: T; notes: WaitingNote[] }): ReactNode {
  return (
    <ul className="mc-list mc-waiting" aria-label={t('mobileWaiting')}>
      {notes.map((n) => (
        <li key={n.id} className="mc-note" data-waiting={n.id}>
          <span className="mc-note-text">{!n.text && n.strokes ? t('mobileSketch') : !n.text && n.file ? t('mobilePhoto') : n.text.length > 90 ? n.text.slice(0, 90) + '…' : n.text}</span>
          {!!n.strokes?.length && document.documentElement.hasAttribute('data-anew') && <span className="mc-waiting-ink"><Drawing strokes={n.strokes} label={t('mobileSketch')} inks crop /></span>}
          <span className="mc-mark"><Icon name="waiting" size={14} stroke={2} />{t('mobileWaiting')}</span>
        </li>
      ))}
    </ul>
  );
}

// ---- Her notes (Fable, Dec 17): what the desk's Notes holds, newest first, each with its day. Read only here; a note opens on the Card screen. ----
function Notes({ t, words, waiting, onNew, onOpen }: { t: T; words: Words; waiting: WaitingNote[]; onNew: () => void; /** the new phone: the wall of sheets, and a press stands that Note up where she writes */ onOpen?: (id: string) => void }): ReactNode {
  const mine = waiting.filter((n) => n.to.kind === 'unfiled' && ((!n.strokes?.length && !n.file) || n.asPage));
  const stillWaiting = new Set(mine.map((n) => n.id));
  // her notes: the Cards, and on the new phone the ones that are Pages (ink or a picture; ./notePages.ts), newest first. A note still waiting is shown once, with its mark
  const cards = getNotes().filter((n) => !stillWaiting.has(n.box.id)).map(({ boardId, box }) => ({ key: boardId + box.id, id: box.id, at: box.madeAt ?? box.updatedAt ?? '', words: box.text ?? '', file: box.file, strokes: undefined as Stroke[] | undefined, to: ['card', boardId, box.id] as Parameters<typeof go>, edge: cardEdge(boardId, box.id) }));
  const pages = getNotePages().filter((p) => !stillWaiting.has(p.id)).map((p) => ({ key: p.id, id: p.id, at: p.at, words: p.words, file: p.file, strokes: p.strokes, to: ['doc', p.id, 'read'] as Parameters<typeof go>, edge: undefined as { borderTopColor: string } | undefined }));
  const notes = [...cards, ...pages].sort((a, b) => b.at.localeCompare(a.at));
  return (
    <>
      <Head t={t} title={t('drawerPlaceNotes')} back={!onOpen} />
      {/* on the new phone her notes are a wall of small sheets on the room's own ground, two across, newest first: a drawing looks like the drawing, a photo like the photo (the brief, 5) */}
      <div className={onOpen ? 'mc-body' : 'mc-body mc-boardroom'}>
        {mine.length > 0 && !onOpen && <WaitingList t={t} notes={mine} />}
        <ul className={onOpen ? 'mc-list mc-notes mc-noteswall' : 'mc-list mc-notes'}>
          {(onOpen ? [...mine.map((n) => ({ key: n.id, id: n.id, at: n.madeAt, words: n.text, file: n.file, strokes: n.strokes, edge: undefined, waits: true, to: ['notes'] as Parameters<typeof go> })), ...notes.map((n) => ({ ...n, waits: false }))].sort((a, b) => b.at.localeCompare(a.at)) : notes.map((n) => ({ ...n, waits: false }))).map((n) => (
            <li key={n.key}>
              <button type="button" className="mc-card" style={n.edge} data-note={n.id} data-waiting={n.waits ? n.id : undefined} title={n.waits ? t('mobileWaiting') : undefined} onClick={() => (onOpen ? onOpen(n.id) : go(...n.to))}>
                {/* her picture, her words, then her marks, as they lie on the note: the words are never pushed off the sheet by the blank above a mark */}
                {n.file && <CardPhoto t={t} file={n.file} />}{(n.words || (!n.file && !n.strokes)) && <CardWords text={n.words || words.untitled} />}{n.strokes && (onOpen || !n.words) && <Drawing strokes={n.strokes} label={t('mobileSketch')} inks crop />}
                {!onOpen && <span className="mc-where" data-note-day>{when(t, n.at)}</span>}
                {n.waits && <span className="mc-clock"><Icon name="waiting" size={14} stroke={2} /><span className="mc-sr">{t('mobileWaiting')}</span></span>}
              </button>
            </li>
          ))}
        </ul>
        {notes.length + mine.length === 0 && <Nothing t={t} make={onNew} what="mobileNewNote" />}
      </div>
    </>
  );
}

// ---- Library: Find, then Projects · Pages · Shelf, in the desk rail's order (Nick, Dec 4) ----
function Library({ t, words, tab, anew, rail }: { t: T; words: Words; tab: Tab; anew: boolean; rail?: unknown }): ReactNode {
  // on the new phone: one screen, Pages (./PhonePages.tsx)
  if (anew) return (
    <>
      <Head t={t} title={t('mobilePages')} back={false} />
      <PhonePages t={t} words={words} rail={rail} onDoc={(id) => go(...toDoc(id))} onBoard={(id) => go(...toBoard(id))} onProject={(id) => go(...toProject(id))} empty={<Nothing t={t} make={() => go('write')} what="findNewPage" />} />
    </>
  );
  const tabs: Array<[Tab, DeskTermId]> = [['projects', 'mobileProjects'], ['docs', 'mobileDocs'], ['unfiled', 'mobileUnfiled']];
  return (
    <>
      <Head t={t} title={t('mobileLibrary')} back={false}>
        <FindBox t={t} />
        <div className="mc-seg mc-thirds" role="tablist">
          {tabs.map(([id, word]) => <button key={id} role="tab" type="button" aria-selected={tab === id} className="mc-tab" data-tab={id} onClick={() => turn('library', id)}>{t(word)}</button>)}
        </div>
      </Head>
      <div className="mc-body">
        {tab === 'docs' && <DocsList t={t} rows={docLines(words.untitled)} />}
        {tab === 'projects' && <Rows rows={projectLines(words.notebook, words.root)} to={toProject} kind={(id) => projectSays(t, id)} />}
        {tab === 'unfiled' && <Contents t={t} {...unfiledLines(words.untitled)} />}
      </div>
    </>
  );
}
/** The Find box keeps her letters to itself, so the lists under it are not drawn again for each one. */
function FindBox({ t, was = '', focus = false }: { t: T; /** what she last asked for */ was?: string; focus?: boolean }): ReactNode {
  const [q, setQ] = useState(was);
  return (
    <form className="mc-find" role="search" onSubmit={(e) => { e.preventDefault(); if (q.trim()) go('find', q.trim()); }}>
      <Icon name="search" size={20} />
      <input type="search" autoFocus={focus} enterKeyHint="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={t('mobileFind')} aria-label={t('mobileFind')} />
    </form>
  );
}
function DocsList({ t, rows }: { t: T; rows: Line[] }): ReactNode {
  return rows.length ? <Rows rows={rows} to={toDoc} kind={(id) => docSays(t, id)} /> : <Nothing t={t} make={() => go('write')} what="findNewPage" />;
}
function Contents({ t, docs, boards }: { t: T; docs: Line[]; boards: Line[] }): ReactNode {
  if (docs.length + boards.length === 0) return <Nothing t={t} />;
  return (
    <>
      {docs.length > 0 && <Section title={t('mobileDocs')}><Rows rows={docs} to={toDoc} kind={(id) => docSays(t, id)} /></Section>}
      {boards.length > 0 && <Section title={t('mobileBoards')}><Rows rows={boards} to={toBoard} icon="board" /></Section>}
    </>
  );
}
function ProjectScreen({ t, words, id }: { t: T; words: Words; id: string }): ReactNode {
  const name = projectLines(words.notebook, words.root).find((p) => p.id === id)?.name;
  return (
    <>
      <Head t={t} title={name ?? words.untitled} />
      <div className="mc-body"><Contents t={t} {...(name === undefined ? { docs: [], boards: [] } : projectContents(id, words.untitled))} /></div>
    </>
  );
}

function Find({ t, words, q, anew }: { t: T; words: Words; q: string; /** the new phone: this is Menu > Search, one field with its results */ anew: boolean }): ReactNode {
  const hits = useMemo(() => findLines(q, words.untitled), [q, words.untitled]);
  const kinds: Record<'doc' | 'board' | 'card' | 'note', DeskTermId> = { doc: 'mobileDoc', board: 'mobileBoard', card: 'mobileCard', note: 'drawerPlaceNotes' };
  return (
    <>
      <Head t={t} title={anew ? t('mobileSearch') : `${t('mobileFind')}: ${q}`} back={!anew}>{anew && <FindBox t={t} was={q} focus={!q} />}</Head>
      <div className="mc-body">
        {/* on the new phone her own line leads, the word marked, and where it stands under it (a note that is a Page is a note here too) */}
        {anew ? <PhoneHits q={q} hits={hits.map((h) => {
          const note = h.kind === 'doc' && isNotePageId(h.to[h.to.length - 1]!), doc = h.kind === 'doc' && !note;
          return { key: h.key, line: (doc || note) && h.where ? h.where : h.label, where: [doc ? h.label : '', t(kinds[note ? 'note' : h.kind]), doc || note ? '' : h.where].filter(Boolean).join(' \u00b7 '), open: () => go(...h.to) };
        })} /> : <ul className="mc-list">{hits.map((h) => <Row key={h.key} name={h.label} kind={[t(kinds[h.kind]), h.where].filter(Boolean).join(' · ')} onClick={() => go(...h.to)} />)}</ul>}
        {hits.length === 0 && !(anew && !q) && <p className="mc-dim">{t('mobileNoResults')}</p>}
      </div>
    </>
  );
}

// ---- A Doc: Read · Plan · Assets, with the strip of Parts ----
function Doc({ t, words, route, anew }: { t: T; words: Words; route: Extract<Route, { at: 'doc' }>; /** the new frame */ anew?: boolean }): ReactNode {
  const doc = docView(route.id, words.untitled);
  const strip = useRef<HTMLDivElement | null>(null);
  const part = doc?.parts.find((p) => p.id === route.part) ?? doc?.parts.find((p) => p.id === route.id) ?? doc?.parts[0];
  useEffect(() => { strip.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest', inline: 'center' }); }, [part?.id]);
  if (!doc || !part) return <><Head t={t} title={words.untitled} /><div className="mc-body"><Nothing t={t} /></div></>;
  const views: Array<[View, DeskTermId]> = [['read', 'mobileRead'], ['plan', 'reorgBackPlan'], ['assets', 'drawerPlaceNotes']];   // the Plan and Assets tabs say the desk's own words (Flux: Spine, Inputs)
  const colours = partColours(route.id);
  const n = doc.parts.findIndex((p) => p.id === part.id) + 1;
  const show = handOverOn() && <button type="button" className="mc-btn mc-showbtn" data-mc-show="" onClick={() => go('show', route.id)}>{t('mobileShow')}</button>;   // the old frame's; in the new one it is a row of the Menu
  const body = (
    <div className={route.view === 'read' ? 'mc-body mc-reading' : 'mc-body'}>
      {route.view === 'read' && <ReadPart t={t} id={part.id} rowed={anew} before={doc.parts.slice(0, n - 1).map((p) => p.id)} after={doc.parts.slice(n).map((p) => p.id)} name={part.name} script={part.script} heading={doc.parts.length > 1 ? `${numbered(t, n)} · ${part.name}` : ''} />}
      {route.view === 'plan' && <Plan t={t} words={words} id={route.id} parts={doc.parts} open={part.id} />}
      {route.view === 'assets' && <Assets t={t} words={words} doc={doc.name} part={part} />}
    </div>
  );
  // THE NEW FRAME (the brief, 6): back to its Project at the left, Sections at the right, her words large on the room; Edit and Listen are in the row
  if (anew) {
    const home = homeOf(part.id, words.notebook, words.root);
    return (
      <>
        <PhoneTop t={t} back={{ word: home?.name ?? t('mobilePages'), press: () => (home ? go('project', home.id) : go('library', 'docs')) }} sections={{
          parts: doc.parts.length > 1 ? doc.parts.map((p, i) => ({ key: p.id, n: i + 1, word: p.name, on: p.id === part.id && route.view === 'read', colour: colours[p.id], press: () => turn('doc', route.id, 'read', p.id) })) : [],
          views: ([['plan', 'reorgBackPlan'], ['assets', 'drawerPlaceNotes']] as Array<[View, DeskTermId]>).map(([view, word]) => ({ key: view, word: t(word), on: route.view === view, press: () => go('doc', route.id, view, part.id) })),
        }} />
        <h1 className="mc-bigname">{route.view === 'read' ? doc.name : t(route.view === 'plan' ? 'reorgBackPlan' : 'drawerPlaceNotes')}</h1>
        {body}
      </>
    );
  }
  return (
    <>
      <div className="mc-stick">
        <Head t={t} title={doc.name} act={show}>
          <div className="mc-tabs" role="tablist">
            {views.map(([id, word]) => <button key={id} role="tab" type="button" aria-selected={route.view === id} className="mc-tab" data-view={id} onClick={() => turn('doc', route.id, id, part.id)}>{t(word)}</button>)}
          </div>
        </Head>
        {doc.parts.length > 1 && route.view !== 'plan' && (   // the Plan is the whole Doc's, so no Part is picked there
          <div className="mc-strip" role="tablist" ref={strip}>
            {doc.parts.map((p, i) => <button key={p.id} role="tab" type="button" aria-selected={part.id === p.id} className="mc-chip" style={part.id !== p.id && colours[p.id] ? { borderLeftColor: colours[p.id]! } : undefined} data-part={p.id} onClick={() => turn('doc', route.id, route.view, p.id)}>{i + 1} · {p.name}</button>)}
          </div>
        )}
      </div>
      {body}
    </>
  );
}

/** What her Page or Board holds and the phone does not draw, a line each (mobile/phonePage.ts). */
function Elsewhere({ t, what }: { t: T; what: DeskTermId[] }): ReactNode {
  return <>{what.map((word) => <p key={word} className="mc-oncomputer" data-mc-oncomputer="">{t(word)}</p>)}</>;
}

/** One Part, to read: the markup Publish would make of it (mobile/phonePage.ts), every word escaped by those readers. Read only. */
function ReadPart({ t, id, before, after, name, script, heading, plain = false, ids, rowed = false }: { t: T; /** the new frame: writing at the end is the row's Edit */ rowed?: boolean; id: string; before: string[]; after: string[]; name: string; script: boolean; heading: string; /** a reader's page: her words and pictures alone */ plain?: boolean; ids?: string[] }): ReactNode {
  const drawn = getJournalEntry(id)?.strokes;
  const html = phonePage(id, before, after, ids), there = plain ? [] : pageElsewhere(id), map = phoneMap(id);
  // her Map Section: the picture her Page and her files use (studio/map/looks/pageMap.ts), its drawing code fetched only now
  const picture = useRef<HTMLImageElement | null>(null), wish = map ? JSON.stringify(map) : '';
  useEffect(() => {
    if (!wish) return undefined;
    let live = true, url = '';
    const w = JSON.parse(wish) as NonNullable<typeof map>;
    void import('../studio/map/looks/pageMap').then(async (m) => {
      const made = await m.pageMap({ ...w, inches: m.pageMapInches(6.5, 9, w.turned, w.ratio), near: 1.9 });
      if (live && made && picture.current) { url = URL.createObjectURL(made.png); picture.current.src = url; }
    });
    return () => { live = false; if (url) URL.revokeObjectURL(url); };
  }, [wish]);
  const body = useRef<HTMLDivElement | null>(null);
  // her highlights and comments, put over her words once they stand (./phoneMarks.ts); those that find no place are listed at the foot; a press on a comment opens it
  const marks = plain ? [] : phoneMarks(id), marked = marks.length ? JSON.stringify(marks) : '';
  const [lost, setLost] = useState<PhoneMark[]>([]);
  useLayoutEffect(() => {
    const root = body.current;
    if (!root || root.querySelector('[data-mk]')) return;
    setLost(marked ? paintPhoneMarks(root, JSON.parse(marked) as PhoneMark[]) : []);
  }, [html, marked]);
  // a line she pressed on a person's page: lit, and brought to the middle (./wantLine.ts)
  useEffect(() => { if (!plain && body.current) showWanted(id, body.current); }, [id, html, marked, plain]);
  // her pictures, asked for once the words stand; one that cannot be had says so in its place
  useEffect(() => {
    let live = true;
    for (const img of body.current?.querySelectorAll<HTMLImageElement>('img[data-fig-file]') ?? []) {
      void fileUrl(nameOfFigure(img.dataset.figFile!)).then((url) => { if (!live) return; if (url) img.src = url; else img.replaceWith(img.dataset.figMissing ?? ''); });
    }
    return () => { live = false; };
  }, [html, marked]);
  const head = heading && <div className="mc-ph">{heading}</div>;
  // Share takes what she has open: this Section's page (./PhoneShare.tsx)
  const sheet = useRef<HTMLElement | null>(null);
  const share = <PhoneShare key={id} t={t} name={name || heading} target={() => sheet.current} />;
  // a page that holds only a drawing is shown as one; with words as well, the words (her ink sits over the desk's own line breaks, which the phone does not have)
  if (!html && drawn?.length) return <article className="mc-page">{head}<Drawing strokes={drawn} label={t('mobileSketch')} /><Elsewhere t={t} what={there} /></article>;
  // a Section the phone has no reader for says its name and nothing else
  if (!html && !map && !there.length && !marks.length && buildsOf(getJournalEntry(id))) return <article className="mc-page"><div className="mc-ph">{heading ? heading : name}</div></article>;
  // the door to write at the end of a Page of words (./PhoneAppend.tsx), under them; never in a phone she has handed over
  const on = !plain && !rowed && writeOn() && writable(getJournalEntry(id)) && <button type="button" className="mc-btn mc-writeon" data-mc-writeon="" onClick={() => go('append', id)}><Icon name="write" /><span>{t('mobileWriteOn')}</span></button>;
  if (!html && !map && !there.length && !marks.length) return <><Nothing t={t} />{on}</>;
  return (
    <article ref={sheet} className={script ? 'mc-page mc-script' : 'mc-page'}>
      {/* Share, and Read Aloud where there are words to say (./PhoneAloud.tsx); keyed by the Section, so leaving it stops the reading */}
      {!plain && (html && readable(id) ? <PhoneAloud key={id} t={t} id={id} root={body} beside={share} /> : (html || map) && <div className="mc-aloud">{share}</div>)}
      {head}
      <Elsewhere t={t} what={there} />
      {/* keyed by her marks: a mark that changes gets fresh words to stand on */}
      <div key={marked} ref={body} data-mc-words={!plain && markable(getJournalEntry(id)) ? '' : undefined} dangerouslySetInnerHTML={{ __html: html }} />
      {/* highlight and Comment (./PhoneMarking.tsx): her pick's bar, and the box of the one she presses */}
      {!plain && markable(getJournalEntry(id)) && <PhoneMarking key={id} t={t} id={id} words={body} page={sheet} />}
      {map && <img ref={picture} className="mc-map" data-mc-map="" alt={map.title} />}
      {lost.length > 0 && (
        <section className="mc-marksmoved" data-mc-marksmoved="">
          <h3 className="mc-h2">{t('mobileMarksMoved')}</h3>
          {lost.map((m) => <div key={m.id} data-mk={m.id}><p className={`mc-mk-words wz-mk wz-mk-${m.c}`}>{m.words}</p>{m.note && <p className="mc-mk-text">{m.note}</p>}</div>)}
        </section>
      )}
      {on}
    </article>
  );
}

/** The Plan, READ ONLY on the phone (ticking would save something new): a tick where the row's Part has words, and the Part's number or "No Part yet". The open Part's rows are outlined. */
function Plan({ t, words, id, parts, open }: { t: T; words: Words; id: string; parts: Array<{ id: string }>; open: string }): ReactNode {
  const rows = planView(id, words.untitled);
  if (!rows.length) return <Nothing t={t} />;
  return (
    <ol className="mc-list">
      {rows.map((r) => (
        <li key={r.key} className="mc-plan" data-depth={r.depth} data-done={r.written ? '' : undefined} data-here={r.partId === open ? '' : undefined} style={{ marginLeft: Math.min(r.depth, 4) * 14 }}>
          <span className="mc-tick" aria-hidden={r.written ? undefined : true}>{r.written ? '✓' : ''}</span>
          <span className={['mc-plan-text', r.title ? (r.depth === 0 ? 'mc-plan-head' : '') : 'mc-dim'].filter(Boolean).join(' ')}>{r.title || r.hint || words.untitled}</span>
          {r.partId
            ? <button type="button" className="mc-plan-part" title={r.partName ?? undefined} onClick={() => turn('doc', id, 'read', r.partId!)}>{[numbered(t, parts.findIndex((p) => p.id === r.partId) + 1), r.partId === open ? t('mobileHere') : ''].filter(Boolean).join(' · ')}</button>
            : <span className="mc-where">{t('mobileNoPart')}</span>}
        </li>
      ))}
    </ol>
  );
}

/** Assets: All · Cards · Boards. The open Part's, then the whole Doc's, each under its own name. */
function Assets({ t, words, doc, part }: { t: T; words: Words; doc: string; part: { id: string; name: string } }): ReactNode {
  const [show, setShow] = useState<'all' | 'cards' | 'boards'>('all');
  const view = assetsView(part.id, words.untitled);
  const filters: Array<['all' | 'cards' | 'boards', DeskTermId]> = [['all', 'mobileAll'], ['cards', 'mobileCards'], ['boards', 'mobileBoards']];
  const list = (a: AssetList): ReactNode => (
    <>
      {show !== 'cards' && <Rows rows={a.boards} to={toBoard} kind={() => t('mobileBoard')} icon="board" />}
      {show !== 'boards' && <ul className="mc-list">{a.cards.map((c) => <li key={c.key}><button type="button" className="mc-row mc-line mc-asset" onClick={() => go('card', c.boardId, c.boxId)}><Rule colour={cardColour(c.boardId, c.boxId)} /><Named name={c.name} kind={t('mobileCard')} /></button></li>)}</ul>}
      {show === 'all' && <Rows rows={a.pages} to={toDoc} kind={() => t('mobileDoc')} />}
    </>
  );
  const count = (a: AssetList): number => (show !== 'cards' ? a.boards.length : 0) + (show !== 'boards' ? a.cards.length : 0) + (show === 'all' ? a.pages.length : 0);
  return (
    <>
      <div className="mc-seg" role="tablist" aria-label={t('mobileShowAs')}>
        {filters.map(([id, word]) => <button key={id} role="tab" type="button" aria-selected={show === id} className="mc-tab" data-filter={id} onClick={() => setShow(id)}>{t(word)}</button>)}
      </div>
      {count(view.part) > 0 && <Section hers title={part.name}>{list(view.part)}</Section>}
      {count(view.doc) > 0 && <Section hers title={doc}>{list(view.doc)}</Section>}
      {count(view.part) + count(view.doc) === 0 && <Nothing t={t} />}
    </>
  );
}

// ---- A Board: Show As Wall or List, its cards (each opens); Add Card is in the bottom row ----
/** A card's words as the test version draws them: where it has more than one line, the first is its name. */
function CardWords({ text }: { text: string }): ReactNode {
  const at = text.indexOf('\n');
  const rest = at < 0 ? '' : text.slice(at + 1);
  return rest.trim() ? <><b className="mc-card-name">{text.slice(0, at)}</b><span className="mc-card-body">{rest}</span></> : <span className="mc-card-body">{text}</span>;
}
/** A card's photo, where it has one. */
function CardPhoto({ t, file }: { t: T; file: string }): ReactNode {
  const src = useFileUrl(file);
  return src ? <img className="mc-card-photo" src={src} alt={t('mobilePhoto')} /> : null;
}
const cardEdge = (boardId: string, boxId: string) => { const c = cardColour(boardId, boxId); return c ? { borderTopColor: c } : undefined; };

function Board({ t, words, route, waiting, onAdd, anew }: { t: T; words: Words; route: Extract<Route, { at: 'board' }>; waiting: WaitingNote[]; onAdd: (boardId: string) => void; /** the new frame */ anew?: boolean }): ReactNode {
  const room = useRef<HTMLDivElement | null>(null);
  const b = getJournalEntry(route.id);
  if (!b || b.pageType !== 'board' || b.purgedAt) return <><Head t={t} title={words.untitled} /><div className="mc-body"><Nothing t={t} /></div></>;
  const mine = waiting.filter((n) => n.to.kind === 'board' && n.to.id === b.id);
  const stillWaiting = new Set(mine.map((n) => n.id));
  const cards = cardsOf(liveBoxes(b.boxes)).filter((c) => !stillWaiting.has(c.id));   // a note still waiting is shown once, with its mark
  const home = anew ? homeOf(b.id, words.notebook, words.root) : null;
  return (
    <>
      {anew ? (
        <>
          <PhoneTop t={t} back={{ word: home?.name ?? t('mobilePages'), press: () => (home ? go('project', home.id) : go('library', 'docs')) }} />
          <h1 className="mc-bigname">{boardName(b, words.untitled)}</h1>
        </>
      ) : <Head t={t} title={boardName(b, words.untitled)} sub={[t('mobileBoard'), boardDocName(b.id)].filter(Boolean).join(' · ')}>
        <div className="mc-seg mc-showas" role="tablist" aria-label={t('mobileShowAs')}>
          <span className="mc-h2" aria-hidden="true">{t('mobileShowAs')}</span>
          <button role="tab" type="button" aria-selected={route.as === 'wall'} className="mc-tab mc-tipped" data-as="wall" aria-label={t('mobileWall')} onClick={() => turn('board', b.id, 'wall')}><Sign icon="wall" name={t('mobileWall')} /></button>
          <button role="tab" type="button" aria-selected={route.as === 'list'} className="mc-tab mc-tipped" data-as="list" aria-label={t('mobileList')} onClick={() => turn('board', b.id, 'list')}><Sign icon="list" name={t('mobileList')} /></button>
        </div>
      </Head>}
      <div ref={room} className={anew ? 'mc-body mc-boardcards' : 'mc-body mc-boardroom'}>
        <div className="mc-aloud"><PhonePlay key={`play-${b.id}`} t={t} cards={liveBoxes(b.boxes)} name={boardName(b, words.untitled)} />{cards.length + mine.length > 0 && <PhoneShare key={b.id} t={t} whole name={boardName(b, words.untitled)} target={() => room.current} />}</div>
        {mine.length > 0 && <WaitingList t={t} notes={mine} />}
        {/* her land stands as a picture (PhoneLand), which says for itself where it can't be drawn; her drawing is still the computer's */}
        <PhoneLand key={b.id} t={t} boxes={liveBoxes(b.boxes)} strokes={b.strokes} />
        <Elsewhere t={t} what={boardElsewhere(liveBoxes(b.boxes)).filter((word) => word !== 'mobileLandThere')} />
        <ul className={route.as === 'wall' ? 'mc-wall' : 'mc-list'}>
          {cards.map((c) => { const face = anew ? pictureOf(liveBoxes(b.boxes), c) : null; return face ? (
            // a Card that holds a picture: the face from its top, the name on one line under it
            <li key={c.id}><button type="button" className="mc-card mc-facecard" style={cardEdge(b.id, c.id)} data-card={c.id} onClick={() => go('card', b.id, c.id)}><Face picture={face} card={c} of={b.id} /><span className="mc-face-name">{firstPlainLine(c.text ?? '') || words.untitled}</span></button></li>
          ) : (
            <li key={c.id}><button type="button" className="mc-card" style={cardEdge(b.id, c.id)} data-card={c.id} onClick={() => go('card', b.id, c.id)}>{c.file && <CardPhoto t={t} file={c.file} />}{(!c.file || cardText(c)) && <CardWords text={cardText(c) || words.untitled} />}</button></li>
          ); })}
        </ul>
        {cards.length + mine.length === 0 && <Nothing t={t} make={() => onAdd(b.id)} what="mobileNewCard" />}
      </div>
    </>
  );
}

/** A Card's filled boxes: her Portrait as a picture, the rest as name and words. */
function Facts({ t, facts }: { t: T; facts: ReturnType<typeof cardFacts> }): ReactNode {
  if (!facts.length) return null;
  return (
    <dl className="mc-facts">
      {facts.map((f) => <div key={f.id}><dt>{f.name}</dt><dd>{f.file ? <CardPhoto t={t} file={f.file} /> : f.kept !== undefined ? <><span className="mc-kept" data-mc-kept="" aria-hidden="true">{f.kept}</span>{!f.bare && <span className="mc-oncomputer">{t('mobileKeptThere')}</span>}</> : f.text}</dd></div>)}
    </dl>
  );
}
function Card({ t, words, board, box, anew }: { t: T; words: Words; board: string; box: string; /** the new frame */ anew?: boolean }): ReactNode {
  const b = getJournalEntries().find((e) => e.id === board);
  const c = cardsOf(liveBoxes(b?.boxes)).find((x) => x.id === box);
  const own = b && c?.kind === 'text' ? ownPage(board, liveBoxes(b.boxes), box) : null;
  if (b && c && own) {
    return (
      <>
        {/* on the new phone the head is every screen's: back, and where she came from; then the name at the left margin */}
        {anew ? <><PhoneTop t={t} back={{ word: boardName(b, words.untitled), press: () => (window.history.length > 1 ? window.history.back() : go('board', board, 'wall')) }} /><h1 className="mc-bigname">{own.name}</h1></> : <Head t={t} title={own.name} sub={boardName(b, words.untitled)} />}
        <div className={anew ? 'mc-body mc-boardcards' : 'mc-body mc-boardroom'}>
          <div className="mc-card mc-card-open mc-person-card" data-mc-own="" style={cardEdge(board, box)}><div className="mc-aloud"><PhoneShare key={box} t={t} titled name={own.name} target={() => document.querySelector<HTMLElement>('[data-mc-own]')} /></div><PhonePerson key={box} t={t} kind={own.kind} boardId={board} boxes={liveBoxes(b.boxes)} card={c} untitled={words.untitled} photo={(file) => (file ? <CardPhoto t={t} file={file} /> : null)} open={go} /></div>
        </div>
      </>
    );
  }
  return (
    <>
      <Head t={t} title={t('mobileCard')} sub={b ? boardName(b, words.untitled) : undefined} />
      <div className={anew ? 'mc-body mc-boardcards' : 'mc-body mc-boardroom'}>
        {!c && <Nothing t={t} />}
        {c && c.kind === 'text' && <div className="mc-card mc-card-open" style={cardEdge(board, box)}>{c.file && <CardPhoto t={t} file={c.file} />}<CardWords text={c.text ?? ''} /><Facts t={t} facts={cardFacts(liveBoxes(b?.boxes), c, words.untitled)} /></div>}
        {c && c.kind === 'page-pin' && <button type="button" className="mc-card" onClick={() => c.entryId && go('doc', c.entryId, 'read')}><CardWords text={cardText(c)} /></button>}
      </div>
    </>
  );
}

// ---- The + : a Note, in two taps (type, Send). Send To is filled in: the Board she is on, else the last Board she used since opening the companion, else the Journal (a new Page there). ----
let lastPlace: NoteTarget | null = null;   // kept in memory only: nothing new is saved on the phone

/** What another app shared: words for the note, and pictures. `cant`: nothing of it could be taken. */
interface Given { title: string; text: string; photos: File[]; cant: boolean }
const SHARE_MINE = 'wz.shareMine';   // this window's share is waiting for the sign-in (session storage: gone with the window)

function AddSheet({ t, words, defaultBoard, defaultDoc, onSketch, onClose, onSent, given, onLost, photoFirst, first }: { onLost?: (why: DeskTermId) => void; photoFirst?: boolean; /** a picture she has just taken with the row's Photo */ first?: File; t: T; words: Words; defaultBoard: string | null; defaultDoc: string | null; onSketch?: () => void; onClose: () => void; onSent: () => void; given?: Given }): ReactNode {
  // opened by the icon's Photo: the camera's button holds the focus (a phone will not open its camera without her press), and no keyboard comes up
  const photoDoor = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { if (photoFirst) photoDoor.current?.focus(); }, [photoFirst]);
  // opened by Send To on On Your Desk: that Doc is the place. One Board lands at once; several are listed; none says so (the same as choosing a Doc from the list below).
  const deskPlaces = useMemo(() => (defaultDoc ? placesFor(defaultDoc) : null), [defaultDoc]);
  const [text, setText] = useState(given?.text ?? '');
  const [title, setTitle] = useState(given?.title ?? '');
  const body = useRef<HTMLTextAreaElement | null>(null);
  const [place, setPlace] = useState<NoteTarget>(deskPlaces?.kind === 'one' ? { kind: 'board', id: deskPlaces.board.id } : defaultBoard ? { kind: 'board', id: defaultBoard } : lastPlace && (lastPlace.kind !== 'board' || getJournalEntry(lastPlace.id)) ? lastPlace : { kind: 'unfiled' });
  const [choosing, setChoosing] = useState(!!deskPlaces && deskPlaces.kind !== 'one');
  const [notKept, setNotKept] = useState(false);
  // choosing a Doc: its own connected Boards (one lands at once; several are listed; none says so). Never a Mobile Board made for a Doc.
  const [inDoc, setInDoc] = useState<string | null>(deskPlaces && deskPlaces.kind !== 'one' ? defaultDoc : null);
  const sent = useRef(false);
  // HER NOTE KEEPS ITSELF (Fable, Dec 26): no Send. It is on the phone's queue at every change, and goes up when she leaves it or puts the app away. (What another app handed over is still hers to send or leave.)
  const keeping = useRef<ReturnType<typeof keptNote> | null>(null);
  if (!given && !keeping.current) keeping.current = keptNote();
  const gone = useRef(false);
  useEffect(() => { gone.current = false; return () => { gone.current = true; }; }, []);
  // A PHOTO (step 4): redrawn here before anything else, shown, and always a Card: on the Board she picks, else her Mobile Board (a Journal Page has nowhere to keep it)
  const picker = useRef<HTMLInputElement | null>(null);
  // (one from the picker; several when another app shared them: one place for all, in the order they came)
  const [photos, setPhotos] = useState<(Photo & { url: string })[]>([]);
  const photo = photos[0] ?? null;
  const [photoSays, setPhotoSays] = useState<DeskTermId | null>(null);
  const urls = useRef<string[]>([]);
  useEffect(() => () => { for (const u of urls.current) URL.revokeObjectURL(u); urls.current = []; }, []);
  const made = (drawn: Photo) => { const url = URL.createObjectURL(drawn.blob); urls.current.push(url); return { ...drawn, url }; };
  const toMobile = !!photo && place.kind !== 'board';
  const picked = async (file: File | undefined) => {
    if (!file) return;
    setPhotoSays(null);
    const drawn = await redrawPhoto(file);
    if (!drawn) { setPhotos([]); setPhotoSays('mobilePhotoUnreadable'); return; }
    setPhotos([made(drawn)]);
    const refused = await keeping.current?.picture(drawn.blob, PHOTO_NAME, drawn.height / drawn.width);
    if (!refused) return;
    const why: DeskTermId = refused === 'not-kept' ? 'mobileNotKept' : refused === 'full' ? 'mobilePhotoFull' : refused === 'unreadable' ? 'mobilePhotoUnreadable' : 'mobilePhotoFailed';
    if (gone.current) { onLost?.(why); return; }
    if (refused === 'not-kept') setNotKept(true); else { setPhotos([]); setPhotoSays(why); }
  };
  const took = useRef(false);
  useEffect(() => { if (first && !took.current) { took.current = true; void picked(first); } }, [first]);   // eslint-disable-line react-hooks/exhaustive-deps -- once, the one she took
  // shared pictures are redrawn as her own are, before anything else
  useEffect(() => {
    let live = true;
    void (async () => {
      for (const file of given?.photos ?? []) {
        const drawn = await redrawPhoto(file);
        if (!live) return;
        if (!drawn) { setPhotoSays('mobilePhotoUnreadable'); continue; }
        setPhotos((all) => [...all, made(drawn)]);
      }
    })();
    return () => { live = false; };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- given once, with the sheet
  const boards = choosing ? allBoardLines(words.untitled).filter((b) => !b.plan) : [];   // a Plan is read only on the phone: a note is never sent to one
  const docs = choosing ? docLines(words.untitled) : [];
  const docPlaces = inDoc ? placesFor(inDoc) : null;
  const choose = (to: NoteTarget) => { setPlace(to); setInDoc(null); setChoosing(false); };
  const pickDoc = (id: string) => {
    const p = placesFor(id);
    if (p.kind === 'one') choose({ kind: 'board', id: p.board.id }); else setInDoc(id);
  };
  const nameOf = (id: string) => boardName(getJournalEntry(id), words.untitled);
  const onBoardRow = place.kind === 'board' || toMobile;   // a photo with nothing picked says where it will land
  const placeName = place.kind === 'board' ? nameOf(place.id) : toMobile ? MOBILE_BOARD_NAME : words.notebook;
  const note = noteText(title, text);
  const nothing = !note.trim() && !photo;
  const placeKey = JSON.stringify(place);
  useEffect(() => { const k = keeping.current; if (k) setNotKept(!k.keep(note, place)); }, [note, placeKey]);   // eslint-disable-line react-hooks/exhaustive-deps -- the place by its value
  useEffect(() => {
    const k = keeping.current;
    if (!k) return undefined;
    const putAway = () => { if (document.visibilityState === 'hidden') k.leave(); };
    const gone = () => k.leave();
    document.addEventListener('visibilitychange', putAway);
    window.addEventListener('pagehide', gone);
    return () => { document.removeEventListener('visibilitychange', putAway); window.removeEventListener('pagehide', gone); lastPlace = placeRef.current.kind === 'board' ? placeRef.current : null; k.leave(); };
  }, []);   // eslint-disable-line react-hooks/exhaustive-deps -- once: leaving the sheet is leaving the note
  const placeRef = useRef(place);
  placeRef.current = place;
  const send = async () => {
    if (nothing || sent.current) return;
    sent.current = true;   // two taps on Send are one note
    const kept = () => { lastPlace = place.kind === 'board' ? place : null; onSent(); };
    const notKeptHere = () => { sent.current = false; setNotKept(true); };   // not kept: her words stay on the screen
    if (!photo) { if (writeNote(note, place)) kept(); else notKeptHere(); return; }
    setPhotoSays(null);
    // her words go with the first picture; a picture that has gone is off the sheet, so a second press sends only what is left
    for (let i = 0; i < photos.length; i += 1) {
      const one = photos[i]!;
      const refused = await sendPhoto(one.blob, PHOTO_NAME, i === 0 ? note : '', place, one.height / one.width);
      if (!refused) continue;
      setPhotos(photos.slice(i));
      if (i > 0) { setText(''); setTitle(''); }
      if (refused === 'not-kept') notKeptHere();
      else { sent.current = false; setPhotoSays(refused === 'full' ? 'mobilePhotoFull' : refused === 'unreadable' ? 'mobilePhotoUnreadable' : 'mobilePhotoFailed'); }
      return;
    }
    kept();
  };
  const boardRow = (id: string) => <li key={id}><button type="button" className="mc-row mc-line" data-place={id} aria-pressed={place.kind === 'board' && place.id === id} onClick={() => choose({ kind: 'board', id })}><Icon name="board" /><Named name={nameOf(id)} /></button></li>;
  return (
    <div className="mc-sheet" role="dialog" aria-modal="true" aria-label={t('mobileNote')} onKeyDown={(e) => { if (e.key === 'Escape') onClose(); }}>
      <div className="mc-sheet-in">
        <div className="mc-sheet-top">
          <label className="mc-label" htmlFor="mc-note">{t('mobileNote')}</label>
          {/* only while the note is empty: leaving for the pad never drops words she typed */}
          {onSketch && !title && !text && !photo && <button type="button" className="mc-btn mc-iconbtn mc-sketch-door mc-tipped" data-sketch aria-label={t('mobileSketch')} onClick={onSketch}><Sign icon="write" name={t('mobileSketch')} /></button>}
          <button type="button" className="mc-ib" data-sheet-back aria-label={t('mobileClose')} onClick={onClose}><Icon name="x" /></button>
        </div>
        <div className="mc-sheet-scroll">
          <input id="mc-title" data-curls="" type="text" className="mc-title" value={title} placeholder={t('mobileTitleHint')} aria-label={t('mobileTitle')} enterKeyHint="next" autoComplete="off"
            onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); body.current?.focus(); } }} />
          <textarea ref={body} id="mc-note" data-curls="" className="mc-text" rows={5} value={text} onChange={(e) => setText(e.target.value)} autoFocus={!photoFirst && !first} aria-label={t('mobileNoteLabel')} />
          <input ref={picker} type="file" accept="image/*" data-photo-input hidden onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ''; void picked(file); }} />
          {given?.cant && <p role="alert" data-share-cant>{t('mobileShareCant')}</p>}
          {photo
            ? photos.map((p) => <div key={p.url} className="mc-photo"><img data-photo-preview src={p.url} alt={t('mobilePhoto')} /><button type="button" className="mc-btn" data-photo-remove onClick={() => { keeping.current?.noPicture(); setPhotos((all) => all.filter((x) => x.url !== p.url)); }}>{t('mobileRemovePhoto')}</button></div>)
            : <button ref={photoDoor} type="button" className="mc-btn mc-iconbtn mc-photo-door mc-tipped" data-tip-start data-photo aria-label={t('mobileAddPhoto')} onClick={() => picker.current?.click()}><Sign icon="camera" name={t('mobileAddPhoto')} /></button>}
          {photoSays && <p role="alert">{t(photoSays)}</p>}
          <div className="mc-h2">{t('mobileSendTo')}</div>
          <button type="button" className="mc-dest" data-change aria-expanded={choosing} onClick={() => { setInDoc(null); setChoosing((c) => !c); }}>
            {onBoardRow ? <Icon name="board" /> : <Rule />}
            <span className="mc-tx"><b data-send-to>{placeName}</b>{onBoardRow && <span className="mc-where">{t('mobileBoard')}</span>}</span>
            <u>{t('mobileChange')}</u>
          </button>
          {choosing && !inDoc && (
            <div className="mc-pick">
              {!photo && <ul className="mc-list"><li><button type="button" className="mc-row mc-line" data-place="journal" aria-pressed={place.kind !== 'board'} onClick={() => choose({ kind: 'unfiled' })}><Rule /><Named name={words.notebook} /></button></li></ul>}
              <h2 className="mc-h2">{t('mobileDocs')}</h2>
              <ul className="mc-list">{docs.map((d) => <li key={d.id}><button type="button" className="mc-row mc-line" data-place-doc={d.id} onClick={() => pickDoc(d.id)}><Rule /><Named name={d.name} /></button></li>)}{docs.length === 0 && <li className="mc-dim">{t('mobileNothingHere')}</li>}</ul>
              <h2 className="mc-h2">{t('mobileBoards')}</h2>
              <ul className="mc-list">
                {boards.map((b) => boardRow(b.id))}
                {boards.length === 0 && !document.documentElement.hasAttribute('data-anew') && <li className="mc-dim">{t('mobileNothingHere')}</li>}
              </ul>
            </div>
          )}
          {choosing && inDoc && docPlaces && (
            <div className="mc-pick">
              <button type="button" className="mc-back mc-ib mc-pick-back mc-tipped" data-tip-start aria-label={t('mobileBack')} onClick={() => setInDoc(null)}><Sign icon="back" name={t('mobileBack')} /></button>
              <h2 className="mc-h2" data-hers="">{docs.find((d) => d.id === inDoc)?.name}</h2>
              {docPlaces.kind === 'many' && <ul className="mc-list">{docPlaces.boards.map((b) => boardRow(b.id))}</ul>}
              {docPlaces.kind === 'none' && (
                <>
                  <p className="mc-dim">{t('mobileDocNoBoard')}</p>
                  <button type="button" className="mc-btn" onClick={() => setInDoc(null)}>{t('mobileBoards')}</button>
                  {!photo && <button type="button" className="mc-btn" data-to-journal onClick={() => choose({ kind: 'unfiled' })}>{words.notebook}</button>}
                </>
              )}
            </div>
          )}
        </div>
        {notKept && <p role="alert">{t('mobileNotKept')}</p>}
        {given && <button type="button" className="mc-btn mc-solid" data-send disabled={nothing} onClick={() => void send()}>{t('mobileSend')}</button>}
      </div>
    </div>
  );
}
