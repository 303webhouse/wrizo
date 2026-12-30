// THE DOORS TO THE PAGE'S MARKS (INK, Dec 23; Marks tip 1). The Feedback tab's list and the small bar hold NO editor (A13: the Tutor never holds an editor or a text setter), so what they ask is a window event and the editor that owns the Page answers it (components/markControl.ts). Nothing here reads or writes words.
import type { MarkColour } from './markOps';

export const MARK_EVENT = 'wrizo:mark';
export type MarkAsk =
  | { op: 'paint'; c: MarkColour }                      // a colour over the words selected on the page
  | { op: 'recolour'; mark: string; c: MarkColour }     // the box's colours, on one mark
  | { op: 'bin'; mark: string }
  | { op: 'uncomment'; mark: string }                    // Delete Comment: the words go, and the Blue mark Comment laid for them; a highlight in another color stays
  | { op: 'comment' }                                   // the Comment button: over words that already have a mark it opens that mark's box, else makes a Blue one and opens it
  | { op: 'box'; mark: string }                         // a number in the margin: its box opens
  | { op: 'unbox' }                                     // the box closes (its one Undo step is recorded)
  | { op: 'jump'; mark: string }                        // the page goes to it
  | { op: 'eye' };                                      // the marks shown or hidden

/** Ask the editor of Page `id` for one of these. */
export function askMarks(id: string, ask: MarkAsk): void {
  window.dispatchEvent(new CustomEvent(MARK_EVENT, { detail: { id, ...ask } }));
}
