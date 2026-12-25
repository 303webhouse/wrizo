import { useEffect, useMemo, useRef, useState } from 'react';
import { AiMark } from '../../components/AiMark';
import type { JournalEntry } from '../../types';
import { generateId, getJournalEntry, saveJournalEntry, stashDeletedBoxes, subscribe } from '../../store/persistence';
import { liveBoxes } from '../../store/boxTombstones';
import { getPageLinksOf, getPageLinksTo } from '../../store/persistence/links';
import { pagesOfPlace } from '../../store/guided';
import { placeOfEntry } from '../../store/place';
import { useNoAi } from '../../store/noAi';
import { wordCount } from '../../store/wordCount';
import { getNewDoorsAgreed, getTutorDisclosureSeen } from '../../store/tutorDisclosure';
import { eventKey, fileCards, filedAlready, partOf, personKey, placeKey, type Filed, type Filing } from '../../store/fileIt';
import { cardsNamed } from '../../store/cardNames';
import { deskTerm } from '../../store/deskLexicon';
import { getProject } from '../../store/persistence';
import { STUDIO_GATE } from '../../store/studioGate';
import { apiQuestions, apiStudioFind, apiStudioMissing, studioPlain, type StudioSentPage } from '../../store/studioApi';
import { QUESTIONS_ON } from '../../store/questionsDoor';
import { eventCards, personCards, ruleCards, stretch, type LinkName } from '../../store/questionsSend';
import { sealEvents } from '../../store/studioFind';
import {
  placeKindId, STUDIO_FIELD_ID, STUDIO_FIELD_NAME, STUDIO_KIND_ID, STUDIO_KIND_NAME, STUDIO_WHERE_ID, STUDIO_WHERE_NAME, cardsToSend, disagreementLine, disagreements, fits, holdsPlaced, onThisBoard, planCards, sealRelations, sealRows, startTicks, waitingCards, withPlaceKind,
  CARD_W, type Drawn, type StudioRelation, type StudioRow,
} from '../../store/studioFind';
import { decorateMarkdownForCard } from '../../store/draftDecoration';
import { TutorAgree } from '../../components/TutorAgree';
import { withCardValue } from '../../store/cardKinds';
import { linkTarget } from '../CardFields';
import { drawnTurn, roomOf } from '../../store/cardShape';

