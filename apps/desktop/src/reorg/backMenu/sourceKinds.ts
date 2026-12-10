import type { AssetGroup, AssetItem } from './assetGroups';
import type { SharedTagRow } from '../../store/grafts';

// SOURCES, GROUPED BY KIND (Nick's Nov 30 review, section 10: "Sources are grouped by kind: Boards · Cards · Documents (PDF and the like) · Images · Linked Pages. Each kind has its own small icon. Each group starts closed
// unless she opened it before"; "Every Board that isn't the Plan Board is listed in Sources"). A different way of reading what assetGroups.ts already returns for each owner (a Section, or the Doc itself): nothing here
// writes to her work. The only thing kept is which groups she left open, on THIS device. Pure, so it is proved without a browser (reorg-sources-unit.mjs).

export type SourceKind = 'boards' | 'cards' | 'documents' | 'images' | 'linked';
export const SOURCE_KINDS: readonly SourceKind[] = ['boards', 'cards', 'documents', 'images', 'linked'];

/** `owner`: the Section (a page's id) a row is connected to, or 'doc' for the Doc's own list. The row's acts are that owner's. */
export interface OwnedGroups { owner: string; groups: readonly AssetGroup[] }
/** One listed row: a card, a document or a linked page (`item`), or a board (`board`). */
export interface SourceEntry { owner: string; item?: AssetItem; board?: AssetGroup }
export interface SourceSection { kind: SourceKind; entries: SourceEntry[] }

// nothing feeds 'images' today (a Page takes no pictures yet); the group is drawn the day something does
const kindOfItem = (it: AssetItem): SourceKind => (it.kind === 'card' ? 'cards' : it.kind === 'source' ? 'documents' : it.kind === 'board' ? 'boards' : 'linked');

/** Her sources by kind, in SOURCE_KINDS order, an empty kind left out. The Plan Board is not listed under Boards (it heads the Plan tab); its cards are Cards like any others. */
export function sourceSectionsOf(owned: readonly OwnedGroups[], planBoardId: string | null, morePlans?: ReadonlySet<string>): SourceSection[] {
  const by: Record<SourceKind, SourceEntry[]> = { boards: [], cards: [], documents: [], images: [], linked: [] };
  for (const { owner, groups } of owned) {
    for (const g of groups) {
      if (g.kind === 'tags') continue;
      const boardId = g.kind === 'board' ? g.boardId ?? null : null;
      if (boardId && boardId !== planBoardId && !morePlans?.has(boardId)) by.boards.push({ owner, board: g });
      for (const item of g.items) by[kindOfItem(item)].push({ owner, item });
    }
  }
  return SOURCE_KINDS.filter((k) => by[k].length > 0).map((kind) => ({ kind, entries: by[kind] }));
}

export const sourceCount = (sections: readonly SourceSection[]): number => sections.reduce((n, s) => n + s.entries.length, 0);

/** The shared tags of every owner (not sources: listed after the groups, as before), each once. */
export function sharedTagsOf(owned: readonly OwnedGroups[]): SharedTagRow[] {
  const seen = new Map<string, SharedTagRow>();
  for (const { groups } of owned) for (const g of groups) for (const r of g.tags ?? []) if (!seen.has(r.key)) seen.set(r.key, r);
  return [...seen.values()];
}

export const OPEN_KEY = 'wz.sources.open';
type Store = Pick<Storage, 'getItem' | 'setItem'>;

/** The groups she left open on this device (none until she opens one; a store that is missing, blocked or unreadable reads as none). */
export function readOpenKinds(store: Store | null): Set<SourceKind> {
  try {
    const v: unknown = JSON.parse(store?.getItem(OPEN_KEY) ?? '[]');
    return new Set(Array.isArray(v) ? SOURCE_KINDS.filter((k) => v.includes(k)) : []);
  } catch { return new Set(); }
}

export function writeOpenKinds(store: Store | null, open: ReadonlySet<SourceKind>): void {
  try { if (store) store.setItem(OPEN_KEY, JSON.stringify(SOURCE_KINDS.filter((k) => open.has(k)))); } catch { /* blocked storage: the groups just start closed again */ }
}
