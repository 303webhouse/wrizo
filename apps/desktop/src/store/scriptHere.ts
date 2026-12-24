// THE SCENE HER CARET IS IN (the Scenes tab marks it): the open screenplay says it, the list reads it. Session state: nothing saved.
import { useSyncExternalStore } from 'react';

let here: { entry: string; scene: string | null } = { entry: '', scene: null };
const listeners = new Set<() => void>();
export function setSceneHere(entry: string, scene: string | null): void {
  if (here.entry === entry && here.scene === scene) return;
  here = { entry, scene };
  listeners.forEach((l) => l());
}
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l); }; };
export function useSceneHere(entry: string): string | null {
  return useSyncExternalStore(subscribe, () => (here.entry === entry ? here.scene : null));
}
