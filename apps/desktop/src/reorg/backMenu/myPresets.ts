import type { PageType } from '../pageTypes';
import { useSyncExternalStore } from 'react';
import type { JournalEntry, StyleGuide } from '../../types';
import type { StoredFace } from '../../types/page';
import { cache } from '../../store/persistence/core';
import { generateId } from '../../store/persistence';
import { PLANS_GATE } from '../../store/plansGate';
import { liveBoxes } from '../../store/boxTombstones';
import { shownPlanId } from '../../store/planShowing';
import { wordCount } from '../../store/wordCount';
import { firstPlainLine } from '../../store/entryText';
import { fileSize } from '../../store/pageDefaults';
import { getPref, prefsVersion, setPref, subscribePrefs } from '../prefsSaved';
import { cleanName, colorHex, colorSlot, partsOfDoc, standIn, type Part } from '../parts';
import { styleGuideOf, menuTypeOf } from '../docSettings';
import { planRows } from './planOps';
import { docOfPage, partOfRow } from './planPart';

// MY PRESETS (PRESETS-B, step 2; Fable, Dec 9, 1:39 pm: the storage plan accepted). A preset of hers is a SHAPE, saved with her account: Section names, order, levels and colours, the page's setup and style guide, her Plan's
// row names and levels (Nick, Nov 23), and the notes and questions written for the preset itself, the text under a row (Nick, Dec 6, ruling 3). NEVER HER WORDS: nothing of a Section's text, a Card's text under its first
// line, a Source or the Feedback, and no id of anything of hers, so a preset points at nothing and nothing points at it.
//
// WHERE: `users.prefs`, the fact `presets` (reorg/prefsSaved.ts; no server change). One entry per preset under its own key, each with its own stamp in `fieldAt`, so two devices that save different presets keep both and the
// later edit of one preset wins whole. A removed preset stays as null with a later stamp, so another device cannot bring it back.
//
// THE CAP: the server takes 128 KB for ALL her preferences and the app says nothing when a write is refused, so the presets keep to 64 KB and the next save is refused here, with a sentence.
//
// BOARD PRESETS (myBoardPresets.ts) and PROJECT PRESETS (myProjectPresets.ts) are facts of their own, `boardPresets` and `projectPresets`: a copy that knows only Page presets reads every entry of `presets` as one. The same
// rules, and the one cap for all three.

export const PRESETS_FACT = 'presets';
export const BOARD_PRESETS_FACT = 'boardPresets';
export const PROJECT_PRESETS_FACT = 'projectPresets';
export const PRESETS_CAP = 64 * 1024;
export const NAME_MAX = 120;
export const HINT_MAX = 600;

export type SectionForm = 'script' | 'outline' | 'title' | 'bibliography' | 'letter' | 'newspaper' | 'log' | 'telegram';
export interface PresetSection { name?: string; level: number; colour?: string; form?: SectionForm }
export interface PresetSetup {
  margins?: 'normal' | 'narrow' | 'wide'; lineSpacing?: number; pageNumbers?: { on: boolean; placement: 'bottom-center' | 'bottom-right' | 'top-right' };
  headers?: { on: boolean }; footers?: { on: boolean }; face?: StoredFace; size?: number;
}
/** `section` is the position of the row's Section in `sections`; `ask` is the question under the row; `colour` is the row Card's own. */
export interface PresetShapeRow { name: string; level: number; ask?: string; colour?: string; section?: number }
/** The types a preset can carry: Blank is no type, and a script is a script by its structure. */
export type PresetType = Exclude<PageType, 'blank' | 'script'>;
const PRESET_TYPES: readonly string[] = ['story', 'poem', 'paper', 'work', 'article'];
const keptType = (t: string | null): PresetType | undefined => (t && PRESET_TYPES.includes(t) ? (t as PresetType) : undefined);
export interface PresetShape { sections: PresetSection[]; setup?: PresetSetup; style?: StyleGuide; /** the type of the Page it was saved from (Fable, Dec 22); absent: none */ type?: PresetType; rows: PresetShapeRow[] }
export interface MyPreset extends PresetShape { kind: 'page'; name: string; made: string }

