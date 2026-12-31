import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { citeHere, citeOnNoteLine } from '../../store/citeInsert';
import { citesIn } from '../../store/citeMarks';
import { guideOf, sourceCards, type SourceCard } from '../../store/citePrinter';
import type { DeskTermId } from '../../store/deskLexicon';
import { setLinkDock } from '../../store/linkDock';
import { getJournalEntry, getProject, isAutoSet } from '../../store/persistence';
import { addBlankSource } from '../../store/referenceActs';
import type { Reference } from '../../store/references';
import { referenceOf } from '../../store/sourceKind';
import { sourcesName } from '../docKinds';

// HER SOURCES, AT THE HEAD OF THE SOURCES TAB (TRUST, Cite step 6; the Wrizors' menus-r2-09; Fable, Dec 22: sources are the whole Project's): Cited, with how many times across this Page's Sections, then
// Not Cited Yet, each with Cite (a cite where her caret is) and its Card opened beside her Page; Import and + at the head. It wears the drawn look, as the menus do (styles/58-drawn-look.css).

/** A source by its people and its year, else its title. */
export function sourceHead(box: SourceCard['box'], blank: string): string {
  const r = referenceOf(box.fields), who = family(r) || r.title || (box.text ?? '').split('\n')[0] || blank;
  return r.year ? `${who} (${r.year})` : who;
}

interface Row { id: string; card: SourceCard; head: string; title: string; missing: DeskTermId | null; count: number }

const family = (r: Reference): string => {
  const names = (r.authors.length ? r.authors : r.editors).map((a) => a.family);
  return names.length > 2 ? `${names[0]} et al.` : names.join(' & ');
};
// the first box a reader of her list would miss
const missingOf = (r: Reference): DeskTermId | null => (!r.authors.length && !r.editors.length ? 'sourceFieldAuthors' : !r.title ? 'sourceFieldTitle' : (r.kind === 'book' || r.kind === 'article') && !r.year ? 'sourceFieldYear'
  : r.kind === 'book' && !r.publisher ? 'sourceFieldPublisher' : r.kind === 'article' && !r.container ? 'sourceFieldContainer' : r.kind === 'web' && !r.url && !r.doi ? 'sourceFieldLink' : null);

function rowsFor(pageId: string, sectionIds: readonly string[], linked: readonly string[], blank: string): Row[] {
  const counts = new Map<string, number>();
  for (const sid of sectionIds) for (const c of citesIn(getJournalEntry(sid)?.text ?? '')) counts.set(c.id, (counts.get(c.id) ?? 0) + 1);
  const setId = getJournalEntry(pageId)?.projectId, set = setId ? getProject(setId) : null;
  const inScope = (boardId: string): boolean => {
    if (linked.includes(boardId)) return true;
    const theirs = getJournalEntry(boardId)?.projectId;
    if (!set || !theirs) return false;
    return (!isAutoSet(set) && theirs === set.id) || (!!set.drawerId && getProject(theirs)?.drawerId === set.drawerId);
  };
  return Array.from(sourceCards()).filter(([id, c]) => counts.has(id) || inScope(c.boardId)).map(([id, card]) => {
    const r = referenceOf(card.box.fields), names = family(r);
    return { id, card, head: sourceHead(card.box, blank), title: names ? r.title : '', missing: missingOf(r), count: counts.get(id) ?? 0 };
  }).sort((a, b) => a.head.localeCompare(b.head));
}

/** The Board her sources stand on: the one the list's "+" adds to, else a linked Board that bears the sources' name (one that holds only pictures). */
export function sourcesBoardFor(pageId: string, sectionIds: readonly string[], linked: readonly string[], name: string): string | null {
  return rowsFor(pageId, sectionIds, linked, '')[0]?.card.boardId ?? linked.find((id) => (getJournalEntry(id)?.text ?? '').trim() === name) ?? null;
}

