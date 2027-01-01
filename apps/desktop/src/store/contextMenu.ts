import { useSyncExternalStore } from 'react';
import type { ReactNode } from 'react';

// BOARD CONTEXT MENU - the one small theme-styled menu (components/ContextMenuHost.tsx renders it). `openContextMenu(x, y, items)` is how a surface asks for one at the pointer; `null` is a separator.
// `disabled` greys an item that has nothing to act on yet (Empty Trash on an empty Trash) - shown, never pressable
// ICONS BEFORE WORDS (Nick, Dec 4; Fable, Dec 5): `picks` is one line of small drawn choices. Each says its name in a pop-up and to a screen reader.
// `mark` is what is drawn on it (a letter or a small drawing; nothing for a swatch, which the theme paints from `colour`); `checked` marks the one worn.
export interface ContextMenuPick { id: string; label: string; onSelect: () => void; mark?: ReactNode; colour?: string; checked?: boolean; /** data attributes the line wears */ data?: Record<string, string> }
// ONE RIGHT-CLICK (TRUST; piece G): each line is drawn as an icon and a word, in one order (components/menu/menuOrder.ts). A line with a name of its own in it says its group and icon itself;
// `bar` marks the small bar of chosen words, which stands first.
export type MenuGroup = 'open' | 'make' | 'change' | 'trash';
export type MenuIconName = 'open' | 'beside' | 'restore' | 'edit' | 'card' | 'copy' | 'add' | 'preset' | 'swatch' | 'pin' | 'move' | 'folder' | 'light' | 'trash' | 'cut' | 'paste' | 'person' | 'find' | 'section' | 'comment' | 'connect' | 'picture' | 'page' | 'highlight' | 'export' | 'gear' | 'sort' | 'out' | 'up' | 'down' | 'indent' | 'outdent' | 'size' | 'layers' | 'lock' | 'unlock' | 'blank' | 'board' | 'note' | 'check' | 'front' | 'forward' | 'backward' | 'back';
export type ContextMenuItem = { label: string; onSelect: () => void; disabled?: boolean; group_?: MenuGroup; icon?: MenuIconName; hint?: string; /** the one of its list that is so now */ checked?: boolean; data?: Record<string, string> } | { group: string; picks: ContextMenuPick[]; bar?: boolean; word?: string; icon?: MenuIconName } | { label: string; /** a second list, at this line's side (Nick, Jan 1: "make all the connect/add options a secondary menu") */ more: ContextMenuItem[]; group_?: MenuGroup; icon?: MenuIconName; data?: Record<string, string> } | null;
export interface OpenMenu { x: number; y: number; items: ContextMenuItem[]; /** what the menu belongs to, said to a screen reader (a row's name) */ label?: string; data?: Record<string, string> }

let open: OpenMenu | null = null;
const listeners = new Set<() => void>();
const notify = () => listeners.forEach(l => l());

export function openContextMenu(x: number, y: number, items: ContextMenuItem[], label?: string, data?: Record<string, string>): void {
  if (items.filter(Boolean).length === 0) return;
  open = { x, y, items, label, data };
  notify();
}
export function closeContextMenu(): void {
  if (!open) return;
  open = null;
  notify();
}
export function useOpenContextMenu(): OpenMenu | null {
  return useSyncExternalStore(
    (l) => { listeners.add(l); return () => { listeners.delete(l); }; },
    () => open,
  );
}