const live = (id: string): JournalEntry | undefined => cache.journalEntries.find((e) => e.id === id && !e.deletedAt);

/** The Page's Sections: its Doc's when it is in a Doc she made, else the Page itself. */
function sectionsOf(page: JournalEntry): { id: string; entry: JournalEntry; part: Part | null }[] {
  const made = docOfPage(page.id);
  if (made) return partsOfDoc(made).map((p) => ({ id: p.id, entry: live(p.id) ?? page, part: p }));
  const alone = page.projectId ? partsOfDoc(page.projectId).find((p) => p.id === page.id) ?? null : null;
  return [{ id: page.id, entry: page, part: alone }];
}

function setupOf(page: JournalEntry): PresetSetup | undefined {
  const s = page.pageSettings;
  if (!s) return undefined;
  const out: PresetSetup = {};
  if (s.margins) out.margins = s.margins;
  if (typeof s.lineSpacing === 'number') out.lineSpacing = s.lineSpacing;
  if (s.pageNumbers) out.pageNumbers = { on: !!s.pageNumbers.on, placement: s.pageNumbers.placement };
  if (s.headers) out.headers = { on: !!s.headers.on };   // on or off only: the header's TEXT is hers (Fable, Dec 9)
  if (s.footers) out.footers = { on: !!s.footers.on };
  if (s.face) out.face = s.face;
  const size = fileSize(s);   // (a size she picked: one the app began the Page at is each theme's own again)
  if (size !== undefined) out.size = size;
  return Object.keys(out).length ? out : undefined;
}

// NEVER HER WORDS (Fable, Dec 9: both guards required). ONE: a Section she never named SHOWS its first words as its name (a screenplay, its first scene heading); only a name she typed is kept. TWO: "From My Sections"
// writes those same words as row names, so a row that reads as a Section's own opening is left out: its stand-in, its whole first line, a cut ("...") opening of that line, or a cut row on its own Section that is not
// that Section's name (the words she has since rewritten, or the Section she has since named). Left out is the safe side: What It Will Make shows her every line that is kept.
interface Opening { id: string; own: string; shown: string; line: string }
function lifted(title: string, linked: string | undefined, openings: Opening[]): boolean {
  const bare = title.replace(/(\.\.\.|\u2026)$/, '').trimEnd();
  const cut = bare !== title;
  return openings.some((o) => title !== o.own && (title === o.shown || title === o.line || (cut && !!bare && o.line.startsWith(bare)) || (cut && linked === o.id)));
}

/** What Save as Preset would keep of this Page, read now. `words` is what stays behind. `plan` names the Plan whose rows are kept (null: none); left out, it is the Plan showing. */
export function shapeFromPage(pageId: string, plan?: string | null): (PresetShape & { words: number }) | null {
  const page = live(pageId);
  if (!page) return null;
  const parts = sectionsOf(page);
  let words = 0;
  const openings: Opening[] = [];
  const sections: PresetSection[] = parts.map(({ id, entry, part }) => {
    words += part ? part.words : wordCount(entry.text ?? '');
    const own = part ? (part.named ? part.name : '') : cleanName(entry.pageSettings?.name ?? '');
    const shown = standIn(entry);
    openings.push({ id, own, shown, line: entry.pageType === 'script' ? shown : cleanName(firstPlainLine(entry.text ?? '') ?? '') });
    const colour = part ? part.color ?? part.hex ?? undefined : entry.pageSettings?.color;
    const form: SectionForm | undefined = entry.pageType === 'script' ? 'script' : entry.pageSettings?.template ?? undefined;
    return { ...(own ? { name: own } : {}), level: part ? part.level : 0, ...(colour ? { colour } : {}), ...(form ? { form } : {}) };
  });

  const showing = plan !== undefined ? plan : shownPlanId(pageId);   // the Plan SHOWING, of however many the Page has (Fable, Dec 9, 4:03 pm; store/planShowing.ts)
  const rows = rowsOf(page, parts, openings, showing ? live(showing) : undefined).map((r) => r.row);

  const setup = setupOf(page);
  const style = styleGuideOf(pageId);
  const type = keptType(menuTypeOf(pageId));
  return { sections, ...(setup ? { setup } : {}), ...(style ? { style } : {}), ...(type ? { type } : {}), rows, words };
}

