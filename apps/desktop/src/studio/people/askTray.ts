// THE PERSON CARD ASKS FOR THE TRAY (PRESETS-B; silhouettes-build-brief-dec23.md, section 4: "Silhouettes opens the tray on its fifth tool, with this Card still open"). The Card only asks; the Board's own dice door
// (studio/dice/DiceDoor.tsx) opens the tray it already holds. In memory only.
import { useSyncExternalStore } from 'react';

let asked = 0;
const subs = new Set<() => void>();
const subscribe = (f: () => void): (() => void) => { subs.add(f); return () => { subs.delete(f); }; };
export function askSilhouettes(): void { asked += 1; subs.forEach((f) => f()); }
export function useSilhouettesAsked(): number { return useSyncExternalStore(subscribe, () => asked); }
