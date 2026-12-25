// THE ROAD THAT STANDS ON A MAP NOW (MAPS; Fable's follow-a-person-brief-dec24.md §2): only a picture she saves while it stands carries it. Nothing else reads this, and it holds nothing of hers that the
// screen does not already show.
import type { ReactNode } from 'react';

export interface Standing { held: string; draw: (wide: number) => { under: ReactNode; over: ReactNode } }

let now: Standing | null = null;
export const stand = (s: Standing | null): void => { now = s; };
export const standingOn = (held: string): Standing | null => (now && now.held === held ? now : null);
