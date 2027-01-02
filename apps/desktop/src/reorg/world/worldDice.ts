// STUDIO'S DICE IN THE WORLD ROOM (PRESETS-B; Fable, Dec 23, 5:02 pm: "it is live on every Board, and belongs in the room too, under the Map"). The tray asks its place for two writes (studio/dice/host.ts, TUTOR-B's).
// Here "the Board" is the Map's: a pressed name goes into the open Card when it has no words yet, else it is a new Card on the Map (the Map's Board is made by that press if the Project has none); a rolled word goes into
// the open Card's empty field of that name. Nothing of hers is written over, each Undo takes back its own press only, and nothing is saved by rolling.
import type { DeskTermId } from '../../store/lexicon/terms';
import { generateId } from '../../store/persistence';
import { fieldsOfKind, kindsOn, rowsOfCard, withCardValue } from '../../store/cardKinds';
import { withPlaces } from '../../store/peopleKinds';
import { placeKindId } from '../../store/studioFind';
import { withCardText } from '../../store/textMarks';
import { lowestEdge } from '../../store/cardShape';
import { NEW_CARD_H } from '../../components/board/geometry';
import { freeSpot } from '../../studio/dice/freeSpot';
import type { DiceCard, DiceHost, DiceKeep, DiceUndo } from '../../studio/dice/host';
import { namesAPerson, keepsHere, keptNewIntact, PORTRAIT, withKeptHere, withKeptHereUndone, withKeptNew } from '../../store/keptNew';
import { faceOf } from '../../store/keptPerson';
import { boardBoxes, makeBoard, personDraft, writeBoard } from './worldData';
import type { Box } from '../../types';

const NAMED_W = 0.2;   // the width a name's Card has on a Board (components/board/useDiceHost.ts)

const PLACE_ROWS: readonly (readonly [string, DeskTermId])[] = [['size', 'placeFieldSize'], ['condition', 'placeFieldCondition'], ['terrain', 'placeFieldTerrain'], ['weather', 'placeFieldWeather']];
/** NEW PERSON and NEW PLACE, from Roll for Ideas (studio/dice/RollWindow.tsx): a Note on this World's People Board or on its Map, under the name that was rolled. A place has its size, its age, its land and its weather in its own fields. What a person does, is like and wants stays hers to say
 *  (Fable, Dec 22, 8:18 pm): it stands in the note as its grey question until she writes, and is never her words. Gives the Board and the Note, or null where no Board could be made. */
export function makeRolled({ drawerId, board: at, set, name, words, t }: { drawerId: string; board: string | null; set: 'person' | 'place'; name: string; words: Readonly<Record<string, string>>; t: (term: DeskTermId) => string }): { board: string; card: string } | null {
  const board = at ?? makeBoard(drawerId, set === 'person' ? 'people' : 'map', t), now = new Date().toISOString();
  if (!board) return null;
  if (set === 'person') {
    const said = t('rollPersonIs').replace('{role}', words.role ?? '').replace('{manner}', words.manner ?? '').replace('{want}', words.want ?? ''), made: Box = { ...personDraft(boardBoxes(board)), text: `${name}\n`, prompt: said.charAt(0).toUpperCase() + said.slice(1) };
    writeBoard(board, (was) => [...was, made]);
    return { board, card: made.id };
  }
  const card = generateId();
  writeBoard(board, (was) => {
    const on = withPlaces(was, t, now), kind = placeKindId(on), cards = on.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta');
    const spot = freeSpot({ x: 0, y: 0, w: 1, h: 0.6 }, cards.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h })), NAMED_W, NEW_CARD_H) ?? { x: 0.05, y: cards.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + 0.05 };
    let out: Box[] = [...on, { id: card, kind: 'text', x: spot.x, y: spot.y, w: NAMED_W, h: NEW_CARD_H, z: on.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: name, cardKind: kind, updatedAt: now }];
    for (const [id, term] of PLACE_ROWS) { const rows = fieldsOfKind(out, kind), f = rows.find((x) => x.id === id) ?? rows.find((x) => x.name.trim().toLowerCase() === t(term).toLowerCase()); if (f && words[id]) out = withCardValue(out, card, f.id, words[id]); }
    return out;
  });
  return { board, card };
}

