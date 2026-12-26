// THE CONTINUITY CHECK'S SCREEN, IN FEEDBACK (MOBILE-B; Fable, Dec 23, 8:48 pm; continuity-build-brief-dec23.md part 2; the Wrizors' frames wrizors-dec23-continuity 2 to 8).
//   Before she presses: what is sent (her Page with its words, each Board with its count), to whom, what is kept. Nothing is sent before that press, and never before "I Agree" or with No AI on.
//   After: her own lines in pairs under a kind, paper for the Page and card for a Card, each the way to its place. Both Right takes a pair away for good (with its own way back). A line she changes takes its pair away
//   by itself, two seconds after she stops. The pairs wait while she visits a Card, and go when she opens another Page.
//   WHAT IS READ AND WHAT MAY COME BACK is store/continuityRead.ts (planRead, guardAnswer); the road and what is kept are TRUST's (store/continuityRoad.ts). PAGE IS PRIMARY: it lives in the Back menu and moves nothing.
import { AiMark } from '../components/AiMark';
import { useCallback, useEffect, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { seenFrom, sheetOf } from '../components/MarkNumbers';
import { TutorAgree } from '../components/TutorAgree';
import { rowsOfCard } from '../store/cardKinds';
import { rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { citePrinted } from '../store/citeMarks';
import { bothRight, bringBack, cannotGo, guardAnswer, notCleared, pageSent, planRead, sentOf, stillFound, type Kept, type Kind, type Pair, type Place, type ReadPlan } from '../store/continuityRead';
import { continuityRoad } from '../store/continuityRoad';
import { useDeskLexicon } from '../store/deskLexicon';
import { boardName } from '../store/entryText';
import { editorPlainText } from '../store/lineRows';
import type { DeskTermId } from '../store/lexicon/terms';
import { liveBoxes } from '../store/boxTombstones';
import { markSubscribe } from '../store/markState';
import { useNoAi } from '../store/noAi';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { getTutorDisclosureSeen } from '../store/tutorDisclosure';
import { wordCount } from '../store/wordCount';
import { ccNow, setCc, useCc, useCcOpen, type Asked } from './continuityState';
import { lightGreen, unlightGreen } from './greenLight';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { useProjectName } from './ReorgRail';
import { openScriptPlace } from './search/openScript';
import { startBoardTrip } from './split/fullTrip';
import { SaidTile } from './SaidTile';
import { docIdOf, saidKept, saidPicture, saidScope, type SaidScope } from './whereSaidRead';
import { carrySaid } from './whereSaidState';
import { openFootAgain } from './backMenu/FeedbackHome';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000;
const KIND_WORDS: Record<Kind, DeskTermId> = { kin: 'ccKin', age: 'ccAge', date: 'ccDate', place: 'ccPlace', name: 'ccNameKind', rule: 'ccRule' };
// a kind word in the margin: its height, and about what a letter of it takes (11px capitals, spaced)
const WORD_H = 14, WORD_W = 9;

interface Read { scope: SaidScope; page: { id: string; text: string }[]; name: string; plan: ReadPlan; words: number }
/** What would go, as it stands now. */
function readNow(entryId: string, untitled: string): Read | null {
  const scope = saidScope(entryId, untitled);
  if (!scope) return null;
  const doc = scope.pages.find((p) => p.id === scope.here);
  const page = (doc?.sections ?? []).map((s) => ({ id: s.id, text: s.elements ? s.elements.filter((e) => !e.struck).map((e) => e.text).join('\n') : s.text ?? '' }));
  const plan = planRead(scope.boards, page, (v) => { const e = getJournalEntry(v.e); return e && !e.deletedAt ? boardName(e.text, '') || null : null; });
  return { scope, page, name: doc?.name ?? untitled, plan, words: page.reduce((n, s) => n + wordCount(s.text), 0) };
}

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M13.5 8h-10M7 4.5L3.5 8 7 11.5" /></svg>);
const Pairs = () => (<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 5h7v14H4zM13 5h7v14h-7z" /><path d="M6 9.5h3M6 13h3M15 9.5h3M15 13h3" /></svg>);
const PageMark = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M4 2h5l3 3v9H4z" /><path d="M9 2v3h3" /></svg>);
const CardMark = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

/** Holds a short answer open to the menu's own foot, so the foot's line stands there: the room is measured, since each theme's menu begins at its own height. */
function toFoot(el: HTMLDivElement | null): void {
  const panel = el?.closest<HTMLElement>('.wz-tutor-panel');
  if (!el || !panel || !el.parentElement) return;
  const top = el.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
  const room = `${Math.max(0, Math.floor(panel.clientHeight - top - (parseFloat(getComputedStyle(el.parentElement).paddingBottom) || 0)))}px`;
  el.style.minHeight = room;
  el.style.setProperty('--cc-room', room);   // before she presses, what is sent, to whom and what is kept stand in this room together (62-where-said.css)
}

/** The door in Feedback, above Where Did I Say That?: drawn only where there is a road and AI is on. */
export function ContinuityDoor({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const noAi = useNoAi();
  if (noAi || !continuityRoad()) return null;
  return (
    <button type="button" className="wz-said-door" data-cc-door="" onMouseDown={holdFocus} onClick={() => { const e = getJournalEntry(entryId); if (e) { openFootAgain('checks'); setCc({ open: true, docId: docIdOf(e), why: null, keptOpen: false }); } }}>
      <Pairs /><span>{t('ccName')}</span><span className="wz-said-chev" aria-hidden="true">›</span>
    </button>
  );
}

/** Feedback's own body, or the check in its place (it alone watches for the check opening). */
export function CcSwitch({ entryId, on, children }: { entryId: string; on: boolean; children: ReactNode }) {
  const open = useCcOpen();
  const noAi = useNoAi();
  return <>{on && open && !noAi && continuityRoad() ? <CheckView entryId={entryId} /> : children}</>;
}

function CheckView({ entryId }: { entryId: string }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const projectName = useProjectName();
  const cc = useCc();
  const untitled = t('reorgUntitled');
  const [read, setRead] = useState<Read | null>(null);
  const [agreeAsked, setAgreeAsked] = useState(false);
  const [kept, setKept] = useState<Kept[]>([]);
  const [, again] = useState(0);
  useEffect(() => { const sized = () => again((n) => n + 1); window.addEventListener('resize', sized); return () => window.removeEventListener('resize', sized); }, []);
  const held = useCallback((el: HTMLDivElement | null) => toFoot(el), [read, cc.asked, cc.busy, cc.keptOpen, kept, agreeAsked]);   // eslint-disable-line react-hooks/exhaustive-deps
  // what would go is read when the check opens (and on another Section): never on a key
  useEffect(() => {
    const now = readNow(entryId, untitled);
    setRead(now);
    setKept(now ? continuityRoad()?.kept(now.scope.project ?? '') ?? [] : []);
  }, [entryId, untitled]);
  const asked = cc.asked && read && cc.asked.docId === read.scope.here ? cc.asked : null;
  const shown = asked ? notCleared(asked.pairs, kept) : [];

  // two seconds after she stops: a pair whose line has changed leaves by itself
  useEffect(() => {
    if (!asked) return undefined;
    let timer = 0;
    const later = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        const now = readNow(entryId, untitled), was = ccNow().asked;
        if (!now || !was || was.docId !== now.scope.here) return;
        const pairs = stillFound(was.pairs, was.plan, now.page);
        setRead(now);
        setCc({ asked: { ...was, page: now.page, pairs } });
      }, AFTER_MS);
    };
    document.addEventListener('input', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); };
  }, [entryId, untitled, asked?.docId]);   // eslint-disable-line react-hooks/exhaustive-deps

  const [margin, setMargin] = useState<{ top: number; left: number; word: string }[]>([]);
  const finds = useRef(0);
  // her found lines on the page: the thin green line, the pressed one on a tint, the kind in the margin. Her lines are LOOKED UP ONCE for these pairs and these words (after she types, the two seconds above give
  // new ones); a scroll only reads where they stand, so it costs the same on a long Page as on a short one
  useEffect(() => {
    if (!asked) { setMargin([]); return undefined; }
    let frame = 0;
    let found: { range: Range; word: string }[] = [];
    const find = () => {
      const editor = document.querySelector<HTMLElement>('.forward-only-editor');
      if (!editor) return;
      const words = editorPlainText(editor);
      const here: Range[] = [], other: Range[] = [];
      found = [];
      shown.forEach((pair, i) => pair.places.forEach((p, j) => {
        if (p.in !== 'page' || p.section !== entryId) return;
        const at = words.indexOf(p.line);
        const range = at < 0 ? null : rangeFromPlainOffsets(editor, at, at + p.line.length);
        if (!range) return;
        (cc.lit === `${i} ${j}` ? here : other).push(range);
        found.push({ range, word: t(KIND_WORDS[pair.kind]) });
      }));
      lightGreen(here, other);   // the app's one green light on a line of hers (greenLight.ts)
      finds.current += 1;
    };
    // THE KIND STANDS WHERE A COMMENT'S NUMBER STANDS (components/MarkNumbers.tsx): in the sheet's right margin at its line's height, never on her words, drawn only while the line can be seen; under the number
    // where both are on one line, and under another kind
    const place = () => {
      const editor = document.querySelector<HTMLElement>('.forward-only-editor');
      if (!editor) return;
      if (found.some((f) => f.range.collapsed || !f.range.startContainer.isConnected)) find();   // the editor laid her words out anew: the old places are gone
      const sheet = sheetOf(editor), seen = seenFrom(editor, sheet);
      const words = editor.getBoundingClientRect().right - (parseFloat(getComputedStyle(editor).paddingRight) || 0);
      const numbers = Array.from(document.querySelectorAll<HTMLElement>('.wz-marknums .wz-marknum'), (n) => n.getBoundingClientRect());
      const lines = found.map((f) => ({ word: f.word, line: f.range.getClientRects()[0] ?? f.range.getBoundingClientRect() }))
        .filter((f) => f.line.bottom > seen.top && f.line.top < seen.bottom).sort((a, b) => a.line.top - b.line.top);
      let free = -Infinity;
      setMargin(lines.map(({ word, line }) => {
        let top = line.top + (line.height - WORD_H) / 2;
        for (const n of numbers) if (n.top < line.bottom && n.bottom > line.top) top = Math.max(top, n.bottom + 2);
        top = Math.max(top, free);
        free = top + WORD_H;
        // in a margin narrower than the word, it stops at the sheet's own edge
        return { word, top, left: Math.max(words + 2, Math.min(words + 10, sheet.right - 2 - word.length * WORD_W)) };
      }));
    };
    // a scroll, a new size, or a Comment put or taken: the numbers are drawn a frame later than the change, so the words are placed the frame after theirs
    const again = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(() => { frame = requestAnimationFrame(place); }); };
    frame = requestAnimationFrame(() => { find(); again(); });
    window.addEventListener('scroll', again, true);
    window.addEventListener('resize', again);
    const unmark = markSubscribe(entryId, (cause) => { if (cause !== 'text') again(); });
    return () => { cancelAnimationFrame(frame); window.removeEventListener('scroll', again, true); window.removeEventListener('resize', again); unmark(); unlightGreen(); };
  }, [asked, kept, cc.lit, entryId]);   // eslint-disable-line react-hooks/exhaustive-deps

  if (!read) return null;
  const fill = (s: string, parts: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => String(parts[k] ?? m));
  const cards = (count: number): string => (count === 1 ? t('ccOneCard') : fill(t('ccCards'), { n: count }));
  const projectId = read.scope.project ?? '';

  const send = async () => {
    const road = continuityRoad();
    if (!road) return;
    if (!getTutorDisclosureSeen()) { setAgreeAsked(true); return; }   // nothing is sent before "I Agree"
    const now = readNow(entryId, untitled);
    if (!now || now.plan.none || cannotGo(now.page)) { setRead(now); return; }
    setRead(now);
    setCc({ busy: true, why: null });
    const got = await road.ask({ page: pageSent(now.page), cards: sentOf(now.plan) });
    if (ccNow().docId !== now.scope.here) return;   // she has gone to another Page: the answer goes with the one she left
    if ('why' in got) { setCc({ busy: false, why: got.why }); return; }
    setKept(road.kept(now.scope.project ?? ''));
    const next: Asked = { docId: now.scope.here, pageName: now.name, page: now.page, plan: now.plan, pairs: guardAnswer(got.raw, now.plan, now.page) };
    setCc({ busy: false, asked: next, lit: null });
  };
  const keep = (next: Kept[]) => { setKept(next); continuityRoad()?.keep(projectId, next); };

  const sectionName = (id: string): string => {
    const doc = read.scope.pages.find((p) => p.id === read.scope.here);
    return doc && doc.sections.length > 1 ? doc.sections.find((s) => s.id === id)?.name ?? read.name : read.name;
  };
  /** A Card place as she reads it: its Board, its name and, for a field's line, the field; the field's name is not said twice. */
  const cardPlace = (p: Extract<Place, { in: 'card' }>): { name: string; where: string; line: string } => {
    const board = read.scope.boards.find((b) => b.id === p.board);
    const boxes = liveBoxes(board?.boxes);
    const card = boxes.find((b) => b.id === p.card);
    const name = asked?.plan.items.find((i) => i.board === p.board && i.card === p.card)?.name ?? '';
    const field = card ? rowsOfCard(boxes, card).find((r) => r.name && p.line.startsWith(`${r.name}: `)) : undefined;
    return { name, where: [board?.name, name, field?.name].filter(Boolean).join(' · '), line: field ? p.line.slice((field.name as string).length + 2) : p.line };
  };
  const go = (i: number, j: number, p: Place) => {
    setCc({ lit: `${i} ${j}` });
    if (p.in === 'card') {
      const board = getJournalEntry(p.board);
      if (!board) return;
      flushNow();
      startBoardTrip(entryId, p.board, openScriptPlace(entryId), false);
      navigate(routeForEntry(board), { state: { openCardId: p.card } });
      return;
    }
    const to = getJournalEntry(p.section), here = getJournalEntry(entryId);
    if (!to || !here) return;
    if (p.section !== entryId) {
      flushNow();
      carrySaid(to.id);
      if (partsOfDoc(to).doc.id === partsOfDoc(here).doc.id) movingToSection(to.id);
      navigate(routeForEntry(to));
      return;
    }
    const editor = document.querySelector<HTMLElement>('.forward-only-editor');
    const at = editor ? editorPlainText(editor).indexOf(p.line) : -1;
    if (!editor || at < 0) return;
    editor.focus({ preventScroll: true });
    setCaretOffset(editor, at, { preventScroll: true });
    rangeFromPlainOffsets(editor, at, at + p.line.length)?.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
  };

  const head = (right: ReactNode) => (
    <div className="wz-said-head" data-cc-head="">
      <button type="button" className="wz-said-icon" data-cc-back="" aria-label={t('whereSaidBack')} title={t('whereSaidBack')} onMouseDown={holdFocus} onClick={() => setCc({ open: false, lit: null })}><Arrow /></button>
      <span className="wz-said-title">{t('ccName')}</span>
      {right}
    </div>
  );
  const why = cc.why && <p className="wz-cc-why" data-cc-why="" role="status">{t(({ offline: 'ccOffline', limit: 'ccLimit', off: 'ccOff', error: 'ccFailed' } as const)[cc.why])}</p>;

  if (cc.busy) return <div className="wz-said wz-cc" data-cc="busy">{head(null)}<p className="wz-cc-say" role="status">{t('ccReading')}</p></div>;

  if (asked) {
    const cleared = kept.filter((k) => k.cleared);
    const { sent, total, cutShort } = asked.plan;
    const readLine = sent < total ? fill(t('ccReadLarge'), { page: asked.pageName, a: sent, z: total, c: cutShort }) : sent === 1 ? fill(t('ccReadOne'), { page: asked.pageName }) : fill(t('ccRead'), { page: asked.pageName, n: sent });
    return (
      <div className="wz-said wz-cc" data-cc="result" ref={held}>
        {head(<><span className="wz-cc-asked">{t('ccAsked')}</span><span className="wz-cc-count">{shown.length === 1 ? t('ccPairOne') : fill(t('ccPairs'), { n: shown.length })}</span></>)}
        {why}
        {shown.length === 0 && <p className="wz-cc-say" data-cc-none="">{t('ccNone')}</p>}
        {shown.map((pair: Pair, i) => (
          <section key={JSON.stringify(pair.places.map((p) => p.line))} className="wz-cc-pair" data-cc-pair="">
            <div className="wz-cc-kindrow">
              <span className="wz-cc-kind" data-cc-kind="">{t(KIND_WORDS[pair.kind])}</span>
              <button type="button" className="wz-cc-btn" data-cc-both="" onMouseDown={holdFocus} onClick={() => keep(bothRight(kept, pair, new Date().toISOString()))}>✓ {t('ccBothRight')}</button>
            </div>
            {pair.places.map((p, j) => {
              const told = p.in === 'page' ? { name: '', where: sectionName(p.section), line: citePrinted(p.line) } : cardPlace(p);
              return (
                <button key={j} type="button" className={`wz-cc-strip wz-cc-${p.in}`} data-cc-place="" aria-current={cc.lit === `${i} ${j}` ? 'true' : undefined} onMouseDown={holdFocus} onClick={() => go(i, j, p)}>
                  {p.in === 'page' ? <span className="wz-said-tile" aria-hidden="true"><PageMark /></span> : <SaidTile name={told.name} file={saidPicture(read.scope.boards, p.board, p.card)} kept={saidKept(read.scope.boards, p.board, p.card)} />}
                  <span className="wz-cc-words"><span className="wz-cc-where" data-cc-where="">{told.where}</span><span className="wz-cc-line" data-cc-line="">{told.line}</span></span>
                  <span className="wz-said-chev" aria-hidden="true">›</span>
                </button>
              );
            })}
          </section>
        ))}
        {cleared.length > 0 && (<>
          <button type="button" className="wz-said-grouphead wz-said-more" data-cc-kept-head="" aria-expanded={cc.keptOpen} onMouseDown={holdFocus} onClick={() => setCc({ keptOpen: !cc.keptOpen })}>
            <span>{t('ccBothRight')}</span> <span className="wz-said-num">{cleared.length}</span><span className="wz-said-chev" aria-hidden="true">{cc.keptOpen ? '▾' : '▸'}</span>
          </button>
          {cc.keptOpen && (<>
            <ul className="wz-said-rows">
              {cleared.map((k) => (
                <li key={k.key} className="wz-cc-old">
                  <span className="wz-cc-kind">{t(KIND_WORDS[k.kind])}</span>
                  <span className="wz-cc-oldline">{citePrinted((k.lines.find((l) => l.in === 'page') ?? k.lines[0])?.line ?? '')}</span>
                  <button type="button" className="wz-said-icon" data-cc-back-one="" aria-label={t('ccUndo')} title={t('ccUndo')} onMouseDown={holdFocus} onClick={() => keep(bringBack(kept, k.key, new Date().toISOString()))}>↶</button>
                </li>
              ))}
            </ul>
            <p className="wz-cc-say">{t('ccStay')}</p>
          </>)}
        </>)}
        <div className="wz-cc-foot">
          <p data-cc-foot="">{readLine} <br />{t('ccMiss')}</p>
          <button type="button" className="wz-cc-btn" data-cc-again="" onMouseDown={holdFocus} onClick={() => void send()}>{t('ccAgain')}</button>
        </div>
        <TutorAgree asked={agreeAsked} onAgree={() => void send()} />
        {createPortal(<div className="wz-cc-margin" aria-hidden="true" data-cc-finds={finds.current}>{margin.map((m, i) => <span key={i} data-cc-margin="" style={{ top: m.top, left: m.left }}>{m.word}</span>)}</div>, document.body)}
      </div>
    );
  }

  const { plan } = read;
  if (plan.none) {
    return (
      <div className="wz-said wz-cc" data-cc="nocards">
        {head(null)}
        <p className="wz-cc-say" data-cc-nocards=""><b>{fill(t('ccNoCards'), { name: projectName(read.scope.project) })}</b> {t('ccNoCardsSay')}</p>
      </div>
    );
  }
  const cannot = cannotGo(read.page);
  if (cannot) {
    return (
      <div className="wz-said wz-cc" data-cc="cannot">
        {head(null)}
        <p className="wz-cc-say" data-cc-cannot=""><b>{t(cannot === 'empty' ? 'ccEmpty' : 'ccTooMuch')}</b></p>
      </div>
    );
  }
  const large = plan.sent < plan.total;
  const boardRows = read.scope.boards.map((b) => ({ b, sent: plan.items.filter((i) => i.board === b.id).length, all: large ? planRead([b], []).total : 0 })).filter((r) => r.sent > 0);
  const cutCards = plan.items.filter((i) => i.cut);
  return (
    <div className="wz-said wz-cc" data-cc="before" ref={held}>
      {head(null)}
      <p className="wz-cc-say">{t('ccFinds')}</p>
      <div className="wz-cc-label">{t('ccSends')}</div>
      <ul className="wz-said-rows">
        <li className="wz-cc-send wz-cc-page" data-cc-send=""><span className="wz-said-tile" aria-hidden="true"><PageMark /></span><span className="wz-said-rowname">{read.name}</span><span className="wz-said-num">{fill(t('ccWords'), { n: read.words.toLocaleString('en-US') })}</span></li>
        {boardRows.map((r) => (
          <li key={r.b.id} className="wz-cc-send" data-cc-send=""><span className="wz-said-tile" aria-hidden="true"><CardMark /></span><span className="wz-said-rowname">{r.b.name}</span><span className="wz-said-num">{large ? fill(t('ccOfCards'), { a: r.sent, z: r.all }) : cards(r.sent)}</span></li>
        ))}
      </ul>
      <p className="wz-cc-say" data-cc-total=""><b>{large ? fill(t('ccLarge'), { a: plan.sent, z: plan.total }) : plan.sent === 1 ? t('ccWithWordsOne') : fill(t('ccWithWords'), { n: plan.sent })}</b>{large ? ` ${t('ccLargeOrder')}` : ''}</p>
      {cutCards.length > 0 && (<>
        <div className="wz-cc-label">{t('ccCutShort')}</div>
        <ul className="wz-said-rows">{cutCards.map((c) => <li key={`${c.board} ${c.card}`} className="wz-cc-send"><span className="wz-said-rowname">{c.name}</span></li>)}</ul>
        <p className="wz-cc-say">{t('ccCutOnly')}</p>
      </>)}
      <div className="wz-cc-kv" data-cc-to=""><span className="wz-cc-label">{t('ccTo')}</span><span>{t('ccMaker')}</span><span className="wz-cc-quiet">{t('ccMakerSays')}</span></div>
      <div className="wz-cc-kv" data-cc-keeps=""><span className="wz-cc-label">{t('ccKeeps')}</span><span>{t('ccKeepsWhat')}</span></div>
      {why}
      <div className="wz-cc-foot">
        <p>{t('ccNothingChanges')}</p>
        <button type="button" className="wz-cc-btn wz-cc-go" data-cc-check="" onMouseDown={holdFocus} onClick={() => void send()}><Pairs /> {t('ccCheck')} <AiMark /></button>
      </div>
      <TutorAgree asked={agreeAsked} onAgree={() => void send()} />
    </div>
  );
}
