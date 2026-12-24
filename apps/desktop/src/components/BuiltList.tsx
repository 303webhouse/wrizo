import { markdownToHtml } from '../reorg/publishingHtml';
import type { DeskTermId } from '../store/deskLexicon';

// A SOURCES SECTION THAT BUILDS ITSELF, ON HER PAGE (TRUST; Fable, Dec 23: tip 0): the list it will go out as, read only, in the page's own face. Edit It Yourself writes it in as her words. Nothing here takes a
// key: no editor is drawn while it shows (store/builtSources.ts).
export function BuiltList({ text, t, onEdit, onUndo }: { text: string; t: (term: DeskTermId) => string; onEdit: () => void; onUndo: (() => void) | null }) {
  return (
    <div className="wz-built" data-built-list="">
      <div className="wz-built-head" data-built-head="">
        <span>{t('refsBuildsItself')}</span>
        {onUndo && <button type="button" data-built-undo="" onClick={onUndo}>{t('refsUndo')}</button>}
        <button type="button" data-built-edit="" onClick={onEdit}>{t('refsEditYourself')}</button>
      </div>
      {text.split('\n').filter(Boolean).map((line, i) => <div key={`${i}-${line}`} className="wz-row" dangerouslySetInnerHTML={{ __html: markdownToHtml(line) }} />)}
    </div>
  );
}
