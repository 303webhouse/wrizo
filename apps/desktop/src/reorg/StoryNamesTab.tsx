// A STORY'S NAMES (PRESETS-B; Fable, Dec 23, today-dec23.md; drawn as faces by MOBILE-B, Dec 25, the build brief's piece C: ./names/CastView.tsx). The Front menu's middle place on a story Page: Characters and
// Places from her People and Places Cards (store/storyNames.ts); a name with no Card is not guessed at. Whoever is in this Section stands at the top with how many of its lines name them. A press on a person opens
// their page beside hers; the count opens every line that names them; the arrow mark goes to the next mention from her caret, on into the later Sections and round; the Card mark opens her Card.
// COUNTED when the tab opens, when she moves to another Section and two seconds after she stops: never on a key, never while the menu is shut.
import { memo, useCallback, useEffect, useRef, useState, type ClipboardEvent, type DragEvent, type MouseEvent } from 'react';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../store/voiceWall';
import { useNavigate } from 'react-router-dom';
import { getCaretOffset, rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { useDeskLexicon } from '../store/deskLexicon';
import { editorPlainText } from '../store/lineRows';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { addBibleCard, bibleBoards, takeFirstName } from '../store/storyBibleStore';
import { nextMention, storyNames, type StoryNames, type StoryPlace, type StoryRow } from '../store/storyNames';
import { OfferButton, TakenLine, type TakenName } from './FirstNameOffer';
import { summonSaid } from './whereSaidState';
import { saidKept, saidPicture } from './whereSaidRead';
import { CastView, type CastFace } from './names/CastView';
import { useTheme } from '../store/theme';
import { fromCharacter, screenOn } from './character/door';
import { openSplit, besideFits, splitBlocked } from './split/splitStore';
import { renameInStory, type StoryRenamed } from './names/storyRename';
import { readNotes } from './footnotes';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { startBoardTrip } from './split/fullTrip';
import { lightPressed } from './search/searchLight';

const holdFocus = (e: MouseEvent) => e.preventDefault();
// the paste wall stands in the new name's box as it does in a Card's words: only her own ink goes in
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };
const AFTER_MS = 2000;
const LOOK_FRAMES = 90;

