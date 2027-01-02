import { useState, type ClipboardEvent, type DragEvent, type KeyboardEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { generateId, getJournalEntryIncludingDeleted, getTombstonedBox } from '../store/persistence';
import { liveBoxes } from '../store/boxTombstones';
import { boardName } from '../store/entryText';
import { isPictureField, isPlaceField, picturesOn, placesOn, otherPlaces, type OtherBoard } from '../store/peoplePickers';
import { useFileUrl } from '../store/useFileUrl';
import { wordCount } from '../store/wordCount';
import { kindsOn, fieldsOfKind, rowsOfCard, withKind, withField, renameKind, renameField, withoutField, moveField, withCardKind, withCardValue, MAX_FIELDS, MAX_VALUE, type CardFieldRow } from '../store/cardKinds';
import { answered, useAsked, useAskedPortrait } from '../store/leftOpenAsking';
import { TriedFigure, useTriedShape } from './TriedShape';
import { KeptFigure } from './KeptFigure';
import { isKept, keptOf } from '../store/keptPerson';
import { askSilhouettes } from '../studio/people/askTray';
import { SILHOUETTES_DOOR } from '../store/facesGate';
import { extractIncomingText, notePasteBlocked, shadowAllows } from '../store/voiceWall';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTheme } from '../store/theme';
import { flushNow } from '../store/persistence';
import { characterPath, fromCharacter, goingIn, screenOn } from './character/door';
import { openSplit, splitPageNow } from './split/splitStore';
import type { Box, CardFieldDef } from '../types';
import { namesAPerson } from '../store/keptNew';
import { isOwnPicture, pictureOfSlot } from '../store/ownPicture';
import { DrawMark, UploadMark, usePictureHands, type PictureHands } from './character/pictureDoors';

// KINDS AND FIELDS ON AN OPENED CARD (PRESETS-B; mockup G22a; behind ?plans=1, Machina). CardFacts: the Card's kind and its values, above its words. CardKindPanel: "Fields for <kind>", where they are added,
// renamed, moved and removed once for every Card of that kind on this Board. The data is store/cardKinds.ts; every write goes through `apply`, which is the Board's own setBoxes.

export interface CardFieldsProps {
  boxes: Box[];
  card: Box;
  apply: (change: (boxes: Box[]) => Box[]) => void;
  pages: () => { id: string; title: string }[];
  /** the Project's other Boards, for a place (People and Houses) */
  boards?: () => OtherBoard[];
  /** a question for each empty line, where the screen asks them all (the Character screen) */
  asks?: Readonly<Record<string, string>>;
  /** a Seat that opens the Place's own screen (the Character screen's House; house-place-brief-dec24.md) */
  go?: (boardId: string, cardId: string) => void;
}

// A KIND'S SET-UP STANDS BEHIND A PRESS (Fable, Dec 26): "Fields for <kind>" is a thing she does once. Shut when the window opens; whether it stands open is kept for this window only, in memory.
let setUpStands = false;
export function useFieldsSetUp(): { open: boolean; show: (v: boolean) => void } {
  const [open, setOpen] = useState(setUpStands);
  return { open, show: (v) => { setUpStands = v; setOpen(v); } };
}
const SetUpMark = () => <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true"><path d="M2 4h6.500M11.500 4H14M2 8h1.500M6.500 8H14M2 12h8M13 12h1" /><circle cx="10" cy="4" r="1.500" /><circle cx="5" cy="8" r="1.500" /><circle cx="11.500" cy="12" r="1.500" /></svg>;

const NEW = ' new';
const now = () => new Date().toISOString();
// the paste wall stands in a field as it does in the Card's words: only her own ink goes in
const wall = (e: ClipboardEvent | DragEvent) => { if (!shadowAllows(extractIncomingText(e.nativeEvent))) { e.preventDefault(); notePasteBlocked(); } };
// Enter in a When takes her to the Card's words, at their end. A new event opens with her caret in the When, and what she typed after Enter went on into the date (the walk, Dec 24).
const toWords = (e: KeyboardEvent<HTMLInputElement>) => {
  if (e.key !== 'Enter' || e.nativeEvent.isComposing) return;
  const words = e.currentTarget.closest('[role="dialog"]')?.querySelector<HTMLElement>('.board-popup-editor');
  if (!words) return;
  e.preventDefault();
  words.focus();
  const at = document.createRange();
  at.selectNodeContents(words); at.collapse(false);
  const sel = window.getSelection();
  sel?.removeAllRanges(); sel?.addRange(at);
};

