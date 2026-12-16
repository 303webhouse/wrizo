// THE PAGE-SIDE ICONS' SLOT (?textv2=1&texticons=page only): the Front menu lends the open page's actions, and the page count draws them beside itself. Null unless the switch asks for it, so without it the count is drawn as today.
import type { PageActions } from '../store/pageActions';

export interface TextV2Slot { entryId: string; actions: PageActions }
let slot: TextV2Slot | null = null;
const subs = new Set<() => void>();
export function setTextV2Slot(next: TextV2Slot | null): void { slot = next; subs.forEach(f => f()); }
export function getTextV2Slot(): TextV2Slot | null { return slot; }
export function subscribeTextV2Slot(f: () => void): () => void { subs.add(f); return () => { subs.delete(f); }; }