// STUDIO · THE FIRST PAIR, the screen (TUTOR-B; Fable, Dec 14, 2:28 am; STUDIO's frames of Dec 13). FIND PLACES and WHAT'S MISSING? on one Board in a Project, in the Feedback tab under Talk It Through.
// Behind ?studio=1, OFF by default (store/studioGate.ts), and the server's STUDIO_ON; with No AI on nothing is drawn and no call is made.
//   PAGE IS PRIMARY: this lives in the panel and never moves the Board. The Cards a press adds go in beside hers through the Board's own save (the open Board takes them, board/useBoardTakes.ts), and Undo takes back exactly those.
//   NOTHING IS KEPT: the Pages she ticks, the rows she ticks, the list and the questions live in this component and go with it (a new visit starts with only the Page the Board sits under ticked, when there is exactly one).
//   WORDS: STUDIO's placeholders, in one table (COPY) until the Wrizors dress them and they move into the lexicon. The two lines under the Pages list are TRUST's, with Nick's yes (Dec 15, sentence 12).
const COPY = {
  heading: 'This Board',
  // FILE IT (Nick's yes, Dec 24): "File It" is the button's name everywhere. The words before it, parked: find: 'Find Places', go: 'Find',
  // travels: '... when you press Find. ...', nothingFound: 'No places found in those Pages.'
  find: 'File It',
  missing: "What's Missing?",
  pick: 'Read Which Pages?',
  cancel: 'Cancel',
  go: 'File It',
  goMissing: 'Ask',
  travels: 'The Pages you tick go to DeepSeek, a company in China, when you press File It. Only the Cards you add are kept.',   // TRUST's two lines, as Nick read them with sentence 12 (Dec 15): they name the maker, so they change when it does
  travelsMissing: "These Pages and this Board's Cards go to DeepSeek, a company in China, when you press What's Missing? Only the Cards you add are kept.",
  words: 'words',
  none: 'No Pages here have words yet.',
  noTick: 'Tick a Page to read.',
  onBoard: 'On This Board',
  add: 'Add to Board',
  perCard: 'Each Card gets your name and your sentence.',
  asked: 'Asked',
  nothingFound: 'Nothing new to file in those Pages.',
  groupPlaces: 'Places',
  groupPeople: 'People',
  groupTimeline: 'Timeline',
  hadOne: '1 already has a Card.',
  hadMany: '{n} already have a Card.',
  addCards: 'Add Cards',
  hasCard: '{name} has a Card.',
  perFiled: 'Each Card gets your words, on its own Board.',
  noQuestions: 'No questions for those Pages.',   // when every line was dropped (WM6); no frame draws it: a placeholder for the Wrizors, like the six
  kind: 'Kind',
  clearWhere: 'Clear Where',
  north: 'North is up',   // the north mark's name to a screen reader
  notKept: 'Not kept. Answer on a Card or a Page of your own.',
  again: 'Ask Again',
  undo: 'Undo',
  waiting: 'Not Placed Yet',
  busy: 'Reading...',
  tooMany: 'That is more than one press can read. Untick a Page or two.',
  tooManyCards: 'This Board has more Cards than one press can read.',
  tryLater: 'The AI could not answer. Nothing was changed. Try again in a moment.',
  limit: 'The Tutor has reached its limit for now. Try again later.',
  off: 'This is not turned on yet.',
  back: 'Back',
  // THE TWO OF THE THREE ASKERS THAT STAND ON A BOARD (Dec 24; the third, Interview, is on an opened Person Card: InterviewOnCard.tsx). Placeholders, as the rest of this table.
  who: "Who's Missing?",
  reader: 'What Will a Reader Ask?',
  stretch: 'Which Stretch?',
  rulesHere: 'The Rules on This Board',
  from: 'From',
  to: 'To',
  travelsWho: "The Person Cards on this Board, with their fields, and the Pages you tick go to DeepSeek, a company in China, when you press Who's Missing? Nothing is kept.",
  travelsReader: 'The Rule Cards on this Board, with their fields, go to DeepSeek, a company in China, when you press What Will a Reader Ask? Nothing is kept.',
  travelsStretch: 'The events in this stretch go to DeepSeek, a company in China, when you press What Will a Reader Ask? Nothing is kept.',
  noneAsked: 'No question this time.',
};

type Ask = 'find' | 'missing' | 'who' | 'reader';
type View =
  | { s: 'idle' }
  | { s: 'pick'; ask: Ask }
  | { s: 'busy'; ask: Ask }
  | { s: 'find'; read: string[]; found: Filing; had: number; near: Record<string, string>; rels: StudioRelation[]; titles: Record<string, string> }
  | { s: 'missing'; ask: 'missing' | 'who' | 'reader'; read: string[]; cards: number; questions: string[] }
  | { s: 'note'; text: string; ask: Ask };

/** the Pages the Board sits under: the Pages linked to it, as a link of the whole Page (either end), among the Pages this place lists */
function linkedPageIds(boardId: string, listed: ReadonlySet<string>): string[] {
  const ids = [
    ...getPageLinksOf(boardId).filter((l) => !l.aBoxId && !l.bBoxId).map((l) => l.bEntryId),
    ...getPageLinksTo(boardId).filter((l) => !l.aBoxId && !l.bBoxId).map((l) => l.aEntryId),
  ];
  return ids.filter((id) => listed.has(id));
}

