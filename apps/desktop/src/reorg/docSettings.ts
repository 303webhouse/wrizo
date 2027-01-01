import type { DocAsset, DocSettings, JournalEntry, Project, StyleGuide } from '../types';
import { PAGE_SETTINGS_FALLBACK } from '../types';
import { getJournalEntry, getProject, isAutoSet, peekJournalEntries, peekJournalEntry, peekProject, saveJournalEntry, saveProject } from '../store/persistence';
import { specialOf } from './docKinds';
import { REORG } from './flag';
import { typeOf as typeFromFacts } from './pageTypes';

// A DOC'S OWN SETTINGS (Fable, Nov 20; Nick ruled: "build the Doc-wide settings column"). A setting that belongs to the whole Doc (its style guide, how it goes out) lives in the Doc's OWN record, the projects
// row's `docSettings` (one nullable jsonb column, the `tutor` recipe: types/records.ts, server migrate.ts and sync.ts), and never in whichever Part happens to be first.
//   - Saved to the ACCOUNT and synced with the project, like every other thing she changes. Every key is ABSENT until she chooses (never null); the last key removed leaves docSettings = {} (an empty record: a push
//     with no field at all, from an older device, is kept as stored by the server's coalesce, so a clear has to be written), and a Doc that never chose has no docSettings and syncs byte-identically to today. A key this client does not know (a newer client's) is carried through every write.
//   - A made Doc (a set the writer made) is the Doc. A LOOSE page (the app's own set, one Part) is its own Doc: the shared set it sits in is never written; its style guide is the key a page already has
//     (pageSettings.styleGuide), and it has no export setting to keep (refused, not stored).
//   - READ: a made Doc's own style guide wins for every Part; with none on the Doc, the Part's own page says (what a page held before the column), else none.
// Writes go through the store's own saves (saveProject / saveJournalEntry); nothing here touches a word, an order or a name.

export const STYLE_GUIDES = ['mla', 'apa', 'chicago', 'ap'] as const;
export const isStyleGuide = (v: unknown): v is StyleGuide => typeof v === 'string' && (STYLE_GUIDES as readonly string[]).includes(v);
const EXPORT_FORMATS = ['md', 'txt', 'html'] as const;
const isExportFormat = (v: unknown): v is 'md' | 'txt' | 'html' => typeof v === 'string' && (EXPORT_FORMATS as readonly string[]).includes(v);

// THE PAGE'S TYPE, AND THE MIDDLE TAB SHE SWAPPED TO (Fable, Dec 22: "kept where INK says: docSettings.menuType; on a Page with no Doc record, its own pageSettings"). Absent = no type: today's menus. The six
// she may choose are reorg/pageTypes.ts's CHOSEN (a script is not chosen: it is its structure); the three tabs are its CHOICES. This is the one writer: a preset, and Page Settings' two rows.
export const CHOSEN_TYPES = ['blank', 'story', 'poem', 'paper', 'work', 'article'] as const;
const MIDDLE_TABS = ['ink', 'names', 'figures'] as const;
// and the eye's choice on a typed Text tab ("remembered beside the type, on that Page only", Fable, 9:19 pm)
const TYPE_KEYS = ['menuType', 'middleTab', 'menuShown'] as const;
const isTypeValue = (k: (typeof TYPE_KEYS)[number], v: unknown): boolean => v === null || (k === 'menuShown' ? v === true : (k === 'menuType' ? CHOSEN_TYPES : MIDDLE_TABS as readonly string[]).includes(v as never));

/** What a write may carry. `null` (or 'none' for the style guide) clears the key; absent leaves it alone. */
export interface DocSettingsPatch { /** how the Project's people are drawn; null takes it off (the Graphic Novel) */ castHand?: 'novel' | 'lino' | null; menuType?: (typeof CHOSEN_TYPES)[number] | null; middleTab?: (typeof MIDDLE_TABS)[number] | null; menuShown?: true | null; /** her place in the Guide's walk; null takes the key off */ walk?: { stepId: string } | null; styleGuide?: StyleGuide | 'none' | null; export?: { format?: 'md' | 'txt' | 'html'; includePlan?: boolean | null; attach?: string[] | null; /** the Export window's memory (reorg/exportMemory.ts checks the values); null takes the key off */ last?: string | null; name?: string | null; comments?: true | null; picks?: import('./docFormat').DocFormat | Record<string, unknown> | null; author?: string | null; cover?: string | null } | null; colourScheme?: ColourScheme }

