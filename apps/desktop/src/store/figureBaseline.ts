// WHICH FIGURES STOOD WHERE WHEN SHE LAST LOOKED (INK, Dec 23; Figures tip 6). One small memory per open Page, held only while the app runs: the piece's figures in order, as store/figureRefs.ts marks them. The Page sets it when it is
// opened (so a move made with the Figures tab shut is still found); the Figures tab compares it with what stands now, and sets it again when she has changed her sentences, left them, or changed the figures themselves.
import { marksOf, type Mark } from './figureRefs';

const base = new Map<string, Mark[]>();
export const baselineOf = (entryId: string): Mark[] | null => base.get(entryId) ?? null;
export const setBaseline = (entryId: string, marks: Mark[]): void => { base.set(entryId, marks); };
/** The first time a Page is seen: its figures as they stand. Never over an earlier look. */
export function rememberOnce(entryId: string, sections: readonly { id: string; text: string }[]): void {
  if (!base.has(entryId)) base.set(entryId, marksOf(sections));
}
