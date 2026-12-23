import { useNavigate } from 'react-router-dom';
import { citeHere } from '../../store/citeInsert';
import { citesIn } from '../../store/citeMarks';
import { guideOf, sourceCards, type SourceCard } from '../../store/citePrinter';
import type { DeskTermId } from '../../store/deskLexicon';
import { setLinkDock } from '../../store/linkDock';
import { getJournalEntry, getProject, isAutoSet } from '../../store/persistence';
import type { Reference } from '../../store/references';
import { referenceOf } from '../../store/sourceKind';

// HER SOURCES, AT THE HEAD OF THE SOURCES TAB (TRUST, Cite step 6; the Wrizors' menus-r2-09; Fable, Dec 22: sources are the whole Project's): Cited, with how many times across this Page's Sections, then
// Not Cited Yet, each with Cite (a cite where her caret is) and its Card opened beside her Page. It reads; only the press writes, and only her words.

interface Row { id: string; card: SourceCard; head: string; title: string; missing: DeskTermId | null; count: number }

const family = (r: Reference): string => {
  const names = (r.authors.length ? r.authors : r.editors).map((a) => a.family);
  return names.length > 2 ? `${names[0]} et al.` : names.join(' & ');
};
// the first box a reader of her list would miss
const missingOf = (r: Reference): DeskTermId | null => (!r.authors.length && !r.editors.length ? 'sourceFieldAuthors' : !r.title ? 'sourceFieldTitle' : (r.kind === 'book' || r.kind === 'article') && !r.year ? 'sourceFieldYear'
  : r.kind === 'book' && !r.publisher ? 'sourceFieldPublisher' : r.kind === 'article' && !r.container ? 'sourceFieldContainer' : r.kind === 'web' && !r.url && !r.doi ? 'sourceFieldLink' : null);

function rowsFor(pageId: string, sectionIds: readonly string[], linked: readonly string[]): Row[] {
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
    const r = referenceOf(card.box.fields), names = family(r), first = (card.box.text ?? '').split('\n')[0];
    const who = names || r.title || first;
    return { id, card, head: r.year ? `${who} (${r.year})` : who, title: names ? r.title : '', missing: missingOf(r), count: counts.get(id) ?? 0 };
  }).sort((a, b) => a.head.localeCompare(b.head));
}

export function CiteSources({ pageId, sectionIds, linked, canCite, t }: { pageId: string; sectionIds: readonly string[]; linked: readonly string[]; canCite: boolean; t: (term: DeskTermId) => string }) {
  const navigate = useNavigate();
  const rows = rowsFor(pageId, sectionIds, linked);
  const guide = guideOf(pageId);
  if (!rows.length && guide !== 'apa' && guide !== 'mla' && guide !== 'chicago') return null;
  const open = (c: SourceCard) => { setLinkDock(pageId, { entryId: c.boardId, boxId: c.box.id }); document.dispatchEvent(new Event('wz-link-dock-open')); };
  const list = (which: 'cited' | 'not', items: Row[]) => (
    <ul className="wz-cite-list" data-cite-list={which}>
      {items.map((row) => (
        <li key={row.id} className="wz-cite-row" data-source-card={row.id}>
          <span className="wz-cite-words">
            <span className="wz-cite-who" data-cite-who="">{row.head}</span>
            {row.title && <span className="wz-cite-title">{row.title}</span>}
            {row.missing && <span className="wz-cite-check" data-cite-check="">{t('citeCheck').replace('{field}', t(row.missing))}</span>}
          </span>
          {row.count > 0 && <span className="wz-cite-count" data-cite-count="">{row.count}&#215;</span>}
          <span className="wz-cite-acts">
            {/* mousedown is held so that her caret stays where it was */}
            <button type="button" className="wz-cite-do" data-cite-do="" aria-disabled={canCite ? 'false' : 'true'} aria-label={`${t('citeDo')}: ${row.head}`} title={canCite ? t('citeDo') : t('citeDraftOnly')}
              onMouseDown={(e) => e.preventDefault()} onClick={() => { if (canCite) citeHere(row.id); }}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M4.5 3H2.5v10h2M11.5 3h2v10h-2M8 5.5v5M5.5 8h5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
              <span className="wz-cite-word">{t('citeDo')}</span>
            </button>
            <button type="button" className="wz-cite-open" data-cite-open="" aria-label={`${t('citeOpenCard')}: ${row.head}`} title={t('citeOpenCard')} onMouseDown={(e) => e.preventDefault()} onClick={() => open(row.card)}>
              <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><path d="M9 3h4v4M13 3 7.5 8.5M11 9.5V13H3V5h3.5" fill="none" stroke="currentColor" strokeWidth="1.2" /></svg>
            </button>
          </span>
        </li>
      ))}
    </ul>
  );
  const cited = rows.filter((r) => r.count > 0), not = rows.filter((r) => r.count === 0);
  return (
    <div className="wz-cite-sources" data-cite-sources="">
      <div className="wz-cite-head">
        <span>{t('citeCited')} <span className="wz-cite-n">{cited.length}</span></span>
        <button type="button" className="wz-cite-import" data-cite-import="" onClick={() => navigate('/import', { state: { importFrom: pageId } })}>{t('citeImport')}</button>
      </div>
      {list('cited', cited)}
      <div className="wz-cite-head"><span>{t('citeNotCited')} <span className="wz-cite-n">{not.length}</span></span></div>
      {list('not', not)}
    </div>
  );
}
