// THE DOOR THE FIGURES TAB EDITS THE PAGE'S WORDS THROUGH (INK, Dec 23; tip 2). The tab holds no copy of the words: it hands `editFigures` a function from the page's words now and her caret to the new words, and the page applies them as
// she would have typed them (one step of Undo, a caption typed in a field one coalesced step, the page's own save). The editor on the screen registers itself (components/ForwardOnlyEditor.tsx); with none on the screen nothing is done.
import type { EditKind } from './textUndo';

export interface FigureChange { text: string; caret: number }
export type FigureMaker = (text: string, caret: number) => FigureChange | null;
type Apply = (make: FigureMaker, kind: EditKind) => boolean;

let apply: Apply | null = null;
let hold: object | null = null;

/** The editor on the screen takes the door (and gives it back when it goes). Returns a hand-back that only works for the one who took it. */
export function takeFigureDoor(a: Apply): () => void {
  const me = {};
  apply = a; hold = me;
  return () => { if (hold === me) { apply = null; hold = null; } };
}

/** Whether an editor on the screen can take one (Free Write's can't). */
export const hasFigureDoor = (): boolean => apply !== null;

/** Change her words through a figure act. False when there is no page on the screen to take it or the maker had nothing to do. */
export function editFigures(make: FigureMaker, kind: EditKind = 'atomic'): boolean {
  return apply ? apply(make, kind) : false;
}
