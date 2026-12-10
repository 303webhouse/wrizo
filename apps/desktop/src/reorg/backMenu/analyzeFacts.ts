// ANALYZE MY PROJECT (build step 5, the first slice; Fable, Dec 10, 7:31 am): the eight levels, higher order first, and what the app can count with no AI. Only Structure has counts and questions of ours;
// the other levels wait for TUTOR's text and show nothing but their name and her question. Everything here is READ: nothing is written, nothing is saved, nothing is sent.
import type { DeskTermId } from '../../store/lexicon/terms';
import { shownPlanId } from '../../store/planShowing';
import { planAgainstParts, publicationFacts } from '../publishing';

export type LevelId = 'purpose' | 'story' | 'structure' | 'development' | 'scenes' | 'sentences' | 'format' | 'surface';

/** `late` levels open in Revise and Publish only. */
export const LEVELS: readonly { id: LevelId; name: DeskTermId; late?: boolean }[] = [
  { id: 'purpose', name: 'analyzePurpose' },
  { id: 'story', name: 'analyzeStory' },
  { id: 'structure', name: 'analyzeStructure' },
  { id: 'development', name: 'analyzeDevelopment' },
  { id: 'scenes', name: 'analyzeScenes' },
  { id: 'sentences', name: 'analyzeSentences', late: true },
  { id: 'format', name: 'analyzeFormat', late: true },
  { id: 'surface', name: 'analyzeSurface', late: true },
];

export interface StructureFacts {
  /** rows in the Plan showing */
  rows: number;
  /** the Project's Sections, and how many of them have words (Before You Export's own rule: ink counts) */
  parts: number;
  written: number;
  bare: { boxId: string; title: string }[];
  stray: { id: string; name: string }[];
}

export function structureFacts(entryId: string): StructureFacts {
  const parts = publicationFacts(entryId);
  const plan = planAgainstParts(entryId, shownPlanId(entryId));
  return {
    rows: plan.rows,
    parts: parts.length,
    written: parts.filter((p) => !p.empty).length,
    bare: plan.bare,
    stray: parts.filter((p) => !plan.covered.has(p.id)).map((p) => ({ id: p.id, name: p.heading || String(p.n) })),
  };
}

type T = (k: DeskTermId) => string;

/** One to ten in words, as F19 writes them; a larger number in figures. */
export const numberWord = (t: T, n: number): string => (n >= 1 && n <= 10 ? t('analyzeNumbers').split(',')[n - 1] : String(n));

/** Structure's two fixed questions (F19's words). A question stands only where its count is not zero. */
export function structureQuestions(t: T, f: StructureFacts): string[] {
  const say = (one: DeskTermId, many: DeskTermId, n: number): string => t(n === 1 ? one : many).replace('{n}', numberWord(t, n));
  return [
    ...(f.bare.length ? [say('analyzeAskBareOne', 'analyzeAskBareMany', f.bare.length)] : []),
    ...(f.stray.length ? [say('analyzeAskStrayOne', 'analyzeAskStrayMany', f.stray.length)] : []),
  ];
}
