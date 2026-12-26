import { useSyncExternalStore, type CSSProperties, type ReactNode } from 'react';
import { markdownToHtml } from '../reorg/publishingHtml';
import type { ContentsRow } from '../store/builtSources';
import type { DeskTermId } from '../store/deskLexicon';
import { getPageBreaks, subscribePageBreaks } from '../store/pageBreaks';

// HER TABLE OF CONTENTS SHOWS WHAT IT BUILDS (NOMAD; Fable, Dec 26, 12:09 pm: "it shows on her page in Draft what it builds, with the pages the foot counts, as the Sources Section does, in its gray, until she types
// in it. Nothing is saved. Not in Free Write."). It looked empty there, and she typed one by hand. The list stands behind her caret and takes no press and no key: her editor is there, and her first word puts it away.
export function BuiltContents({ rows, t, type }: { rows: readonly ContentsRow[]; t: (term: DeskTermId) => string; type: CSSProperties }) {
  const { starts } = useSyncExternalStore(subscribePageBreaks, getPageBreaks);
  return (
    <div className="wz-built wz-built-contents" data-built-contents="" style={type}>
      <div className="wz-built-head" data-built-head=""><span>{t('refsBuildsItself')}</span></div>
      <div role="list">
        {/* (a Section that puts nothing in her files is on no page, and is not listed: an empty Sources with nothing cited) */}
        {rows.filter((r) => !starts || starts[r.id] !== undefined).map((r) => <div key={r.id} role="listitem" className="wz-toc-line" data-p={starts?.[r.id]} style={{ ['--toc-level' as string]: r.level }}><span>{r.name}</span></div>)}
      </div>
    </div>
  );
}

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
