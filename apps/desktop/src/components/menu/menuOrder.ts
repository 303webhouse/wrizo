// ONE RIGHT-CLICK (TRUST; build brief, piece G, Dec 25): every menu through the one host says each line as an icon and a word, always in this order: open, make, change, then Trash alone at the foot.
// A line is known by its word (the lexicon's); a line with a name of its own in it says its group and icon itself (store/contextMenu.ts). An unknown line is a change, with no icon.
import type { DeskTermId } from '../../store/lexicon/terms';
import type { ContextMenuItem, MenuGroup, MenuIconName } from '../../store/contextMenu';

export const MENU_WORDS: ReadonlyArray<readonly [DeskTermId, MenuGroup, MenuIconName]> = [
  ['rowActOpen', 'open', 'open'], ['rowActRoom', 'open', 'open'], ['restoreAllOf', 'open', 'restore'], ['reorgPartPutBack', 'open', 'restore'], ['boardRestore', 'open', 'restore'], ['boardEditCopy', 'open', 'edit'], ['reorgAssetsOpenBoard', 'open', 'open'], ['reorgSplitOpen', 'open', 'beside'],
  ['beginNewCard', 'make', 'card'], ['rowActCopy', 'make', 'copy'], ['rowActAdd', 'make', 'add'], ['rowActFile', 'make', 'folder'], ['myPresetSave', 'change', 'preset'], ['inkPictureMake', 'make', 'swatch'],
  ['rowActPin', 'change', 'pin'], ['rowActUnpin', 'change', 'pin'], ['rowActMove', 'change', 'move'], ['pageFacePin', 'change', 'pin'], ['exportTitle', 'change', 'export'], ['olBoxSettings', 'change', 'gear'], ['sectionsTakeOut', 'change', 'out'], ['olSortChanged', 'change', 'sort'], ['olSortName', 'change', 'sort'], ['olSortWords', 'change', 'sort'], ['walkLit', 'change', 'light'], ['walkUnlit', 'change', 'light'],
  ['rowActTrash', 'trash', 'trash'], ['ctxDelete', 'trash', 'trash'], ['ctxDeleteBoard', 'trash', 'trash'], ['ctxEmptyTrash', 'trash', 'trash'], ['reorgPlanRemove', 'trash', 'trash'],
];

export interface Lined { item: ContextMenuItem; icon?: MenuIconName }

/** The menu as it is drawn: the small bar of chosen words first, then open, make, change, Trash, a line between each. */
export function arrange(items: readonly ContextMenuItem[], known: ReadonlyMap<string, readonly [MenuGroup, MenuIconName]>): Lined[] {
  // chosen words keep their own order, as drawn (menu-review/6 Right-Click): the bar, marking, what the name opens, what can begin here
  const first = items[0];
  if (first && 'picks' in first && first.bar) return items.map((item) => ({ item, icon: item && !('picks' in item) ? item.icon : undefined }));
  const groups: Record<MenuGroup, Lined[]> = { open: [], make: [], change: [], trash: [] };
  const bar: Lined[] = [];
  for (const item of items) {
    if (item === null) continue;
    if ('picks' in item) { (item.bar ? bar : groups.change).push({ item }); continue; }
    const k = item.group_ ? [item.group_, item.icon] as const : known.get(item.label);
    groups[k?.[0] ?? 'change'].push({ item, icon: item.icon ?? k?.[1] });
  }
  const out: Lined[] = [];
  for (const part of [bar, groups.open, groups.make, groups.change, groups.trash]) {
    if (!part.length) continue;
    if (out.length) out.push({ item: null });
    out.push(...part);
  }
  return out;
}
