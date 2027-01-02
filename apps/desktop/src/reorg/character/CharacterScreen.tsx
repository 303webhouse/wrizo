// THE CHARACTER SCREEN (VISUAL-B; Fable, Dec 24, 8:09 am; character-screen-brief-dec24.md): one person, one screen, at full size, with everybody else on one line under them. It is the same Card, opened large:
// every word typed here goes to the Card by the Card's own writer, every link by its own picker, a picture by the Portrait's own road, a Silhouette by Keep. NOTHING NEW IS KEPT: opening, turning and closing write
// nothing. The name, the figure and her lines stand at once; the lines about them and the years are read after, off the first paint.
import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState, type ClipboardEvent, type DragEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Box, CardValue, JournalEntry } from '../../types';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { boardName, firstLine } from '../../store/entryText';
import { ownName } from '../pageHead';
import { withCardValue, rowsOfCard } from '../../store/cardKinds';
import { isPictureField, picturesOn } from '../../store/peoplePickers';
import { withKeptHere, withKeptHereUndone, PORTRAIT } from '../../store/keptNew';
import { leftOpen } from '../../store/leftOpen';
import { withCardText } from '../../store/textMarks';
import { registerFlush } from '../../store/flushRegistry';
import { liveBoxes } from '../../store/boxTombstones';
import { flushNow, getJournalEntry, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { placeOfEntry, sectionsOf } from '../../store/place';
import { ageAt, type PersonRow } from '../../store/worldRoom';
import { cardForms, linesOf, mentionsOf, type Line } from '../../store/mentions';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../../store/voiceWall';
import { useFileUrl } from '../../store/useFileUrl';
import { isDrawn, pictureOfSlot } from '../../store/ownPicture';
import { DrawMark, UndoMark, UploadMark, usePictureHands } from './pictureDoors';
import { useTriedOn } from '../../studio/people/tried';
import { writeBoard } from '../world/worldData';
import { CardFacts } from '../CardFields';
import { Groups } from '../WhereSaid';
import { saidScope, type SaidScope } from '../whereSaidRead';
import { goOpenScript, wantJump } from '../search/openScript';
import { rangeFromPlainOffsets, setCaretOffset } from '../../store/caretOffset';
import { editorPlainText } from '../../store/lineRows';
import { castOf, familyOf, nameAndWords, placeOf, yearsOf, type Kin } from './characterData';
import { BigFigure, standsFree, Bust } from './figures';
import { kindOf, membersOf, sameKind, seatOf, yearsWithWho, type Named } from './kindData';
import LandFoot from './LandFoot';
import { storyNames } from '../../store/storyNames';
import { takeFirstName } from '../../store/storyBibleStore';
import CastLine from './CastLine';
import { arrive, goBack, type Seed } from './arrive';
import { characterPath, fromCharacter, goingIn, screenOn, stageOf, takeSeed, waitBeside } from './door';
import { useTheme } from '../../store/theme';
import { askFaces } from '../../studio/faces/askFaces';
import { cardSaid } from '../../studio/faces/cardSaid';
import { SILHOUETTES_DOOR } from '../../store/facesGate';
import { keptOf } from '../../store/keptPerson';

const PersonFollow = lazy(() => import('../../studio/map/follow/PersonFollow'));
const PeopleTray = lazy(() => import('../../studio/people/PeopleTray').catch(() => ({ default: (_: { t: (k: DeskTermId) => string; active: boolean; onShut: () => void }): null => null })));
const SAVE_MS = 600;
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };
const typing = (t: EventTarget | null): boolean => !!(t as Element | null)?.closest?.('input, textarea, select, [contenteditable="true"]');

const BackMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M14.5 5.5 8 12l6.5 6.5" /></svg>;
const FaceMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9" /><path d="M8.6 10h.1M15.3 10h.1M8.4 15c1 1.2 2.2 1.800 3.6 1.800s2.6-.6 3.6-1.800" /></svg>;
const SilMark = () => <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="6" r="3" /><path d="M8.6 11h6.8l1.4 5h-2.2l-.6 5h-4l-.6-5H7.2z" /></svg>;
const PicMark = () => <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" aria-hidden="true"><rect x="4" y="5" width="16" height="14" /><path d="m4 16 5-5 4 4 2-2 5 5" /><circle cx="15.5" cy="9" r="1.2" /></svg>;

function Thumb({ file }: { file: string }) {
  const url = useFileUrl(file);
  return url ? <img src={url} alt="" draggable={false} /> : null;
}
function Crest({ file }: { file: string }) {
  const url = useFileUrl(file);
  return url ? <img className="wz-who-crest" src={url} alt="" draggable={false} /> : null;
}
/** a House's sign, or a Place's picture 4 by 3 to every edge; the Card's own question in the empty place */
function SheetPicture({ file, name, sign, ask }: { file?: string; name: string; sign: boolean; ask: string }) {
  const theme = useTheme(), free = sign && standsFree(theme, file), url = useFileUrl(free ? `${file}:clear${theme === 'flux' ? ':light' : ''}` : file);   // (a sign she drew stands on the sheet itself, as a drawing of somebody does)
  if (file) return url ? <img className={sign ? 'wz-who-sign' : 'wz-who-placepic'} data-drawn={isDrawn(file) ? '' : undefined} src={url} alt={name} draggable={false} /> : null;
  return <p className="wz-who-noshape">{ask}</p>;
}
function useSize<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return [ref, size] as const;
}