/** What a link shows, read from its target now, so a rename follows. A target in the Trash is grey; one gone for good is a dash. */
export function linkTarget(boxes: Box[], value: { e: string; b?: string }, here: string): { name: string; gone: boolean } {
  const entry = getJournalEntryIncludingDeleted(value.e);
  if (!value.b) return entry ? { name: boardName(entry.text, '—'), gone: !!entry.deletedAt } : { name: '—', gone: true };
  const card = (value.e === here ? boxes : liveBoxes(entry?.boxes)).find((x) => x.id === value.b);
  if (card) return { name: boardName(card.text, '—'), gone: !!entry?.deletedAt };
  const binned = getTombstonedBox(value.e, value.b);
  return { name: binned ? boardName(binned.text, '—') : '—', gone: true };
}

/** A name edited in place: kept as she types, an empty one is never written. */
function NameInput({ name, label, onName, className, onFocus, onDone }: { name: string; label: string; onName: (v: string) => void; className: string; onFocus?: () => void; onDone?: () => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input data-curls="" className={className} aria-label={label} value={draft ?? name} placeholder={label} maxLength={60}
      onChange={(e) => { setDraft(e.target.value); onName(e.target.value); }} onFocus={onFocus} onBlur={() => { setDraft(null); onDone?.(); }} onPaste={wall} onDrop={wall} />
  );
}

