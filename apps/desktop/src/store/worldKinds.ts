import type { Box } from '../types';
import type { DeskTermId } from './lexicon/terms';
import { kindsOn, withKind, withField } from './cardKinds';
import { liveBoxes } from './boxTombstones';
import { namesAPerson } from './keptNew';

// RULES, CANON, FACTIONS (PRESETS-B; Fable, Dec 24, 4:15 am, next-wave brief 1). Pure. Three starting layouts beside People and Houses, and Places: each is one ordinary Card kind with its lines, and ONE Card
// of it with the lines empty. Only the ids are fixed (as People's are), so a renamed kind or line still answers. Nothing new is saved.

export type WorldWhich = 'rules' | 'canon' | 'factions' | 'words';   // Words (TRUST; Fable, Dec 24, 10:18 am): the words her world made up
type Line = readonly [string, DeskTermId, 'text' | 'link', ('person' | 'faction' | 'page')?];
const KINDS: Record<WorldWhich, { id: string; name: DeskTermId; lines: readonly Line[] }> = {
  rules: { id: 'rule', name: 'worldKindRule', lines: [['does', 'ruleFieldDoes', 'text'], ['costs', 'ruleFieldCosts', 'text'], ['cant', 'ruleFieldCant', 'text'], ['whoknows', 'ruleFieldWho', 'text'], ['history', 'peopleFieldHistory', 'link', 'page']] },
  canon: { id: 'canon', name: 'worldKindCanon', lines: [['says', 'canonFieldSays', 'text'], ['from', 'canonFieldFrom', 'text'], ['where', 'canonFieldWhere', 'text'], ['mystory', 'canonFieldMine', 'text']] },
  // A Seat is a place (the picker of the Project's places) and a Sign a picture (the Board's pictures): both are known by their ids and name no kind, as a House's Seat and Crest are
  words: { id: 'word', name: 'worldKindWord', lines: [['alsocalled', 'peopleFieldAlsoCalled', 'text'], ['means', 'wordFieldMeans', 'text'], ['said', 'wordFieldSaid', 'text'], ['whose', 'wordFieldWhose', 'link', 'faction']] },
  factions: { id: 'faction', name: 'worldKindFaction', lines: [['leader', 'factionFieldLeader', 'link', 'person'], ['answersto', 'factionFieldAnswers', 'link', 'faction'], ['seat', 'peopleFieldSeat', 'link'], ['sign', 'factionFieldSign', 'link'],
    ['ally', 'factionFieldAlly', 'link', 'faction'], ['rival', 'factionFieldRival', 'link', 'faction'], ['history', 'peopleFieldHistory', 'link', 'page']] },
};

export const WORLD_KIND_IDS: readonly string[] = Object.values(KINDS).map((k) => k.id);
export const WORLD_FIELD_IDS: readonly string[] = Object.values(KINDS).flatMap((k) => k.lines.map(([id]) => id));

const plain = (s: string): string => s.replace(/\s+/g, ' ').trim().toLowerCase();

export interface WorldMade { next: Box[]; card: string | null }

/** The Board with the kind and one empty Card of it. A kind she already has (by its id, or by its name) is left as it is; the Card is added only when the Board has none of that kind. With both there the
 *  list comes back unchanged and `card` is null. */
export function withWorldKind(boxes: Box[], which: WorldWhich, say: (k: DeskTermId) => string, now: string, at: { id: string; x: number; y: number; w: number; h: number }): WorldMade {
  const { id, name, lines } = KINDS[which];
  const have = kindsOn(boxes);
  const found = have.find((k) => k.id === id) ?? have.find((k) => plain(k.name) === plain(say(name)));
  const kindId = found?.id ?? id;
  let out = boxes;
  if (!found) {
    // a link names the Board's own Person kind where she has one under another id
    const person = have.find((k) => k.id === 'person') ?? have.find((k) => plain(k.name) === plain(say('peopleKindPerson'))) ?? have.find((k) => namesAPerson(k.name, say('peopleKindPerson')));
    // and her own Faction kind the same way (a Word's Whose Word): the kind being made is the faction only when it is Factions
    const faction = id === 'faction' ? kindId : (have.find((k) => k.id === 'faction') ?? have.find((k) => plain(k.name) === plain(say('worldKindFaction'))))?.id ?? 'faction';
    const to = { person: person?.id ?? 'person', faction, page: 'page' };
    out = withKind(out, { id: kindId, name: say(name) }, now);
    for (const [field, term, type, target] of lines) out = withField(out, kindId, { id: field, name: say(term), type, ...(target ? { to: to[target] } : {}) }, now);
  }
  if (liveBoxes(out).some((b) => b.kind === 'text' && b.cardKind === kindId)) return { next: out, card: null };
  const z = out.reduce((m, b) => Math.max(m, b.z), 0) + 1;
  return { next: out.concat({ ...at, kind: 'text', z, text: '', cardKind: kindId, updatedAt: now }), card: at.id };
}
