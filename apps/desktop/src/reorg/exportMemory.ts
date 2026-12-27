// WHAT THE EXPORT WINDOW REMEMBERS (Nick, Dec 21, his S1 and S3 and "A"; Fable, 1:46 pm: with the Page, whatever kind it is). Her LAST WAY OUT, the file NAME she typed, and (Fable, Dec 23, 11:19 pm) her tick to send her COMMENTS with a Word file.
//   - A made Doc keeps them in its own settings (docSettings.export.last and .name), beside the Plan tick and the Sources. A loose Page keeps the same two in pageSettings.export, as it keeps its style guide.
//   - Both are absent until she chooses (never null), so a Page that never exported syncs byte-identically. An older device carries the keys through (docSettings.ts keeps what it does not know).
//   - Two devices: as every Doc setting does today, the later save of the record wins.
//   - A value that is not one of the ways out reads as not set. Writing the same value again writes nothing, so exporting the same way twice never moves a loose Page in Recent.
//   - HER PICKS (Nick, Dec 26, 2:41 am: "keep the pages export settings saved"): what she set under Whole Document (reorg/docFormat.ts, its paper and margins too) as `picks`, and the author she typed as `author`. "As My Pages Have It" takes `picks` off
//     whole. A key a newer app keeps in there is carried. Read key by key: a value that is not one of ours is not there. NEVER kept: which Sections go out (one left out once must not be missing from a later file), As a Submission with her name and address, With Changes Shown, the cover's picture.
//   - A typed name NEVER renames the Page. One that is the Page's own name is not kept, so a later rename of the Page carries to its files.
import type { JournalEntry, PageSettings } from '../types';
import { getJournalEntry, saveJournalEntry } from '../store/persistence';
import { wholePageSettings } from '../store/wholePageSettings';
import { safeFilenameBase } from '../store/pageExport';
import type { Stock } from '../store/proseDoc';
import type { DocFormat } from './docFormat';
import { docSettingsOf, hasMadeDoc, setDocSetting } from './docSettings';

// a stored picture's name (as store/filesCore.ts fileIdOf reads one; read here so that checks standing these modules in by name need nothing new)
const isFileRef = (v: unknown): v is string => typeof v === 'string' && /^file:[\w-]{8,64}$/.test(v);

export const WAYS_OUT = ['docx', 'pdf', 'html', 'epub', 'md', 'txt', 'pdf-page', 'pdf-script', 'fountain', 'fdx'] as const;
export type WayOut = (typeof WAYS_OUT)[number];
export const isWayOut = (v: unknown): v is WayOut => typeof v === 'string' && (WAYS_OUT as readonly string[]).includes(v);
export const NAME_MAX = 200;

export interface ExportMemory { last?: WayOut; name?: string; comments?: true; picks?: DocFormat; author?: string; /** her book's cover: the stored picture's name, `file:<id>` (reorg/keptCover.ts) */ cover?: string }