/** How the open Board's Cards are drawn now, read off the screen for the planner (Fable, Dec 15, 2:02 pm, mend 1): a Card of hers is often drawn taller than its stored height, and Flux draws a header above a Card and a footer under it. A new Card's height is measured in a box that is put in and taken out again in the same act. undefined when no Board is on screen: the planner then uses stored heights. */
function drawnNow(boxes: ReadonlyArray<import('../../types').Box>, aTitle: string): Drawn | undefined {
  const canvas = document.querySelector<HTMLElement>('.board-canvas');
  if (!canvas) return undefined;
  const els = new Map<string, HTMLElement>();
  canvas.querySelectorAll<HTMLElement>('.board-box[data-box-id]').forEach((el) => els.set(el.dataset.boxId!, el));
  const ref = boxes.find((b) => b.w > 0 && els.get(b.id)?.offsetWidth);
  const W = ref ? els.get(ref.id)!.offsetWidth / ref.w : canvas.clientWidth;
  if (!(W > 0)) return undefined;
  const around = (el: HTMLElement): { above: number; below: number } => {
    const r = el.getBoundingClientRect();
    const scale = canvas.getBoundingClientRect().width / canvas.offsetWidth || 1;   // the Board's own scale: a turned Card's upright rectangle is wider than the Card
    let top = r.top, bottom = r.bottom;
    el.querySelectorAll('.flux3-node-h, .flux3-node-f, .flux3-node-t').forEach((f) => {
      const q = f.getBoundingClientRect();
      if (q.height) { top = Math.min(top, q.top); bottom = Math.max(bottom, q.bottom); }
    });
    return { above: (r.top - top) / scale, below: (bottom - r.bottom) / scale };
  };
  const card = [...els.values()].find((el) => el.dataset.kind === 'text');
  const own = card ? around(card) : { above: 0, below: 0 };
  return {
    above: own.above / W,
    below: own.below / W,
    of: (b) => {
      const el = els.get(b.id);
      if (!el) return { top: b.y, bottom: b.y + b.h };
      const f = around(el);
      const h = Math.max(el.offsetHeight, el.querySelector<HTMLElement>('.board-text')?.scrollHeight ?? 0);
      return { top: b.y - f.above / W, bottom: b.y + (h + f.below) / W };
    },
    textH: (text) => {
      const box = document.createElement('div');
      box.className = 'board-box';
      box.dataset.kind = 'text';
      box.style.cssText = `position:absolute;left:0;top:0;visibility:hidden;pointer-events:none;width:${CARD_W * W}px`;
      const face = document.createElement('div');
      face.className = 'board-text';
      face.style.height = 'auto';
      face.setAttribute('data-studio-from', aTitle);
      face.innerHTML = decorateMarkdownForCard(text, null);
      box.appendChild(face);
      canvas.appendChild(box);
      const px = face.offsetHeight;
      box.remove();
      return (px + 2) / W;
    },
  };
}

/** THE PAGE CHIP (STUDIO's frame 5; mend 3): the title of the Page a Place Card came from, for the Card's face. Read from the Page now, so a rename follows; nothing is saved. null for any other Card, and for one whose Page is gone or in the Trash. */
export function placeChip(boardId: string, boxes: import('../../types').Box[], box: import('../../types').Box): string | null {
  if (!STUDIO_GATE || (box.cardKind !== STUDIO_KIND_ID && box.cardKind !== placeKindId(boxes))) return null;
  const from = box.fields?.[STUDIO_FIELD_ID];
  if (!from || typeof from !== 'object') return null;
  const target = linkTarget(boxes, from, boardId);
  return target.gone ? null : target.name;
}

/** her Project, where the Page's Boards stand */
const drawerOf = (e: JournalEntry): string | null => (e.projectId ? getProject(e.projectId)?.drawerId ?? null : null);

