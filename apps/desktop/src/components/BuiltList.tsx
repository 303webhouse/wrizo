import type { CSSProperties, ReactNode } from 'react';
import { markdownToHtml } from '../reorg/publishingHtml';
import type { DeskTermId } from '../store/deskLexicon';

// A SOURCES SECTION THAT BUILDS ITSELF, ON HER PAGE (TRUST; Fable, Dec 23: tip 0 and his four of 7:41): the list it will go out as, read only. It stands exactly where the same words written in would: the
// editor's own face, size and line (`type`), its rows as the editor lays a bibliography's, and its head up in the page's margin so nothing is pushed down. Nothing here takes a key: no editor is drawn
// while it shows (store/builtSources.ts).
export function BuiltList({ text, t, type, onEdit, onImport, onUndo, world, body }: { text: string; t: (term: DeskTermId) => string; type: CSSProperties; onEdit: () => void; onImport: (() => void) | null; onUndo: (() => void) | null;
  /** a Section from her world (store/worldSections.ts): its name stands over it, and with nothing to show one quiet line that never leaves the app */
  world?: { name: string; empty: string };
  /** how a Section from her world is drawn, where its lines are not enough (the timeline: components/TimelineBody.tsx) */
  body?: ReactNode }) {
  return (
    <div className="wz-built" data-built-list="" data-built-world={world ? '' : undefined} style={type}>
      <div className="wz-built-head" data-built-head="">
        <span>{t('refsBuildsItself')}</span>
        {onUndo && <button type="button" data-built-undo="" onClick={onUndo}>{t('refsUndo')}</button>}
        {onImport && <button type="button" data-built-import="" onClick={onImport}>{t('refsTitle')}</button>}
        {!(world && !text) && <button type="button" data-built-edit="" onClick={onEdit}>{t('refsEditYourself')}</button>}
      </div>
      {world && world.name && <div className="wz-built-title" data-built-title="">{world.name}</div>}
      {body}
      {world && !text && world.empty && <div className="wz-built-none" data-built-none="">{world.empty}</div>}
      {/* a list shows its lines; a Section from her world keeps the line between one person and the next */}
      {!body && text.split('\n').filter((line) => world ? !!text : !!line).map((line, i) => (line
        ? <div key={`${i}-${line}`} className={`wz-row${line.startsWith('>< ') ? '' : ' wz-built-left'}`} dangerouslySetInnerHTML={{ __html: markdownToHtml(line) }} />
        : <div key={`${i}-gap`} className="wz-built-gap" />))}
    </div>
  );
}