/** The key an asset of the Doc is ticked under for export (item 5b): its entry's id, then "|", then the card's id when it is one card of a board ("page-1|", "board-1|c1"). */
export const attachKey = (a: { entryId: string; boxId?: string }): string => a.entryId + '|' + (a.boxId ?? '');
const isAttachList = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string' && x.length > 0);
// COLOUR B (Nick, Nov 21 4:53 pm: "each Doc keeps its own scheme, saved with the account"; Fable 4:58 pm: doc_settings.colourScheme = 'default' | 'muted' |
// 'vivid', written through this guard and MERGED with the Doc's other keys). A made Doc only: a loose page has no Doc record of its own, so it
// keeps Default (refused here, not stored).
export const COLOUR_SCHEMES = ['default', 'muted', 'vivid'] as const;
export type ColourScheme = (typeof COLOUR_SCHEMES)[number];
export const isColourScheme = (v: unknown): v is ColourScheme => typeof v === 'string' && (COLOUR_SCHEMES as readonly string[]).includes(v);
/** The scheme this Part's Doc draws in: the Doc's own, else Default (a loose page, a missing page, a stray value). */
export function colourSchemeOf(entryId: string): ColourScheme {
  const s = docSettingsOf(entryId).colourScheme;
  return isColourScheme(s) ? s : 'default';
}

/** The set she made that this page is a Part of; null for a loose page (the app's own set, or none). */
function madeDocOf(entry: JournalEntry): Project | null {
  const set = entry.projectId ? getProject(entry.projectId) : null;
  return set && !isAutoSet(set) ? set : null;
}

/** The same set, looked at and not copied: for the readers that run on every draw (K13: whoever only looks, peeks; whoever changes or keeps, copies). */
function lookDocOf(entry: Readonly<JournalEntry>): Readonly<Project> | null {
  const set = entry.projectId ? peekProject(entry.projectId) : null;
  return set && !isAutoSet(set) ? set : null;
}

/** The Doc's own settings as stored (an empty object when it chose none). A loose page has none of its own here. A look at the stored set, then a copy of its settings alone (small), never of the Page. */
export function docSettingsOf(entryId: string): DocSettings {
  const e = peekJournalEntry(entryId);
  const set = e ? lookDocOf(e) : null;
  return set && set.docSettings ? (JSON.parse(JSON.stringify(set.docSettings)) as DocSettings) : {};
}

/** The style guide this Part is under: its Doc's own, else the page's own, else none. */
export function styleGuideOf(entryId: string): StyleGuide | null {
  const e = peekJournalEntry(entryId);
  if (!e) return null;
  const set = lookDocOf(e);
  if (set && isStyleGuide(set.docSettings?.styleGuide)) return set.docSettings.styleGuide;
  return isStyleGuide(e.pageSettings?.styleGuide) ? e.pageSettings.styleGuide : null;
}

/** The type of a Page, as its menus are chosen (reorg/pageTypes.ts typeOf, the table's own rule): a Page whose structure is a script is a script (a real screenplay keeps no type), a Board has none; otherwise the one kept in its Doc's `docSettings.menuType`, else the page's own `pageSettings.menuType`; null for a Page that has none, which keeps today's menus. Written by Page Settings and by a preset (their tips); read here, once. */
export function menuTypeOf(entryId: string): string | null {
  const e = peekJournalEntry(entryId);
  if (!e) return null;
  const own = keptOfType(e, 'menuType');
  return typeFromFacts({ pageType: e.pageType, menuType: typeof own === 'string' && own ? own : null });
}

type TypeKey = (typeof TYPE_KEYS)[number];
const ownOf = (e: Readonly<JournalEntry>, k: TypeKey): unknown => (e.pageSettings as unknown as Record<string, unknown> | undefined)?.[k] ?? undefined;

