// THE WEB'S FACTS (VISUAL-B; links-web-index-brief-dec24.md, A): this Board's Cards, and every tie the app already knows between them - a line she drew or a Card connected to a Card (a `connection` box), and a field
// that holds a Card on this Board (a parent, a partner, a House, a Home, or a link field of her own). A picture, a crest or a portrait is a face, never a tie. Worked out from the Board's own boxes: nothing is saved.
import type { Box } from '../../types';
import { liveBoxes } from '../../store/boxTombstones';
import { kindsOn } from '../../store/cardKinds';
import { firstPlainLine } from '../../store/entryText';
import { isPictureField } from '../../store/peoplePickers';
import { isKept } from '../../store/keptPerson';
import { pictureOfSlot } from '../../store/ownPicture';

export type WebKind = 'person' | 'place' | 'house' | 'event' | 'other';
export interface WebCard { id: string; name: string; kind: WebKind; /** her own name for the kind, or the app's */ kindName: string; ties: number; /** a file: her picture, portrait, crest or Sign */ picture?: string; /** her Portrait as saved, when it is a person kept from the tray (store/keptPerson.ts) */ kept?: unknown }
export interface Web { cards: WebCard[]; ties: [string, string][] }

export function webKind(id: string | undefined, name: string): WebKind {
  const n = name.replace(/\s+/g, ' ').trim().toLowerCase();
  if (id === 'person' || n === 'person' || n === 'character') return 'person';
  if (id === 'studio-place' || n === 'place' || n === 'location') return 'place';
  if (id === 'house' || n === 'house' || n === 'family' || n === 'faction') return 'house';
  return id === 'event' || n === 'event' ? 'event' : 'other';
}

export function webOf(boxes: readonly Box[], boardId: string): Web {
  const live = liveBoxes(boxes as Box[]);
  const names = new Map(kindsOn(live).map((k) => [k.id, k.name]));
  const all = new Map(live.filter((b) => b.kind === 'text').map((b) => [b.id, b]));
  const linked = (v: unknown): Box | undefined => {
    if (!v || typeof v !== 'object') return undefined;
    const { e, b } = v as { e?: string; b?: string };
    return e === boardId && b ? all.get(b) : undefined;
  };
  const pairs = new Map<string, [string, string]>();
  const tie = (a: string, b: string) => { if (a !== b && all.has(a) && all.has(b)) pairs.set(a < b ? `${a}\n${b}` : `${b}\n${a}`, a < b ? [a, b] : [b, a]); };
  const faces = new Map<string, string>(), lent = new Set<string>();   // a Card that only lends its picture is no dot of its own
  const people = new Map<string, unknown>();   // a person kept from the Silhouettes tray stands in her Card's Portrait: a face, though nothing is linked
  for (const box of live) if (box.kind === 'connection' && box.connA && box.connB) tie(box.connA, box.connB);
  for (const card of all.values()) {
    if (card.file) faces.set(card.id, card.file);
    for (const [field, v] of Object.entries(card.fields ?? {})) {
      const face = isPictureField(field) || field === 'sign';   // a Faction's Sign is a face, as a House's crest is (Fable, Dec 24, 4:13 am)
      const own = face ? pictureOfSlot(v, () => undefined) : undefined; if (own) { faces.set(card.id, own); continue; }
      if (face && isKept(v)) { people.set(card.id, v); continue; }
      const end = linked(v);
      if (!end) continue;
      if (face) { if (end.file) { faces.set(card.id, end.file); if (end.id !== card.id) lent.add(end.id); } continue; }
      tie(card.id, end.id);
    }
  }
  const count = new Map<string, number>();
  for (const [a, b] of pairs.values()) { count.set(a, (count.get(a) ?? 0) + 1); count.set(b, (count.get(b) ?? 0) + 1); }
  const cards: WebCard[] = [];
  for (const card of all.values()) {
    const name = firstPlainLine(card.text ?? '') ?? '', ties = count.get(card.id) ?? 0;
    if (!ties && (!name || lent.has(card.id))) continue;
    const kindName = card.cardKind ? names.get(card.cardKind) ?? '' : '', picture = faces.get(card.id), kept = people.get(card.id);
    cards.push({ id: card.id, name, kind: webKind(card.cardKind, kindName), kindName, ties, ...(picture ? { picture } : {}), ...(kept ? { kept } : {}) });
  }
  return { cards, ties: [...pairs.values()] };
}
