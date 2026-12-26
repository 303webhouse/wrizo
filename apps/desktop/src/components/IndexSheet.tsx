// THE INDEX SECTION ON HER PAGE (SCRIPT; section D). A Section named Index with no words of hers in it is the Index: empty, it offers two things; with entries, it reads as an index reads, a letter over each
// run. Nothing here takes a key: the window does the work (reorg/IndexWindow.tsx). Edit It Yourself hands her the Section as an ordinary Page, as the Sources list does.
import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { subscribe } from '../store/persistence';
import { addFromCards, indexDocOf, indexPrint, indexWords, type PrintRun } from '../reorg/indexActs';
import { Icon } from '../reorg/indexIcons';
import { useCountFace } from '../reorg/countFace';
import { later } from './later';
import type { PubPlan } from '../reorg/publishingText';

const IndexWindow = later(9, () => import('../reorg/IndexWindow').then((m) => m.IndexWindow), (p) => p.onClose());   // Build Index opens on a press

/** How long nothing must have been written before the pages are worked out again: that is the whole PDF laid out, and in Split Screen her typing is a write every two seconds. */
const SETTLE = 2000;

/** The printed index, a letter over each run. */
export function IndexRuns({ runs }: { runs: readonly PrintRun[] }) {
  const { t } = useDeskLexicon();
  return (
    <>
      {runs.map((g) => (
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
  );
}

/** In Publish: two columns, as the Wrizors drew it (H27), with the pages of what is going out. */
export function IndexPublished({ entryId, docId, ids, plan, read }: { entryId: string; docId: string; ids: readonly string[]; plan: PubPlan | null; /** the Doc as Publish last read it */ read: unknown }) {
  const key = ids.join(' '), counted = useCountFace();
  const runs = useMemo(() => indexPrint(entryId, docId, { ids, plan }), [entryId, docId, key, !!plan, read, counted]);   // eslint-disable-line react-hooks/exhaustive-deps
  return <div className="wz-index-published" data-index-published=""><IndexRuns runs={runs} /></div>;
}

export function IndexSheet({ entryId, type, onEditYourself }: { entryId: string; type: CSSProperties; /** her words for this Section from here on: the index as it reads, or nothing to start from */ onEditYourself: (words: string) => void }) {
  const { t } = useDeskLexicon();
  const [open, setOpen] = useState<null | 'list' | 'add'>(null);
  const [none, setNone] = useState(false);   // her Cards' names stand nowhere in her words
  const [tick, setTick] = useState(0);
  // the pages on screen stay as they are until nothing has been written for a while; under the window nothing is worked out at all
  useEffect(() => {
    if (open) return undefined;
    let wait = 0;
    const off = subscribe(() => { window.clearTimeout(wait); wait = window.setTimeout(() => setTick((n) => n + 1), SETTLE); });
    return () => { window.clearTimeout(wait); off(); };
  }, [open]);
  const docId = indexDocOf(entryId)?.id ?? '';
  const counted = useCountFace();
  const made = useMemo(() => {
    const t0 = performance.now(), runs = docId ? indexPrint(entryId, docId) : [];
    return { runs, ms: Math.round(performance.now() - t0) };
  }, [entryId, docId, tick, counted]);
  const close = () => { setOpen(null); setTick((n) => n + 1); };   // what she did in the window shows at once
  const fromCards = () => { const n = addFromCards(docId); setNone(!n); if (n) setOpen('list'); };
  return (
    <div className="wz-index-sheet" data-index-sheet="" data-index-ms={made.ms} style={type}>
      <div className="wz-built-head" data-built-head="">
        <span>{made.runs.length > 0 ? t('refsBuildsItself') : ''}</span>
        {made.runs.length > 0 && <button type="button" data-index-edit="" onClick={() => setOpen('list')}>{t('idxEdit')}</button>}
        <button type="button" data-index-own="" onClick={() => onEditYourself(indexWords(made.runs))}>{t('refsEditYourself')}</button>
      </div>
      <div className="wz-index-title-line">{t('idxSheetTitle')}</div>
      {made.runs.length === 0 ? (
        <div className="wz-index-offers" data-index-offers="">
          <button type="button" className="wz-index-btn" data-index-offer="cards" onClick={fromCards}><Icon of="card" /><span>{t('idxFromCards')}</span></button>
          <button type="button" className="wz-index-btn" data-index-offer="word" onClick={() => setOpen('add')}><Icon of="add" /><span>{t('idxAddWord')}</span></button>
          {none && <p className="wz-index-none" data-index-no-cards="">{t('idxNoCardNames')}</p>}
        </div>
      ) : <IndexRuns runs={made.runs} />}
      {open && <IndexWindow entryId={entryId} adding={open === 'add'} onClose={close} />}
    </div>
  );
}