/** ONE DOC, ONE TYPE (Fable, Dec 31). What is kept for this Page under one of the type's keys: its Doc's own; else the Page's; else the one the Section the Doc begins with was born with. The New window's Story keeps its type on the
 *  Section she begins with, so a Section she added stood in the menus of a Page with no type (Ink for Names, no Story in its Text menu, another file from Export). That Section and no other: read from whichever Section
 *  had a type, one poem added to a book made every chapter a poem (no chapter openings in Export, the prose rows gone). What stands in front of the writing (a Title Page, an epigraph, the contents) is not where it begins. */
export function keptOfType(e: Readonly<JournalEntry>, k: TypeKey): unknown {
  const set = lookDocOf(e);
  const kept = (set?.docSettings as Record<string, unknown> | undefined)?.[k] ?? ownOf(e, k);
  if (kept !== undefined || !set) return kept;
  const at = (x: Readonly<JournalEntry>): number => x.orderIndex ?? Number.MAX_SAFE_INTEGER;   // her order, as parts.ts compareParts has it
  let first: Readonly<JournalEntry> | null = null;
  for (const x of peekJournalEntries()) if (x.projectId === set.id && x.pageType !== 'board' && !specialOf({ id: x.id, name: x.pageSettings?.name ?? '', template: x.pageSettings?.template ?? null }) && (!first || (at(x) - at(first) || x.createdAt.localeCompare(first.createdAt)) < 0)) first = x;
  return first && first.id !== e.id ? ownOf(first, k) : undefined;
}

const isClear = (v: unknown): boolean => v === null || v === 'none';
const isWalkPlace = (v: unknown): v is { stepId: string } => !!v && typeof (v as { stepId?: unknown }).stepId === 'string' && !!(v as { stepId: string }).stepId;

function writeLooseWalk(e: JournalEntry, place: { stepId: string } | null): boolean {
  const cur = e.pageSettings?.walk?.stepId ?? null;
  if (cur === (place?.stepId ?? null)) return false;
  const base = { ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings } as Record<string, unknown>;   // what the Page shows, never her saved Default
  if (place) base.walk = { stepId: place.stepId }; else delete base.walk;
  saveJournalEntry({ ...e, pageSettings: base as unknown as JournalEntry['pageSettings'] });
  return true;
}

function writeLooseType(e: JournalEntry, patch: DocSettingsPatch): boolean {
  // the record made whole from the app's floor, never from her saved Default: writing a type must not dress the page
  const base = { ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings } as Record<string, unknown>;
  const before = JSON.stringify(base);
  for (const k of TYPE_KEYS) if (k in patch) { if (patch[k]) base[k] = patch[k]; else delete base[k]; }
  if (JSON.stringify(base) === before) return false;
  saveJournalEntry({ ...e, pageSettings: base as unknown as JournalEntry['pageSettings'] });
  return true;
}

/** A loose page's style guide is a key in its own pageSettings. */
function writeLooseStyle(e: JournalEntry, next: StyleGuide | undefined): boolean {
  if (e.pageSettings?.styleGuide === next) return false;
  const base = { ...PAGE_SETTINGS_FALLBACK, ...e.pageSettings } as Record<string, unknown>;   // what the Page shows, never her saved Default
  if (next === undefined) delete base.styleGuide; else base.styleGuide = next;
  saveJournalEntry({ ...e, pageSettings: base as unknown as JournalEntry['pageSettings'] });
  return true;
}

/** Her place in the walk for the Doc this page belongs to (a loose page's own), or null. */
export function walkPlaceOf(entryId: string): string | null {
  const e = getJournalEntry(entryId);
  if (!e) return null;
  const set = madeDocOf(e);
  const v: unknown = set ? set.docSettings?.walk : e.pageSettings?.walk;
  return isWalkPlace(v) ? v.stepId : null;
}

/** A loose page has just become a Doc (reorg/parts.ts ensureDoc): a style guide chosen on it is the Doc's now, so the Sections added to it (the Sources list among them) are under it too. */
export function carryStyleGuide(entryId: string): void {
  const own = peekJournalEntry(entryId)?.pageSettings?.styleGuide;
  if (isStyleGuide(own)) setDocSetting(entryId, { styleGuide: own });
}

