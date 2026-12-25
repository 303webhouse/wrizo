import { memo, useCallback, useEffect, useState, type ClipboardEvent, type DragEvent, type KeyboardEvent, type MouseEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { storyBible, type BibleRow, type StoryBible as Bible } from '../store/storyBible';
import { nameKey } from '../store/cardNames';
import { addBibleCard, bibleBoards, bibleNames, bibleProjectTitle, takeFirstName } from '../store/storyBibleStore';
import { useFileUrl } from '../store/useFileUrl';
import { KeptFigure } from './KeptFigure';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../store/voiceWall';
import { OfferButton, TakenLine, type TakenName } from './FirstNameOffer';
import { openScriptPlace } from './search/openScript';
import { startBoardTrip } from './split/fullTrip';

// STORY BIBLE (PRESETS-B; Fable, Dec 22; place-card-brief-dec22.md section 4; the Wrizors' picture menus-r2-03): a script's second Back tab. Her real Cards, listed by kind, with this script's scene
// counts; her Notes, Boards and Sources stand under it as the Notes tab has them. A press opens the Card on its Board. Nothing is kept and no AI is asked. Counted when the tab opens and two seconds
// after she stops typing: never on a key.

const AFTER_MS = 2000;
const holdFocus = (e: MouseEvent) => e.preventDefault();
// the paste wall stands in the name's box as it does in a Card's words: only her own ink goes in
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };

