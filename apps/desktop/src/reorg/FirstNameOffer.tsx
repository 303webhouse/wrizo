// FIRST NAMES, ON THE SCREEN (PRESETS-B; Fable, Dec 23, 8:24 am), for a story's Names and for Story Bible: the small grey "+14" or "+ JORY" (under the pointer it says whose), and after a press the one line that
// says where the word went, with its Undo. The working out and the writing are store/firstNames.ts.
import type { MouseEvent } from 'react';

const holdFocus = (e: MouseEvent) => e.preventDefault();

export interface TakenName { word: string; name: string; undo: () => void }

export function OfferButton({ label, says, onTake }: { label: string; says: string; onTake: () => void }) {
  return <button type="button" className="wz-name-offer" data-offer="" title={says} aria-label={says} onMouseDown={holdFocus} onClick={onTake}>{label}</button>;
}

export function TakenLine({ line, undoWord, onUndo }: { line: string; undoWord: string; onUndo: () => void }) {
  return (
    <p className="wz-names-taken" data-names-taken="" role="status">
      <span>{line}</span>
      <button type="button" className="wz-names-undo" data-names-undo="" onMouseDown={holdFocus} onClick={onUndo}>{undoWord}</button>
    </p>
  );
}
