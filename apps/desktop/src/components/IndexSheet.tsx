// THE INDEX SECTION ON HER PAGE (SCRIPT; section D). A Section named Index with no words of hers in it is the Index: empty, it offers two things; with entries, it reads as an index reads, a letter over each
// run. Nothing here takes a key and no word of hers is written: the window does the work (reorg/IndexWindow.tsx).
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe } from '../store/persistence';
import { addFromCards, indexDocOf, indexPrint } from '../reorg/indexActs';
import { IndexWindow } from '../reorg/IndexWindow';

export function IndexSheet({ entryId, type }: { entryId: string; type: CSSProperties }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState<null | 'list' | 'add'>(null);
  const [none, setNone] = useState(false);   // her Cards' names stand nowhere in her words
  const [tick, setTick] = useState(0);
  useEffect(() => subscribe(() => setTick((n) => n + 1)), []);
  const docId = indexDocOf(entryId)?.id ?? '';
  const groups = useMemo(() => (docId ? indexPrint(entryId, docId) : []), [entryId, docId, tick]);
  const fromCards = () => { const n = addFromCards(docId); setNone(!n); if (n) setOpen('list'); };
  return (
    <div className="wz-index-sheet" data-index-sheet="" style={type}>
      <div className="wz-index-title-line">{t('idxSheetTitle')}</div>
      {groups.length === 0 ? (
        <div className="wz-index-offers" data-index-offers="">
          <button type="button" className="wz-index-btn" data-index-offer="cards" onClick={fromCards}>{t('idxFromCards')}</button>
          <button type="button" className="wz-index-btn" data-index-offer="word" onClick={() => setOpen('add')}>{t('idxAddWord')}</button>
          {none && <p className="wz-index-none" data-index-no-cards="">{t('idxNoCardNames')}</p>}
        </div>
      ) : (
        <>
          <div className="wz-index-edit"><button type="button" className="wz-index-btn" data-index-edit="" onClick={() => setOpen('list')}>{t('idxEdit')}</button></div>
          {groups.map((g) => (
            <div key={`${g.letter}-${g.rows[0]?.id}`} className="wz-index-run" data-index-run={g.letter}>
              <div className="wz-index-letter">{g.letter}</div>
              {g.rows.map((r) => (
                <div key={r.id} className="wz-index-printed" data-depth={r.depth}>
                  <span>{r.term}</span>
                  {r.pages && <span>, {r.pages}</span>}
                  {r.see.length > 0 && <span>. <i>{t(r.seeOnly ? 'idxPrintSee' : 'idxPrintSeeAlso')}</i> {r.see.join('; ')}</span>}
                </div>
              ))}
            </div>
          ))}
        </>
      )}
      {open && <IndexWindow entryId={entryId} adding={open === 'add'} onClose={() => setOpen(null)} />}
    </div>
  );
}