export const StoryBible = memo(function StoryBible({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [data, setData] = useState<{ bible: Bible; project: string | null; n: number } | null>(null);
  const [adding, setAdding] = useState<'person' | 'place' | null>(null);
  const [draft, setDraft] = useState('');
  const [said, setSaid] = useState('');
  const [houses, setHouses] = useState(false);
  const [more, setMore] = useState(false);
  const [taken, setTaken] = useState<TakenName | null>(null);
  useEffect(() => { if (!open) setTaken(null); }, [open]);
  const untitled = t('reorgUntitled');
  const count = useCallback(() => {
    setData((was) => ({ bible: storyBible(bibleBoards(entryId, untitled), bibleNames(entryId)), project: bibleProjectTitle(entryId), n: (was?.n ?? 0) + 1 }));
  }, [entryId, untitled]);
  useEffect(() => {
    if (!open) return undefined;
    count();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(count, AFTER_MS); };
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, count]);

  if (!data) return <div className="wz-sb" data-story-bible="" data-counts={0} />;
  const { bible } = data;
  // a row with an offer comes up into Characters: an offer folded away under More is one she never sees
  const characters = [...bible.characters, ...bible.otherCharacters.filter((r) => r.offer)];
  const others = bible.otherCharacters.filter((r) => !r.offer);
  const take = (row: BibleRow, word: string) => {
    const undo = takeFirstName(row.board, row.card, word, t);
    if (!undo) return;
    setTaken({ word, name: row.name, undo });
    count();
  };
  const says = (word: string, n: number) => (n === 1 ? t('storyBibleOfferOne') : t('storyBibleOffer')).replace('{word}', () => word).replace('{n}', String(n));

  const openCard = (row: BibleRow) => {
    const board = getJournalEntry(row.board);
    if (!board) return;
    flushNow();
    startBoardTrip(entryId, row.board, openScriptPlace(entryId), false);
    navigate(routeForEntry(board), { state: { openCardId: row.card } });
  };
  const add = () => {
    const made = adding ? addBibleCard(entryId, adding, draft, t) : null;
    if (!made) return;
    setSaid(t(made.made ? 'storyBibleAddedNew' : 'storyBibleAdded').replace('{board}', () => made.boardName));
    setAdding(null);
    setDraft('');
    count();
  };
  // THE NAMES ALREADY IN THE SCRIPT (piece C; MOBILE-B, Dec 25): a name with no Card stands here with a +, and the press makes the Card. Nothing is made until she presses
  const carded = new Set([...bible.characters, ...bible.otherCharacters, ...bible.locations, ...bible.otherLocations, ...bible.houses].flatMap((r) => [r.name, ...r.as, ...(r.offer ? [r.offer.cue] : [])]).map(nameKey));
  const inScript = bibleNames(entryId);
  const waiting = (kind: 'person' | 'place') => [...new Set((kind === 'person' ? inScript.characters : inScript.locations).map((n) => n.name))].filter((n) => !carded.has(nameKey(n)));
  const make = (kind: 'person' | 'place', name: string) => {
    const made = addBibleCard(entryId, kind, asName(name), t);
    if (!made) return;
    setSaid(t(made.made ? 'storyBibleAddedNew' : 'storyBibleAdded').replace('{board}', () => made.boardName));
    count();
  };
  // Enter adds (not while an input method is still composing her word); Escape puts the box away without shutting the menu
  const boxKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' && !e.nativeEvent.isComposing) { e.preventDefault(); add(); }
    if (e.key === 'Escape') { e.stopPropagation(); setAdding(null); setDraft(''); }
  };

  const list = (rows: BibleRow[]) => (
    <ul className="wz-sb-list">
      {rows.map((row) => (
        <li key={`${row.board} ${row.card}`} data-sb-row={row.name}>
          <button type="button" className="wz-sb-card" onMouseDown={holdFocus} onClick={() => openCard(row)}>
            <Face row={row} />
            <span className="wz-sb-main">
              <span className="wz-sb-line"><span className="wz-sb-name">{row.name}</span>{[...new Set(row.as)].map((a) => <span key={a} className="wz-sb-as">{a}</span>)}{row.twin && <span className="wz-sb-board">{row.boardName}</span>}</span>
              {row.words && <span className="wz-sb-words">{row.words}</span>}
            </span>
            {!!row.scenes && <span className="wz-sb-scenes">{row.scenes === 1 ? t('storyBibleScene') : t('storyBibleScenes').replace('{n}', String(row.scenes))}</span>}
          </button>
          {row.offer && <OfferButton label={`+ ${row.offer.cue}`} says={says(row.offer.word, row.offer.n)} onTake={() => take(row, (row.offer as { word: string }).word)} />}
        </li>
      ))}
    </ul>
  );
  const group = (kind: 'person' | 'place', title: string, rows: BibleRow[], rest: BibleRow[], addWord: string, none: string) => (
    <section className="wz-sb-group" data-sb-head={kind}>
      <div className="wz-sb-head">
        <span>{title} <span data-sb-count="">{rows.length}</span></span>
        <button type="button" className="wz-sb-add" data-sb-add={kind} aria-label={addWord} title={addWord} onMouseDown={holdFocus} onClick={() => { setSaid(''); setDraft(''); setAdding(adding === kind ? null : kind); }}>+</button>
      </div>
      {adding === kind && (
        <div className="wz-sb-form">
          <input className="wz-sb-input" autoFocus aria-label={addWord} placeholder={t('storyBibleName')} value={draft} maxLength={60} onChange={(e) => setDraft(e.target.value)} onKeyDown={boxKey} onPaste={wall} onDrop={wall} />
        </div>
      )}
      {rows.length > 0 ? list(rows) : rest.length === 0 && waiting(kind).length === 0 && <p className="wz-sb-empty" data-sb-empty="">{none}</p>}
      {waiting(kind).length > 0 && (
        <ul className="wz-sb-list wz-sb-waiting">
          {waiting(kind).map((n) => (
            <li key={n} data-sb-waiting={n}>
              <span className="wz-sb-card"><span className="wz-sb-main"><span className="wz-sb-line"><span className="wz-sb-name">{asName(n)}</span></span></span></span>
              <button type="button" className="wz-sb-add" data-sb-make={n} aria-label={`${addWord}: ${asName(n)}`} title={addWord} onMouseDown={holdFocus} onClick={() => make(kind, n)}>+</button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
  const fold = (name: 'houses' | 'more', title: string, open_: boolean, set: (v: boolean) => void, rows: BibleRow[], counted: boolean) => rows.length > 0 && (
    <section className="wz-sb-group" data-sb-fold={name}>
      <button type="button" className="wz-sb-head wz-sb-fold" aria-expanded={open_} onMouseDown={holdFocus} onClick={() => set(!open_)}>
        <span>{title}{counted && <> <span data-sb-count="">{rows.length}</span></>}</span><span aria-hidden="true">{open_ ? '▾' : '▸'}</span>
      </button>
      {open_ && list(rows)}
    </section>
  );

  return (
    <div className="wz-sb" data-story-bible="" data-counts={data.n}>
      {said && <p className="wz-sb-said" data-sb-said="" role="status">{said}</p>}
      {group('person', t('scriptCharacters'), characters, others, t('storyBibleAddPerson'), t('storyBibleNoPeople'))}
      {taken && <TakenLine line={t('storyNamesTaken').replace('{word}', () => taken.word).replace('{name}', () => taken.name)} undoWord={t('storyNamesUndo')} onUndo={() => { taken.undo(); setTaken(null); count(); }} />}
      {group('place', t('scriptLocations'), bible.locations, bible.otherLocations, t('storyBibleAddPlace'), t('storyBibleNoPlaces'))}
      {fold('houses', t('chartHouses'), houses, setHouses, bible.houses, true)}
      {fold('more', data.project ? t('storyBibleMore').replace('{project}', () => data.project as string) : t('storyBibleMoreLoose'), more, setMore, [...others, ...bible.otherLocations], false)}
    </div>
  );
});

// a cue is written in capitals; her Card is not
function asName(n: string): string { return n === n.toLocaleUpperCase() ? n.toLocaleLowerCase().replace(/(^|[\s-])(\p{L})/gu, (_m, a: string, b: string) => a + b.toLocaleUpperCase()) : n; }

// at the foot: the hooks scanner reads a file's functions from the top, and nothing with a hook may stand below this return
function Face({ row }: { row: BibleRow }) {
  const url = useFileUrl(row.picture);
  return <span className="wz-sb-pic" aria-hidden="true"><KeptFigure value={row.kept} head fallback={url ? <img src={url} alt="" draggable={false} /> : (row.name.replace(/^the\s+/i, '')[0] ?? '·').toUpperCase()} /></span>;
}
