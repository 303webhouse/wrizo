// WHERE SHE WAS IN ANALYZE MY PROJECT, held by the Back menu while the page is open, and the theme's door to it. Apart from the card and its drawer (./AnalyzeProject.tsx), which wait in their own file until Feedback asks for them.
import { useEffect, useState } from 'react';
import { plansOn } from '../../store/plansGate';
import { LEVELS, type LevelId } from './analyzeFacts';

export interface AnalyzeKept { page: string; level: LevelId; walked: ReadonlySet<LevelId>; asks: Partial<Record<LevelId, string>> }
const fresh = (page: string): AnalyzeKept => ({ page, level: LEVELS[0].id, walked: new Set(), asks: {} });

/** On where Plans is, like the other Plan surfaces: a theme joins when its styles for styles/47-analyze.css exist. */
export const analyzeOn = (theme: string): boolean => plansOn(theme);

/** Held by the Back menu itself, so it outlives a change of tab and ends with the page. */
export function useAnalyzeKept(page: string): [AnalyzeKept, (next: AnalyzeKept) => void] {
  const [kept, setKept] = useState<AnalyzeKept>(() => fresh(page));
  useEffect(() => { setKept((was) => (was.page === page ? was : fresh(page))); }, [page]);
  return [kept.page === page ? kept : fresh(page), setKept];
}
