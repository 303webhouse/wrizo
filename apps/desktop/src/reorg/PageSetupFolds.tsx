import { useReducer, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import type { JournalEntry } from '../types';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { TextFold } from './TextFolds';
import { hasSections } from './pageSetupScope';

/** THE FRONT MENU'S TEXT TAB, AFTER THE FORMATTING FOLDS (Nick, Dec 18, 11:03 am: "same spot everywhere ... in the Front menu under the Text tab as a toggle open menu after the more specific formatting options";
 *  Fable's order of 12:10 pm): PAGE SETUP, then SECTION SETUP under it. Both are folds like More and Tags, shut until pressed, the same place in all four themes. Page Setup writes the key she touched to every Section
 *  of her Page; Section Setup to the Section she is on (reorg/pageSetupScope.ts). The second is drawn only where the Page has more than one Section: on a one-Section Page it would say what the first says. */
export function PageSetupFolds({ entryId, fallback }: { entryId: string; fallback: JournalEntry }) {
  const { t } = useDeskLexicon();
  // a write on either fold re-reads both: the Section fold's "same as the Page" follows the Page fold's change
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const entry = getJournalEntry(entryId) ?? fallback;
  // "Apply to All Sections": not remembered. Unticked each time the fold opens (and shut), so a tick never outlives the moment she meant it.
  const [all, setAll] = useState(false);
  return (
    <div className="reorg-v2-setup" data-v2-setup-folds="">
      <TextFold k="pagesetup" on label={t('reorgDocPageSetup')} onToggle={() => setAll(false)}>
        <PageSetupZone entry={entry} switches scope="page" onWrote={bump} applyAll={all} onApplyAll={setAll} />
      </TextFold>
      {hasSections(entryId) && (
        <TextFold k="sectionsetup" on label={t('reorgDocSectionSetup')}>
          <PageSetupZone entry={entry} switches scope="section" onWrote={bump} />
        </TextFold>
      )}
    </div>
  );
}
