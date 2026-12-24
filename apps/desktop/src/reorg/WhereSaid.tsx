// WHERE DID I SAY THAT?, IN FEEDBACK (MOBILE-B; Fable, Dec 23, start-builders-dec23.md section 5, tip 3; the Wrizors' frames wrizors-dec23-continuity 1, 9 and 10). No AI, nothing sent, nothing saved.
// The list: her People and Places, those this Page names first, each with the lines that name them across her Project (store/mentions.ts). A press on a name: every line, grouped by the Page it is on, her whole
// sentence letter for letter with the name marked; a press on a line takes her to it. The list is worked out when she opens it or a name, never on a key.
//   PAGE IS PRIMARY: it lives in the Back menu and moves nothing. A line in another Section of this Page opens it as the Sections list would; a line on another Page opens it with Back to this one.
import { memo, useEffect, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { useDeskLexicon } from '../store/deskLexicon';
import { cardForms, linesOf, mentionRows, mentionsOf, type Line, type SaidRow } from '../store/mentions';
import { editorPlainText } from '../store/lineRows';
import { nameKey } from '../store/cardNames';
import { boardName } from '../store/entryText';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { useFileUrl } from '../store/useFileUrl';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { useProjectName } from './ReorgRail';
import { goOpenScript, openScriptPlace, wantJump } from './search/openScript';
import { startBoardTrip } from './split/fullTrip';
import { saidKind, saidPicture, saidScope, type SaidScope } from './whereSaidRead';
import { carrySaid, setSaid, shutSaid, useSaid, useSaidOpen } from './whereSaidState';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const lineKey = (l: Line): string => `${l.section} ${l.element ?? ''} ${l.from}`;
const initial = (name: string): string => Array.from(name.replace(/^the\s+/i, '').trim())[0]?.toUpperCase() ?? '';
const LOOK_FRAMES = 120;
let presses = 0;

/** Her Card's picture where it has one; the first letter of its name where it has not. */
function Tile({ name, file }: { name: string; file?: string }) {
  const url = useFileUrl(file);
  return <span className="wz-said-tile" aria-hidden="true">{url ? <img src={url} alt="" draggable={false} /> : initial(name)}</span>;
}

// THE LIGHT ON THE PAGE (picture 10): the pressed name on a green tint, every other mention of it on this Page under a thin green line. Painted over her words (the Highlight API): nothing is written or selected.
type Paint = { highlights?: Map<string, unknown> };
const HERE = 'wz-said-here', OTHER = 'wz-said-other';
function unlight(): void { const lit = (CSS as unknown as Paint).highlights; lit?.delete(HERE); lit?.delete(OTHER); }
function light(editor: HTMLElement, spans: { at: number; end: number }[], pressed: (at: number) => boolean): void {
  const lit = (CSS as unknown as Paint).highlights, Lit = (window as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;
  if (!lit || !Lit) return;
  const here: Range[] = [], rest: Range[] = [];
  for (const s of spans) { const r = rangeFromPlainOffsets(editor, s.at, s.end); if (r) (pressed(s.at) ? here : rest).push(r); }
  lit.set(HERE, new Lit(...here));
  lit.set(OTHER, new Lit(...rest));
}

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13.5 8h-10M7 4.5L3.5 8 7 11.5" /></svg>);
const Said = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h16v11h-8l-5 4v-4H4z" /><path d="M8 9h8M8 12.5h5" /></svg>);
const CardMark = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

/** The door at the foot of Feedback's lenses. */
export function WhereSaidDoor() {
  const { t } = useDeskLexicon();
  return (
    <div className="wz-said-doors" data-said-doors="">
      <div className="wz-tutor-h">{t('whereSaidProject')}</div>
      <button type="button" className="wz-said-door" data-said-door="" onMouseDown={holdFocus} onClick={() => setSaid({ open: true, card: null, cur: null, light: null, q: '', more: false, shut: [] })}>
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
function Groups({ scope, lines, here, cur, shut: shutList, onShut, onLine }: { scope: SaidScope; lines: Line[]; here: string | null; cur: string | null; shut: readonly string[]; onShut: (shut: string[]) => void; onLine: (line: Line) => void }) {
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

/** THE ROW AT THE FOOT OF A PERSON'S OR A PLACE'S OWN CARD (picture 11): "Where Did I Say That? · 11 Lines"; her lines open under it, on the Card. A press goes to the Page, with the list on this name in Feedback. */
export function WhereSaidOnCard({ boardId, cardId }: { boardId: string; cardId: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const untitled = t('reorgUntitled');
  const [open, setOpen] = useState(false);
  const [shut, setShut] = useState<readonly string[]>([]);
  const [read, setRead] = useState<{ scope: SaidScope; lines: Line[] } | null>(null);
  // read when the Card opens: never on a key (what she types on the Card is not her Pages)
  useEffect(() => {
    const scope = saidScope(boardId, untitled);
    const found = scope && saidKind(scope.boards, boardId, cardId) ? cardForms(scope.boards, boardId, cardId) : null;
    setRead(scope && found ? { scope, lines: linesOf(mentionsOf({ name: found.card.name, also: found.card.also }, scope.pages, [...found.others, ...(found.card.parts ?? [])])) } : null);
  }, [boardId, cardId, untitled]);
  if (!read) return null;
  const { scope, lines } = read;
  const count = lines.length === 1 ? t('whereSaidOne') : t('whereSaidMany').replace('{n}', String(lines.length));
  const go = (line: Line) => {
    const to = getJournalEntry(line.section), board = getJournalEntry(boardId);
    if (!to || !board) return;
    setSaid({ open: true, card: { board: boardId, card: cardId }, cur: lineKey(line), light: { section: line.section, from: line.from, sentence: line.sentence, element: line.element, n: ++presses }, shut: [] });
    flushNow();
    carrySaid(to.id);
    if (line.element) wantJump(to.id, line.element);
    navigate(routeForEntry(to), { state: { fromBoardId: boardId, fromBoardTitle: boardName(board.text, untitled) } });
  };
  return (
    <div className="wz-said wz-said-oncard" data-said-oncard="">
      <button type="button" className="wz-said-door" data-said-oncard-row="" aria-expanded={open} disabled={lines.length === 0} onClick={() => setOpen((v) => !v)}>
        <Said /><span>{t('whereSaid')}</span><span className="wz-said-chev">{count} {open ? '▾' : '▸'}</span>
      </button>
      {open && <Groups scope={scope} lines={lines} here={null} cur={null} shut={shut} onShut={setShut} onLine={go} />}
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
    return { row, card: own, lines: found && own ? linesOf(mentionsOf(own, read.scope.pages, [...found.others, ...(found.card.parts ?? [])])) : [] };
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
      let from = words.slice(at.from, at.from + at.sentence.length) === at.sentence ? at.from : words.indexOf(at.sentence);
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
    return () => { cancelAnimationFrame(frame); unlight(); };
  }, [entryId, look.light, opened]);
  if (!read) return null;
  const { scope, rows } = read;
  const fill = (s: string, parts: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => String(parts[k] ?? m));

  const openCard = (r: SaidRow) => {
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
    const { row, card, lines } = opened;
    const pageCount = new Set(lines.map((l) => l.page)).size;
    const looked = card ? [...new Set([card.name, ...(card.also ?? [])])] : [];
    const names = looked.length > 1 ? fill(t('whereSaidAnd'), { a: looked.slice(0, -1).join(', '), b: looked[looked.length - 1] }) : looked[0] ?? '';
    return (
      <div className="wz-said" data-said="card">
        {head}
        <div className="wz-said-who">
          <Tile name={row.name} file={saidPicture(scope.boards, row.board, row.card)} />
          <span className="wz-said-whose">
            <span className="wz-said-whoname" data-said-who="">{row.name}</span>
            <span className="wz-said-count" data-said-count="">{lines.length === 1 ? t('whereSaidOne') : fill(t('whereSaidMany'), { n: lines.length })} {pageCount === 1 ? t('whereSaidOnOne') : fill(t('whereSaidOnMany'), { n: pageCount })}</span>
          </span>
          <button type="button" className="wz-said-icon" data-said-card="" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => openCard(row)}><CardMark /></button>
        </div>
        {lines.length === 0 && <p className="wz-said-none" data-said-none="">{fill(t('whereSaidNone'), { name: row.name })}</p>}
        <Groups scope={scope} lines={lines} here={scope.here} cur={look.cur} shut={look.shut} onShut={(shut) => setSaid({ shut })} onLine={go} />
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
            <Tile name={r.name} file={saidPicture(scope.boards, r.board, r.card)} />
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

/** Feedback's own body, and the list in a body of its own beside it. It alone watches for the list opening, so a press draws this and not the whole menu. Feedback's body is HIDDEN, not taken down: taking it
 *  down restyles the whole page (some 500 ms on a very long one, at a quarter speed), while hiding it restyles only the menu. */
export function SaidSwitch({ entryId, on, className, children }: { entryId: string; on: boolean; className: string; children: ReactNode }) {
  const open = useSaidOpen();
  const shown = on && open;
  return (<>
    <div className={className} style={shown ? { display: 'none' } : undefined}>{children}</div>
    {shown && <div className={className}><WhereSaid entryId={entryId} /></div>}
  </>);
}
