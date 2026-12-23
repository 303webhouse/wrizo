import type { Box } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, withKind, withField } from './cardKinds';

// PEOPLE AND HOUSES, THE TWO KINDS (PRESETS-B; Fable, Dec 22: "a special card preset for character creation with a prebuilt set of connections to other special card presets for houses/clans", Nick;
// studio-people-brief-dec22.md). Pure. The kinds are ordinary Card kinds, written the way a kind she makes is written; only their ids are fixed (`person`, `house`, and the fields below), so the family
// chart can find them whatever she renames them. Nothing new is saved.

export type PeopleKind = 'person' | 'house';
const NAME: Record<PeopleKind, DeskTermId> = { person: 'peopleKindPerson', house: 'peopleKindHouse' };
/** id, name, type, and for a link what it lists: a kind of the two, or a Page. The picture and place links name nothing yet: their pickers come next */
const FIELDS: Record<PeopleKind, readonly (readonly [string, DeskTermId, 'text' | 'link', (PeopleKind | 'page')?])[]> = {
  person: [['parent', 'peopleFieldParent', 'link', 'person'], ['parent2', 'peopleFieldOtherParent', 'link', 'person'], ['partner', 'peopleFieldPartner', 'link', 'person'], ['house', 'peopleKindHouse', 'link', 'house'],
    ['born', 'peopleFieldBorn', 'text'], ['portrait', 'peopleFieldPortrait', 'link'], ['bio', 'peopleFieldBio', 'link', 'page']],
  house: [['crest', 'peopleFieldCrest', 'link'], ['history', 'peopleFieldHistory', 'link', 'page'], ['seat', 'peopleFieldSeat', 'link']],
};

/** The app's two kinds and their fields: the only ids a saved Board preset keeps (store/boardPreset.ts). They are not ids of anything of hers. */
export const PEOPLE_KIND_IDS: ReadonlySet<string> = new Set(Object.keys(FIELDS));
export const PEOPLE_FIELD_IDS: ReadonlySet<string> = new Set(Object.values(FIELDS).flatMap((list) => list.map(([id]) => id)));

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** The Board with the two kinds. A kind she already has (by its fixed id, or by its name) is left as it is and only what is missing is added; with both there the list comes back unchanged. No Card is made. */
export function withPeopleKinds(boxes: Box[], say: (k: DeskTermId) => string, now: string): Box[] {
  const have = kindsOn(boxes);
  const found = (which: PeopleKind) => have.find((k) => k.id === which) ?? have.find((k) => plain(k.name) === plain(say(NAME[which])));
  const ids: Record<PeopleKind, string> = { person: found('person')?.id ?? 'person', house: found('house')?.id ?? 'house' };
  let out = boxes;
  for (const which of ['person', 'house'] as const) {
    if (found(which)) continue;
    out = withKind(out, { id: which, name: say(NAME[which]) }, now);
    for (const [id, name, type, to] of FIELDS[which]) out = withField(out, which, { id, name: say(name), type, ...(to ? { to: to === 'page' ? 'page' : ids[to] } : {}) }, now);
  }
  return out;
}
