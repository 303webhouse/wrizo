import { generateId } from '../store/persistence';
import { kindsOn, withKindDef } from '../store/cardKinds';
import { nameKey } from '../store/cardNames';
import type { CardKindDef, Stroke } from '../types';
import { AFTER_HERS, bottomOf } from '../store/visualPresets';
import type { Shape, Spot } from './shapes';

// her Board's own kind that a dealt kind would stand for: the same id, else the same name
const kindAlready = (existing: Box[], def: CardKindDef): string | null => {
  const have = kindsOn(existing);
  return (have.find((k) => k.id === def.id) ?? have.find((k) => nameKey(k.name) === nameKey(def.name)))?.id ?? null;
};
import type { Box } from '../types';
import type { DeckDefinition, DeckAnswers } from './types';

// The deck engine's pure heart: turns a deck's declared card set (DealtCardSpec[], local `key`s only) into a real Box[] (generated ids, real 'connection' threads) without touching persistence. Zero schema: a dealt card has the same shape as a hand-typed "Add card" box and owes its template nothing, except that a guided step (a Tier 1 deck's dealt card) carries ONE pointer, `deckStep: { deck, step }`, and its question as `prompt`, both optional, written only here on a NEW deal. `spec.title`/`spec.body` arrive already resolved through deskTerm() (see decks/types.ts's DealtCardSpec). Threads dedupe either direction (as BoardEditor's finishThreadDrag does), so two cards naming each other mint ONE connection. Callers own the one mutation, always the ordinary boxes-array path (saveBoardBoxes for a new board; plain setBoxes on the Board, riding its debounced autosave, since a separate saveBoardBoxes there would race the unflushed in-memory boxes). [engine §1]
export interface MaterializedDeal {
  boxes: Box[];
  firstCardId: string;
  dealtIds: string[];
  // W3 - the cards that are grafted to a page (From my pages), in dealt order: the caller grafts them through the board once the cards are on it. Empty for every other deck.
  grafts: { boxId: string; entryId: string }[];
  // where the set was put under what she already had: its highest Card, for the Board to show her; null where nothing moved
  underTop: string | null;
}

/** `room`: how much of the Board she sees, its height by its width (`h`), and who knows the shapes (`of`, drawn `w` wide: decks/shapes.ts, handed in by the Board, so that the first file, which deals a Project's Boards, carries none of them): a preset's shape is laid to be seen whole in it. Without it, and for a preset with no shape for that many notes, the deal stands where the deck's own file puts it. */
export function materializeDeck(deck: DeckDefinition, answers: DeckAnswers, existing: Box[], strokes: Stroke[] = [], room?: { h: number; w: number; of: (id: string, n: number) => Shape | null }): MaterializedDeal {
  const dealt = deck.deal(answers), shape = room ? room.of(deck.id, dealt.length) : null, SHAPE_W = room?.w ?? 1;
  let k = shape ? Math.min(1, Math.max(0.56, (room!.h * SHAPE_W) / shape.h)) : 1;   // pressed flatter where the window is, never narrower
  const tall = (at: Spot) => Math.max(84, at.h * (at.h > 130 ? k : Math.max(k, 0.8)));
  // and never so flat that one note comes to lie on the next (FIX, Jan 1: the ledger of seven on a laptop): then the Board is scrolled
  if (shape) for (let n = 0; n < 3; n += 1) for (const a of shape.spots) for (const b of shape.spots) if (b.y - a.y > 1 && Math.abs(a.x - b.x) < (a.w + b.w) / 2) k = Math.max(k, Math.min(1, ((tall(a) + tall(b)) / 2 + 12) / (b.y - a.y)));
  const specs = shape ? dealt.map((s, i) => { const at = shape.spots[i], h = tall(at); return { ...s, x: (at.x - at.w / 2) / SHAPE_W, y: Math.max(0.012, (at.y * k - h / 2) / SHAPE_W), w: at.w / SHAPE_W, h: h / SHAPE_W }; }) : dealt;
  // A BOARD SHE IS USING (Fable, Dec 23): the whole set goes under the lowest thing of hers, Card or ink, its own shape unchanged; on an empty Board nothing moves
  const hers = bottomOf(existing, strokes);
  const top = specs.reduce<(typeof specs)[number] | null>((hi, s) => (!hi || s.y < hi.y ? s : hi), null);
  const down = hers === null || !top ? 0 : Math.max(0, hers + AFTER_HERS - top.y);
  const maxZ = existing.reduce((m, b) => Math.max(m, b.z), 0);
  const idByKey = new Map<string, string>();
  for (const spec of specs) idByKey.set(spec.key, generateId());

  const cardBoxes: Box[] = specs.map((spec, i) => {
    const id = idByKey.get(spec.key)!;
    const box: Box = {
      id, kind: 'text', x: spec.x, y: spec.y + down, w: spec.w, h: spec.h,
      z: maxZ + 1 + i,
      text: `${spec.title}\n${spec.body}`,
    };
    // W3 - a guided step's question and its step key ride along as the two optional additive box fields; a card dealt without them gets neither key (byte-identical to before).
    if (spec.prompt) box.prompt = spec.prompt;
    if (spec.deckStep) box.deckStep = spec.deckStep;
    if (shape) box.shaped = true;
    if (spec.kind) box.cardKind = kindAlready(existing, spec.kind) ?? spec.kind.id;
    return box;
  });

  const grafts: { boxId: string; entryId: string }[] = [];
  specs.forEach(spec => { if (spec.graftTo) grafts.push({ boxId: idByKey.get(spec.key)!, entryId: spec.graftTo }); });

  const threadBoxes: Box[] = [];
  const seenPairs = new Set<string>();
  let threadZ = maxZ + 1 + cardBoxes.length;
  for (const spec of specs) {
    if (shape || !spec.threadTo || spec.threadTo.length === 0) continue;   // a shape's own lines say what follows what
    const fromId = idByKey.get(spec.key);
    if (!fromId) continue;
    for (const otherKey of spec.threadTo) {
      const toId = idByKey.get(otherKey);
      if (!toId || toId === fromId) continue;
      const pairKey = [fromId, toId].sort().join('|');
      if (seenPairs.has(pairKey)) continue;
      seenPairs.add(pairKey);
      threadBoxes.push({
        id: generateId(), kind: 'connection', x: 0, y: 0, w: 0, h: 0,
        z: threadZ++, connA: fromId, connB: toId,
      });
    }
  }

  // a kind the cards are dealt as, once, where the Board has none by its id or by her own name for it
  const now = new Date().toISOString();
  const defs = [...new Map(specs.flatMap((s) => (s.kind ? [[s.kind.id, s.kind] as const] : []))).values()].reduce((out, def) => (kindAlready(existing, def) ? out : withKindDef(out, def, now)), [] as Box[]);

  return {
    boxes: [...cardBoxes, ...threadBoxes, ...defs],
    firstCardId: specs.length > 0 ? idByKey.get(specs[0].key)! : '',   // W3: a deal of nothing (From my pages with no pages picked) is empty, not a crash
    dealtIds: cardBoxes.map(b => b.id),
    grafts,
    underTop: down && top ? idByKey.get(top.key)! : null,
  };
}
