// WHERE DID I SAY THAT?, IN FEEDBACK (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3; the Wrizors' frames wrizors-dec23-continuity 1, 9 and 10). No AI, nothing sent, nothing saved.
// The list: her People and Places, those this Page names first, each with the lines that name them across her Project (store/mentions.ts). A press on a name: every line, grouped by the Page it is on, her whole
// sentence letter for letter with the name marked; a press on a line takes her to it. The list is worked out when she opens it or a name, never on a key.
// MENTIONED IN (Fable, Dec 24, links-web-index-brief C): after the Pages, her Cards that say the name in their own words (store/cardSaid.ts), under Connected and Not Connected Yet; each of the second has a press
// that connects it. The row stands on any Card with a kind.
//   PAGE IS PRIMARY: it lives in the Back menu and moves nothing. A line in another Section of this Page opens it as the Sections list would; a line on another Page opens it with Back to this one.
import { memo, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { liveBoxes, tombstone } from '../store/boxTombstones';
import { cardsSaying, fieldTied, type CardSaid } from '../store/cardSaid';
import { isGrafted, graftTo } from '../store/grafts';
import { useDeskLexicon } from '../store/deskLexicon';
import { cardForms, linesOf, mentionRows, mentionsOf, type Line, type SaidRow } from '../store/mentions';
import { editorPlainText } from '../store/lineRows';
import { nameKey } from '../store/cardNames';
import { boardName } from '../store/entryText';
import { flushNow, generateId, getJournalEntry, removePageLink, saveBoardBoxes } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { lightGreen, unlightGreen } from './greenLight';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { useProjectName } from './ReorgRail';
import { goOpenScript, openScriptPlace, wantJump } from './search/openScript';
import { startBoardTrip } from './split/fullTrip';
import { SaidTile } from './SaidTile';
import { saidCarded, saidKept, saidPicture, saidScope, type SaidScope } from './whereSaidRead';
import { ContinuityDoor } from './ContinuityCheck';
import { openFootAgain } from './backMenu/FeedbackHome';
import { carrySaid, setSaid, shutSaid, useSaid, useSaidOpen } from './whereSaidState';
import { fromWorld } from './world/worldTrip';
import { unCurl } from '../store/curly';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const lineKey = (l: Line): string => `${l.section} ${l.element ?? ''} ${l.from}`;
const LOOK_FRAMES = 120;
let presses = 0;

// THE LIGHT ON THE PAGE (picture 10): the pressed name on a green tint, every other mention of it on this Page under a thin green line (greenLight.ts)
function light(editor: HTMLElement, spans: { at: number; end: number }[], pressed: (at: number) => boolean): void {
  const here: Range[] = [], rest: Range[] = [];
  for (const s of spans) { const r = rangeFromPlainOffsets(editor, s.at, s.end); if (r) (pressed(s.at) ? here : rest).push(r); }
  lightGreen(here, rest);
}

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13.5 8h-10M7 4.5L3.5 8 7 11.5" /></svg>);
const Said = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16v11h-8l-5 4v-4H4z" /><path d="M8 9h8M8 12.5h5" /></svg>);
const LinkMark = () => (<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M6.5 9.5l3-3M7 4.8l1.3-1.3a2.6 2.6 0 0 1 3.7 3.7L10.7 8.5M9 11.2l-1.3 1.3a2.6 2.6 0 0 1-3.7-3.7L5.3 7.5" /></svg>);
const CardMark = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

/** The door at the foot of Feedback's lenses. */
export function WhereSaidDoor({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-said-doors" data-said-doors="">
      <div className="wz-tutor-h">{t('whereSaidProject')}</div>
      <ContinuityDoor entryId={entryId} />
      <button type="button" className="wz-said-door" data-said-door="" onMouseDown={holdFocus} onClick={() => { openFootAgain('checks'); setSaid({ open: true, card: null, cur: null, light: null, q: '', more: false, shut: [] }); }}>
        <Said /><span>{t('whereSaid')}</span><span className="wz-said-chev" aria-hidden="true">›</span>
      </button>
    </div>
  );
}

/** A sentence of hers with the name in it marked. */
function marked(line: Line): ReactNode[] {
  const out: ReactNode[] = [];
  let at = 0;
  line.marks.forEach(([a, b], i) => {
    out.push(line.sentence.slice(at, a), <b key={i} className="wz-said-name">{line.sentence.slice(a, b)}</b>);
    at = b;
  });
  out.push(line.sentence.slice(at));
  return out;
}

/** The row for a Card: its own, or (two Cards of one name are one row) the row of that name. */
function rowFor(scope: SaidScope, rows: readonly SaidRow[], card: { board: string; card: string }): SaidRow | null {
  const own = rows.find((r) => r.board === card.board && r.card === card.card);
  if (own) return own;
  const found = cardForms(scope.boards, card.board, card.card);
  return found ? rows.find((r) => nameKey(r.name) === nameKey(found.card.name)) ?? null : null;
}

/** Her lines, a heading for each Page (and Section, where a Page has several), each sentence a press to its place. */
export function Groups({ scope, lines, here, cur, shut: shutList, onShut, onLine }: { scope: SaidScope; lines: Line[]; here: string | null; cur: string | null; shut: readonly string[]; onShut: (shut: string[]) => void; onLine: (line: Line) => void }) {
  const { t } = useDeskLexicon();
  const untitled = t('reorgUntitled');
  // her lines come in the order of her Pages and Sections; a group is one Section's run
  const groups: { key: string; page: string; section: string; lines: Line[] }[] = [];
  for (const l of lines) {
    const last = groups[groups.length - 1];
    if (last && last.section === l.section && last.page === l.page) last.lines.push(l);
    else groups.push({ key: `${l.page} ${l.section}`, page: l.page, section: l.section, lines: [l] });
  }
  const nameOfGroup = (g: { page: string; section: string }): string => {
    const page = scope.pages.find((p) => p.id === g.page);
    if (!page) return untitled;
    return page.sections.length > 1 ? `${page.name} · ${page.sections.find((s) => s.id === g.section)?.name ?? untitled}` : page.name;
  };
  return (<>
    {groups.map((g) => {
      const shut = shutList.includes(g.key);
      return (
        <section key={g.key} className="wz-said-group" data-said-group="">
          <button type="button" className="wz-said-grouphead" aria-expanded={!shut} onMouseDown={holdFocus} onClick={() => onShut(shut ? shutList.filter((k) => k !== g.key) : [...shutList, g.key])}>
            <span className="wz-said-pagename" data-said-pagename="" title={nameOfGroup(g)}>{nameOfGroup(g)}</span>
            <span className="wz-said-num">{g.lines.length}</span>
            {g.page === here && <span className="wz-said-thispage" data-said-thispage="">{t('whereSaidThisPage')}</span>}
            <span className="wz-said-chev" aria-hidden="true">{shut ? '▸' : '▾'}</span>
          </button>
          {!shut && (
            <ul className="wz-said-lines">
              {g.lines.map((l) => (
                <li key={lineKey(l)}><button type="button" className="wz-said-line" data-said-line="" aria-current={cur === lineKey(l) ? 'true' : undefined} onMouseDown={holdFocus} onClick={() => onLine(l)}>{marked(l)}</button></li>
              ))}
            </ul>
          )}
        </section>
      );
    })}
  </>);
}

/** A connection between two Cards of one Board, written where the Board isn't open (an open Board's editor makes its own). Gives the Undo. */
function connectOnBoard(boardId: string, a: string, b: string): (() => void) | null {
  const entry = getJournalEntry(boardId);
  if (!entry) return null;
  const stood = liveBoxes(entry.boxes), id = generateId();
  saveBoardBoxes(boardId, [...stood, { id, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: stood.reduce((m, x) => Math.max(m, x.z), 0) + 1, connA: a, connB: b }]);
  return () => {
    const now = getJournalEntry(boardId);
    if (now) saveBoardBoxes(boardId, liveBoxes(now.boxes).map((x) => (x.id === id ? tombstone(x, new Date().toISOString()) : x)));
  };
}

/** MENTIONED IN: her Cards that say this Card's name, after the Pages. Connected: a line or a connection she made, or a field that holds the other. Not Connected Yet: a press connects it, with Undo. */
function SaidCards({ scope, board, card, name, cards, onOpen, connectHere }: { scope: SaidScope; board: string; card: string; name: string; cards: CardSaid[];
  /** a press on a Card's name opens it, where this surface can */ onOpen?: (board: string, card: string) => void; /** the open Board's own way to connect two of its Cards */ connectHere?: (a: string, b: string) => (() => void) | null }) {
  const { t } = useDeskLexicon();
  const [made, setMade] = useState<ReadonlyMap<string, () => void>>(new Map());
  const [last, setLast] = useState<{ key: string; name: string } | null>(null);
  const [shut, setShut] = useState<readonly string[]>([]);
  if (!cards.length) return null;
  const keyOf = (r: CardSaid): string => `${r.board} ${r.card}`;
  const tied = (r: CardSaid): boolean => made.has(keyOf(r)) || isGrafted({ entryId: board, boxId: card }, { entryId: r.board, boxId: r.card }) || fieldTied(scope.boards, [board, card], [r.board, r.card]);
  const connect = (r: CardSaid) => {
    let undo: (() => void) | null = null;
    if (r.board === board) undo = connectHere ? connectHere(card, r.card) : connectOnBoard(board, card, r.card);
    else {
      const done = graftTo({ entryId: board, boxId: card }, { entryId: r.board, boxId: r.card });
      if (done && done.made === 'link') { const id = done.linkId; undo = () => { removePageLink(id); }; }
    }
    if (!undo) return;
    flushNow();
    setMade(new Map(made).set(keyOf(r), undo));
    setLast({ key: keyOf(r), name: r.name });
  };
  const takeBack = () => {
    if (!last) return;
    made.get(last.key)?.();
    flushNow();
    const next = new Map(made);
    next.delete(last.key);
    setMade(next);
    setLast(null);
  };
  const folds = [['connected', 'saidConnected', cards.filter(tied)], ['not', 'saidNotConnected', cards.filter((r) => !tied(r))]] as const;
  return (
    <div className="wz-said-cards" data-said-cards="">
      <div className="wz-said-listhead"><span>{t('saidCards')}</span></div>
      {folds.map(([fold, word, rows]) => rows.length > 0 && (
        <section key={fold} data-said-fold={fold}>
          <button type="button" className="wz-said-grouphead" aria-expanded={!shut.includes(fold)} onMouseDown={holdFocus} onClick={() => setShut(shut.includes(fold) ? shut.filter((k) => k !== fold) : [...shut, fold])}>
            <span>{t(word)}</span><span className="wz-said-num">{rows.length}</span><span className="wz-said-chev" aria-hidden="true">{shut.includes(fold) ? '▸' : '▾'}</span>
          </button>
          {!shut.includes(fold) && (
            <ul className="wz-said-lines">
              {rows.map((r) => (
                <li key={keyOf(r)} className="wz-said-cardrow" data-said-cardrow={r.name}>
                  <span className="wz-said-cardhead">
                    <CardMark />
                    {onOpen ? <button type="button" className="wz-said-cardname" title={r.boardName} onMouseDown={holdFocus} onClick={() => onOpen(r.board, r.card)}>{r.name}</button> : <span className="wz-said-cardname" title={r.boardName}>{r.name}</span>}
                    {fold === 'not' && (
                      <button type="button" className="wz-said-connect" data-said-connect="" aria-label={`${t('saidConnect')} ${r.name}`} onMouseDown={holdFocus} onClick={() => connect(r)}><LinkMark /><span>{t('saidConnect')}</span></button>
                    )}
                  </span>
                  <span className="wz-said-cardline">{marked(r.lines[0])}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      ))}
      {last && <p className="wz-said-just" data-said-just=""><span>{t('reorgConnectedLine').replace('{title}', last.name).replace('{part}', name)}</span><button type="button" data-said-undo="" onMouseDown={holdFocus} onClick={takeBack}>{t('graftUndo')}</button></p>}
    </div>
  );
}

/** THE ROW AT THE FOOT OF A CARD WITH A KIND (picture 11): "Where Did I Say That? · 11 Lines"; her lines open under it, on the Card, and after them the Cards that say the name. A press on a line goes to the Page, with the list on this name in Feedback. */
export function WhereSaidOnCard({ boardId, cardId, world, onOpenCard, connectHere }: { boardId: string; cardId: string; /** the World room's own Card: Back on the Page comes to that World */ world?: string; onOpenCard?: (board: string, card: string) => void; connectHere?: (a: string, b: string) => (() => void) | null }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const untitled = t('reorgUntitled');
  const [open, setOpen] = useState(false);
  const [shut, setShut] = useState<readonly string[]>([]);
  const [read, setRead] = useState<{ scope: SaidScope; lines: Line[]; cards: CardSaid[]; name: string } | null>(null);
  // read when the Card opens: never on a key (what she types on the Card is not her Pages)
  useEffect(() => {
    const scope = saidScope(boardId, untitled);
    const found = scope && saidCarded(scope.boards, boardId, cardId) ? cardForms(scope.boards, boardId, cardId) : null;
    setRead(scope && found ? { scope, name: found.card.name, cards: cardsSaying(scope.boards, boardId, cardId), lines: linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, scope.pages, [...found.others, ...(found.card.parts ?? [])])) } : null);
  }, [boardId, cardId, untitled]);
  if (!read) return null;
  const { scope, lines, cards } = read;
  // no line on her Pages and some on her Cards: the row counts the Cards, so it is never a shut door
  const count = !lines.length && cards.length ? (cards.length === 1 ? t('saidOneCard') : t('saidManyCards').replace('{n}', String(cards.length))) : lines.length === 1 ? t('whereSaidOne') : t('whereSaidMany').replace('{n}', String(lines.length));
  const go = (line: Line) => {
    const to = getJournalEntry(line.section), board = getJournalEntry(boardId);
    if (!to || !board) return;
    setSaid({ open: true, card: { board: boardId, card: cardId }, cur: lineKey(line), light: { section: line.section, from: line.from, sentence: line.sentence, element: line.element, n: ++presses }, shut: [] });
    flushNow();
    carrySaid(to.id);
    if (line.element) wantJump(to.id, line.element);
    navigate(routeForEntry(to), { state: world ? { fromBoardId: fromWorld(world), fromBoardTitle: t('worldRoom') } : { fromBoardId: boardId, fromBoardTitle: boardName(board.text, untitled) } });
  };
  return (
    <div className="wz-said wz-said-oncard" data-said-oncard="">
      <button type="button" className="wz-said-door" data-said-oncard-row="" aria-expanded={open} disabled={lines.length === 0 && cards.length === 0} onClick={() => setOpen((v) => !v)}>
        <Said /><span>{t('whereSaid')}</span><span className="wz-said-chev">{count} {open ? '▾' : '▸'}</span>
      </button>
      {open && <><Groups scope={scope} lines={lines} here={null} cur={null} shut={shut} onShut={setShut} onLine={go} />
        <SaidCards key={`${boardId} ${cardId}`} scope={scope} board={boardId} card={cardId} name={read.name} cards={cards} onOpen={onOpenCard} connectHere={connectHere} /></>}
    </div>
  );
}

// a named function, not one inside memo(): the hooks scanner starts afresh at each function, and on a Windows checkout would else read the returns above as this one's
function SaidView({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const projectName = useProjectName();
  const look = useSaid();
  const untitled = t('reorgUntitled');   // a word, not `t`: `t` is new at every draw, and a reading hung on it would read again at every draw
  const which = look.card ? `${look.card.board} ${look.card.card}` : '';
  // read when the list or a name is opened, and on another Section: never on a key. In an effect, not in the draw: reading a script first asks its Page to save
  const [read, setRead] = useState<{ scope: SaidScope; rows: SaidRow[]; ms: string } | null>(null);
  useEffect(() => {
    const t0 = performance.now();
    const scope = saidScope(entryId, untitled);
    const t1 = performance.now();
    const rows = scope ? mentionRows(scope.boards, scope.pages, scope.here) : [];
    setRead(scope ? { scope, rows, ms: `${Math.round(t1 - t0)}+${Math.round(performance.now() - t1)}` } : null);   // read and count, in ms (the live check's)
  }, [entryId, which, untitled]);
  // the name she opened, worked out once for each reading. Counted as the Names tab counts: her Card's name and Also Called; a first name alone is looked for but not counted until it is in Also Called
  const opened = useMemo(() => {
    const card = look.card;
    const row = card && read ? rowFor(read.scope, read.rows, card) : null;
    if (!row || !read) return null;
    const found = cardForms(read.scope.boards, row.board, row.card);
    const own = found ? { name: found.card.name, also: found.card.also } : null;
    return { row, card: own, cards: cardsSaying(read.scope.boards, row.board, row.card), lines: found && own ? linesOf(mentionsOf(own, read.scope.pages, [...found.others, ...(found.card.parts ?? [])])) : [] };
  }, [read, which]);   // eslint-disable-line react-hooks/exhaustive-deps
  // the line she pressed, on the Page that holds it (this one, or the one the press took her to): her caret where her sentence begins, and the name lit. Once for each press.
  const placed = useRef(0);
  useEffect(() => {
    const at = look.light;
    if (!at || !opened || at.section !== entryId || at.element) return undefined;
    const mine = opened.lines.filter((l) => l.section === entryId && !l.element);
    let frames = 0, frame = 0;
    const settle = () => {
      const editor = document.querySelector<HTMLElement>('.forward-only-editor');
      const words = editor ? editorPlainText(editor) : '';
      // where her sentence stands now (she may have written above it since it was read)
      let from = unCurl(words.slice(at.from, at.from + at.sentence.length)) === unCurl(at.sentence) ? at.from : unCurl(words).indexOf(unCurl(at.sentence));
      if (!editor || from < 0) { if (++frames < LOOK_FRAMES) frame = requestAnimationFrame(settle); return; }
      const moved = from - at.from;
      light(editor, mine.flatMap((l) => l.marks.map(([a, b]) => ({ at: l.from + a + moved, end: l.from + b + moved }))), (x) => x >= from && x < from + at.sentence.length);
      if (placed.current === at.n) return;
      placed.current = at.n;
      editor.focus({ preventScroll: true });
      setCaretOffset(editor, from, { preventScroll: true });
      rangeFromPlainOffsets(editor, from, from + at.sentence.length)?.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
    };
    // after the Page's own mount has settled her caret
    frame = requestAnimationFrame(() => { frame = requestAnimationFrame(settle); });
    return () => { cancelAnimationFrame(frame); unlightGreen(); };
  }, [entryId, look.light, opened]);
  if (!read) return null;
  const { scope, rows } = read;
  const fill = (s: string, parts: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => String(parts[k] ?? m));

  const openCard = (r: { board: string; card: string }) => {
    const board = getJournalEntry(r.board);
    if (!board) return;
    flushNow();
    startBoardTrip(entryId, r.board, openScriptPlace(entryId), false);
    navigate(routeForEntry(board), { state: { openCardId: r.card } });
  };

  const go = (line: Line) => {
    const to = getJournalEntry(line.section), here = getJournalEntry(entryId);
    if (!to || !here) return;
    setSaid({ cur: lineKey(line), light: { section: line.section, from: line.from, sentence: line.sentence, element: line.element, n: ++presses } });
    if (line.section === entryId) {
      if (line.element) goOpenScript(entryId, line.element);
      return;   // the light's own effect puts her caret there
    }
    flushNow();
    carrySaid(to.id);
    if (line.element) wantJump(to.id, line.element);
    const doc = partsOfDoc(here).doc;
    if (partsOfDoc(to).doc.id === doc.id) { movingToSection(to.id); navigate(routeForEntry(to)); }
    else navigate(routeForEntry(to), { state: { fromBoardId: entryId, fromBoardTitle: doc.name || untitled } });
  };

  const head = (
    <div className="wz-said-head">
      <button type="button" className="wz-said-icon" data-said-back="" aria-label={t('whereSaidBack')} title={t('whereSaidBack')} onMouseDown={holdFocus} onClick={() => (look.card ? setSaid({ card: null, cur: null, light: null }) : shutSaid())}><Arrow /></button>
      <span className="wz-said-title">{t('whereSaid')}</span>
    </div>
  );

  if (opened) {
    const { row, card, lines, cards } = opened;
    const pageCount = new Set(lines.map((l) => l.page)).size;
    const looked = card ? [...new Set([card.name, ...(card.also ?? [])])] : [];
    const names = looked.length > 1 ? fill(t('whereSaidAnd'), { a: looked.slice(0, -1).join(', '), b: looked[looked.length - 1] }) : looked[0] ?? '';
    return (
      <div className="wz-said" data-said="card">
        {head}
        <div className="wz-said-who">
          <SaidTile name={row.name} file={saidPicture(scope.boards, row.board, row.card)} kept={saidKept(scope.boards, row.board, row.card)} />
          <span className="wz-said-whose">
            <span className="wz-said-whoname" data-said-who="">{row.name}</span>
            <span className="wz-said-count" data-said-count="">{lines.length === 1 ? t('whereSaidOne') : fill(t('whereSaidMany'), { n: lines.length })} {pageCount === 1 ? t('whereSaidOnOne') : fill(t('whereSaidOnMany'), { n: pageCount })}</span>
          </span>
          <button type="button" className="wz-said-icon" data-said-card="" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => openCard(row)}><CardMark /></button>
        </div>
        {lines.length === 0 && <p className="wz-said-none" data-said-none="">{fill(t('whereSaidNone'), { name: row.name })}</p>}
        <Groups scope={scope} lines={lines} here={scope.here} cur={look.cur} shut={look.shut} onShut={(shut) => setSaid({ shut })} onLine={go} />
        <SaidCards key={`${row.board} ${row.card}`} scope={scope} board={row.board} card={row.card} name={row.name} cards={cards} onOpen={(b, c) => openCard({ board: b, card: c })} />
        <p className="wz-said-looks" data-said-looks="">{fill(t('whereSaidLooks'), { names })}</p>
      </div>
    );
  }

  const q = look.q.trim().toLowerCase();
  const fits = (r: SaidRow) => !q || [r.name, ...r.also].some((n) => n.toLowerCase().includes(q));
  const inPage = rows.filter((r) => r.firstHere !== null && fits(r)).sort((a, b) => (a.firstHere as number) - (b.firstHere as number));
  const more = rows.filter((r) => r.firstHere === null && fits(r)).sort((a, b) => b.lines - a.lines || a.name.localeCompare(b.name));
  const list = (items: SaidRow[]) => (
    <ul className="wz-said-rows">
      {items.map((r) => (
        <li key={`${r.board} ${r.card}`}>
          <button type="button" className="wz-said-row" data-said-row={r.name} onMouseDown={holdFocus} onClick={() => setSaid({ card: { board: r.board, card: r.card }, cur: null, light: null, shut: [] })}>
            <SaidTile name={r.name} file={saidPicture(scope.boards, r.board, r.card)} kept={saidKept(scope.boards, r.board, r.card)} />
            <span className="wz-said-rowname">{r.name}</span>
            <span className="wz-said-num" data-said-lines="">{r.lines}</span>
          </button>
        </li>
      ))}
    </ul>
  );
  const openMore = look.more || !!q;
  return (
    <div className="wz-said" data-said="list" data-ms={read.ms}>
      {head}
      {rows.length === 0 ? <p className="wz-said-none" data-said-none="">{t('whereSaidNoCards')}</p> : (<>
        <input className="wz-said-find" data-said-find="" type="search" value={look.q} placeholder={t('whereSaidFind')} aria-label={t('whereSaidFind')} onChange={(e) => setSaid({ q: e.target.value })} />
        {inPage.length > 0 && (<>
          <div className="wz-said-listhead" data-said-inpage=""><span>{t('whereSaidHere')} <span className="wz-said-num">{inPage.length}</span></span><span>{t('whereSaidLines')}</span></div>
          {list(inPage)}
        </>)}
        {more.length > 0 && (<>
          <button type="button" className="wz-said-grouphead wz-said-more" data-said-more="" aria-expanded={openMore} onMouseDown={holdFocus} onClick={() => setSaid({ more: !look.more })}>
            <span>{fill(t('whereSaidMore'), { name: projectName(scope.project) })}</span><span className="wz-said-num">{more.length}</span><span className="wz-said-chev" aria-hidden="true">{openMore ? '▾' : '▸'}</span>
          </button>
          {openMore && list(more)}
        </>)}
      </>)}
    </div>
  );
}
export const WhereSaid = memo(SaidView);

/** Feedback's own body, or the list in its place. It alone watches for the list opening, so a press draws this and not the whole menu. */
export function SaidSwitch({ entryId, on, children }: { entryId: string; on: boolean; children: ReactNode }) {
  const open = useSaidOpen();
  return <>{on && open ? <WhereSaid entryId={entryId} /> : children}</>;
}
