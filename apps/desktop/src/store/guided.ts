import type { Box } from '../types';
import { graftsOf } from './grafts';
import { sectionsOf, type Place } from './place';
import { firstLine } from './entryText';
import { liveBoxes } from './boxTombstones';

// W3 (guided paths) - the PURE reading of a dealt step. A card's text is `Title\nbody`; a dealt Tier 1 card is `Title\n` (an EMPTY body) and carries its question as `prompt`
// (types/index.ts). Everything here reads the box; nothing writes. The placeholder is never part of `text`, so nothing that reads the writer's words can ever see it.

/** The card's title line and its body (everything after the first newline). A card with no newline has an empty body. */
export function splitCard(text: string | undefined): { title: string; body: string } {
  const t = text ?? '';
  const nl = t.indexOf('\n');
  return nl < 0 ? { title: t, body: '' } : { title: t.slice(0, nl), body: t.slice(nl + 1) };
}

/** True when the card's body holds no words (whitespace only). */
export function bodyIsEmpty(text: string | undefined): boolean {
  return splitCard(text).body.trim() === '';
}

/** The question to show as this card's placeholder, or null: only a hand-dealt TEXT card that carries a prompt, is not a ported mirror, and has no body yet. */
export function promptToShow(box: Pick<Box, 'kind' | 'text' | 'prompt' | 'sourceEntryId'>): string | null {
  if (box.kind !== 'text' || box.sourceEntryId || !box.prompt) return null;
  return bodyIsEmpty(box.text) ? box.prompt : null;
}

/** VISUAL 2.5: the grey line a card's face shows. A dealt step has a title line, so promptToShow's body rule stands. A prompted card that is no dealt step (a Visual preset's) has none: her first word is
 *  not a title, so its question shows only while the card holds nothing at all, and comes back when she empties it. */
export function greyToShow(box: Pick<Box, 'kind' | 'text' | 'prompt' | 'sourceEntryId' | 'deckStep'>): string | null {
  // PROBE (side branch): a prompted card that holds only its first line as made (one line and its line end) still shows its question; any word under it hides it
  return !box.deckStep && box.text?.trim() && !/^[^\n]*\n$/.test(box.text) ? null : promptToShow(box);
}

/** Coverage, the body half: the card holds the writer's words. */
export function hasWriterText(box: Pick<Box, 'text'>): boolean {
  return !bodyIsEmpty(box.text);
}

/** KINDLED (W1's Walk and W5's coverage read it): a card is kindled when its body has the writer's text OR the card has a graft to a page, OR (a step) any of its children is. A graft to another CARD does not
 *  count - it is a connection, not a page the writer wrote. `boardId` is the board the card lives on; `boxes` (optional) is that board's live boxes, as graftsOf takes them. */
export function kindled(boardId: string, box: Pick<Box, 'id' | 'text'>, boxes?: readonly Box[]): boolean {
  if (begun(boardId, box, boxes)) return true;
  // ADD SCENES: a parent is kindled when it OR any of its (live) children is - the children have their own kindled, one level deep
  if (!boxes) return false;
  return liveBoxes(boxes).some((c) => c.parentId === box.id && c.kind === 'text' && begun(boardId, c, boxes));
}

/** A card's OWN begun-ness: the writer's words, or a graft to a page. */
function begun(boardId: string, box: Pick<Box, 'id' | 'text'>, boxes?: readonly Box[]): boolean {
  if (hasWriterText(box)) return true;
  const g = graftsOf({ entryId: boardId, boxId: box.id }, boxes);
  return g.Pages.length + g.Sources.length + g.Boards.length > 0;
}

// Lit: the writer has marked this step finished - her statement, not a measurement (kindled() never reads it) [guided §1]
export function isLit(box: Pick<Box, 'lit'>): boolean {
  return box.lit === true;
}

/** Mark or unmark ONE card lit. ON writes `lit: true`; OFF REMOVES the key (absent = not lit, so there is one way to be unlit). Either way the card's `updatedAt` is stamped, because that per-box change time is what
 *  decides a sync merge (store/boxTombstones.ts changedAt): the newer mark or unmark wins on every device. Pure: the other cards are returned as the very same objects. */
export function withLit(boxes: readonly Box[], id: string, on: boolean, now: string): Box[] {
  return boxes.map((b) => {
    if (b.id !== id) return b;
    if (on) return { ...b, lit: true, updatedAt: now };
    const { lit: _l, ...rest } = b;
    void _l;
    return { ...rest, updatedAt: now };
  });
}

// the pages of the writer's CURRENT PLACE, in the writer's own order - not the board's own set, so a brand-new board's preset still works; boards, system boards and plan faces never listed [guided §2]
export function pagesOfPlace(place: Pick<Place, 'kind' | 'id'>): { id: string; title: string }[] {
  return sectionsOf(place, 'pages').flatMap(g => g.items).map(e => ({ id: e.id, title: firstLine(e.text) }));
}
