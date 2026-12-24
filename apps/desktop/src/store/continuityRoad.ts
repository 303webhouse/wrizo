import { listOf } from '../reorg/railData';
import { joinPairs } from './carryKept';
import type { Kept } from './continuityRead';
import { keepPairs, keptOf } from './continuityKept';
import { noAiOn } from './noAi';
import { getJournalEntries } from './persistence';
import { getTutorDisclosureSeen } from './tutorDisclosure';

// THE ROAD OF THE CONTINUITY CHECK (the seam between MOBILE-B's screen and TRUST's road; Fable, Dec 23, continuity-build-brief-dec23.md part 2). The screen (reorg/ContinuityCheck.tsx) asks and keeps only through this.
// TRUST's road (Dec 23): asked at POST /api/tutor/continuity (server continuity.ts); "Both Right" kept with the Doc each pair's Page line stands in (store/continuityKept.ts), and read back across the
// Project's Docs. A harness may still set a stand-in on the window.

export interface ContinuityRoad {
  /** Her Page's words (its Sections in order) and each Card as it goes (`sentOf`). Only ever called from her press, after "I Agree", and never with No AI on. */
  ask(send: { page: { id: string; text: string }[]; cards: string[] }): Promise<{ ok: true; raw: unknown } | { ok: false; why: 'offline' | 'limit' | 'off' | 'error' }>;
  /** Which pairs she marked Both Right, with her Project (`store/continuityRead.ts` `Kept`): read, and written whole. */
  kept(projectId: string): Kept[];
  keep(projectId: string, kept: Kept[]): void;
}

const onPageOf = (k: Kept): string | null => { const l = k.lines.find((x) => x.in === 'page'); return l && l.in === 'page' ? l.section : null; };
// a Project's Pages: each Doc by its first Section (they share their settings), a lone Page by itself; with no Project, the lone Pages that hold pairs
function homesOf(projectId: string): string[] {
  if (projectId) return listOf(projectId).docs.flatMap((d) => (d.set ? d.parts.slice(0, 1) : d.parts).map((p) => p.id));
  return getJournalEntries().filter((e) => !e.projectId && !!(e.pageSettings as { continuityKept?: unknown } | undefined)?.continuityKept).map((e) => e.id);
}

const road: ContinuityRoad = {
  async ask(send) {
    // the screen asks only after her press and her "I Agree"; held here too, so that nothing is ever sent without both
    if (noAiOn() || !getTutorDisclosureSeen()) return { ok: false, why: 'off' };
    try {
      const res = await fetch('/api/tutor/continuity', { method: 'POST', headers: { 'Content-Type': 'application/json' }, credentials: 'include', body: JSON.stringify({ page: send.page, cards: send.cards }) });
      if (res.status === 429) return { ok: false, why: 'limit' };
      if (!res.ok) return { ok: false, why: 'error' };
      const data = (await res.json()) as { configured?: boolean };
      return data.configured === false ? { ok: false, why: 'off' } : { ok: true, raw: data };
    } catch {
      return { ok: false, why: 'offline' };
    }
  },
  kept: (projectId) => homesOf(projectId).reduce<Kept[]>((all, id) => joinPairs(all, keptOf(id)), []),
  keep: (_projectId, pairs) => {
    const by = new Map<string, Kept[]>();
    for (const k of pairs) { const at = onPageOf(k); if (at) by.set(at, [...(by.get(at) ?? []), k]); }
    for (const [section, group] of by) keepPairs(section, group);
  },
};

export const continuityRoad = (): ContinuityRoad | null => (globalThis as { wrizoContinuityRoad?: ContinuityRoad }).wrizoContinuityRoad ?? road;
