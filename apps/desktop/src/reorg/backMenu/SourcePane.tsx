import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { liveBoxes } from '../../store/boxTombstones';
import { withCardValue } from '../../store/cardKinds';
import { citeHere } from '../../store/citeInsert';
import { guideOf } from '../../store/citePrinter';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import type { LinkDockRef } from '../../store/linkDock';
import { getJournalEntry, saveJournalEntry, subscribe } from '../../store/persistence';
import { layOut, layoutStyleFor, type RefKind } from '../../store/references';
import { SOURCE_FIELD_IDS, SOURCE_TYPES, referenceOf } from '../../store/sourceKind';
import type { Box } from '../../types';
import { CardFacts } from '../CardFields';
import { sourceHead } from './CiteSources';

// A SOURCE BESIDE HER PAPER (Fable, Dec 25, 4:13 pm; drawn again Dec 31, walking it as somebody who has never cited anything): what it is, in four words to press; only the boxes such a source has, each box under its
// name; the line as her style guide will print it, as she types; and Cite, so that a source she has just filled in goes into her sentence from here. Written to its Board as she types, as before: nothing new is kept.
// A new one, with nothing in it, takes her caret into the first box; one she has filled is only shown.

const SHOWN: Record<RefKind, readonly string[]> = {
  book: ['src-authors', 'src-year', 'src-title', 'src-publisher', 'src-link'],
  article: ['src-authors', 'src-year', 'src-title', 'src-container', 'src-volume', 'src-pages', 'src-link'],
  chapter: ['src-authors', 'src-editors', 'src-year', 'src-title', 'src-container', 'src-publisher', 'src-pages'],
  web: ['src-authors', 'src-year', 'src-date', 'src-title', 'src-container', 'src-link'],
  other: ['src-authors', 'src-year', 'src-title'],
};
const GUIDE: Record<'apa' | 'mla' | 'chicago', DeskTermId> = { apa: 'styleGuideApa', mla: 'styleGuideMla', chicago: 'styleGuideChicago' };

export function SourcePane({ dock, pageId, canCite, onClose }: { dock: LinkDockRef; pageId: string; canCite: boolean; onClose: () => void }) {
  const { t } = useDeskLexicon();
  useSyncExternalStore(subscribe, () => getJournalEntry(dock.entryId)?.updatedAt ?? '');
  const [all, setAll] = useState(false);
  const boxes = liveBoxes(getJournalEntry(dock.entryId)?.boxes);
  const card = boxes.find((x) => x.id === dock.boxId);
  const ref = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    setAll(false);
    if (card && !card.text && !Object.values(card.fields ?? {}).some(Boolean)) ref.current?.querySelector<HTMLInputElement>('input.wz-cf-value')?.focus();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dock.boxId]);
  if (!card) return null;
  const apply = (change: (prev: Box[]) => Box[]) => { const board = getJournalEntry(dock.entryId); if (board) saveJournalEntry({ ...board, boxes: change(board.boxes ?? []) }); };
  const said = typeof card.fields?.['src-type'] === 'string' ? card.fields['src-type'].trim() : '', r = referenceOf(card.fields);
  const chosen = SOURCE_TYPES.find(([word]) => word === said) ?? (said ? null : undefined);   // null: a word of her own, which keeps its box
  const show = (id: string, filled: boolean): boolean => (id === 'src-type' ? chosen === null : all || filled || !SOURCE_FIELD_IDS.includes(id) || SHOWN[r.kind].includes(id));
  const style = layoutStyleFor(guideOf(pageId) ?? 'none') ?? 'mla';
  const line = r.title || r.authors.length || r.editors.length ? layOut(r, style).text.replace(/"([^"]*)"/g, '“$1”').replace(/'/g, '’') : '';
  return (
    <div ref={ref} className="wz-link-dock wz-link-dock--source" data-drawn="" data-link-dock-entry={dock.entryId} data-link-dock-box={dock.boxId}>
      <div className="wz-link-dock-head">
        <button type="button" className="wz-link-dock-close wz-src-back" aria-label={t('linkDockCloseAria')} title={t('linkDockCloseAria')} onClick={onClose}>
          <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M10 3 5 8l5 5" fill="none" stroke="currentColor" strokeWidth="1.4" /></svg>
        </button>
        <div className="wz-src-name" data-src-name="">{sourceHead(card, t('sourceKind'))}</div>
      </div>
      <div className="wz-src-types" role="group" aria-label={t('sourceFieldType')}>
        {SOURCE_TYPES.map(([word, term]) => (
          <button key={word} type="button" className="drawn-btn" data-src-type={word} aria-pressed={word === said} onMouseDown={(e) => e.preventDefault()}
            onClick={() => apply((prev) => withCardValue(prev, card.id, 'src-type', word === said ? null : word))}>{t(term)}</button>
        ))}
      </div>
      <CardFacts boxes={boxes} card={card} boardId={dock.entryId} pages={() => []} apply={apply} only={show} />
      {!all && <button type="button" className="wz-src-more" data-src-more="" onClick={() => setAll(true)}>{t('sourceMore')}<span aria-hidden="true">›</span></button>}
      <div className="wz-src-foot">
        {line && <p className="wz-src-line" data-src-line=""><span className="wz-src-guide">{t(GUIDE[style])}</span>{line.split('*').map((s, i) => (i % 2 ? <em key={i}>{s}</em> : s))}</p>}
        {line && (
          <button type="button" className="drawn-btn wz-src-cite" data-src-cite="" aria-disabled={canCite ? 'false' : 'true'} title={canCite ? undefined : t('citeDraftOnly')} onMouseDown={(e) => e.preventDefault()}
            onClick={() => { if (canCite) { citeHere(card.id); onClose(); } }}>{t('citeDo')}</button>
        )}
      </div>
    </div>
  );
}