/** And what the Export window remembers (its last way out, the file's name, her Comments tick, her picks and the author): the same document goes out, so none of it is lost with its second Section (Fable, Dec 26). `from`: a copy takes it from the Page it was
 *  made of, but the file's name, which was the original's. */
export function carryExport(entryId: string, from = entryId): void {
  const e = peekJournalEntry(from), set = e && from !== entryId ? madeDocOf(e) : null;
  const own = { ...(set ? set.docSettings?.export : e?.pageSettings?.export) } as NonNullable<DocSettings['export']>;
  if (from !== entryId) { delete own.name; delete own.attach; }
  if (Object.keys(own).length) setDocSetting(entryId, { export: own });
}

/** And its type, the middle tab she swapped to and the eye's choice (Fable, Dec 31): the Section she adds next is a Story's too. */
export function carryType(entryId: string): void {
  const e = peekJournalEntry(entryId);
  const own = e ? Object.fromEntries(TYPE_KEYS.map((k) => [k, ownOf(e, k)]).filter(([, v]) => v !== undefined)) : {};
  if (Object.keys(own).length) setDocSetting(entryId, own as DocSettingsPatch);
}

/** None is None for every Section of a Doc: a Section's own older key (chosen while it was a loose page) goes with the Doc's. */
export function dropOwnStyleGuide(entryId: string): void {
  const e = getJournalEntry(entryId);
  if (e) writeLooseStyle(e, undefined);
}