const oneOf = <T extends string>(v: unknown, all: readonly T[]): v is T => typeof v === 'string' && (all as readonly string[]).includes(v);
const size = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v) && v >= 6 && v <= 72;
const PAPER: readonly Stock[] = ['letter', 'a4', '5x8', '55x85', '6x9'];
const said = (v: unknown): v is { on: boolean; text: string } => !!v && typeof v === 'object' && typeof (v as { on?: unknown }).on === 'boolean' && typeof (v as { text?: unknown }).text === 'string';
// her two running heads for a printed book: each side as she typed it, an emptied one kept empty
const keptHeads = (v: unknown): DocFormat['heads'] => {
  const h = (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as { left?: unknown; right?: unknown };
  const out = { ...(typeof h.left === 'string' ? { left: h.left.slice(0, NAME_MAX) } : {}), ...(typeof h.right === 'string' ? { right: h.right.slice(0, NAME_MAX) } : {}) };
  return Object.keys(out).length ? out : undefined;
};
/** Her picks as kept, key by key: what is not one of ours is left out, and nothing picked is `{}`. */
export function keptPicks(v: unknown): DocFormat {
  const o = (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<string, unknown>, s = (o.setup && typeof o.setup === 'object' ? o.setup : {}) as Record<string, unknown>, n = s.pageNumbers as { on?: unknown; placement?: unknown } | undefined;
  const setup: DocFormat['setup'] = {
    ...(oneOf(s.margins, ['normal', 'narrow', 'wide'] as const) ? { margins: s.margins } : {}),
    ...(typeof s.lineSpacing === 'number' && s.lineSpacing >= 1 && s.lineSpacing <= 3 ? { lineSpacing: s.lineSpacing } : {}),
    ...(n && typeof n.on === 'boolean' && oneOf(n.placement, ['bottom-center', 'bottom-right', 'top-right'] as const) ? { pageNumbers: { on: n.on, placement: n.placement } } : {}),
    ...(said(s.headers) ? { headers: { on: s.headers.on, text: s.headers.text } } : {}), ...(said(s.footers) ? { footers: { on: s.footers.on, text: s.footers.text } } : {}),
    ...(oneOf(s.stock, PAPER) ? { stock: s.stock } : {}),
  };
  return {
    ...(typeof o.face === 'string' && o.face.trim() && o.face.length <= NAME_MAX ? { face: o.face } : {}), ...(size(o.points) ? { points: o.points } : {}),
    ...(oneOf(o.align, ['left', 'justify'] as const) ? { align: o.align } : {}), ...(oneOf(o.paras, ['space', 'indent'] as const) ? { paras: o.paras } : {}), ...(oneOf(o.names, ['left', 'center', 'none'] as const) ? { names: o.names } : {}),
    ...(size(o.nameSize) ? { nameSize: o.nameSize } : {}), ...(o.caps === true ? { caps: true } : {}), ...(o.third === true ? { third: true } : {}), ...(oneOf(o.opening, ['drop', 'small'] as const) ? { opening: o.opening } : {}), ...(typeof o.fresh === 'boolean' ? { fresh: o.fresh } : {}),
    ...(oneOf(o.breaks, ['stars', 'hash', 'space'] as const) ? { breaks: o.breaks } : {}), ...(keptHeads(o.heads) ? { heads: keptHeads(o.heads) } : {}), ...(typeof o.coverFirst === 'boolean' ? { coverFirst: o.coverFirst } : {}), ...(o.aloud === true ? { aloud: true as const } : {}), ...(oneOf(o.titleAt, ['left', 'center', 'none'] as const) ? { titleAt: o.titleAt } : {}), ...(size(o.titleSize) ? { titleSize: o.titleSize } : {}), ...(o.byline === true ? { byline: true } : {}), ...(oneOf(o.sceneNumbers, ['left', 'both'] as const) ? { sceneNumbers: o.sceneNumbers } : {}), ...(Object.keys(setup).length ? { setup } : {}),
  };
}
const same = (a: unknown, b: unknown): boolean => JSON.stringify(a ?? null) === JSON.stringify(b ?? null);   // (both read by keptPicks: one order of keys)
// what a newer app keeps in there and this one does not know: carried when it writes
const PICK_KEYS = ['face', 'points', 'align', 'paras', 'names', 'nameSize', 'caps', 'third', 'opening', 'fresh', 'breaks', 'heads', 'sceneNumbers', 'setup', 'coverFirst', 'titleAt', 'titleSize', 'byline', 'aloud'], SETUP_KEYS = ['margins', 'lineSpacing', 'pageNumbers', 'headers', 'footers', 'stock'];
const newer = (raw: unknown, known: readonly string[]): Record<string, unknown> | undefined => { const more = raw && typeof raw === 'object' && !Array.isArray(raw) ? Object.entries(raw).filter(([k]) => !known.includes(k)) : []; return more.length ? Object.fromEntries(more) : undefined; };
const setupOf = (picks: unknown): unknown => (picks as { setup?: unknown } | undefined)?.setup;
const rawExport = (e: JournalEntry, id: string): { picks?: unknown } | undefined => (hasMadeDoc(id) ? docSettingsOf(id).export : e.pageSettings?.export) as { picks?: unknown } | undefined;

const readable = (v: unknown): ExportMemory => {
  const o = (v && typeof v === 'object' ? v : {}) as { last?: unknown; name?: unknown; comments?: unknown; picks?: unknown; author?: unknown; cover?: unknown }, picks = keptPicks(o.picks);
  return { ...(isWayOut(o.last) ? { last: o.last } : {}), ...(typeof o.name === 'string' && o.name.trim() ? { name: o.name } : {}), ...(o.comments === true ? { comments: true as const } : {}),
    ...(Object.keys(picks).length ? { picks } : {}), ...(typeof o.author === 'string' ? { author: o.author.slice(0, NAME_MAX) } : {}),
    ...(isFileRef(o.cover) ? { cover: o.cover } : {}) };
};

/** What this Page (its Doc, or itself when loose) remembers about going out. Empty when nothing was ever chosen. */
export function exportMemoryOf(entryId: string): ExportMemory {
  const e = getJournalEntry(entryId);
  if (!e) return {};
  return readable(hasMadeDoc(entryId) ? docSettingsOf(entryId).export : e.pageSettings?.export);
}

/**
 * Remember a way out, a typed file name, her Comments tick, her picks, the author she typed, or any of them. `name: null` (or '' or the Page's own name, given as `pageName`) takes the typed name off; `comments: false` takes the tick off; `picks: null` (or nothing picked)
 * takes her picks off, `author: null` the author (an empty one she typed is kept: she wants none). Returns whether anything was written: a refused value, a
 * missing Page, or what is already kept, writes nothing.
 */
export function rememberExport(entryId: string, patch: { last?: WayOut; name?: string | null; comments?: boolean; picks?: DocFormat | null; author?: string | null; cover?: string | null }, pageName = ''): boolean {
  const e = getJournalEntry(entryId);
  if (!e) return false;
  if (patch.last !== undefined && !isWayOut(patch.last)) return false;
  if (typeof patch.cover === 'string' && !isFileRef(patch.cover)) return false;
  const typed = patch.name === undefined || patch.name === null ? patch.name : patch.name.replace(/\s+/g, ' ').trim().slice(0, NAME_MAX);
  const name = typed === '' || (typed && typed === pageName.trim()) ? null : typed;
  const now = exportMemoryOf(entryId);
  const next: ExportMemory = { ...now };
  if (patch.last !== undefined) next.last = patch.last;
  if (name === null) delete next.name; else if (name !== undefined) next.name = name;
  if (patch.comments === true) next.comments = true; else if (patch.comments === false) delete next.comments;
  if (patch.picks !== undefined) { const picks = keptPicks(patch.picks); if (Object.keys(picks).length) next.picks = picks; else delete next.picks; }
  if (patch.author === null) delete next.author; else if (patch.author !== undefined) next.author = patch.author.slice(0, NAME_MAX);
  if (patch.cover === null) delete next.cover; else if (patch.cover !== undefined) next.cover = patch.cover;
  if (next.last === now.last && next.name === now.name && next.comments === now.comments && next.author === now.author && next.cover === now.cover && same(next.picks, now.picks)) return false;
  const picks = next.picks && { ...newer(rawExport(e, entryId)?.picks, PICK_KEYS), ...next.picks, ...(next.picks.setup || newer(setupOf(rawExport(e, entryId)?.picks), SETUP_KEYS) ? { setup: { ...newer(setupOf(rawExport(e, entryId)?.picks), SETUP_KEYS), ...next.picks.setup } } : {}) };
  if (hasMadeDoc(entryId)) return setDocSetting(entryId, { export: { ...(patch.last !== undefined ? { last: patch.last } : {}), ...(name !== undefined ? { name } : {}), ...(patch.comments !== undefined ? { comments: patch.comments ? true : null } : {}), ...(patch.picks !== undefined ? { picks: picks ?? null } : {}), ...(patch.author !== undefined ? { author: next.author ?? null } : {}), ...(patch.cover !== undefined ? { cover: next.cover ?? null } : {}) } });
  // from what the Page SHOWS, never from her Default (Fable, Dec 22): an old Page with no settings shows the plain ones, and exporting it must not change how it looks
  const base = { ...wholePageSettings(e.pageSettings) } as PageSettings & Record<string, unknown>;
  const kept = { ...(base.export as object | undefined), ...next, ...(picks ? { picks } : {}) } as Record<string, unknown>;
  if (next.name === undefined) delete kept.name;
  if (next.comments === undefined) delete kept.comments;
  if (next.picks === undefined) delete kept.picks;
  if (next.author === undefined) delete kept.author;
  if (next.cover === undefined) delete kept.cover;
  base.export = kept as PageSettings['export'];
  saveJournalEntry({ ...(e as JournalEntry), pageSettings: base });
  return true;
}

/** What the Export window sets out from: her picks, and the author she typed (null: she typed none). */
export const keptOf = (entryId: string): { picks: DocFormat; author: string | null; cover?: string } => { const m = exportMemoryOf(entryId); return { picks: m.picks ?? {}, author: m.author ?? null, ...(m.cover ? { cover: m.cover } : {}) }; };
/** Keep her picks, the author, or both. Returns whether anything was written. */
export const keepExport = (entryId: string, patch: { picks?: DocFormat; author?: string | null; cover?: string | null }): boolean => rememberExport(entryId, patch);

/** The file's name without its ending: what she typed, else the Page's name. A character a file cannot hold is left out of the FILE's name only; her Page's title is never rewritten. */
export const fileNameBase = (typed: string | undefined, pageName: string, fallback: string): string => safeFilenameBase(typed || pageName, fallback);