export function CardFacts({ boxes, card, apply, pages, boards, boardId, face, asks, go, setUp, only, bare }: CardFieldsProps & { /** the note's own window asks what it is in its Settings (components/board/NoteWindow.tsx), so no row asks it here */ bare?: boolean; boardId: string; face?: boolean; /** which of its fields are shown here (reorg/backMenu/SourcePane.tsx) */ only?: (id: string, filled: boolean) => boolean; /** where the Card can show its kind's set-up (the press under the last field) */ setUp?: { open: boolean; show: (v: boolean) => void } }) {
  const rolled = !!useTriedShape() && faceKind(boxes, card) === 'person';
  const { t } = useDeskLexicon();
  const kinds = kindsOn(boxes);
  const [naming, setNaming] = useState<string | null>(null);
  const known = kinds.find((k) => k.id === card.cardKind);
  // with a face (a Person, a House) the picture is at the Card's left and not in a row, and each link wears its mark
  const rows = rowsOfCard(boxes, card).filter((r) => !(face && isPictureField(r.id)) && (!only || only(r.id, !!r.value)));
  const [namingLost, setNamingLost] = useState<string | null>(null);   // an unnamed field stays a box while she types in it (its first letter already names it)
  const make = () => {
    const name = (naming ?? '').trim();
    if (!name) { setNaming(null); return; }
    const id = generateId();
    apply((prev) => withCardKind(withKind(prev, { id, name }, now()), card.id, id));
    setNaming(null);
    setUp?.show(true);   // a kind just made has no fields yet: its list opens to take them
  };
  if (bare && !rows.length && !rolled && !(setUp && card.cardKind)) return null;
  return (
    <dl className="wz-cf-facts" data-card-facts="">
      {(!bare || naming !== null) && <div className="wz-cf-row" data-kind-row="">
        <dt>{t('cardKind')}</dt>
        <dd>
          {rolled && <span className="wz-cf-rolled" data-rolled="">{t('diceRolled')}</span>}
          {naming === null ? (
            <select className="wz-cf-value" data-card-kind="" aria-label={t('cardKind')} value={card.cardKind ?? ''}
              onChange={(e) => { const v = e.target.value; if (v === NEW) setNaming(''); else apply((prev) => withCardKind(prev, card.id, v || null)); }}>
              <option value="">{t('cardKindNone')}</option>
              {kinds.map((k) => <option key={k.id} value={k.id}>{k.name || t('cardKind')}</option>)}
              {card.cardKind && !known && <option value={card.cardKind}>{t('cardKind')}</option>}
              <option value={NEW}>{t('cardKindNew')}</option>
            </select>
          ) : (
            <input data-curls="" className="wz-cf-value" data-card-kind-name="" autoFocus aria-label={t('cardKindName')} placeholder={t('cardKindName')} value={naming} maxLength={60}
              onChange={(e) => setNaming(e.target.value)} onPaste={wall} onDrop={wall} onBlur={make}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); make(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setNaming(null); } }} />
          )}
        </dd>
      </div>}
      {bare && rolled && <div className="wz-cf-tag"><dt className="wz-cf-rolled" data-rolled="">{t('diceRolled')}</dt></div>}
      {rows.map((row) => (
        <div className="wz-cf-row" key={row.id} data-card-field={row.id}>
          {(row.name === null || namingLost === row.id) && card.cardKind
            ? <dt><NameInput className="wz-cf-lost" name={row.name ?? ''} label={t('cardFieldPlain')} onName={(v) => apply((prev) => renameField(prev, card.cardKind as string, row.id, v, now()))}
                onFocus={() => setNamingLost(row.id)} onDone={() => setNamingLost(null)} /></dt>
            : <dt>{row.name}</dt>}
          <dd>
            {face && row.type === 'link' && !(row.value && typeof row.value === 'object')
              ? <span className="wz-cf-empty"><CardMark mark={markOf(row, boxes)} /><FieldValue row={row} boxes={boxes} card={card} apply={apply} pages={pages} boards={boards} boardId={boardId} face={face} asks={asks} go={go} /></span>
              : <FieldValue row={row} boxes={boxes} card={card} apply={apply} pages={pages} boards={boards} boardId={boardId} face={face} asks={asks} go={go} />}
          </dd>
        </div>
      ))}
      {setUp && card.cardKind && (
        <div className="wz-cf-setuprow" data-kind-setup="">
          <button type="button" className="wz-cf-setup" aria-expanded={setUp.open} onClick={() => setUp.show(!setUp.open)}><SetUpMark />{t('cardFieldsSetUp')}</button>
        </div>
      )}
    </dl>
  );
}

const OTHER = ' other';

/** A picture as a small square; the words beside it (or its label) say which. */
function Thumb({ file, label }: { file: string; label: string }) {
  const url = useFileUrl(file);
  return url ? <img className="wz-cf-thumb" src={url} alt={label} draggable={false} /> : <span className="wz-cf-thumb" role="img" aria-label={label} />;
}

/** UPLOAD AND DRAW, and under them the pictures that lie on this Board already, as squares, since a photo often has no words (Nick, Jan 1, 2027; reorg/character/pictureDoors.tsx) */
function PictureChoices({ hands, pictures, pick, done }: { hands: PictureHands; pictures: Box[]; pick: (p: Box) => void; done: () => void }) {
  const { t } = useDeskLexicon();
  return (<>
    <span className="wz-cf-hands">
      <button type="button" className="wz-cf-hand" data-card-upload="" onClick={() => { hands.upload(); done(); }}><UploadMark />{t('pictureUpload')}</button>
      <button type="button" className="wz-cf-hand" data-card-draw="" onClick={() => { hands.draw(); done(); }}><DrawMark />{t('pictureDraw')}</button>
    </span>
    {pictures.length > 0 && <span className="wz-cf-here">{t('pictureHere')}</span>}
    {pictures.length > 0 && <span className="wz-cf-pictures" data-card-pictures="" role="group" aria-label={t('pictureHere')}>
      {pictures.map((p, i) => { const label = boardName(p.text, `${t('cardFieldPicture')} ${i + 1}`); return <button key={p.id} type="button" className="wz-cf-picture" data-picture={p.id} aria-label={label} title={label} onClick={() => { pick(p); done(); }}><Thumb file={p.file as string} label={label} /></button>; })}
    </span>}
  </>);
}

