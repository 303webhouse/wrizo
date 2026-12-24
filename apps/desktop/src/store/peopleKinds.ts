import type { Box } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, withKind, withField, moveField, fieldsOfKind } from './cardKinds';
import { STUDIO_KIND_ID, STUDIO_FIELD_ID, STUDIO_WHERE_ID, placeKindId } from './studioFind';
import { SOURCE_KIND_ID, SOURCE_FIELD_IDS } from './sourceKind';
import { EVENT_KIND_ID, WHEN_ID } from './eventKind';
import { WORLD_KIND_IDS, WORLD_FIELD_IDS } from './worldKinds';

// PEOPLE AND HOUSES, THE TWO KINDS (PRESETS-B; Fable, Dec 22: "a special card preset for character creation with a prebuilt set of connections to other special card presets for houses/clans", Nick;
// studio-people-brief-dec22.md). Pure. The kinds are ordinary Card kinds, written the way a kind she makes is written; only their ids are fixed (`person`, `house`, and the fields below), so the family
// chart can find them whatever she renames them. Nothing new is saved.

export type PeopleKind = 'person' | 'house';
const NAME: Record<PeopleKind, DeskTermId> = { person: 'peopleKindPerson', house: 'peopleKindHouse' };
/** id, name, type, and for a link what it lists: a kind of the two, or a Page. The picture and place links name nothing yet: their pickers come next */
const FIELDS: Record<PeopleKind, readonly (readonly [string, DeskTermId, 'text' | 'link', (PeopleKind | 'page')?])[]> = {
  person: [['alsocalled', 'peopleFieldAlsoCalled', 'text'], ['parent', 'peopleFieldParent', 'link', 'person'], ['parent2', 'peopleFieldOtherParent', 'link', 'person'], ['partner', 'peopleFieldPartner', 'link', 'person'], ['house', 'peopleKindHouse', 'link', 'house'],
    ['born', 'peopleFieldBorn', 'text'], ['portrait', 'peopleFieldPortrait', 'link'], ['bio', 'peopleFieldBio', 'link', 'page']],
  house: [['crest', 'peopleFieldCrest', 'link'], ['history', 'peopleFieldHistory', 'link', 'page'], ['seat', 'peopleFieldSeat', 'link']],
};

// THE PLACE (place-card-brief-dec22.md; Nick, Dec 22, 8:16 pm). One Place kind: the one Find Places makes (store/studioFind.ts), whose From and Where stay as they are. These seven are added to it.
const PLACE_FIELDS: readonly (readonly [string, DeskTermId, 'text' | 'link', 'page'?])[] = [['alsocalled', 'peopleFieldAlsoCalled', 'text'], ['picture', 'cardFieldPicture', 'link'], ['size', 'placeFieldSize', 'text'],
  ['condition', 'placeFieldCondition', 'text'], ['terrain', 'placeFieldTerrain', 'text'], ['weather', 'placeFieldWeather', 'text'], ['history', 'peopleFieldHistory', 'link', 'page']];

/** The app's kinds and their fields: the only ids a saved Board preset keeps (store/boardPreset.ts). They are not ids of anything of hers. */
export const PEOPLE_KIND_IDS: ReadonlySet<string> = new Set([...Object.keys(FIELDS), STUDIO_KIND_ID, SOURCE_KIND_ID, EVENT_KIND_ID, ...WORLD_KIND_IDS]);
export const PEOPLE_FIELD_IDS: ReadonlySet<string> = new Set([...Object.values(FIELDS).flatMap((list) => list.map(([id]) => id)), ...PLACE_FIELDS.map(([id]) => id), STUDIO_FIELD_ID, STUDIO_WHERE_ID, ...SOURCE_FIELD_IDS, WHEN_ID, ...WORLD_FIELD_IDS]);

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

/** The Board with the two kinds. A kind she already has (by its fixed id, or by its name) is left as it is and only what is missing is added; with both there the list comes back unchanged. No Card is made. */
export function withPeopleKinds(boxes: Box[], say: (k: DeskTermId) => string, now: string): Box[] {
  const have = kindsOn(boxes);
  const found = (which: PeopleKind) => have.find((k) => k.id === which) ?? have.find((k) => plain(k.name) === plain(say(NAME[which])));
  const ids: Record<PeopleKind, string> = { person: found('person')?.id ?? 'person', house: found('house')?.id ?? 'house' };
  let out = boxes;
  // the preset's own Person from before Also Called gets it now, first under the words; never by itself, and never a second one (one she removed stays removed: withField refuses its id). A kind SHE made and
  // called Person is left as it is, as ever
  const person = have.find((k) => k.id === 'person');
  if (person && !person.fields.some((f) => f.id === 'alsocalled' || plain(f.name) === plain(say('peopleFieldAlsoCalled')))) {
    out = moveField(withField(out, person.id, { id: 'alsocalled', name: say('peopleFieldAlsoCalled'), type: 'text' }, now), person.id, 'alsocalled', 0, now);
  }
  for (const which of ['person', 'house'] as const) {
    if (found(which)) continue;
    out = withKind(out, { id: which, name: say(NAME[which]) }, now);
    for (const [id, name, type, to] of FIELDS[which]) out = withField(out, which, { id, name: say(name), type, ...(to ? { to: to === 'page' ? 'page' : ids[to] } : {}) }, now);
  }
  return out;
}

/** The Board with the Place kind. Find Places' own kind, or one she called Place, is hers already: only the fields that are missing are added (by their id, or by their name), a renamed one keeps her name, a removed
 *  one stays removed. With nothing to add the list comes back unchanged. No Card is made. */
export function withPlaces(boxes: Box[], say: (k: DeskTermId) => string, now: string): Box[] {
  const have = kindsOn(boxes);
  const kind = have.find((k) => k.id === placeKindId(boxes));
  const id = kind?.id ?? STUDIO_KIND_ID;
  let out = kind ? boxes : withKind(boxes, { id, name: say('placeKind') }, now);
  for (const [field, name, type, to] of PLACE_FIELDS) {
    if (kind?.fields.some((f) => f.id === field || (!f.hidden && plain(f.name) === plain(say(name))))) continue;
    out = withField(out, id, { id: field, name: say(name), type, ...(to ? { to } : {}) }, now);
  }
  return out;
}

/** Whether this Board's Place kind has been given the Place Card's fields: its Cards then open with their face and fields. Without them (Find Places alone) a Place Card keeps Studio's own few rows. */
export const hasPlaceCard = (boxes: Box[]): boolean => fieldsOfKind(boxes, placeKindId(boxes)).some((f) => PLACE_FIELDS.some(([id]) => id === f.id));