/** A Plan Board's rows as a preset keeps them, each with the Card it came from. */
function rowsOf(page: JournalEntry, parts: { id: string }[], openings: Opening[], board: JournalEntry | undefined): { boxId: string; row: PresetShapeRow }[] {
  const cards = new Map(liveBoxes(board?.boxes).map((b) => [b.id, b]));
  const made = docOfPage(page.id);
  const rows: { boxId: string; row: PresetShapeRow }[] = [];
  let above = -1;
  for (const r of board ? planRows(liveBoxes(board.boxes), new Set(page.pageSettings?.hiddenPlanCards ?? [])) : []) {
    if (r.isPin || r.isInk) continue;   // a pinned Page and a drawing are not row names
    const name = cleanName(r.title).slice(0, NAME_MAX);
    if (!name) continue;
    const linked = partOfRow(board?.id ?? null, r.boxId, made)?.id;
    if (lifted(name, linked, openings)) continue;
    const at = linked ? parts.findIndex((p) => p.id === linked) : -1;
    const level = Math.min(r.depth, above + 1);
    above = level;
    const colour = cards.get(r.boxId)?.color;
    rows.push({ boxId: r.boxId, row: { name, level, ...(r.hint ? { ask: r.hint.slice(0, HINT_MAX) } : {}), ...(colour ? { colour } : {}), ...(at >= 0 ? { section: at } : {}) } });
  }
  return rows;
}

const openingOf = ({ id, entry, part }: { id: string; entry: JournalEntry; part: Part | null }): Opening => {
  const shown = standIn(entry);
  const own = part ? (part.named ? part.name : '') : cleanName(entry.pageSettings?.name ?? '');
  return { id, own, shown, line: entry.pageType === 'script' ? shown : cleanName(firstPlainLine(entry.text ?? '') ?? '') };
};

/** The Plan Board's rows of a Page's own Plan, whichever is showing: what a Project preset keeps of a Board that IS a Page's Plan. */
export function planBoardRows(pageId: string, boardId: string): { boxId: string; row: PresetShapeRow }[] {
  const page = live(pageId);
  const board = live(boardId);
  if (!page || !board) return [];
  const parts = sectionsOf(page);
  return rowsOf(page, parts, parts.map(openingOf), board);
}

/** A Page's own name as a preset keeps it: one she typed. A title that reads as a Section's opening (a Doc is first titled by those words), a cut one or the app's stand-in word is left out. */
export function typedName(title: string | undefined, pageId: string, untitled: string): string | undefined {
  const name = cleanName(title ?? '').slice(0, NAME_MAX);
  const page = live(pageId);
  if (!name || !page || name === untitled || name === 'Untitled' || name === 'New set' || /(\.\.\.|\u2026)$/.test(name)) return undefined;
  return sectionsOf(page).map(openingOf).some((o) => name !== o.own && (name === o.shown || name === o.line)) ? undefined : name;
}

/** One preset fact as it is held: its entries and their own stamps. */
export function heldOf<T>(fact: string): { fieldAt: Record<string, string>; entries: Record<string, T | null> } {
  const { at, fieldAt, ...entries } = (getPref(fact) ?? {}) as Record<string, unknown>;
  void at;
  return { fieldAt: { ...((fieldAt ?? {}) as Record<string, string>) }, entries: entries as Record<string, T | null> };
}
const held = () => heldOf<MyPreset>(PRESETS_FACT);
/** What a preset fact takes of the one cap. */
export const factSize = (fact: string): number => { const v = getPref(fact); return v ? JSON.stringify(v).length : 0; };
/** What the OTHER preset facts take of it. */
export const othersSize = (mine: string): number => [PRESETS_FACT, BOARD_PRESETS_FACT, PROJECT_PRESETS_FACT].reduce((n, f) => n + (f === mine ? 0 : factSize(f)), 0);
// a stamp strictly after the entry's last one, so two acts inside one millisecond still read in the order she made them
export const stampAfter = (prev: string | undefined): string => new Date(Math.max(Date.now(), prev ? Date.parse(prev) + 1 : 0)).toISOString();

