// FLUX'S PAGE FOOT - which page's box is open. The "+" stands in the lane under the page (flux3/FluxFoot.tsx) and its box beside the page (flux3/FluxDoc.tsx),
// two places in the tree: this is the one thing they share. Nothing is stored.
import { useSyncExternalStore } from 'react';

let openFor: string | null = null;
const subs = new Set<() => void>();

export function setFootBox(entryId: string | null): void {
  if (openFor === entryId) return;
  openFor = entryId;
  subs.forEach((f) => f());
}

const subscribeFootBox = (f: () => void): (() => void) => {
  subs.add(f);
  return () => { subs.delete(f); };
};

export function useFootBox(): string | null {
  return useSyncExternalStore(subscribeFootBox, () => openFor);
}