const Arrow = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2.5 8h10M9 4.5L12.5 8 9 11.5" /></svg>);
const Card = () => (<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M2 3.5h12v9H2zM4.5 6.5h7M4.5 9.5h4.5" /></svg>);

export const StoryNamesTab = memo(function StoryNamesTab({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [counted, setCounted] = useState<{ view: StoryNames; sections: { id: string; text: string }[]; boards: ReturnType<typeof bibleBoards>; ms: number; n: number } | null>(null);
  const theme = useTheme();
  const times = useRef(0);
  const last = useRef<{ section: string; at: number } | null>(null);   // where the last press took her, for a page with no caret to read
  const [taken, setTaken] = useState<TakenName | null>(null);
  const [renaming, setRenaming] = useState<StoryRow | null>(null);
  const [draft, setDraft] = useState('');
  const [renamed, setRenamed] = useState<StoryRenamed | null>(null);
  const [said, setSaidLine] = useState('');
  useEffect(() => { if (!open) { setTaken(null); setRenaming(null); setRenamed(null); setSaidLine(''); } }, [open]);
  const untitled = t('reorgUntitled');   // a word, not `t`: `t` is new at every draw, and a count that hung on it counted again at every draw
  const boards = useCallback((sections: readonly { id: string }[]) => bibleBoards(entryId, untitled, sections.map((s) => s.id)), [entryId, untitled]);
  const count = useCallback(() => {
    const from = performance.now();
    const sections = storySections(entryId);
    const hers = boards(sections);
    const view = storyNames(hers, sections);
    times.current += 1;
    setCounted({ view, sections, boards: hers, ms: Math.round((performance.now() - from) * 10) / 10, n: times.current });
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

  // their page beside hers: her Page stays where it is. Where a look has no such page, their Card opens as before
  const beside = (row: StoryRow, kind: 'person' | 'place') => {
    if (!screenOn(kind, theme) || splitBlocked(undefined) || !besideFits()) { openCard(row); return; }
    flushNow();
    openSplit(entryId, { entryId: fromCharacter(row.board, row.card) });
  };
  // Rename Everywhere on a story (./names/storyRename.ts): the words and their Card, one Undo
  const rename = () => {
    const done = renaming && renameInStory(storySections(entryId).map((s) => s.id), renaming.board, renaming.card, renaming.name, draft);
    if (!done) return;
    setRenamed(done); setRenaming(null); setDraft(''); setSaidLine('');
    count();
    toTop();   // she pressed at the foot: what was done, and its Undo, stand at the top
  };
  const undoRename = () => {
    if (!renamed) return;
    const left = renamed.undo();
    setSaidLine(left ? t('scriptRenameUndoLeft').replace('{n}', String(left)) : t('scriptRenameUndone'));
    setRenamed(null);
    count();
  };
  const add = (name: string) => { if (addBibleCard(entryId, 'person', name, t)) count(); };
  // the menu's own scrollers go to their top; the Page is not touched
  const toTop = () => requestAnimationFrame(() => { for (let n = document.querySelector<HTMLElement>('[data-story-names]'); n && !n.classList.contains('wz-sliver'); n = n.parentElement) n.scrollTop = 0; });

  if (!counted) return <div className="wz-names wz-cast" data-story-names="" data-counts={0} />;
  const { view, sections } = counted;
  const here = sections.find((x) => x.id === entryId)?.text ?? '';
  const linesHere = (row: StoryRow) => new Set(row.places.filter((p) => p.section === entryId).map((p) => here.slice(0, p.at).split('\n').length)).size;

  // her row's right-click. Each act waits a tick: the menu gives the focus back as it shuts, and the act takes it after
  const after = (act: () => void) => () => { window.setTimeout(act, 0); };
  const rowMenu = (row: StoryRow) => () => [
    row.mentions ? { label: t('scriptNextPlace'), onSelect: after(() => go(row)), group_: 'open' as const, icon: 'move' as const } : null,
    { label: t('scriptHerCard'), onSelect: after(() => openCard(row)), group_: 'open' as const, icon: 'card' as const },
    row.mentions ? { label: t('whereSaid'), onSelect: after(() => summonSaid({ board: row.board, card: row.card })), group_: 'open' as const, icon: 'find' as const } : null,
    { label: t('scriptRename'), onSelect: after(() => { setRenaming(row); setDraft(''); setRenamed(null); setSaidLine(''); }), group_: 'change' as const, icon: 'edit' as const },
  ];
  const face = (row: StoryRow, kind: 'person' | 'place'): CastFace => ({
    menu: rowMenu(row),
    key: `${row.board} ${row.card}`, of: row.board, name: row.name, here: linesHere(row), count: row.mentions,
    picture: saidPicture(counted.boards, row.board, row.card), kept: saidKept(counted.boards, row.board, row.card),
    onPress: () => beside(row, kind),
    onCount: row.mentions ? () => summonSaid({ board: row.board, card: row.card }) : undefined,
    marks: <>
      {row.mentions > 0 && <button type="button" className="wz-name-mark" data-mark="next" aria-label={t('scriptNextPlace')} title={t('scriptNextPlace')} onMouseDown={holdFocus} onClick={() => go(row)}><Arrow /></button>}
      <button type="button" className="wz-name-mark" data-mark="card" aria-label={t('scriptHerCard')} title={t('scriptHerCard')} onMouseDown={holdFocus} onClick={() => openCard(row)}><Card /></button>
    </>,
    extra: row.offer ? <OfferButton label={`+${row.offer.n}`} says={says(row.offer.word, row.offer.n)} onTake={() => take(row, (row.offer as { word: string }).word)} /> : undefined,
  });
  const people = view.characters.map((r) => face(r, 'person')), places = view.locations.map((r) => face(r, 'place'));
  return (
    <div className="wz-names wz-cast" data-story-names="" data-counts={counted.n} data-ms={counted.ms}>
      {renamed && (
        <div className="wz-rn-done" data-renamed="">
          <p>
            <b>{t('scriptRenameDone').replace('{old}', () => renamed.from).replace('{new}', () => renamed.to)}</b>
            <span>{(renamed.places === 1 ? t('castRenamePlaceOne') : t('castRenamePlaces')).replace('{n}', String(renamed.places))}</span>
          </p>
          <button type="button" data-rename-undo="" onClick={undoRename}>{t('scriptRenameUndo')}</button>
        </div>
      )}
      {said && <p className="wz-rn-said" role="status" data-rename-said="">{said}</p>}
      <CastView people={people} places={places} elsewhere={t('castElsewhere')} onAdd={add}
        renames={[...view.characters, ...view.locations].map((r) => ({ key: `${r.board} ${r.card}`, name: r.name, onPress: () => { setRenaming(r); setDraft(''); setRenamed(null); setSaidLine(''); } }))}
        renameBox={renaming && <input data-curls="" className="wz-cast-input" data-cast-newname="" autoFocus aria-label={t('scriptRenameNew')} placeholder={`${renaming.name}: ${t('scriptRenameNew')}`} value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} onPaste={wall} onDrop={wall}
          onKeyDown={(e) => { if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); rename(); } if (e.key === 'Escape') { e.stopPropagation(); setRenaming(null); } }} />} />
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
  lightPressed(range);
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