/** Her presets, newest first. */
export function myPresets(): { id: string; preset: MyPreset }[] {
  return Object.entries(held().entries)
    .flatMap(([id, preset]) => (preset && typeof preset === 'object' && preset.kind ? [{ id, preset }] : []))
    .sort((a, b) => String(b.preset.made).localeCompare(String(a.preset.made)));
}

const presetOf = (name: string, made: string, shape: PresetShape): MyPreset =>
  ({ kind: 'page', name, made, sections: shape.sections, ...(shape.setup ? { setup: shape.setup } : {}), ...(shape.style ? { style: shape.style } : {}), ...(shape.type ? { type: shape.type } : {}), rows: shape.rows });
const sizeOf = (entries: object, fieldAt: Record<string, string>, at: string): number => JSON.stringify({ ...entries, fieldAt, at }).length;

/** The editor's save over a preset of hers (P3): the same id and made date, stamped after its last change. One that shrinks is never refused for room. */
export function updatePreset(id: string, name: string, shape: PresetShape): { ok: true; id: string } | { ok: false; why: 'name' | 'full' } {
  const called = cleanName(name).slice(0, NAME_MAX);
  if (!called) return { ok: false, why: 'name' };
  const { fieldAt, entries } = held();
  const at = stampAfter(fieldAt[id]);
  const next = { ...entries, [id]: presetOf(called, entries[id]?.made ?? at, shape) };
  const stamps = { ...fieldAt, [id]: at };
  const size = sizeOf(next, stamps, at);
  if (size + othersSize(PRESETS_FACT) > PRESETS_CAP && size > sizeOf(entries, fieldAt, at)) return { ok: false, why: 'full' };
  setPref(PRESETS_FACT, { ...next, fieldAt: stamps });
  return { ok: true, id };
}

export function savePreset(name: string, shape: PresetShape): { ok: true; id: string } | { ok: false; why: 'name' | 'full' } {
  const called = cleanName(name).slice(0, NAME_MAX);
  if (!called) return { ok: false, why: 'name' };
  const { fieldAt, entries } = held();
  const id = `p${generateId()}`;
  const made = new Date().toISOString();
  const preset = presetOf(called, made, shape);
  const next = { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: made } };
  if (JSON.stringify({ ...next, at: made }).length + othersSize(PRESETS_FACT) > PRESETS_CAP) return { ok: false, why: 'full' };
  setPref(PRESETS_FACT, next);
  return { ok: true, id };
}

export function removePreset(id: string): void {
  const { fieldAt, entries } = held();
  if (!entries[id]) return;
  setPref(PRESETS_FACT, { ...entries, [id]: null, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

/** The Undo of a delete: the same preset under the same id, stamped after its mark so it wins on every device. No cap here: it is hers already. */
export function restorePreset(id: string, preset: MyPreset): void {
  const { fieldAt, entries } = held();
  if (entries[id]) return;
  setPref(PRESETS_FACT, { ...entries, [id]: preset, fieldAt: { ...fieldAt, [id]: stampAfter(fieldAt[id]) } });
}

/** Her presets, read again whenever her saved preferences change (a save, a delete, another device's arriving). */
export function useMyPresets(): { id: string; preset: MyPreset }[] {
  useSyncExternalStore(subscribePrefs, prefsVersion);
  return myPresets();
}

/** A preset line's bar: its own hex, the slot's EDGE colour as A Plan From My Sections draws it (slot a's fill is transparent), else the room's border. */
export function presetBar(colour: string | undefined): string {
  const slot = colorSlot(colour);
  return colorHex(colour) ?? (slot ? `var(--reorg-tag-${slot}-edge)` : 'var(--ink-border-strong)');
}

// the checks' seam, under the switch only
if (PLANS_GATE && typeof window !== 'undefined') {
  (window as unknown as { wrizoMyPresets?: unknown }).wrizoMyPresets = {
    list: myPresets, remove: removePreset, shape: shapeFromPage, held: () => getPref(PRESETS_FACT), bytes: () => JSON.stringify(getPref(PRESETS_FACT) ?? {}).length,
    save: (pageId: string, name: string) => { const s = shapeFromPage(pageId); return s ? savePreset(name, s) : null; },
  };
}