/** Portrait and Crest, in a line of its own. */
function PicturePick({ row, boxes, card, apply, boardId, name, ask }: CardFieldsProps & { row: CardFieldRow; boardId: string; name: string; ask: string | null }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState(false);
  const pictures = picturesOn(boxes, card.id), hands = usePictureHands({ boardId, boxes, card, kind: faceKind(boxes, card) ?? 'person', apply, name: boardName(card.text, '') });
  const shut = (e: KeyboardEvent) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setOpen(false); } };
  return (
    <span className="wz-cf-picturing" onKeyDown={shut}>
      <button type="button" className="wz-cf-value wz-cf-open" data-card-picture-pick="" aria-expanded={open} aria-label={name} data-card-asked={ask ? '' : undefined} onClick={() => setOpen((v) => !v)}>{ask ?? t('cardFieldPick')}</button>
      {open && <PictureChoices hands={hands} pictures={pictures} pick={(p) => apply((prev) => withCardValue(prev, card.id, row.id, { e: boardId, b: p.id }))} done={() => setOpen(false)} />}
      {hands.says && <span className="wz-cf-none" role="status">{hands.says}</span>}
      {hands.host}
    </span>
  );
}

/** Seat: this Board's places first; "On Another Board…" then lists the Project's other Boards that hold one, each with its places. Two short lists, no typing. */
function PlacePick({ row, boxes, card, apply, boards, boardId, name, ask }: CardFieldsProps & { row: CardFieldRow; boardId: string; name: string; ask: string | null }) {
  const { t } = useDeskLexicon();
  const [other, setOther] = useState(false);
  const here = placesOn(boxes, card.id);
  const others = otherPlaces(boards?.() ?? []);
  if (!here.length && !others.length) return <span className="wz-cf-none" data-card-none="" data-card-asked={ask ? '' : undefined}>{ask ?? t('cardFieldNoPlaces')}</span>;
  const set = (e: string, b: string) => apply((prev) => withCardValue(prev, card.id, row.id, { e, b }));
  if (other) {
    return (
      <select autoFocus className="wz-cf-value wz-cf-pick" data-card-place-other="" aria-label={name} value="" onBlur={() => setOther(false)}
        onChange={(e) => { const [board, place] = e.target.value.split('|'); if (place) set(board, place); setOther(false); }}>
        <option value="">{t('cardFieldPick')}</option>
        {others.map((b) => <optgroup key={b.id} label={b.title}>{b.places.map((p) => <option key={p.id} value={`${b.id}|${p.id}`}>{boardName(p.text, '—')}</option>)}</optgroup>)}
      </select>
    );
  }
  return (
    <select className="wz-cf-value wz-cf-pick" data-card-place-pick="" aria-label={name} value=""
      data-card-asked={ask ? '' : undefined} onChange={(e) => { const v = e.target.value; if (v === OTHER) setOther(true); else if (v) set(boardId, v); }}>
      <option value="">{ask ?? t('cardFieldPick')}</option>
      {here.map((p) => <option key={p.id} value={p.id}>{boardName(p.text, '—')}</option>)}
      {others.length > 0 && <option value={OTHER}>{t('cardFieldOtherBoard')}</option>}
    </select>
  );
}