export function StudioFeedback({ entry, onStep }: { entry: JournalEntry; onStep?: (open: boolean) => void }) {
  const noAi = useNoAi();
  const inProject = placeOfEntry(entry).kind === 'drawer';
  const [view, setView] = useState<View>({ s: 'idle' });
  const stepOpen = view.s !== 'idle' && view.s !== 'note';
  useEffect(() => { onStep?.(stepOpen); return () => onStep?.(false); }, [stepOpen, onStep]);
  const [ticks, setTicks] = useState<Set<string> | null>(null);   // null: a new visit, nothing chosen yet
  const [rowTicks, setRowTicks] = useState<Set<string>>(new Set());
  const [added, setAdded] = useState<Filed | null>(null);
  const [agreeAsked, setAgreeAsked] = useState(false);
  const [span, setSpan] = useState<{ from: string; to: string }>({ from: '', to: '' });
  const [, bump] = useState(0);
  const flight = useRef(0);
  // a Board of hers is another visit: nothing carries over
  useEffect(() => { setView({ s: 'idle' }); setTicks(null); setRowTicks(new Set()); setAdded(null); setSpan({ from: '', to: '' }); flight.current += 1; }, [entry.id]);
  useEffect(() => subscribe(() => bump((n) => n + 1)), []);
  // No AI came on: an answer in flight is dropped and the buttons go
  useEffect(() => { if (noAi) { flight.current += 1; setView({ s: 'idle' }); } }, [noAi]);

  const listed = useMemo(() => {
    if (!STUDIO_GATE || !inProject) return [] as Array<{ id: string; title: string; text: string; words: number }>;
    return pagesOfPlace(placeOfEntry(entry)).filter((p) => p.id !== entry.id).map((p) => {
      const raw = getJournalEntry(p.id)?.text ?? '';
      return { id: p.id, title: p.title, text: studioPlain(raw), words: wordCount(raw) };
    }).filter((p) => p.text.trim().length > 0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [entry.id, entry.projectId, view.s]);

  if (!STUDIO_GATE || !inProject || noAi) return null;

  const board = getJournalEntry(entry.id) ?? entry;
  const titleOf = (id: string): string => listed.find((p) => p.id === id)?.title ?? '';
  const chosen = ticks ?? new Set(startTicks(linkedPageIds(entry.id, new Set(listed.map((p) => p.id)))));

  // what the two Board askers would be sent, if anything here is theirs: Person Cards; Rule Cards, or else a stretch of her events
  const mine = liveBoxes(board.boxes);
  const linkName: LinkName = (v) => { const to = linkTarget(mine, v, entry.id); return to.gone ? null : to.name; };
  const people = QUESTIONS_ON ? personCards(mine, deskTerm, linkName) : [];
  const rules = QUESTIONS_ON ? ruleCards(mine, deskTerm, linkName) : [];
  const events = QUESTIONS_ON && rules.length === 0 ? eventCards(mine, deskTerm) : [];
  const from = events.some((e) => e.id === span.from) ? span.from : events[0]?.id ?? '', to = events.some((e) => e.id === span.to) ? span.to : events[events.length - 1]?.id ?? '';

  const toggle = (id: string) => { const n = new Set(chosen); if (n.has(id)) n.delete(id); else n.add(id); setTicks(n); };
  const openPick = (ask: Ask) => { setAdded(null); setView({ s: 'pick', ask }); };

  const press = async (ask: Ask) => {
    // File It and the askers are asked by the new words' number (their paragraphs name them); What's Missing? as before
    if (!(ask === 'missing' ? getTutorDisclosureSeen() : getNewDoorsAgreed())) { setAgreeAsked(true); return; }   // nothing is sent before "I Agree"
    const sent: StudioSentPage[] = listed.filter((p) => chosen.has(p.id)).map((p) => ({ id: p.id, title: p.title, text: p.text }));
    if (ask === 'who' || ask === 'reader') {
      // Who's Missing? sends her Person Cards and any Pages ticked; a reader is asked of Cards alone
      const cards = ask === 'who' ? people : rules.length ? rules : stretch(events, from, to);
      if (cards.length === 0) return;
      const mine = ++flight.current;
      setView({ s: 'busy', ask });
      const a = await apiQuestions(ask === 'who' ? 'who-missing' : 'reader-asks', ask === 'who' ? { cards, pages: sent } : { cards });
      if (mine !== flight.current) return;
      if (a.kind !== 'ok') { setView({ s: 'note', ask, text: a.kind === 'busy' ? COPY.limit : a.kind === 'off' ? COPY.off : COPY.tryLater }); return; }
      setView({ s: 'missing', ask, read: ask === 'who' ? sent.map((p) => p.title) : [], cards: cards.length, questions: a.questions });
      return;
    }
    if (sent.length === 0) return;
    const cards = ask === 'missing' ? cardsToSend(liveBoxes(board.boxes)) : null;
    const fit = fits(sent, cards);
    if (!fit.ok) { setView({ s: 'note', ask, text: fit.why === 'cards' ? COPY.tooManyCards : COPY.tooMany }); return; }
    const mine = ++flight.current;
    setView({ s: 'busy', ask });
    const read = sent.map((p) => p.title);
    if (ask === 'find') {
      const a = await apiStudioFind(sent);
      if (mine !== flight.current) return;
      if (a.kind !== 'ok') { setView({ s: 'note', ask, text: a.kind === 'busy' ? COPY.limit : a.kind === 'off' ? COPY.off : COPY.tryLater }); return; }
      const rels = sealRelations(a.relations, sent);
      const found: Filing = { places: sealRows(a.places, sent), people: sealRows(a.people, sent), events: sealEvents(a.events, sent) };
      // what has a Card already is not offered, and is counted (Fable, Dec 24)
      const drawer = drawerOf(entry), have = drawer ? filedAlready(drawer, deskTerm) : { cards: [], events: new Set<string>() };
      // the same name by the app's one rule (Fable, Dec 24, 3:16 pm); a name that is one word of a Card's is still offered, last, and its slip says whose Card there is
      const near: Record<string, string> = {};
      const sorted = (rows: StudioRow[]): StudioRow[] => {
        const fresh = rows.filter((r) => cardsNamed(r.name, have.cards).length === 0);
        for (const r of fresh) { const of = partOf(r.name, have.cards); if (of) near[r.name] = of; }
        return [...fresh.filter((r) => !near[r.name]), ...fresh.filter((r) => near[r.name])];
      };
      const fresh: Filing = { places: sorted(found.places), people: sorted(found.people), events: found.events.filter((e) => !have.events.has(eventKey(e))) };
      const had = found.places.length + found.people.length + found.events.length - fresh.places.length - fresh.people.length - fresh.events.length;
      setRowTicks(new Set());   // rows start unticked
      setView({ s: 'find', read, found: fresh, had, near, rels, titles: Object.fromEntries(sent.map((p) => [p.id, p.title])) });
    } else {
      const a = await apiStudioMissing(sent, cards ?? []);
      if (mine !== flight.current) return;
      if (a.kind !== 'ok') { setView({ s: 'note', ask, text: a.kind === 'busy' ? COPY.limit : a.kind === 'off' ? COPY.off : COPY.tryLater }); return; }
      setView({ s: 'missing', ask: 'missing', read, cards: (cards ?? []).length, questions: a.questions });
    }
  };

  /** the ticked of each group */
  const ticked = (f: Filing): Filing => ({ places: f.places.filter((r) => rowTicks.has(placeKey(r.name))), people: f.people.filter((r) => rowTicks.has(personKey(r.name))), events: f.events.filter((e) => rowTicks.has(eventKey(e))) });
  const addToBoard = () => {
    if (view.s !== 'find') return;
    const drawer = drawerOf(entry);
    if (!drawer) return;
    const rows = ticked(view.found), boxes = getJournalEntry(entry.id)?.boxes ?? [];
    const filed = fileCards({ drawerId: drawer, here: entry.id, rows, relations: view.rels, t: deskTerm, titleOf, drawn: drawnNow(boxes, titleOf(rows.places[0]?.pageId ?? '') || COPY.find) });
    if (!filed) return;
    setAdded(filed);
    setRowTicks(new Set());
    setView({ s: 'idle' });
  };
  const undo = () => {
    if (!added) return;
    added.undo();
    setAdded(null);
  };

  const buttons = (
    <div className="wz-studio-buttons" data-studio-buttons="">
      <button type="button" className="wz-studio-btn" data-studio-find="" onClick={() => openPick('find')}>{COPY.find}</button>
      <button type="button" className="wz-studio-btn" data-studio-missing="" onClick={() => openPick('missing')}>{COPY.missing}</button>
      {people.length > 0 && <button type="button" className="wz-studio-btn" data-studio-who="" onClick={() => openPick('who')}>{COPY.who}</button>}
      {(rules.length > 0 || events.length > 1) && <button type="button" className="wz-studio-btn" data-studio-reader="" onClick={() => openPick('reader')}>{COPY.reader}</button>}
    </div>
  );

  return (
    <div className="wz-studio" data-studio="" data-studio-view={view.s}>
      {view.s === 'idle' && (<>
        <div className="wz-studio-h">{COPY.heading}</div>
        {buttons}
        {added && (
          <div className="wz-studio-added" data-studio-added="">
            <span>{added.n} {added.n === 1 ? 'Card' : 'Cards'} added</span>
            <span aria-hidden="true"> · </span>
            <button type="button" className="wz-studio-link" data-studio-undo="" onClick={undo}>{COPY.undo}</button>
          </div>
        )}
        <TutorAgree asked={agreeAsked} />
      </>)}

      {view.s === 'pick' && (
        <div className="wz-studio-step" data-studio-step="pick">
          <div className="wz-studio-over">{COPY[view.ask]}</div>
          <div className="wz-studio-h">{view.ask !== 'reader' ? COPY.pick : rules.length ? COPY.rulesHere : COPY.stretch}</div>
          {view.ask === 'reader' && rules.length === 0 && (
            <div className="wz-studio-stretch">
              {([['from', from], ['to', to]] as const).map(([end, value]) => (
                <label key={end} className="wz-studio-line">{end === 'from' ? COPY.from : COPY.to} <select data-studio-stretch={end} value={value} onChange={(e) => setSpan({ from, to, [end]: e.target.value })}>
                  {events.map((x) => <option key={x.id} value={x.id}>{`${x.when} · ${x.title}`.slice(0, 80)}</option>)}
                </select></label>
              ))}
            </div>
          )}
          {view.ask === 'reader' ? null : listed.length === 0 ? <div className="wz-studio-line">{COPY.none}</div> : (
            <ul className="wz-studio-pages">
              {listed.map((p) => (
                <li key={p.id}>
                  <label className="wz-studio-page">
                    <input type="checkbox" checked={chosen.has(p.id)} onChange={() => toggle(p.id)} data-studio-page={p.id} />
                    <span className="wz-studio-page-name">{p.title}</span>
                    <span className="wz-studio-page-words">{p.words.toLocaleString('en-US')} {COPY.words}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <TutorAgree asked={agreeAsked} newDoor={view.ask !== 'missing'} />
          <div className="wz-studio-foot">
            <span className="wz-studio-line" data-studio-travels="">{view.ask === 'find' ? COPY.travels : view.ask === 'missing' ? COPY.travelsMissing : view.ask === 'who' ? COPY.travelsWho : rules.length ? COPY.travelsReader : COPY.travelsStretch}</span>
            <button type="button" className="wz-studio-btn" onClick={() => setView({ s: 'idle' })}>{COPY.cancel}</button>
            <button type="button" className="wz-studio-btn wz-studio-go" data-studio-go="" disabled={(view.ask === 'find' || view.ask === 'missing') && listed.every((p) => !chosen.has(p.id))} onClick={() => void press(view.ask)}>{view.ask === 'find' ? COPY.go : COPY.goMissing} <AiMark /></button>
          </div>
        </div>
      )}

      {view.s === 'busy' && <div className="wz-studio-step" data-studio-step="busy"><div className="wz-studio-line" role="status">{COPY.busy}</div></div>}

      {view.s === 'note' && (
        <div className="wz-studio-step" data-studio-step="note">
          <div className="wz-studio-line" role="status">{view.text}</div>
          <div className="wz-studio-foot"><button type="button" className="wz-studio-btn" onClick={() => setView({ s: 'idle' })}>{COPY.back}</button></div>
        </div>
      )}

      {view.s === 'find' && (() => {
        const f = view.found, dis = disagreements(view.rels), stuck = new Set(dis.flatMap((d) => [d.a, d.b]));
        const waitNames = f.places.filter((r) => stuck.has(r.name)).map((r) => r.name);
        const picked = ticked(f), nTick = picked.places.length + picked.people.length + picked.events.length;
        const total = f.places.length + f.people.length + f.events.length;
        const row = (key: string, label: string, sentence: string, pageId: string) => (
          <li key={key} className="wz-studio-row">
            <input type="checkbox" aria-label={label} checked={rowTicks.has(key)} data-studio-row={label} onChange={() => { const n = new Set(rowTicks); if (n.has(key)) n.delete(key); else n.add(key); setRowTicks(n); }} />
            <div className="wz-studio-slip" data-slip="">
              <div className="wz-studio-slip-head"><span className="wz-studio-slip-name">{label}</span><span className="wz-studio-slip-from">{view.titles[pageId]}</span></div>
              <div className="wz-studio-slip-text">{sentence}</div>
              {view.near[label] && <div className="wz-studio-slip-from" data-studio-near="">{COPY.hasCard.replace('{name}', view.near[label])}</div>}
            </div>
          </li>
        );
        const group = (id: string, head: string, items: JSX.Element[]) => (items.length ? (
          <div data-studio-group={id}><div className="wz-studio-h">{head}</div><ul className="wz-studio-rows">{items}</ul></div>
        ) : null);
        return (
          <div className="wz-studio-step" data-studio-step="find">
            <button type="button" className="wz-studio-over wz-studio-back" onClick={() => setView({ s: 'idle' })}>{COPY.find}</button>
            <div className="wz-studio-line"><strong>{total} to file.</strong>{view.had > 0 && <span data-studio-had="">{` ${view.had === 1 ? COPY.hadOne : COPY.hadMany.replace('{n}', String(view.had))}`}</span>} Read: {view.read.join(' · ')}</div>
            {dis.map((d) => (
              <div key={`${d.a}|${d.b}`} className="wz-studio-asked" data-studio-asked="">
                <span className="wz-studio-tag">{COPY.asked}</span>
                <div className="wz-studio-asked-line">{disagreementLine(d, (id) => view.titles[id] ?? '')}</div>
                <div className="wz-studio-sides">
                  {d.says.map((x) => (
                    <div key={`${x.pageId}|${x.sentence}`} className="wz-studio-slip"><div className="wz-studio-slip-from">{view.titles[x.pageId]}</div>{x.sentence}</div>
                  ))}
                </div>
              </div>
            ))}
            {total === 0 && <div className="wz-studio-line">{COPY.nothingFound}</div>}
            {group('places', COPY.groupPlaces, f.places.map((r) => row(placeKey(r.name), r.name, r.sentence, r.pageId)))}
            {group('people', COPY.groupPeople, f.people.map((r) => row(personKey(r.name), r.name, r.sentence, r.pageId)))}
            {group('timeline', COPY.groupTimeline, f.events.map((e) => row(eventKey(e), e.when, e.sentence, e.pageId)))}
            <div className="wz-studio-foot">
              <span className="wz-studio-line">{waitNames.length > 0 ? `${waitNames.join(', ')} waits in ${COPY.waiting} until your Pages agree.` : COPY.perFiled}</span>
              <button type="button" className="wz-studio-btn wz-studio-go" data-studio-add="" disabled={nTick === 0} onClick={addToBoard}>{COPY.addCards} · {nTick}</button>
            </div>
          </div>
        );
      })()}

      {view.s === 'missing' && (
        <div className="wz-studio-step" data-studio-step="missing">
          <button type="button" className="wz-studio-over wz-studio-back" onClick={() => setView({ s: 'idle' })}>{COPY[view.ask]}</button>
          <div className="wz-studio-line">{view.questions.length > 0 && <strong>{view.questions.length} {view.questions.length === 1 ? 'question' : 'questions'}. </strong>}Read: this Board's {view.cards} {view.cards === 1 ? 'Card' : 'Cards'}{view.read.length ? ` · ${view.read.join(' · ')}` : ''}</div>
          {view.questions.length === 0 && <div className="wz-studio-line" data-studio-empty="" role="status">{view.ask === 'missing' ? COPY.noQuestions : COPY.noneAsked}</div>}
          <ul className="wz-studio-questions">
            {view.questions.map((q) => (
              <li key={q} className="wz-studio-q" data-studio-question=""><span className="wz-studio-tag">{COPY.asked}</span><span className="wz-studio-q-text">{q}</span></li>
            ))}
          </ul>
          <div className="wz-studio-foot">
            <span className="wz-studio-line">{view.questions.length > 0 ? COPY.notKept : ''}</span>
            <button type="button" className="wz-studio-btn" data-studio-again="" onClick={() => openPick(view.ask)}>{COPY.again}</button>
          </div>
        </div>
      )}
    </div>
  );
}

/** ON AN OPENED PLACE CARD (Fable, Dec 14, 3:39 pm, b and d): its kind, the Page its sentence came from and, while it waits, Where, which she can clear by hand. The Card's full field editor is behind ?plans=1 (reorg/CardFields.tsx); these rows are Studio's own and stand only on a Card of the kind Place. null for any other Card. */
export function placeFacts(boardId: string, boxes: import('../../types').Box[], card: import('../../types').Box, apply: (change: (boxes: import('../../types').Box[]) => import('../../types').Box[]) => void) {
  if (!STUDIO_GATE || card.kind !== 'text' || card.cardKind !== STUDIO_KIND_ID) return null;
  const from = card.fields?.[STUDIO_FIELD_ID];
  const where = card.fields?.[STUDIO_WHERE_ID];
  return (
    <dl className="wz-studio-facts" data-studio-facts="">
      <div data-studio-fact=""><dt>{COPY.kind}</dt><dd><span data-studio-value="">{STUDIO_KIND_NAME}</span></dd></div>
      {from && typeof from === 'object' && <div data-studio-fact=""><dt>{STUDIO_FIELD_NAME}</dt><dd><span data-studio-value="">{linkTarget(boxes, from, boardId).name}</span></dd></div>}
      {typeof where === 'string' && where !== '' && (
        <div data-studio-fact="">
          <dt>{STUDIO_WHERE_NAME}</dt>
          <dd>
            <span data-studio-value="">{where}</span>
            <button type="button" className="wz-studio-fact-clear" data-studio-where-clear="" aria-label={COPY.clearWhere} title={COPY.clearWhere} onClick={() => apply((prev) => withCardValue(prev, card.id, STUDIO_WHERE_ID, null))}>×</button>
          </dd>
        </div>
      )}
    </dl>
  );
}

/** THE NORTH MARK (STUDIO's frame 5): "N" with a small arrow at the top of the Board, the app's own, only while the Board holds a placed Place Card. Drawn from the Cards; nothing is saved, and it takes no pointer. */
export function NorthMark({ boxes, pageWidthPx }: { boxes: ReadonlyArray<import('../../types').Box>; pageWidthPx: number }) {
  if (!STUDIO_GATE || pageWidthPx <= 0 || !holdsPlaced(boxes)) return null;
  return (
    <div className="wz-studio-north" data-studio-north="" role="img" aria-label={COPY.north} style={{ left: pageWidthPx / 2 }}>
      <span aria-hidden="true">N</span>
      <svg aria-hidden="true" width="9" height="8" viewBox="0 0 9 8"><path d="M4.5 0 9 8H0Z" fill="currentColor" /></svg>
    </div>
  );
}

/** NOT PLACED YET (STUDIO's frame 5): the band drawn across the Board under the Cards that wait. Drawn from the Board's own Cards (those carrying "Where: Not placed yet"); it keeps nothing. With No AI on it STAYS while it holds Cards (Fable, 12:28 am, point 8): it asks nothing of the AI. */
export function NotPlacedBand({ boxes, pageWidthPx }: { boxes: ReadonlyArray<import('../../types').Box>; pageWidthPx: number }) {
  if (!STUDIO_GATE) return null;
  const held = waitingCards(boxes);
  if (held.length === 0 || pageWidthPx <= 0) return null;
  const top = Math.min(...held.map((b) => roomOf(b).y)) - 0.04;
  return (
    <div className="wz-studio-band" data-studio-band="" data-count={held.length} style={{ position: 'absolute', left: 0, right: 0, top: Math.max(0, top) * pageWidthPx, zIndex: 0, pointerEvents: 'none' }}>
      <span className="wz-studio-band-label">{COPY.waiting} · {held.length}</span>
    </div>
  );
}