export function worldDiceHost({ drawerId, mapBoard, peopleBoard, open, t, wrote, show }: {
  drawerId: string;
  mapBoard: string | null;
  /** this World's People Board (Keep as a New Person makes its Card there; the Board is made by that press if the World has none) */
  peopleBoard: string | null;
  /** the opened Card, if it is written already: the Board it is on, and the Card */
  open: { board: string; box: Box } | null;
  t: (term: DeskTermId) => string;
  /** a press changed the open Card under its editor: the editor is made again, or its next keystroke would write the old words back */
  wrote: () => void;
  /** a Card made by Keep is opened, her caret in its name */
  show: (board: string, card: string) => void;
}): DiceHost {
  // on a Person Card, Role, Manner and Want are only to read, as on a Board (Fable, Dec 22, 8:18 pm)
  const person = !!open?.box.cardKind && (open.box.cardKind === 'person' || kindsOn(boardBoxes(open.board)).some((k) => k.id === open.box.cardKind && namesAPerson(k.name)));
  const card: DiceCard | null = open ? {
    id: open.box.id,
    empty: !(open.box.text ?? '').trim(),
    fields: open.box.cardKind ? rowsOfCard(boardBoxes(open.board), open.box).filter((r) => r.type === 'text' && !!r.name && !(person && /^(role|manner|want)$/i.test(r.name.trim()))).map((r) => ({ id: r.id, name: r.name as string, empty: !r.value })) : [],
  } : null;

  const name = (word: string) => {
    if (open && card?.empty) {
      const { board } = open, into = card.id;
      writeBoard(board, (was) => was.map((b) => (b.id === into && !(b.text ?? '').trim() ? withCardText(b, word) : b)));
      wrote();
      return () => { writeBoard(board, (was) => was.map((b) => (b.id === into && b.text === word ? withCardText(b, '') : b))); wrote(); };
    }
    const board = mapBoard ?? makeBoard(drawerId, 'map', t);
    if (!board) return () => {};
    const boxes = boardBoxes(board);
    const cards = boxes.filter((b) => b.kind !== 'connection' && b.kind !== 'board-meta');
    const spot = freeSpot({ x: 0, y: 0, w: 1, h: 0.6 }, cards.map((b) => ({ x: b.x, y: b.y, w: b.w, h: b.h })), NAMED_W, NEW_CARD_H)
      ?? { x: 0.05, y: cards.reduce((m, b) => Math.max(m, lowestEdge(b)), 0) + 0.05 };
    const made: Box = { id: generateId(), kind: 'text', x: spot.x, y: spot.y, w: NAMED_W, h: NEW_CARD_H, z: boxes.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: word, updatedAt: new Date().toISOString() };
    writeBoard(board, (was) => [...was, made]);
    return () => writeBoard(board, (was) => was.filter((b) => !(b.id === made.id && b.text === word && !b.fields && !b.cardKind)));
  };

  const fill = (field: string, word: string) => {
    const at = card?.fields.find((f) => f.empty && f.name.trim().toLowerCase() === field.toLowerCase());
    if (!open || !card || !at) return null;
    const { board } = open, into = card.id, fieldId = at.id;
    writeBoard(board, (was) => withCardValue(was, into, fieldId, word));
    wrote();
    return () => { writeBoard(board, (was) => (was.find((b) => b.id === into)?.fields?.[fieldId] === word ? withCardValue(was, into, fieldId, null) : was)); wrote(); };
  };

  // KEEP (INK, Dec 24): a Person's Card open, the person goes in its Portrait; else a new Person on this World's People Board, opened at once, her caret in its name
  const here = !!open && keepsHere(boardBoxes(open.board), open.box, t);
  const keep: DiceKeep = {
    here,
    card: here && open ? open.box.id : null,
    press: (value) => {
      if (here && open) {
        const { board } = open, into = open.box.id, was = open.box.fields?.[PORTRAIT];
        writeBoard(board, (w) => withKeptHere(w, into, value, t, new Date().toISOString()));
        wrote();
        return () => { writeBoard(board, (w) => withKeptHereUndone(w, into, value, was)); wrote(); };
      }
      const board = peopleBoard ?? makeBoard(drawerId, 'people', t);
      if (!board) return () => {};
      const template = personDraft(boardBoxes(board));
      writeBoard(board, (w) => withKeptNew(w, template, value, t, new Date().toISOString()));
      const covered = !!faceOf(value);   // Faces is over the room: the Card opens as the window goes (the undo's `show`)
      if (!covered) show(board, template.id);
      const undo: DiceUndo = () => { if (keptNewIntact(boardBoxes(board), template.id, value)) { writeBoard(board, (w) => w.filter((b) => b.id !== template.id)); wrote(); } };
      if (covered) undo.show = () => show(board, template.id);
      return undo;
    },
  };

  return { card, name, fill, t, keep };
}