function FieldValue({ row, boxes, card, apply, pages, boards, boardId, face, asks, go }: CardFieldsProps & { row: CardFieldRow; boardId: string; face?: boolean }) {
  const { t } = useDeskLexicon();
  const name = row.name ?? t('cardFieldPlain');
  const asked = useAsked(card.id, row.id), ask = asks?.[row.id] ?? asked;   // What Did You Leave Open? (reorg/LeftOpenRow.tsx): a grey question in an empty line, never her words
  if (row.type === 'text') {
    return (
      <input data-curls="" className="wz-cf-value" aria-label={name} placeholder={ask ?? undefined} value={typeof row.value === 'string' ? row.value : ''} maxLength={MAX_VALUE}
        onKeyDown={row.id === 'when' ? toWords : undefined}
        onChange={(e) => { answered(card.id, row.id); apply((prev) => withCardValue(prev, card.id, row.id, e.target.value)); }} onPaste={wall} onDrop={wall} />
    );
  }
  if (row.value && typeof row.value === 'object') {
    // a kept person (store/keptPerson.ts) is no link: its row says "Kept" and never the dash of a Board that is not there; the Card's own drawing of her is PRESETS-B's
    const own = isPictureField(row.id) && isOwnPicture(row.value), target = own ? { name: '—', gone: false } : isKept(row.value) ? { name: t('diceSilKept'), gone: false } : linkTarget(boxes, row.value, boardId);
    const picture = isPictureField(row.id) ? pictureOfSlot(row.value, (e, b) => (e === boardId ? boxes.find((x) => x.id === b) : undefined)) : undefined;
    const mark = face ? markOf(row, boxes) : null;
    // a House beside a name is its crest, small; a Page says how long it is
    const crest = mark === 'house' && row.value.e === boardId ? crestOf(boxes, (row.value as { b?: string }).b) : undefined;
    const words = mark === 'page' && !target.gone ? wordCount(getJournalEntryIncludingDeleted(row.value.e)?.text ?? '') : null;
    return (
      <span className="wz-cf-linked">
        {mark && (crest ? <span data-cf-mark="house"><Thumb file={crest} label="" /></span> : <CardMark mark={mark} />)}
        {picture && !target.gone && <Thumb file={picture} label={target.name} />}
        {isKept(row.value) && !own && <span className="wz-cf-kept"><KeptFigure value={row.value} of={boardId} head /></span>}
        <span className="wz-cf-line">
          {go && row.id === 'seat' && !target.gone && 'b' in row.value && row.value.b
            ? <button type="button" className="wz-cf-link wz-cf-go" data-card-link="" title={target.name} onClick={() => go((row.value as { e: string }).e, (row.value as { b: string }).b)}>{target.name}</button>
            : <span className="wz-cf-link" data-card-link="" data-said={isKept(row.value) || (picture && target.name === '—') ? '' : undefined} data-gone={target.gone ? '' : undefined} title={face ? target.name : undefined}>{picture && target.name === '—' ? t('cardFieldPicture') : target.name}</span>}
          {words !== null && <span className="wz-cf-length"><span aria-hidden="true">· </span><span data-cf-words="">{t(words === 1 ? 'reorgWordsOne' : 'reorgWordsMany').replace('{n}', () => words.toLocaleString('en-US'))}</span></span>}
        </span>
        <button type="button" className="wz-cf-icon" aria-label={t('cardFieldClear').replace('{name}', () => name)} title={t('cardFieldClear').replace('{name}', () => name)}
          onClick={() => apply((prev) => withCardValue(prev, card.id, row.id, null))}>×</button>
      </span>
    );
  }
  if (isPictureField(row.id)) return <PicturePick row={row} boxes={boxes} card={card} apply={apply} pages={pages} boardId={boardId} name={name} ask={ask} />;
  if (isPlaceField(row.id)) return <PlacePick row={row} boxes={boxes} card={card} apply={apply} pages={pages} boards={boards} boardId={boardId} name={name} ask={ask} />;
  const targets = row.to === 'page' ? pages().map((p) => ({ key: p.id, label: p.title, value: { e: p.id } }))
    : boxes.filter((x) => x.kind === 'text' && !x.deletedAt && !x.purgedAt && x.id !== card.id && x.cardKind === row.to).map((x) => ({ key: x.id, label: boardName(x.text, '—'), value: { e: boardId, b: x.id } }));
  return (
    <select className="wz-cf-value wz-cf-pick" data-card-link-pick="" aria-label={name} value=""
      data-card-asked={ask ? '' : undefined} onChange={(e) => { const hit = targets.find((x) => x.key === e.target.value); if (hit) { answered(card.id, row.id); apply((prev) => withCardValue(prev, card.id, row.id, hit.value)); } }}>
      <option value="">{ask ?? t('cardFieldPick')}</option>
      {targets.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}
    </select>
  );
}