/** Write the Doc's settings for the Doc this Part belongs to. Returns whether anything was written: a refused value (nothing written), a Part with no such Doc, or the same value again, is false. */
export function setDocSetting(entryId: string, patch: DocSettingsPatch): boolean {
  const e = getJournalEntry(entryId);
  if (!e) return false;
  // validate first: one bad value writes nothing at all
  if ('styleGuide' in patch && !isClear(patch.styleGuide) && !isStyleGuide(patch.styleGuide)) return false;
  if ('export' in patch && patch.export !== null && patch.export !== undefined && patch.export.format !== undefined && !isExportFormat(patch.export.format)) return false;
  // the "Include the Plan" tick (Fable, Nov 21: remembered per Doc, beside the format): only true is stored; null takes the key off
  if ('export' in patch && patch.export && patch.export.includePlan !== undefined && patch.export.includePlan !== null && patch.export.includePlan !== true) return false;
  // the assets she attaches (item 5b, Fable, Nov 21: remembered per Doc, beside the format and the Plan tick): a list of the keys she ticked; null or an empty list takes the key off; anything else is refused
  if ('export' in patch && patch.export && patch.export.attach !== undefined && patch.export.attach !== null && !isAttachList(patch.export.attach)) return false;
  // the Export window's two (Nick, Dec 21): a way out and a typed file name are words with something in them, or null
  if ('export' in patch && patch.export && [patch.export.last, patch.export.name].some((v) => v !== undefined && v !== null && !(typeof v === 'string' && v.trim()))) return false;
  if ('export' in patch && patch.export && patch.export.comments !== undefined && patch.export.comments !== null && patch.export.comments !== true) return false;
  // her picks and the author she typed (Nick, Dec 26; exportMemory.ts reads and checks them key by key)
  if ('export' in patch && patch.export && patch.export.picks !== undefined && patch.export.picks !== null && (typeof patch.export.picks !== 'object' || Array.isArray(patch.export.picks))) return false;
  if ('export' in patch && patch.export && patch.export.author !== undefined && patch.export.author !== null && typeof patch.export.author !== 'string') return false;
  // her book's cover is a stored picture's name (as store/filesCore.ts fileIdOf reads one), or null: reorg/keptCover.ts
  if ('export' in patch && patch.export && patch.export.cover !== undefined && patch.export.cover !== null && !(typeof patch.export.cover === 'string' && /^file:[\w-]{8,64}$/.test(patch.export.cover))) return false;
  if ('colourScheme' in patch && !isColourScheme(patch.colourScheme)) return false;
  if ('castHand' in patch && patch.castHand !== null && patch.castHand !== 'novel' && patch.castHand !== 'lino') return false;
  if ('walk' in patch && patch.walk !== null && !isWalkPlace(patch.walk)) return false;
  if (TYPE_KEYS.some((k) => k in patch && !isTypeValue(k, patch[k]))) return false;
  const set = madeDocOf(e);
  if (!set) {
    // a loose page is its own Doc: its style guide is the key a page already has; it has no export setting and no scheme of its own
    if (patch.export !== undefined && patch.export !== null) return false;
    if ('colourScheme' in patch) return false;
    if ('castHand' in patch) return false;   // a loose page is in no Project: a Board keeps its own (store/castHand.ts)
    // and its type and swapped tab, the same way
    if (TYPE_KEYS.some((k) => k in patch)) return writeLooseType(e, patch);
    // a loose page keeps its walk place in its own pageSettings, as its style guide is kept
    if ('walk' in patch) return writeLooseWalk(e, patch.walk ?? null);
    if (!('styleGuide' in patch)) return false;
    return writeLooseStyle(e, isClear(patch.styleGuide) ? undefined : (patch.styleGuide as StyleGuide));
  }
  const cur = (set.docSettings ?? {}) as Record<string, unknown>;
  const next: Record<string, unknown> = { ...cur };
  if ('styleGuide' in patch) { if (isClear(patch.styleGuide)) delete next.styleGuide; else next.styleGuide = patch.styleGuide; }
  if ('export' in patch) {
    if (patch.export === null) delete next.export;
    else if (patch.export !== undefined) {
      const merged: Record<string, unknown> = { ...(cur.export as object | undefined), ...patch.export };
      if (merged.includePlan === null) delete merged.includePlan;
      if (merged.attach === null || (Array.isArray(merged.attach) && merged.attach.length === 0)) delete merged.attach;
      else if (Array.isArray(merged.attach)) merged.attach = [...new Set(merged.attach as string[])];
      if (merged.last === null) delete merged.last;
      if (merged.name === null) delete merged.name;
      if (merged.comments === null) delete merged.comments;
      if (merged.picks === null) delete merged.picks;
      if (merged.author === null) delete merged.author;
      if (merged.cover === null) delete merged.cover;
      if (Object.keys(merged).length === 0) delete next.export; else next.export = merged;
    }
  }
  if ('colourScheme' in patch && isColourScheme(patch.colourScheme)) next.colourScheme = patch.colourScheme;
  if ('castHand' in patch) { if (patch.castHand) next.castHand = patch.castHand; else delete next.castHand; }
  if ('walk' in patch) { if (patch.walk) next.walk = { stepId: patch.walk.stepId }; else delete next.walk; }
  for (const k of TYPE_KEYS) if (k in patch) { if (patch[k]) next[k] = patch[k]; else delete next[k]; }
  // the Doc's word is the only one: a Section's own older key goes with it, or Blank could never be chosen for a Story begun in the New window
  const typed = TYPE_KEYS.filter((k) => k in patch);
  let freed = false;
  if (typed.length) for (const x of peekJournalEntries()) if (x.projectId === set.id && typed.some((k) => ownOf(x, k) !== undefined)) {
    const row = getJournalEntry(x.id);
    if (row && writeLooseType(row, Object.fromEntries(typed.map((k) => [k, null])))) freed = true;
  }
  if (JSON.stringify(next) === JSON.stringify(cur)) return freed;
  const row = { ...set } as Project & Record<string, unknown>;
  // the last key removed leaves {} on the record, never absence and never null: the server keeps what it has for a push that carries none (an older device), so a clear must say so
  row.docSettings = next as DocSettings;
  saveProject(row);
  return true;
}

/** Write how the Project's people are drawn (undefined: only ask). False when this entry is in no Project of hers: a Board keeps it itself then. */
export function keepDocCastHand(entryId: string, hand: 'novel' | 'lino' | null | undefined): boolean {
  const e = getJournalEntry(entryId);
  if (!e || !madeDocOf(e)) return false;
  if (hand !== undefined) setDocSetting(entryId, { castHand: hand });
  return true;
}

/** Whether this Doc remembers "Include the Plan" as ticked: true only for a stored true on the Doc this page is a Part of (a loose page, a missing page and a malformed value read false). */
export function includePlanOf(entryId: string): boolean {
  return docSettingsOf(entryId).export?.includePlan === true;
}

