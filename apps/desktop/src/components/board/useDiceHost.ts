// STUDIO'S DICE ON THIS BOARD (TUTOR-B; Fable, Dec 22, 12:05 pm): what the tray (studio/dice/) may read of the open Board and the two writes a press may make, each through the Board's own setBoxes, so the Board's own
// save keeps them and nothing is saved that was not saved before. "Nothing of hers is written over": a name goes into a Card only when it has no words, a rolled word into a field only when it is empty, and each
// Undo takes back its own press and leaves alone whatever she has changed since.
import type { Dispatch, MutableRefObject, RefObject, SetStateAction } from 'react';
import { generateId, saveBoardBoxes, stashDeletedBoxes } from '../../store/persistence';
import { withCardText } from '../../store/textMarks';
import { kindsOn, rowsOfCard, withCardValue } from '../../store/cardKinds';
import { sheetOf } from '../../store/inkSheet';
import { addPlacement } from '../../store/walk';
import type { BoardView } from '../../store/boardKind';
import type { DeskTermId } from '../../store/lexicon/terms';
import { freeSpot, type Area } from '../../studio/dice/freeSpot';
import type { DiceCard, DiceHost, DiceKeep, DiceUndo } from '../../studio/dice/host';
import { namesAPerson, keepsHere, keptNewIntact, PORTRAIT, withKeptHere, withKeptHereUndone, withKeptNew } from '../../store/keptNew';
import { faceOf } from '../../store/keptPerson';
import { ADD_CARD_GAP, NEW_CARD_H, groupMembers, maxBottom } from './geometry';
import { clearOfMenu } from './useBoardBox';
import type { Box } from '../../types';

const NAMED_W = 0.2;   // a name's Card is a small one, the width Studio's place Cards have

/** Where a Card opens while the tray is up (Fable, Dec 22, 8:58 pm: at the side, not in the middle): the Board's right, ending above the tray. None when the tray is shut, or when too little room would be left. */
export function cardAside(wrap: HTMLElement | null): { top: number; right: number; width: number; bottom: number } | null {
  const tray = wrap?.parentElement?.querySelector<HTMLElement>('.wz-dice-tray:not([hidden])');
  if (!wrap || !tray) return null;
  const w = wrap.getBoundingClientRect(), t = tray.getBoundingClientRect();
  const top = Math.max(8, Math.round(w.top + 8)), bottom = Math.max(8, Math.round(window.innerHeight - t.top + 8));
  if (window.innerHeight - top - bottom < 260) return null;
  return { top, bottom, right: Math.max(8, Math.round(window.innerWidth - w.right + 8)), width: Math.min(460, Math.max(320, Math.round(w.width * 0.34))) };
}

