import type { Kept } from './continuityRead';

// THE ROAD OF THE CONTINUITY CHECK (the seam between MOBILE-B's screen and TRUST's road; Fable, Dec 23, continuity-build-brief-dec23.md part 2). The screen (reorg/ContinuityCheck.tsx) asks and keeps only through this.
// TRUST's road is not built yet: `continuityRoad()` returns nothing, and the door is not drawn until it returns something (no dead button, no switch). The harness sets a stand-in on the window.

export interface ContinuityRoad {
  /** Her Page's words (its Sections in order) and each Card as it goes (`sentOf`). Only ever called from her press, after "I Agree", and never with No AI on. */
  ask(send: { page: { id: string; text: string }[]; cards: string[] }): Promise<{ ok: true; raw: unknown } | { ok: false; why: 'offline' | 'limit' | 'off' | 'error' }>;
  /** Which pairs she marked Both Right, with her Project (`store/continuityRead.ts` `Kept`): read, and written whole. */
  kept(projectId: string): Kept[];
  keep(projectId: string, kept: Kept[]): void;
}

export const continuityRoad = (): ContinuityRoad | null => (globalThis as { wrizoContinuityRoad?: ContinuityRoad }).wrizoContinuityRoad ?? null;