export default function CharacterScreen({ boardId, cardId, onTurn, onBack, beside }: { boardId: string; cardId: string; /** to another Card of theirs; on another Board where named */ onTurn: (card: string, board?: string) => void; onBack: () => void; /** in one column beside this Page (Split Screen) */ beside?: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [bumped, setBumped] = useState(0);
  useEffect(() => subscribe(() => setBumped((n) => n + 1)), []);
  const place = useMemo(() => placeOf(boardId, cardId), [boardId, cardId, bumped]);
  const cast = useMemo(() => (place ? castOf(place) : []), [place]);
  const me: PersonRow | null = cast.find((r) => r.card === cardId) ?? null;
  const card = place?.card;
  // ONE SCREEN, THREE FEET (house-place-brief-dec24.md): a person, a House or a Place, by the Card's kind. The person's road is as it was
  const kind = useMemo(() => (place ? kindOf(place) : 'person'), [place]);
  const theme = useTheme();

  // HER NAME AND WORDS, typed where they stand, written by the Card's own writer a breath after the last key
  const [text, setText] = useState(() => nameAndWords(card?.text ?? '')), [textOf, setTextOf] = useState(cardId);
  if (textOf !== cardId) { setTextOf(cardId); setText(nameAndWords(card?.text ?? '')); }
  const held = useRef<{ card: string; board: string; text: string } | null>(null), timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flush = () => {
    if (timer.current) { clearTimeout(timer.current); timer.current = null; }
    const h = held.current;
    held.current = null;
    if (h) writeBoard(h.board, (was) => was.map((b) => (b.id === h.card && b.text !== h.text ? withCardText(b, h.text) : b)));
  };
  const flushRef = useRef(flush);
  flushRef.current = flush;
  useEffect(() => { const unregister = registerFlush(() => flushRef.current()); return () => { unregister(); flushRef.current(); }; }, []);
  useEffect(() => { if (!held.current) setText(nameAndWords(card?.text ?? '')); }, [card?.id, card?.text]);
  const type = (next: { name: string; words: string }) => {
    setText(next);
    held.current = { card: cardId, board: boardId, text: next.words ? `${next.name}\n${next.words}` : next.name };
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => flushRef.current(), SAVE_MS);
  };

  const apply = (change: (boxes: Box[]) => Box[]) => { flushRef.current(); writeBoard(boardId, change); };
  const boxes = place ? liveBoxes(getJournalEntry(boardId)?.boxes ?? []) : [];
  const open = card ? leftOpen(boxes, card, t) : null;
  const asks = useMemo(() => Object.fromEntries((open?.lines ?? []).map((l) => [l.id, l.ask])), [open?.lines.map((l) => `${l.id}:${l.ask}`).join('|')]);

  // the figure, and what is tried on it from the tray
  const tried = useTriedOn();
  const [tray, setTray] = useState(false), [pick, setPick] = useState(false);
  const [figRef, fig] = useSize<HTMLElement>();
  const [footRef, foot] = useSize<HTMLDivElement>();
  const big = !beside && typeof window !== 'undefined' && window.innerWidth >= 1600;
  const stage = stageOf(theme), at = big ? 0 : 1;
  const keep = {
    here: true,
    press: (value: CardValue) => {
      const was = liveBoxes(getJournalEntry(boardId)?.boxes ?? []).find((b) => b.id === cardId)?.fields?.[PORTRAIT];
      apply((prev) => withKeptHere(prev, cardId, value, t, new Date().toISOString()));
      return () => apply((prev) => withKeptHereUndone(prev, cardId, value, was));
    },
  };
  const keepRef = useRef(keep);
  keepRef.current = keep;   // Faces reads it at each press
  const portraitRow = card ? rowsOfCard(boxes, card).find((r) => isPictureField(r.id)) : undefined;
  const pictures = card ? picturesOn(boxes, card.id) : [];
  const hands = usePictureHands({ boardId, boxes, card, kind, apply, name: me?.name ?? boardName(card?.text ?? '', '') });

  // THE LINES ABOUT THEM AND THE YEARS, after the first paint
  const [read, setRead] = useState<{ scope: SaidScope; lines: Line[]; offer: { word: string; n: number } | null } | null>(null);
  // the Names tab's own offer ("Maren" 7 times: count them too), pressed here as there, with its Undo
  const [taken, setTaken] = useState<{ card: string; word: string; undo: () => void } | null>(null), [again, setAgain] = useState(0);
  const [shutGroups, setShutGroups] = useState<readonly string[]>([]);
  useEffect(() => {
    setRead(null);
    const run = window.setTimeout(() => {
      const scope = saidScope(boardId, t('reorgUntitled'));
      const found = scope && cardForms(scope.boards, boardId, cardId);
      const sections = scope ? [...new Map(scope.pages.flatMap((g) => g.sections).map((q) => [q.id, { id: q.id, text: q.text ?? '' }])).values()] : [];
      const offer = scope ? storyNames(scope.boards, sections).characters.find((c) => c.board === boardId && c.card === cardId)?.offer ?? null : null;
      setRead(scope && found ? { scope, offer, lines: linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, scope.pages, [...found.others, ...(found.card.parts ?? [])])) } : null);
    }, 30);
    return () => window.clearTimeout(run);
  }, [boardId, cardId, again]);
  const years = useMemo(() => (place && kind === 'person' ? yearsOf(place, { event: t('eventKind'), when: t('eventFieldWhen'), timeline: t('guideProjBoardTimeline') }) : []), [place, kind]);
  const members = useMemo(() => (place && kind === 'house' ? membersOf(place) : []), [place, kind]);
  const seat = useMemo(() => (place && kind === 'place' ? seatOf(place) : null), [place, kind]);
  const [theirs, setTheirs] = useState<Named[] | null>(null);
  useEffect(() => {
    if (kind === 'person') return undefined;
    const run = window.setTimeout(() => { const now = placeOf(boardId, cardId); setTheirs(now ? yearsWithWho(now, kind, { event: t('eventKind'), when: t('eventFieldWhen'), timeline: t('guideProjBoardTimeline') }) : []); }, 40);
    return () => window.clearTimeout(run);
  }, [boardId, cardId, kind, bumped]);

  // the arrival (arrive.ts): asked once for each person, played as soon as their figure is drawn (the drawing engine may come a moment after the screen)
  const screen = useRef<HTMLDivElement>(null);
  const seed = useRef<{ card: string; from: Seed | null }>({ card: '', from: null });
  if (seed.current.card !== cardId) seed.current = { card: cardId, from: takeSeed() };
  useLayoutEffect(() => {
    const from = seed.current.from;
    if (from && screen.current && arrive(screen.current, from)) seed.current.from = null;
  });

  // a long name goes to two lines; one that would need three is set at the smaller size
  const nameRef = useRef<HTMLTextAreaElement>(null);
  useLayoutEffect(() => {
    const el = nameRef.current;
    if (!el) return;
    el.classList.remove('long');
    const one = parseFloat(getComputedStyle(el).lineHeight);
    el.classList.toggle('long', one > 0 && el.scrollHeight > one * 2.5);
  }, [text.name, big, cardId, fig.w]);

  const take = (word: string) => {
    flushRef.current();
    const undo = takeFirstName(boardId, cardId, word, t);
    if (!undo) return;
    setTaken({ card: cardId, word, undo });
    setAgain((n) => n + 1);
  };

  const turn = (to: string, board = boardId) => {
    if (to === cardId && board === boardId) return;
    flushRef.current();
    const stand = (id: string) => screen.current?.querySelector(`[data-who-cast="${id}"] > g, [data-who-cast="${id}"] > .wz-who-letter, [data-who-cast="${id}"] > .wz-who-sheet`);
    if (beside && screen.current) screen.current.scrollTop = 0;   // in the column the next person is met from the head down
    goingIn(characterPath(board, to), stand(to));
    if (screen.current) goBack(screen.current, stand(cardId));
    onTurn(to, board);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (beside && !screen.current?.contains(e.target as Node))) return;
      if (e.key === 'Escape') {
        if (tray) { e.preventDefault(); setTray(false); return; }
        if (pick) { e.preventDefault(); setPick(false); return; }
        if (beside || typing(e.target) || document.querySelector('[role="dialog"], .board-popup-backdrop')) return;   // beside her Page, Esc is the split's
        e.preventDefault(); onBack(); return;
      }
      if ((e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') || e.ctrlKey || e.metaKey || e.altKey || typing(e.target) || tray) return;
      const row = kind === 'person' || !place ? cast.map((r) => r.card) : sameKind(place, kind), next = row[row.indexOf(cardId) + (e.key === 'ArrowLeft' ? -1 : 1)];
      if (next) { e.preventDefault(); turn(next); }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  });

  if (!place || !card || (kind === 'person' && !me)) return null;
  const family = me ? familyOf(place, cast) : null;
  const house = me?.house;
  const called = me?.name ?? boardName(card.text, '');
  const nameRows = rowsOfCard(boxes, card);
  const houseRow = nameRows.find((r) => r.id === 'house');
  // going elsewhere from here: her words saved; Back comes to this screen, or, from beside her Page, to that Page with the column beside it again (door.ts)
  const leave = (to: JournalEntry, state: Record<string, unknown> = {}) => {
    flushRef.current(); flushNow();
    if (!beside) { navigate(routeForEntry(to), { state: { ...state, fromBoardId: fromCharacter(boardId, cardId), fromBoardTitle: called } }); return; }
    waitBeside(beside, fromCharacter(boardId, cardId), to.id);
    // backHere: a Board wears the Back box for it too (components/BoardEditor.tsx)
    navigate(routeForEntry(to), { state: { ...state, fromBoardId: beside, fromBoardTitle: boardName(getJournalEntry(beside)?.text ?? '', t('reorgUntitled')), backHere: true } });
  };
  const goLine = (line: Line) => {
    const to = getJournalEntry(line.section);
    if (!to) return;
    if (line.section === beside) {   // on the Page beside: her caret goes to the sentence, and nothing else moves
      if (line.element) { goOpenScript(beside, line.element); return; }
      const editor = document.querySelector<HTMLElement>('.forward-only-editor'), words = editor ? editorPlainText(editor) : '';
      const at = words.slice(line.from, line.from + line.sentence.length) === line.sentence ? line.from : words.indexOf(line.sentence);
      if (!editor || at < 0) return;
      editor.focus({ preventScroll: true });
      setCaretOffset(editor, at, { preventScroll: true });
      rangeFromPlainOffsets(editor, at, at + line.sentence.length)?.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
      return;
    }
    if (line.element) wantJump(to.id, line.element);
    leave(to);
  };
  const kinTile = (k: Kin, role: string) => (
    <button key={k.card} type="button" className={`wz-who-kin${k.card === cardId ? ' me' : ''}`} data-who-kin={k.card} onClick={() => turn(k.card)} disabled={!k.row}>
      <span className="wz-who-kinframe">{k.row && <Bust who={{ file: k.row.picture, kept: k.row.kept, name: k.name, of: boardId }} w={big ? 112 : 64} h={big ? 112 : 64} />}</span>
      <span className="wz-who-kinname">{k.name}</span>
      {role && <span className="wz-sr-only">{role}</span>}
      <small>{k.row?.born ?? ''}</small>
    </button>
  );
  const parentRole = t('whoParent'), likeness = { file: me?.picture, kept: me?.kept, name: called, of: boardId };
  const lineCount = read?.lines.length ?? 0;
  // a House's sign or a Place's picture, where one is set on its own line
  const sheetFile = kind !== 'person' ? pictureOfSlot(portraitRow?.value, (_, b) => boxes.find((x) => x.id === b)) : undefined;
  const houseLink = kind === 'person' && houseRow && typeof houseRow.value === 'object' && houseRow.value && 'b' in houseRow.value ? (houseRow.value as { e: string; b: string }) : null;
  const houses = screenOn('house', theme);
  const born = (id: string) => members.find((m) => m.row.card === id)?.row.born ?? '';

  return (
    <div className={`wz-who${beside ? ' beside' : ''}`} ref={screen} data-who={cardId} data-who-kind={kind === 'person' ? undefined : kind} data-who-house={kind === 'person' && houseRow && typeof houseRow.value === 'object' && houseRow.value ? '' : undefined}>
      <section className="wz-who-fig" ref={figRef as never} data-who-fig="" onDragOver={(e) => { if ([...e.dataTransfer.types].includes('Files')) e.preventDefault(); }} onDrop={(e) => { if (hands.drop(e.dataTransfer)) { e.preventDefault(); e.stopPropagation(); } }}>
        {me ? <>
          {stage.stage && <i className="wz-who-stage" aria-hidden="true" />}
          <BigFigure who={likeness} tried={tried} w={fig.w} h={fig.h} foot={stage.foot[at]} air={stage.air[at]} side={stage.side[at]} ask={open?.portrait ?? (!me.picture && !me.kept ? t('openPortrait') : null)} />
        </> : <SheetPicture file={sheetFile} name={called} sign={kind === 'house'} ask={open?.portrait ?? t(kind === 'house' ? 'openCrest' : 'openPicture')} />}
        {!beside && <button type="button" className="wz-who-tool wz-who-back" data-who-back="" aria-label={t('whereSaidBack')} title={t('whereSaidBack')} onClick={onBack}><BackMark /></button>}
        <span className="wz-who-tools">
          {me && !beside && place?.drawerId && <Suspense fallback={null}><PersonFollow drawerId={place.drawerId} boardId={boardId} cardId={cardId} /></Suspense>}
        </span>
        {/* HER OWN PICTURE OF THEM, OR ONE MADE HERE (Nick, Jan 1, 5:40 pm): at the foot of the sheet, where they stand, with a word under each sign; what takes something back stands at the end as a sign alone */}
        <div className="wz-who-doors" role="group" aria-label={t('cardFieldPicture')} data-who-doors="">
          {hands.says && <span className="wz-who-says" role="status">{hands.says}</span>}
          <button type="button" className="wz-who-tool wz-who-door" data-who-upload="" data-mark-word="under" aria-label={t('pictureUpload')} title={t('pictureUpload')} onClick={() => { setTray(false); setPick(false); hands.upload(); }}><UploadMark /><span>{t('pictureUpload')}</span></button>
          <button type="button" className="wz-who-tool wz-who-door" data-who-draw="" data-mark-word="under" aria-label={t('pictureDraw')} title={t('pictureDraw')} onClick={() => { setTray(false); setPick(false); hands.draw(); }}><DrawMark /><span>{t('pictureDraw')}</span></button>
          {me && (SILHOUETTES_DOOR || !!keptOf(me.kept)) && <button type="button" className="wz-who-tool wz-who-door" data-who-sil="" data-mark-word="under" aria-label={t('diceSil')} title={t('diceSil')} aria-pressed={tray} onClick={() => { setPick(false); setTray((v) => !v); }}><SilMark /><span>{t('diceSil')}</span></button>}
          {/* FACES (INK; Fable, Dec 26): its own mark */}
          {me && <button type="button" className="wz-who-tool wz-who-door" data-who-faces="" data-mark-word="under" aria-label={t('facesDoor')} title={t('facesDoor')} onClick={() => { setTray(false); setPick(false); flushRef.current(); askFaces({ keep: () => keepRef.current, of: boardId, card: card ? cardSaid(liveBoxes(getJournalEntry(boardId)?.boxes ?? []), card) : undefined }); }}><FaceMark /><span>{t('facesDoor')}</span></button>}
          {portraitRow && pictures.length > 0 && <button type="button" className="wz-who-tool wz-who-door" data-who-pic="" data-mark-word="under" aria-label={t('pictureHere')} title={t('pictureHere')} aria-expanded={pick} onClick={() => { setTray(false); setPick((v) => !v); }}><PicMark /><span>{t('pictureHere')}</span></button>}
          {hands.undo && <button type="button" className="wz-who-tool" data-who-undo="" data-mark-word="under" aria-label={t('diceUndo')} title={t('diceUndo')} onClick={hands.undo}><UndoMark /></button>}
          {!!portraitRow?.value && <button type="button" className="wz-who-tool" data-who-clear="" data-mark-word="under" aria-label={t('cardFieldClear').replace('{name}', () => portraitRow.name ?? t('cardFieldPicture'))} title={t('cardFieldClear').replace('{name}', () => portraitRow.name ?? t('cardFieldPicture'))} onClick={() => { setPick(false); hands.clear(); }}><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d="m7 7 10 10M17 7 7 17" /></svg></button>}
        </div>
        {pick && portraitRow && (
          <div className="wz-who-pick wz-who-here" role="group" aria-label={t('pictureHere')} data-who-pick="">
            {pictures.map((p, i) => <button key={p.id} type="button" data-picture={p.id} aria-label={boardName(p.text, `${t('cardFieldPicture')} ${i + 1}`)} onClick={() => { apply((prev) => withCardValue(prev, cardId, portraitRow.id, { e: boardId, b: p.id })); setPick(false); }}><Thumb file={p.file as string} /></button>)}
          </div>
        )}
        {hands.host}
      </section>

      <section className="wz-who-mid" data-who-words="">
        <div className="wz-who-house" data-who-house-line="">{me ? house && (houses && houseLink
          ? <button type="button" className="wz-who-housego" data-who-housego="" onClick={() => turn(houseLink.b, houseLink.e)}>{house.crest && <Crest file={house.crest} />}{house.name}</button>
          : <>{house.crest && <Crest file={house.crest} />}{house.name}</>)
          : kind === 'house' ? !beside && <span data-said="">{t('peopleKindHouse')}</span> : seat ? <>{seat.crest && <Crest file={seat.crest} />}{t('whoSeatOf').replace('{name}', () => seat.name)}</> : !beside && <span data-said="">{t('placeKind')}</span>}{/* (beside her Page the column's own head says House or Place) */}</div>
        <textarea data-curls="" ref={nameRef} className="wz-who-name" rows={1} aria-label={t('cardKindName')} value={text.name} placeholder={t('cardFieldPlain')} onChange={(e) => type({ ...text, name: e.target.value.replace(/\n/g, ' ') })} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); e.currentTarget.blur(); } }} onPaste={wall} onDrop={wall} data-who-name="" />
        <textarea data-curls="" className="wz-who-bio" aria-label={t(kind === 'place' ? 'whoPlaceAbout' : 'whoAbout')} value={text.words} placeholder={t(kind === 'place' ? 'whoPlaceAbout' : 'whoAbout')} rows={2} onChange={(e) => type({ ...text, words: e.target.value })} onPaste={wall} onDrop={wall} data-who-bio="" />
        <CardFacts key={cardId} face boardId={boardId} boxes={boxes} card={card} apply={apply} asks={asks} go={kind === 'house' && screenOn('place', theme) ? (b, c) => turn(c, b) : undefined}
          pages={() => sectionsOf(placeOfEntry(place.board), 'pages').flatMap((g) => g.items).map((e) => ({ id: e.id, title: firstLine(ownName(e) || e.text) }))}
          boards={() => place.boards.filter((b) => b.id !== boardId).map((b) => ({ id: b.id, title: b.name, boxes: liveBoxes(b.boxes ?? []) }))} />
        {family && (
          <div className="wz-who-family" data-who-family="">
            <h2>{t('chartFamily')}</h2>
            <div className="wz-who-chart">
              {family.parents.length > 0 && <div className="wz-who-parents">{family.parents.map((k) => kinTile(k, parentRole))}</div>}
              {family.parents.length > 0 && <i className="wz-who-elbow" aria-hidden="true" />}
              <div className={`wz-who-kids${family.parents.length ? '' : ' plain'}`}>{family.with.map((k) => kinTile(k, ''))}</div>
              {family.partners.length > 0 && <i className="wz-who-joint double" aria-hidden="true" />}
              {family.partners.length > 0 && <div className="wz-who-kids plain">{family.partners.map((k) => kinTile(k, t('whoPartner')))}</div>}
              {family.children.length > 0 && <i className="wz-who-elbow" aria-hidden="true" />}
              {family.children.length > 0 && <div className="wz-who-kids">{family.children.map((k) => kinTile(k, t('whoChild')))}</div>}
            </div>
          </div>
        )}
      </section>

      <section className="wz-who-right" data-who-words="">
        <div className="wz-who-said" data-who-said="">
          <h2>{t('whereSaid')}{lineCount > 0 && <> <small>{lineCount}</small></>}</h2>
          <div className="wz-who-lines">
            {read && lineCount > 0 ? <Groups scope={read.scope} lines={read.lines} here={null} cur={null} shut={shutGroups} onShut={setShutGroups} onLine={goLine} />
              : read !== null || !place ? <p className="wz-who-quiet">{t(me ? 'whoNoLines' : 'whoNoLinesIt')}</p> : null}
            {read?.offer && <button type="button" className="wz-who-offer" data-who-offer="" onClick={() => take(read.offer!.word)}>{(read.offer.n === 1 ? t('storyNamesOfferOne') : t('storyNamesOffer')).replace('{word}', () => read.offer!.word).replace('{n}', String(read.offer.n))}</button>}
            {taken?.card === cardId && <p className="wz-who-taken" data-who-taken="">{t('storyNamesTaken').replace('{word}', () => taken.word).replace('{name}', () => me.name)} <button type="button" onClick={() => { taken.undo(); setTaken(null); setAgain((n) => n + 1); }}>{t('storyNamesUndo')}</button></p>}
          </div>
        </div>
        {me ? (<div className="wz-who-years" data-who-years="">
          <h2>{t('guideProjBoardTimeline')}{years.length > 0 && <> <small>{years.length}</small></>}{years.some((y) => me.born && y.when && ageAt(me.born, y.when) !== null) && <em>{t('worldBuiltIn')}</em>}</h2>
          {!years.length && <p className="wz-who-quiet">{t('whoNoEvents')}</p>}
          {years.map((y) => {
            const age = me.born && y.when ? ageAt(me.born, y.when) : null;
            const eventBoard = place.boards.find((b) => liveBoxes(b.boxes ?? []).some((x) => x.id === y.event.card));
            return (
              <button key={y.event.card} type="button" className="wz-who-year" data-who-year={y.event.card} onClick={() => { const to = eventBoard && getJournalEntry(eventBoard.id); if (to) leave(to, { openCardId: y.event.card }); }}>
                <i>{y.when ?? ''}</i><span>{y.name}</span><u>{age === null ? '' : t('whoAt').replace('{n}', String(age))}</u>
              </button>
            );
          })}
        </div>) : (
        <div className="wz-who-years" data-who-years="">
          <h2>{t('guideProjBoardTimeline')}{!!theirs?.length && <> <small>{theirs.length}</small></>}{theirs?.some((y) => y.who.length) && <em>{t('worldBuiltIn')}</em>}</h2>
          {theirs && !theirs.length && <p className="wz-who-quiet">{t(kind === 'place' ? 'whoNoEventsPlace' : 'whoNoEventsHouse')}</p>}
          {theirs?.map((y) => {
            const eventBoard = place.boards.find((b) => liveBoxes(b.boxes ?? []).some((x) => x.id === y.event.card));
            return (
              <button key={y.event.card} type="button" className="wz-who-year" data-who-year={y.event.card} onClick={() => { const to = eventBoard && getJournalEntry(eventBoard.id); if (to) leave(to, { openCardId: y.event.card }); }}>
                <i>{y.when ?? ''}</i><span>{y.name}</span><u>{y.who.join(', ')}</u>
              </button>
            );
          })}
        </div>)}
      </section>

      <section className={`wz-who-cast${tray ? ' tray' : ''}`} ref={footRef} data-who-castline="">
        {tray ? <div className="wz-dice-tray wz-who-tray" data-dice-tray=""><Suspense fallback={null}><PeopleTray t={t} active onShut={() => setTray(false)} keep={keep} /></Suspense></div>
          : kind === 'place' ? <LandFoot boxes={boxes} strokes={place.board.strokes ?? []} title={place.board.text ?? ''} cardId={cardId} openLabel={t('boardKindMap')} onTurn={(c) => turn(c)} onOpenMap={() => { const to = getJournalEntry(boardId); if (to) leave(to); }} />
          : kind === 'house' ? <CastLine of={boardId} cast={members.map((m) => m.row)} on="" w={foot.w} h={foot.h} big={big} names={beside ? stage.names[at] : big ? 66 : 44} name={beside ? stage.name[at] : big ? 18 : 13} quiet={!!beside} largest={0.74} spread={big ? 240 : 120} under={beside ? undefined : born}
            onTurn={(c) => { const m = members.find((x) => x.row.card === c); turn(c, m?.boardId ?? boardId); }} />
          : <CastLine of={boardId} cast={cast} on={cardId} w={foot.w} h={foot.h} big={big} names={stage.names[at]} name={stage.name[at]} quiet={!!beside} onTurn={turn} />}
      </section>
    </div>
  );
}