export function useDiceHost({ id, t, boardMode, spot: onMap, fieldsOn, boxes, boxesRef, setBoxes, lastSavedRef, selectedId, canvasRef, wrapRef, putAway, wrote, showCard, terrain }: {
  /** on a Map Board: opens Randomize Terrain */
  terrain?: () => void;
  /** where the new map stands: a free place on its land for a name's Card */
  spot?: { current: ((w: number, h: number) => { x: number; y: number }) | null };
  id: string;
  t: (term: DeskTermId) => string;
  boxes: Box[];
  boxesRef: MutableRefObject<Box[]>;
  setBoxes: Dispatch<SetStateAction<Box[]>>;
  lastSavedRef: MutableRefObject<Box[]>;
  selectedId: string | null;
  canvasRef: RefObject<HTMLDivElement | null>;
  wrapRef: RefObject<HTMLDivElement | null>;
  boardMode: BoardView;
  /** fields are drawn on this Board (plansOn(theme)): where they are not, a rolled word is only to read */
  fieldsOn: boolean;
  /** a dice press wrote: the Board's own Undo, up from an earlier act, goes, so it cannot take that act back in this one's place (the tray has its own) */
  putAway: () => void;
  /** a press changed this Card's own words: an open editor of it must be made again, or its next keystroke would write the old words back */
  wrote: (boxId: string) => void;
  /** a Card made by a press on Keep is shown at once, her caret in its name (the Board's own New Card: selected, and its popup opened) */
  showCard?: (boxId: string) => void;
}): DiceHost {
  // the one selected Card she writes on herself: not a group, a Sheet, a picture, a ported Page's Card or a saved talk
  const chosen = boxes.find((b) => b.id === selectedId);
  const own = chosen && chosen.kind === 'text' && !chosen.sourceEntryId && !chosen.file && !chosen.talk && !sheetOf(chosen) && groupMembers(boxes, chosen.groupId).length <= 1 ? chosen : null;
  // on a Person Card, Role, Manner and Want are only to read (Fable, Dec 22, 8:18 pm): a press writes nothing, even into a field of that name she added herself. PRESETS-B's kind has the fixed id `person`
  // (store/peopleKinds.ts); a kind of her own called Person or Character counts as hers in the same way
  const person = !!own?.cardKind && (own.cardKind === 'person' || kindsOn(boxes).some((k) => k.id === own.cardKind && namesAPerson(k.name)));
  const card: DiceCard | null = own ? {
    id: own.id,
    empty: !(own.text ?? '').trim(),
    fields: fieldsOn && own.cardKind ? rowsOfCard(boxes, own).filter((r) => r.type === 'text' && !!r.name && !(person && /^(role|manner|want)$/i.test(r.name.trim()))).map((r) => ({ id: r.id, name: r.name as string, empty: !r.value })) : [],
  } : null;

  /** a free place in what she can see above the tray, else under everything */
  const place = (): { x: number; y: number; seen: boolean } => {
    if (onMap?.current) return { ...onMap.current(NAMED_W, NEW_CARD_H), seen: true };   // on the new map the map says where
    const canvas = canvasRef.current, wrap = wrapRef.current;
    const c = canvas?.getBoundingClientRect();
    if (canvas && wrap && c && c.width) {
      const unit = (r: DOMRect): Area => ({ x: (r.left - c.left) / c.width, y: (r.top - c.top) / c.width, w: r.width / c.width, h: r.height / c.width });
      const frame = unit(wrap.getBoundingClientRect());
      const tray = wrap.parentElement?.querySelector<HTMLElement>('.wz-dice-tray:not([hidden])');
      const floor = Math.min(frame.y + frame.h, tray ? unit(tray.getBoundingClientRect()).y : Infinity);
      const x = Math.max(0, frame.x), y = Math.max(0, frame.y);
      // her open menu and Draw Terrain's column lie over the sheet: a name must not land under them (the walk, Dec 24: it showed a blank corner of its Card). So do the squares on a Board's edges and a Map's tools (the walk, Dec 25)
      const over = [...document.querySelectorAll('.desk-frame-stage--board .desk-frame-sliver-anchor--board .wz-sliver[data-open=\'true\'] .wz-sliver-panel, [data-draw-tray], .desk-frame-stage--board .wz-edge, [data-map-tools]')];
      const taken = [...canvas.querySelectorAll('.board-box, .flux3-node-h, .flux3-node-f, .flux3-node-t'), ...over].map((el) => unit(el.getBoundingClientRect()));
      const spot = freeSpot({ x, y, w: Math.min(1, frame.x + frame.w) - x, h: floor - y }, taken, NAMED_W, NEW_CARD_H);
      if (spot) return { ...spot, seen: true };
    }
    return { x: clearOfMenu(NAMED_W), y: maxBottom(boxesRef.current) + ADD_CARD_GAP, seen: false };
  };

  const name = (word: string) => {
    putAway();
    if (card?.empty) {
      const into = card.id;
      setBoxes((prev) => prev.map((b) => (b.id === into && !(b.text ?? '').trim() ? withCardText(b, word) : b)));
      wrote(into);
      return () => { setBoxes((prev) => prev.map((b) => (b.id === into && b.text === word ? withCardText(b, '') : b))); wrote(into); };
    }
    const at = place();
    const placement = addPlacement(boardMode, boxesRef.current);
    const made: Box = { id: generateId(), kind: 'text', x: at.x, y: at.y, w: NAMED_W, h: NEW_CARD_H, z: boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: word, ...(placement.mode === 'append' ? { seq: placement.seq } : {}) };
    setBoxes((prev) => [...prev, made]);
    if (!at.seen) requestAnimationFrame(() => requestAnimationFrame(() => canvasRef.current?.querySelector(`[data-box-id="${made.id}"]`)?.scrollIntoView({ block: 'nearest' })));
    return () => {
      const now = boxesRef.current.find((b) => b.id === made.id);
      if (!now || now.text !== word || now.fields || now.cardKind) return;   // she has made it her own since: it stays
      saveBoardBoxes(id, boxesRef.current);
      stashDeletedBoxes(id, [made.id]);
      setBoxes((prev) => prev.filter((b) => b.id !== made.id));
      lastSavedRef.current = boxesRef.current;
    };
  };

  const fill = (field: string, word: string) => {
    const at = card?.fields.find((f) => f.empty && f.name.trim().toLowerCase() === field.toLowerCase());
    if (!card || !at) return null;
    const into = card.id, fieldId = at.id;
    putAway();
    setBoxes((prev) => withCardValue(prev, into, fieldId, word));
    return () => setBoxes((prev) => (prev.find((b) => b.id === into)?.fields?.[fieldId] === word ? withCardValue(prev, into, fieldId, null) : prev));
  };

  // KEEP (INK, Dec 24): a Person's Card selected, the person goes in its Portrait; else a new Person Card, here, nameless, her caret in its name
  const keepHere = keepsHere(boxes, own, t);
  const keep: DiceKeep = {
    here: keepHere,
    card: keepHere && own ? own.id : null,
    press: (value) => {
      putAway();
      if (keepHere && own) {
        const into = own.id, was = own.fields?.[PORTRAIT];
        setBoxes((prev) => withKeptHere(prev, into, value, t, new Date().toISOString()));
        return () => setBoxes((prev) => withKeptHereUndone(prev, into, value, was));
      }
      const at = place(), placement = addPlacement(boardMode, boxesRef.current), made = generateId();
      const template: Box = { id: made, kind: 'text', x: at.x, y: at.y, w: NAMED_W, h: NEW_CARD_H, z: boxesRef.current.reduce((m, b) => Math.max(m, b.z), 0) + 1, text: '', ...(placement.mode === 'append' ? { seq: placement.seq } : {}) };
      setBoxes((prev) => withKeptNew(prev, template, value, t, new Date().toISOString()));
      const covered = !!faceOf(value);   // Faces is over the Board: its Card opens as the window goes (the undo's `show`)
      if (!covered) showCard?.(made);
      const undo: DiceUndo = () => {
        if (!keptNewIntact(boxesRef.current, made, value)) return;   // she has made it her own since: it stays
        saveBoardBoxes(id, boxesRef.current);
        stashDeletedBoxes(id, [made]);
        setBoxes((prev) => prev.filter((b) => b.id !== made));
        lastSavedRef.current = boxesRef.current;
      };
      if (covered) undo.show = () => showCard?.(made);
      return undo;
    },
  };

  return { card, name, fill, t, keep, ...(terrain ? { terrain } : {}) };
}
