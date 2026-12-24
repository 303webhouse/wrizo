// A STORY'S NAMES (PRESETS-B; Fable, Dec 23, today-dec23.md). The Front menu's middle place on a story Page, in the look of a script's (./ScriptNamesTab.tsx): Characters and Locations from her People and Places
// Cards (store/storyNames.ts), each with the Sections she is mentioned in and how many mentions; a name with no Card is not guessed at. A press goes to the next mention from her caret, on into the later
// Sections and round; the Card mark opens her Card. COUNTED when the tab opens, when she moves to another Section and two seconds after she stops: never on a key, never while the menu is shut.
import { memo, useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { getCaretOffset, rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { useDeskLexicon } from '../store/deskLexicon';
import { editorPlainText } from '../store/lineRows';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { bibleBoards, takeFirstName } from '../store/storyBibleStore';
import { nextMention, storyNames, type StoryNames, type StoryPlace, type StoryRow } from '../store/storyNames';
import { OfferButton, TakenLine, type TakenName } from './FirstNameOffer';
import { summonSaid } from './whereSaidState';
import { readNotes } from './footnotes';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { startBoardTrip } from './split/fullTrip';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const AFTER_MS = 2000;
const LOOK_FRAMES = 90;

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2.5 8h10M9 4.5L12.5 8 9 11.5" /></svg>);
const Card = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

export const StoryNamesTab = memo(function StoryNamesTab({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [counted, setCounted] = useState<{ view: StoryNames; ms: number; n: number } | null>(null);
  const times = useRef(0);
  const last = useRef<{ section: string; at: number } | null>(null);   // where the last press took her, for a page with no caret to read
  const [taken, setTaken] = useState<TakenName | null>(null);
  useEffect(() => { if (!open) setTaken(null); }, [open]);
  const untitled = t('reorgUntitled');   // a word, not `t`: `t` is new at every draw, and a count that hung on it counted again at every draw
  const boards = useCallback((sections: readonly { id: string }[]) => bibleBoards(entryId, untitled, sections.map((s) => s.id)), [entryId, untitled]);
  const count = useCallback(() => {
    const from = performance.now();
    const sections = storySections(entryId);
    const view = storyNames(boards(sections), sections);
    times.current += 1;
    setCounted({ view, ms: Math.round((performance.now() - from) * 10) / 10, n: times.current });
  }, [entryId, boards]);
  useEffect(() => {
    if (!open) return undefined;
    count();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(count, AFTER_MS); };
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, count]);

  const go = (row: StoryRow) => {
    const editor = document.querySelector<HTMLElement>('.forward-only-editor');
    // looked for again in the words as they stand, so the place is the one on the screen
    const sections = storySections(entryId);
    const view = storyNames(boards(sections), sections);
    const fresh = [...view.characters, ...view.locations].find((r) => r.board === row.board && r.card === row.card);
    if (!fresh) return;
    const caret = editor ? getCaretOffset(editor) : null;
    const here = { section: entryId, at: caret ?? (last.current?.section === entryId ? last.current.at : 0) };
    const place = nextMention(fresh.places, sections.map((s) => s.id), here);
    if (!place) return;
    last.current = { section: place.section, at: place.end };
    if (place.section === entryId) { if (editor) land(editor, place); return; }
    const to = getJournalEntry(place.section);
    if (!to) return;
    const before = sections.find((s) => s.id === place.section)?.text.slice(0, place.end) ?? '';
    flushNow();
    movingToSection(to.id);   // her own move between Sections: the menu stays open on Names (./menuCarry.ts)
    navigate(routeForEntry(to));
    landWhenShown(place, before);
  };

  // her Card, on its Board: the Board's own Back brings her here again
  const openCard = (row: StoryRow) => {
    const board = getJournalEntry(row.board);
    if (!board) return;
    flushNow();
    startBoardTrip(entryId, row.board, null, false);
    navigate(routeForEntry(board), { state: { openCardId: row.card } });
  };

  // the offer's press: the word goes into her Card's Also Called, and the count takes it at once
  const take = (row: StoryRow, word: string) => {
    const undo = takeFirstName(row.board, row.card, word, t);
    if (!undo) return;
    setTaken({ word, name: row.name, undo });
    count();
  };
  const says = (word: string, n: number) => (n === 1 ? t('storyNamesOfferOne') : t('storyNamesOffer')).replace('{word}', () => word).replace('{n}', String(n));

  if (!counted) return <div className="wz-names" data-story-names="" data-counts={0} />;
  const { view } = counted;

  const group = (head: 'characters' | 'locations', title: string, rows: StoryRow[]) => {
    if (rows.length === 0) return null;
    return (
      <section className="wz-names-group" data-names-head={head} data-speeches="true">
        <div className="wz-names-head">
          <span className="wz-names-title" data-names-title="">{title} <span data-names-count="">{rows.length}</span></span>
          <span className="wz-names-col wz-names-scenes-col" data-names-col="">{t('storyNamesSectionsCol')}</span>
          <span className="wz-names-col wz-names-speeches-col" data-names-col="">{t('storyNamesMentionsCol')}</span>
        </div>
        <ul className="wz-names-list">
          {rows.map((row) => (
            <li key={`${row.board} ${row.card}`} className="wz-name-row" data-name-row={row.name} data-quiet={row.mentions === 0 ? '' : undefined} data-offer-row={row.offer ? '' : undefined}>
              <button type="button" className="wz-name" data-name="" onMouseDown={holdFocus} onClick={() => (row.mentions ? go(row) : openCard(row))}>{row.name}</button>
              <span className="wz-name-marks">
                {row.mentions > 0 && <button type="button" className="wz-name-mark" data-mark="next" aria-label={t('scriptNextPlace')} title={t('scriptNextPlace')} onMouseDown={holdFocus} onClick={() => go(row)}><Arrow /></button>}
                <button type="button" className="wz-name-mark" data-mark="card" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => openCard(row)}><Card /></button>
              </span>
              <span className="wz-name-num wz-name-scenes" data-name-sections="">{row.sections}</span>
              <span className="wz-name-num wz-name-speeches" data-name-mentions="">{row.offer && <OfferButton label={`+${row.offer.n}`} says={says(row.offer.word, row.offer.n)} onTake={() => take(row, (row.offer as { word: string }).word)} />}{row.mentions ? <button type="button" className="wz-name-said" data-said-mentions="" aria-label={t('whereSaid')} title={t('whereSaid')} onMouseDown={holdFocus} onClick={() => summonSaid({ board: row.board, card: row.card })}>{row.mentions}</button> : row.mentions}</span>
            </li>
          ))}
        </ul>
      </section>
    );
  };

  const none = view.characters.length === 0 && view.locations.length === 0;
  return (
    <div className="wz-names" data-story-names="" data-counts={counted.n} data-ms={counted.ms}>
      {none ? <p className="wz-names-empty" data-names-empty="">{t('storyNamesEmpty')}</p> : (<>
        {group('characters', t('scriptCharacters'), view.characters)}
        {group('locations', t('scriptLocations'), view.locations)}
      </>)}
      {taken && <TakenLine line={t('storyNamesTaken').replace('{word}', () => taken.word).replace('{name}', () => taken.name)} undoWord={t('storyNamesUndo')} onUndo={() => { taken.undo(); setTaken(null); count(); }} />}
    </div>
  );
});

// The helpers stand at the foot (function declarations are hoisted): the hooks-order scanner on a Windows checkout reads a `return` above a component as an early return.
/** The story's Sections as her Page has them, each with its words (the footnotes' own lines are not its words here). The open Section's words are the screen's: the Page saves them on its own clock, and a count on the same two seconds could read the words from before. */
function storySections(entryId: string): { id: string; text: string }[] {
  const entry = getJournalEntry(entryId);
  if (!entry) return [];
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  const shown = editor ? editorPlainText(editor) : '';
  return partsOfDoc(entry).parts.filter((p) => p.kind === 'text').map((p) => ({ id: p.id, text: readNotes((p.id === entryId && shown) || (getJournalEntry(p.id)?.text ?? '')).body }));
}

/** The words at a place, on the screen: her caret just after them (never selecting, so typing can't replace them), brought into view and lit in Search's own mark for a moment (the Footnotes fold's way). */
function land(editor: HTMLElement, place: StoryPlace): void {
  editor.focus({ preventScroll: true });
  setCaretOffset(editor, place.end, { preventScroll: true });
  const range = rangeFromPlainOffsets(editor, place.at, place.end);
  if (!range) return;
  range.startContainer.parentElement?.scrollIntoView({ block: 'nearest' });
  const lit = (CSS as unknown as { highlights?: Map<string, unknown> }).highlights, Lit = (window as unknown as { Highlight?: new (r: Range) => unknown }).Highlight;
  if (!lit || !Lit) return;
  const CUR = 'wz-search-cur', mine = new Lit(range), was = lit.get(CUR);
  lit.set(CUR, mine);
  window.setTimeout(() => { if (lit.get(CUR) !== mine) return; if (was) lit.set(CUR, was); else lit.delete(CUR); }, 2200);
}

/** A place in another Section: once that Section is the one on the screen (its words up to the place), and its own mount has settled her caret. */
function landWhenShown(place: StoryPlace, before: string): void {
  let frames = 0;
  const look = () => {
    const editor = document.querySelector<HTMLElement>('.forward-only-editor');
    if (!editor || !window.location.hash.includes(place.section) || !editorPlainText(editor).startsWith(before)) { if (++frames < LOOK_FRAMES) requestAnimationFrame(look); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => land(editor, place)));
  };
  requestAnimationFrame(look);
}