/** The assets this Doc remembers as ticked to go out (the keys, in the order the Back menu lists them): the stored list for the Doc this page is a Part of; absent, malformed, a loose page and a missing page read as none. */
export function attachedOf(entryId: string): string[] {
  const a = docSettingsOf(entryId).export?.attach;
  return Array.isArray(a) ? a.filter((x): x is string => typeof x === 'string' && x.length > 0) : [];
}

/** An asset leaves the Doc: its tick goes with it, so an asset added again later is not found ticked (never by default). */
function pruneAttach(entryId: string, key: string): void {
  const cur = attachedOf(entryId);
  if (!cur.includes(key)) return;
  setDocSetting(entryId, { export: { attach: cur.filter((k) => k !== key) } });
}

// THE DOC'S OWN ASSETS (Nick ruled A, Nov 20, 11:55 pm: "Doc-level assets YES. Home: the Doc's settings column, key `assets` = [{entryId, boxId?, at}]").
// A made Doc only: a loose page is its own Doc of one Part, so its assets are that page's own links (the caller grafts instead; refused here).
// Each asset once (an entry, or a card of a board); `at` is when it joined. The last one removed leaves the key absent (docSettings {} when nothing else).
const sameAsset = (a: { entryId: string; boxId?: string }, b: { entryId: string; boxId?: string }): boolean => a.entryId === b.entryId && (a.boxId ?? '') === (b.boxId ?? '');
const isDocAsset = (v: unknown): v is DocAsset => !!v && typeof (v as DocAsset).entryId === 'string' && !!(v as DocAsset).entryId && typeof (v as DocAsset).at === 'string'
  && ((v as DocAsset).boxId === undefined || typeof (v as DocAsset).boxId === 'string');

/** Whether this Part belongs to a Doc she made (one that can hold Doc-level assets). */
export function hasMadeDoc(entryId: string): boolean {
  const e = getJournalEntry(entryId);
  return !!e && !!madeDocOf(e);
}

/** The Doc's own assets, in the order they joined (an empty list for a loose page or a Doc with none). */
export function docAssetsOf(entryId: string): DocAsset[] {
  const a = docSettingsOf(entryId).assets;
  return Array.isArray(a) ? a.filter(isDocAsset).map((x) => ({ ...x })) : [];
}

function writeDocAssets(entryId: string, next: DocAsset[]): boolean {
  const e = getJournalEntry(entryId);
  const set = e ? madeDocOf(e) : null;
  if (!set) return false;
  const cur = (set.docSettings ?? {}) as Record<string, unknown>;
  const out: Record<string, unknown> = { ...cur };
  if (next.length > 0) out.assets = next; else delete out.assets;
  if (JSON.stringify(out) === JSON.stringify(cur)) return false;
  saveProject({ ...set, docSettings: out as DocSettings });
  return true;
}

/** Connect an asset to the whole Doc this Part belongs to. False: a loose page, a missing asset, or one already there. */
export function addDocAsset(entryId: string, asset: { entryId: string; boxId?: string }): boolean {
  if (!asset.entryId || !getJournalEntry(asset.entryId)) return false;
  const list = docAssetsOf(entryId);
  if (list.some((a) => sameAsset(a, asset))) return false;
  return writeDocAssets(entryId, [...list, { entryId: asset.entryId, ...(asset.boxId ? { boxId: asset.boxId } : {}), at: new Date().toISOString() }]);
}

/** Take an asset off the Doc (its Parts' own links are untouched). */
export function removeDocAsset(entryId: string, asset: { entryId: string; boxId?: string }): boolean {
  const list = docAssetsOf(entryId);
  const next = list.filter((a) => !sameAsset(a, asset));
  if (next.length === list.length) return false;
  const done = writeDocAssets(entryId, next);
  if (done) pruneAttach(entryId, attachKey(asset));
  return done;
}

// the harness's door, present only under the reorg switch
if (REORG && typeof window !== 'undefined') {
  (window as unknown as { wrizoDocSettings?: unknown }).wrizoDocSettings = { of: docSettingsOf, styleGuideOf, colourScheme: colourSchemeOf, set: setDocSetting, includePlan: includePlanOf, attached: attachedOf, assets: docAssetsOf, addAsset: addDocAsset, removeAsset: removeDocAsset };
}
