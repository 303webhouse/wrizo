import type { Box } from '../types';
import { liveBoxes } from '../store/boxTombstones';
import { kindsOn, rowsOfCard } from '../store/cardKinds';
import { isPictureField } from '../store/peoplePickers';
import { faceOf, isKept, keptOf } from '../store/keptPerson';
import { namesAPerson } from '../store/keptNew';
import { sizeAt } from '../store/sizeAt';
import { useFileUrl } from '../store/useFileUrl';
import { faceKind } from './CardFields';
import { KeptFigure } from './KeptFigure';
import { pictureOfSlot } from '../store/ownPicture';

// THE FACE ON A BOARD'S CARD (PRESETS-B; Fable, Dec 24, 1:51 am: "yes, faces on Board Cards, pictures and kept persons alike"). Only where the Portrait holds something: a Person's picture or kept person, a House's
// mark. A Card whose Portrait holds nothing is drawn as it always was. A Card too narrow to give the words 140 px beside the face shows none. Drawn only: opening a Board saves nothing.
export interface BoardFace { kind: 'person' | 'house'; file?: string; kept?: unknown; /** the Board it is on: how its cast is drawn */ of?: string }

export function boardFaces(boxes: readonly Box[], boardId: string): Map<string, BoardFace> {
  const live = liveBoxes(boxes as Box[]), out = new Map<string, BoardFace>();
  for (const card of live) {
    // only a Card with something in a picture field is looked at further: this is read again as she drags, over every Card of the Board
    if (card.kind !== 'text' || !card.cardKind || !Object.entries(card.fields ?? {}).some(([id, v]) => isPictureField(id) && v && typeof v === 'object')) continue;
    // a kind she called Character is a Person (Fable, Dec 27): the face she kept on one shows on its Card too
    const kind = faceKind(live, card) ?? (namesAPerson(kindsOn(live).find((k) => k.id === card.cardKind)?.name ?? '') ? 'person' : null);
    if (kind !== 'person' && kind !== 'house') continue;
    const value = rowsOfCard(live, card).find((r) => isPictureField(r.id))?.value;
    if (!value || typeof value !== 'object') continue;
    const file = pictureOfSlot(value, (e, b) => (e === boardId ? live.find((x) => x.id === b) : undefined));
    if (!file && isKept(value)) { if (kind === 'person' && (keptOf(value) || faceOf(value))) out.set(card.id, { kind, kept: value, of: boardId }); continue; }
    if (file) out.set(card.id, { kind, file });
  }
  return out;
}

// A WORD'S CARD (PRESETS-B; Fable, Dec 24, 3:16 pm): under her word, What It Means, small and cut at two lines, as the Glossary has it. Drawn only: the Card's words stay hers, and nothing new is kept.
export function boardMeanings(boxes: readonly Box[]): Map<string, string> {
  const live = liveBoxes(boxes as Box[]), out = new Map<string, string>();
  for (const card of live) {
    // the cheap test first: this is read again as she drags, over every Card of the Board
    const means = (card.fields as Record<string, unknown> | undefined)?.means;
    if (card.kind !== 'text' || !card.cardKind || typeof means !== 'string' || !means.trim()) continue;
    if (card.cardKind !== 'word' && kindsOn(live).find((k) => k.id === card.cardKind)?.name.trim().toLowerCase() !== 'word') continue;
    out.set(card.id, means.replace(/\s+/g, ' ').trim());
  }
  return out;
}

const WORDS_LEAST = 140, GAP = 10;
/** is this Card wide enough (px) for the face and 140 px of words beside it */
export const faceFits = (cardW: number, padX: number, winW: number): boolean => cardW - 2 * padX - 2 - GAP - sizeAt(winW, 42, 72) >= WORDS_LEAST;

export function BoardFaceMark({ face }: { face: BoardFace }) {
  const url = useFileUrl(face.file);
  return (
    <span className="wz-bc-face" data-bc-face={face.kind} aria-hidden="true">
      {face.kept ? <KeptFigure value={face.kept} of={face.of} /> : url ? <img src={url} alt="" draggable={false} /> : null}
    </span>
  );
}
