import type { JournalEntry } from '../types';
import { isIndexSection } from './bookIndex';
import { buildsContents, buildsItself } from './builtSources';

/** A Section with nothing of hers in it that the app fills: her sources, a contents, the index, or one from her World. A list of Sections says so where it would say "Not begun" (Fable, Dec 31). */
export const fillsItself = (e: JournalEntry | null | undefined): boolean => !!e && (buildsItself(e) || buildsContents(e) || isIndexSection(e));