// ---------------------------------------------------------------------------- the face of a Person or a House (Fable, Dec 22, 7:19 pm; world-a 02 and 03)

const plainName = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** A Person, a House or a Place (Find Places' kind, or one of that name), by the presets' ids or the kind's own name: those three open with a face, and a Faction with its Sign as a House with its Crest. Every other
 *  kind of Card stays as it is. */
export function faceKind(boxes: Box[], card: Box): 'person' | 'house' | 'place' | null {
  const name = plainName(kindsOn(boxes).find((k) => k.id === card.cardKind)?.name ?? '');
  return card.cardKind === 'person' || namesAPerson(name) ? 'person' : card.cardKind === 'house' || name === 'house' || card.cardKind === 'faction' ? 'house' : card.cardKind === 'studio-place' || name === 'place' ? 'place' : null;
}

type Mark = 'link' | 'house' | 'place' | 'page';
function markOf(row: CardFieldRow, boxes: Box[]): Mark {
  if (row.to === 'page') return 'page';
  if (isPlaceField(row.id)) return 'place';
  return row.to === 'house' || plainName(kindsOn(boxes).find((k) => k.id === row.to)?.name ?? '') === 'house' ? 'house' : 'link';
}
const crestOf = (boxes: Box[], houseId: string | undefined): string | undefined => {
  const house = boxes.find((x) => x.id === houseId);
  return pictureOfSlot(house?.fields?.crest, (_, b) => boxes.find((x) => x.id === b));
};

const MARK_PATH: Record<Mark, string> = {
  link: 'M6.5 9.5l3-3M7 4.5l1.2-1.2a2.6 2.6 0 0 1 3.7 3.7L10.7 8.2M9 11.5l-1.2 1.2a2.6 2.6 0 0 1-3.7-3.7L5.3 7.8',
  house: 'M3 3h10v5.5c0 2.8-2.4 4.5-5 5.5-2.6-1-5-2.7-5-5.5z',
  place: 'M8 14s4-4.1 4-7.5a4 4 0 1 0-8 0C4 9.900 8 14 8 14zM8 8a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z',
  page: 'M4 2h5.500l2.500 2.500V14H4zM9.500 2v2.500H12',
};
function CardMark({ mark }: { mark: Mark }) {
  return <span className="wz-cf-mark" data-cf-mark={mark} aria-hidden="true"><svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round"><path d={MARK_PATH[mark]} /></svg></span>;
}

/** The portrait (a Person), the crest (a House) or the picture (a Place, wider than tall) at the Card's left; her initial where there is none. A press shows the Board's pictures, to set it or take it back. */
// a person with no name yet: a plain head where the portrait will stand, never a dot
const BLANK_HEAD = <svg className="wz-cf-blank" viewBox="0 0 24 24" width="58%" height="58%" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8.4" r="4.6" /><path d="M3.2 22c.6-5 4.200-7.400 8.800-7.400s8.200 2.400 8.800 7.400z" /></svg>;

export function CardFace({ boxes, card, apply, boardId, unwritten }: { boxes: Box[]; card: Box; apply: CardFieldsProps['apply']; boardId: string; /** nothing of it is on the Board yet: it has no screen of its own to go to */ unwritten?: boolean }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState(false);
  const row = rowsOfCard(boxes, card).find((r) => isPictureField(r.id));
  const value = row && row.value && typeof row.value === 'object' ? row.value : null;
  const file = pictureOfSlot(value, (e, b) => (e === boardId ? boxes.find((x) => x.id === b) : undefined));
  const url = useFileUrl(file);
  const name = row?.name ?? t('cardFieldPicture');
  const initial = (boardName(card.text, '').trim().replace(/^the\s+/i, '')[0] ?? '·').toUpperCase();
  const asked = useAskedPortrait(card.id);   // What Did You Leave Open?: the empty portrait asks its own question
  const kind = faceKind(boxes, card) ?? undefined;
  const hands = usePictureHands({ boardId, boxes, card, kind: kind ?? 'person', apply, name: boardName(card.text, '') });
  const tried = useTriedShape();   // a shape tried on from the tray (Silhouettes): her own picture is back the moment she points away
  // the way to her whole screen (reorg/character/): a small mark at the portrait's corner, where the theme is dressed for it
  const theme = useTheme(), navigate = useNavigate(), { pathname } = useLocation();
  const full = !unwritten && !!kind && screenOn(kind, theme) && (
    <button type="button" className="wz-cf-full" data-card-full="" aria-label={t('whoFull')} title={t('whoFull')} onClick={(e) => { flushNow(); const at = splitPageNow(); if (at) { openSplit(at, { entryId: fromCharacter(boardId, card.id) }); return; } goingIn(pathname, e.currentTarget.parentElement); navigate(characterPath(boardId, card.id)); }}>
      <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M9.500 2.500h4v4M13.500 2.500 9 7M6.500 13.500h-4v-4M2.500 13.500 7 9" /></svg>
    </button>
  );
  const own = url ? <img src={url} alt={name} draggable={false} /> : asked ? <span className="wz-cf-asked">{asked}</span> : kind === 'person' && !boardName(card.text, '').trim() ? BLANK_HEAD : <span aria-hidden="true">{initial}</span>;
  // a person kept from the tray stands where a picture would (store/keptPerson.ts); one tried on from the tray stands over either, only while she is pointed at
  const picture = kind === 'person' && tried ? <TriedFigure html={tried.html} /> : <KeptFigure value={value} of={boardId} className="wz-cf-tried" fallback={own} />;
  if (!row) return <div className="wz-cf-face" data-card-face="" data-face-kind={kind}><span className="wz-cf-face-open">{picture}</span>{full}</div>;
  const shut = (e: KeyboardEvent) => { if (open && e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setOpen(false); } };
  const pictures = picturesOn(boxes, card.id);
  return (
    <div className="wz-cf-face" data-card-face="" data-face-kind={kind} onKeyDown={shut}>
      <button type="button" className="wz-cf-face-open" aria-label={name} title={name} aria-expanded={open} onClick={() => setOpen((v) => !v)}>{picture}</button>
      {full}
      {open && (
        <div className="wz-cf-face-pick" role="group" aria-label={name}>
          <PictureChoices hands={hands} pictures={pictures} pick={(p) => apply((prev) => withCardValue(prev, card.id, row.id, { e: boardId, b: p.id }))} done={() => setOpen(false)} />
          {!SILHOUETTES_DOOR && keptOf(value) && <button type="button" className="wz-cf-add" data-face-silhouettes="" onClick={() => { askSilhouettes(); setOpen(false); }}>{t('diceSil')}</button>}
          {value && <button type="button" className="wz-cf-add" data-face-clear="" onClick={() => { hands.clear(); setOpen(false); }}>{t('cardFieldClear').replace('{name}', () => name)}</button>}
          {hands.undo && <button type="button" className="wz-cf-add" data-face-undo="" onClick={() => { hands.undo?.(); setOpen(false); }}>{t('diceUndo')}</button>}
        </div>
      )}
      {hands.says && <span className="wz-cf-face-pick wz-cf-none" role="status">{hands.says}</span>}
      {hands.host}
    </div>
  );
}

export function CardKindPanel({ boxes, card, apply }: CardFieldsProps) {
  const { t } = useDeskLexicon();
  const [adding, setAdding] = useState<{ name: string; type: string } | null>(null);
  const [dragged, setDragged] = useState<string | null>(null);
  const kindId = card.cardKind as string;
  const kinds = kindsOn(boxes);
  const kind = kinds.find((k) => k.id === kindId);
  const kindName = kind?.name || t('cardKind');
  const fields = fieldsOfKind(boxes, kindId);
  const typeName = (f: CardFieldDef): string => (isPictureField(f.id) || isPlaceField(f.id) ? t('cardFieldLink').replace('{to}', () => t(isPictureField(f.id) ? 'cardFieldPicture' : 'cardFieldPlace')) : f.type === 'text' ? t('cardFieldText') : t('cardFieldLink').replace('{to}', () => (f.to === 'page' ? t('cardFieldDoc') : kinds.find((k) => k.id === f.to)?.name || t('cardKind'))));
  const add = () => {
    const name = (adding?.name ?? '').trim();
    if (!adding || !name) return;
    const field: CardFieldDef = adding.type === 'text' ? { id: generateId(), name, type: 'text' } : { id: generateId(), name, type: 'link', to: adding.type };
    apply((prev) => withField(kind ? prev : renameKind(prev, kindId, kindName, now()), kindId, field, now()));   // a kind whose definition is gone is made again first
    setAdding({ name: '', type: 'text' });
  };
  const nudge = (e: KeyboardEvent, id: string, at: number) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    apply((prev) => moveField(prev, kindId, id, at + (e.key === 'ArrowUp' ? -1 : 1), now()));
  };
  return (
    <section className="wz-cf-panel" data-card-kind-panel="" aria-label={t('cardFieldsFor').replace('{kind}', () => kindName)}>
      <h3 className="wz-cf-head">{t('cardFieldsFor').replace('{kind}', () => kindName)}</h3>
      <p className="wz-cf-note">{t('cardFieldsNote').replace('{kind}', () => kindName)}</p>
      <ul className="wz-cf-list">
        {fields.map((f, at) => (
          <li key={f.id} className="wz-cf-field" data-kind-field={f.id} onDragOver={(e) => { if (dragged) e.preventDefault(); }}
            onDrop={(e) => { if (!dragged) return; e.preventDefault(); apply((prev) => moveField(prev, kindId, dragged, at, now())); setDragged(null); }}>
            <button type="button" className="wz-cf-grip" draggable aria-label={t('cardFieldMove').replace('{name}', () => f.name)} title={t('cardFieldMove').replace('{name}', () => f.name)}
              onDragStart={(e) => { e.dataTransfer.setData('text/x-wrizo-field', f.id); setDragged(f.id); }} onDragEnd={() => setDragged(null)} onKeyDown={(e) => nudge(e, f.id, at)}>⠿</button>
            <NameInput className="wz-cf-name" name={f.name} label={t('cardFieldName')} onName={(v) => apply((prev) => renameField(prev, kindId, f.id, v, now()))} />
            <span className="wz-cf-type">{typeName(f)}</span>
            <button type="button" className="wz-cf-icon" data-kind-field-remove="" aria-label={t('cardFieldRemove').replace('{name}', () => f.name)} title={t('cardFieldRemove').replace('{name}', () => f.name)}
              onClick={() => apply((prev) => withoutField(prev, kindId, f.id, now()))}>×</button>
          </li>
        ))}
      </ul>
      {fields.length >= MAX_FIELDS ? <p className="wz-cf-note">{t('cardFieldFull')}</p> : adding === null ? (
        <button type="button" className="wz-cf-add" data-kind-field-add="" onClick={() => setAdding({ name: '', type: 'text' })}><span aria-hidden="true">+</span> {t('cardFieldAdd')}</button>
      ) : (
        <div className="wz-cf-field wz-cf-new">
          <input data-curls="" className="wz-cf-name" data-kind-field-name="" autoFocus aria-label={t('cardFieldName')} placeholder={t('cardFieldName')} value={adding.name} maxLength={60}
            onChange={(e) => setAdding({ ...adding, name: e.target.value })} onPaste={wall} onDrop={wall}
            onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setAdding(null); } }} />
          <select className="wz-cf-type" data-kind-field-type="" aria-label={t('cardFieldType')} value={adding.type} onChange={(e) => setAdding({ ...adding, type: e.target.value })}>
            <option value="text">{t('cardFieldText')}</option>
            {kinds.map((k) => <option key={k.id} value={k.id}>{t('cardFieldLink').replace('{to}', () => k.name || t('cardKind'))}</option>)}
            <option value="page">{t('cardFieldLink').replace('{to}', () => t('cardFieldDoc'))}</option>
          </select>
          <button type="button" className="wz-cf-add" data-kind-field-keep="" onClick={add}>{t('cardFieldAdd')}</button>
        </div>
      )}
    </section>
  );
}
