import { useSyncExternalStore } from 'react';
import { brokenPart, subscribeBroken, type Part } from '../store/faultSwitch';

/** Draws nothing. Throws while its part is switched broken (tests only: store/faultSwitch.ts). */
export function Fault({ part }: { part: Part }) {
  const broken = useSyncExternalStore(subscribeBroken, brokenPart);
  if (broken === part) throw new Error(`test fault: ${part}`);
  return null;
}
