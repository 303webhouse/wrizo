import { getJournalEntry } from '../../store/persistence';
import { scriptTextSpans } from '../../store/scriptText';
import type { ScriptAt } from './searchMarks';

/** Where a find of a screenplay's derived text (`entry.text`) stands among its lines: which line from the top, where in it, and the line's own id. Null on a page of prose. */
export function scriptPlaceOf(entryId: string, pos: number): (ScriptAt & { id: string }) | null {
  const doc = getJournalEntry(entryId)?.script;
  if (!doc) return null;
  const spans = scriptTextSpans(doc);
  let k = -1;
  while (k + 1 < spans.length && spans[k + 1].start <= pos) k += 1;
  if (k < 0) return null;
  const { sceneIndex, elIndex, start } = spans[k];
  const scene = doc.scenes[sceneIndex];
  return { line: k, at: pos - start, id: (elIndex === 0 ? scene.heading : scene.body[elIndex - 1]).id };
}
