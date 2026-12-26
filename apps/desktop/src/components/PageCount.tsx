import { useSyncExternalStore } from 'react';
import { getPageBreaks, getShownPages, subscribePageBreaks } from '../store/pageBreaks';
import { useDeskLexicon } from '../store/deskLexicon';
import { useChosenWords } from '../store/chosenWords';

// PAGE BREAKS - the count (the Wrizors' spec draft 3, section 3): the page the caret is on, out of the Doc's pages, read from the one list the
// marks and the page-turn sound read, so they can never disagree. Page 1 of 1 shows too. Words from the lexicon: Arbor "p. 2 of 3", Flux
// "PG 2/3", Machina "page 2 of 3". Absent until this page's list exists (a list never outlives its page) [PageCount §1]
// `entryId` absent: the open page's list, whichever it is (the Run strip, which is drawn only beside a writing page)
export function PageCount({ entryId, className }: { entryId?: string | null; className?: string }) {
  const page = useSyncExternalStore(subscribePageBreaks, getPageBreaks);
  const out = useSyncExternalStore(subscribePageBreaks, getShownPages);   // Publish counts what goes out
  const st = out && (entryId === undefined || out.id === entryId) ? out : page;
  if (st === page && (page.version === 0 || (entryId === undefined ? page.id === null : page.id !== entryId))) return null;
  return <PageLine page={st.page} total={st.total} className={className} />;
}

/** The line itself. While she has a passage chosen it says how many words that is (store/chosenWords.ts); one word needs no counting. A screenplay hands in its own pages (components/ScriptFoot.tsx, flux3/FluxScriptFoot.tsx). */
export function PageLine({ page, total, className }: { page: number; total: number; className?: string }) {
  const { t } = useDeskLexicon();
  const chosen = useChosenWords(), dress = `wz-pagecount${className ? ' ' + className : ''}`;
  if (chosen > 1) return <span className={dress} data-chosen-words={chosen}>{t('wordsChosen').replace('{n}', chosen.toLocaleString('en-US'))}</span>;
  return <span className={dress} data-page-n={page} data-page-m={total}>{t('pageOfPages').replace('{n}', String(page)).replace('{m}', String(total))}</span>;
}
