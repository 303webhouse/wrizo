// THE SCREENPLAY'S ELEMENTS (TUTOR-B; Fable, Dec 22, 7:26 pm, script-menus-brief-dec22.md section 1; the Wrizors' picture menus-r2-01): on a script's first Front tab, the eight kinds of line with their keys, the one she
// is on lit. A press is the key: the host gives it the editor's own road (ScriptEditor `pickElement`), so a press and a key do one thing and one Undo takes either back. The list never takes the keyboard from the page.
// TYPING PAYS NOTHING: it is memoised on the line's kind and the host's one unchanging `onPick`, so a letter never draws it (data-draws counts its draws; script-elements-dec22 E6 reads it).
import { memo } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { TYPE_CYCLE } from '../store/scriptKeys';
import type { DeskTermId } from '../store/lexicon/terms';
import type { ScriptElType } from '../types';

const WORD: Record<ScriptElType, DeskTermId> = {
  scene: 'scriptElScene', action: 'scriptElAction', character: 'scriptElCharacter', paren: 'scriptElParen', dialogue: 'scriptElDialogue', transition: 'scriptElTransition', shot: 'scriptElShot', general: 'scriptElGeneral',
};
// a stage play's own names for four of them
const STAGE_WORD: Partial<Record<ScriptElType, DeskTermId>> = { scene: 'scriptElStageScene', action: 'scriptElDirection', transition: 'scriptElBlackout', shot: 'scriptElAtRise' };
// the page takes Ctrl or ⌘ with the number; on a Mac the menu says ⌘
const commandKey = (): string => (typeof navigator !== 'undefined' && /^(Mac|iPhone|iPad)/.test(navigator.platform) ? '⌘' : 'Ctrl');

let draws = 0;

export const ScriptElements = memo(function ScriptElements({ current, onPick, form }: { current: ScriptElType | null; onPick: (type: ScriptElType) => void; form?: 'stage' }) {
  const { t } = useDeskLexicon();
  draws += 1;
  return (
    <div className="wz-elements" role="listbox" aria-label={t('scriptElements')} data-script-elements="" data-draws={draws} onMouseDown={(e) => e.preventDefault()}>
      {TYPE_CYCLE.map((type, i) => (
        <button key={type} type="button" role="option" aria-selected={type === current} className="wz-element" data-script-element={type} onClick={() => onPick(type)}>
          <span className="wz-element-name">{t((form && STAGE_WORD[type]) || WORD[type])}</span>
          <span className="wz-element-key">{`${commandKey()} ${i + 1}`}</span>
        </button>
      ))}
    </div>
  );
});