export function CiteSources({ pageId, sectionIds, linked, canCite, paper, t }: { pageId: string; sectionIds: readonly string[]; linked: readonly string[]; canCite: boolean; paper: boolean; t: (term: DeskTermId) => string }) {
  const navigate = useNavigate();
  // on a note's own line a cite cannot stand: the page says when her caret is on one (store/citeInsert.ts)
  const [onNote, setOnNote] = useState(false);
  useEffect(() => {
    const read = () => setOnNote(citeOnNoteLine());
    read();
    document.addEventListener('selectionchange', read);
    return () => document.removeEventListener('selectionchange', read);
  }, []);
  const rows = rowsFor(pageId, sectionIds, linked, t('sourceKind'));
  const guide = guideOf(pageId);
  if (!paper && !rows.length && guide !== 'apa' && guide !== 'mla' && guide !== 'chicago') return null;
  const open = (boardId: string, boxId: string) => { setLinkDock(pageId, { entryId: boardId, boxId }); document.dispatchEvent(new Event('wz-link-dock-open')); };
  const add = () => {
    const made = addBlankSource(pageId, rows[0]?.card.boardId ?? null, sourcesName(guide ?? 'mla') ?? t('citeImport'), t);
    if (made) open(made.boardId, made.boxId);
  };
  const off = !canCite || onNote;
  const list = (which: 'cited' | 'not', items: Row[]) => (
    <ul className="wz-cite-list" data-cite-list={which}>
      {items.map((row) => (
        <li key={row.id} className="wz-cite-row" data-source-card={row.id} tabIndex={0}>
          <span className="wz-cite-words">
            <span className="wz-cite-who" data-cite-who="">{row.head}</span>
            {row.title && <span className="wz-cite-title">{row.title}</span>}
            {row.missing && <span className="wz-cite-check" data-cite-check="">{t('citeCheck').replace('{field}', t(row.missing))}</span>}
          </span>
          {row.count > 0 && <span className="wz-cite-count" data-cite-count="">{row.count}&#215;</span>}
          <span className="wz-cite-acts">
            {/* mousedown is held so that her caret stays where it was */}
            <button type="button" className="wz-cite-do" data-cite-do="" aria-disabled={off ? 'true' : 'false'} aria-label={`${t('citeDo')}: ${row.head}`} title={onNote ? t('citeNotInNote') : canCite ? t('citeDo') : t('citeDraftOnly')}
              onMouseDown={(e) => e.preventDefault()} onClick={() => { if (!off) citeHere(row.id); }}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4.5 3H2.5v10h2M11.5 3h2v10h-2M8 5.5v5M5.5 8h5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
              <span className="wz-cite-word">{t('citeDo')}</span>
            </button>
            <button type="button" className="wz-cite-open" data-cite-open="" aria-label={`${t('citeOpenCard')}: ${row.head}`} title={t('citeOpenCard')} onMouseDown={(e) => e.preventDefault()} onClick={() => open(row.card.boardId, row.card.box.id)}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
  const cited = rows.filter((r) => r.count > 0), not = rows.filter((r) => r.count === 0);
  const tools = (
    <span className="wz-cite-tools">
      <button type="button" className="wz-cite-import drawn-btn" data-cite-import="" onClick={() => navigate('/import', { state: { importFrom: pageId } })}>{t('citeImport')}</button>
      <button type="button" className="wz-cite-new drawn-btn" data-cite-new="" aria-label={t('citeAdd')} title={t('citeAdd')} onClick={add}>+</button>
    </span>
  );
  return (
    <div className="wz-cite-sources" data-cite-sources="" data-drawn="">
      {/* no zeros and no "nothing yet": the tools stand alone over an empty list, and a group stands when it holds something (Fable, Dec 25, 3:11 am) */}
      {rows.length === 0 ? (
        <div className="wz-cite-head">{tools}</div>
      ) : (
        <>
          {cited.length > 0 && <><div className="wz-cite-head"><span className="wz-graft-gh">{t('citeCited')} <span className="wz-head-count">{cited.length}</span></span>{tools}</div>{list('cited', cited)}</>}
          {not.length > 0 && <><div className="wz-cite-head"><span className="wz-graft-gh">{t('citeNotCited')} <span className="wz-head-count">{not.length}</span></span>{cited.length === 0 && tools}</div>{list('not', not)}</>}
        </>
      )}
    </div>
  );
}
