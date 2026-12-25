import { useMemo, useReducer, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry, peekJournalEntry } from '../store/persistence';
import type { JournalEntry } from '../types';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { FootFold, TextFold } from './TextFolds';
import { DrawerNote } from '../components/DrawerNote';
import { departedKeys, hasSections, pageSettingsOf } from './pageSetupScope';
import { partsOfDoc } from './parts';
import { HELD_KEYS, useStyleHold } from './styleHold';
import { PageTypeRows } from './PageTypeRows';
import { StyleGuideRow } from './StyleGuideRow';
import { HeldRows } from './HeldRows';
import { flushNow } from '../store/persistence';

const STYLE_ROWS = new Set(HELD_KEYS);

/** THE FRONT MENU'S TEXT TAB, AFTER THE FORMATTING FOLDS (Nick, Dec 18, 11:03 am: "same spot everywhere ... in the Front menu under the Text tab as a toggle open menu after the more specific formatting options";
 *  Fable's order of 12:10 pm): PAGE SETUP, then SECTION SETUP under it. Both are folds like More and Tags, shut until pressed, the same place in all four themes. Page Setup writes the key she touched to every Section
 *  of her Page; Section Setup to the Section she is on (reorg/pageSetupScope.ts). The second is drawn only where the Page has more than one Section: on a one-Section Page it would say what the first says. */
export function PageSetupFolds({ entryId, fallback, flush = flushNow, seamHint, foot }: { entryId: string; fallback: JournalEntry; /** the Page's unsaved words, saved before a type is written */ flush?: () => void; /** she is in Draft: the fold says where the page's edges show */ seamHint?: boolean;
  /** the Text menu's foot (EXPORT, Fable Dec 25): the two folds as rows that open above themselves, each saying what it holds ("Letter, 1.6", "Same as the Page"), and no "?" */ foot?: boolean }) {
  const { t } = useDeskLexicon();
  // a write on either fold re-reads both: the Section fold's "same as the Page" follows the Page fold's change
  const [n, bump] = useReducer((v: number) => v + 1, 0);
  const entry = getJournalEntry(entryId) ?? fallback;
  // a Paper and an Article: Margins, Line Spacing and Page Numbers live with the Style Guide above (round 2 section 6, "one home each"), and Section Settings' three are greyed while the guide holds them
  const { styled } = useStyleHold(entryId);
  // "Apply to All Sections": not remembered. Unticked each time the fold opens (and shut), so a tick never outlives the moment she meant it.
  const [all, setAll] = useState(false);
  // what the foot rows say, read again only when this Page's settings are written (her marks among them)
  const settings = peekJournalEntry(entryId)?.pageSettings;
  const quiet = useMemo(() => (foot ? { spacing: pageSettingsOf(entryId).lineSpacing.toFixed(1), own: hasSections(entryId) && departedKeys(entryId).length > 0 } : null), [foot, entryId, settings, n]);
  const sectionName = () => (entry.projectId ? partsOfDoc(entry.projectId).find((p) => p.id === entryId)?.name : undefined);
  const pageRows = (
    <>
      {/* TYPE and MIDDLE TAB at its head (round 2 section 7; picture 16), then a hairline, then today's rows */}
      <PageTypeRows entryId={entryId} flush={flush} />
      {/* the Style Guide, where no Style tab holds it (picture 16) */}
      {!styled && <StyleGuideRow entryId={entryId} flush={flush} />}
      <PageSetupZone entry={entry} switches scope="page" onWrote={bump} applyAll={all} onApplyAll={setAll} noteUp hideKeys={styled ? STYLE_ROWS : undefined} />
      {seamHint && <p className="wz-page-setup-note" data-seam-hint="">{t('reorgSetupSeamShows')}</p>}
    </>
  );
  const sectionRows = (
    <>
      {/* a Paper's and an Article's Section Settings: the three rows with their own "Set by" line and Change (picture menus-2-12), then its headers and footers */}
      {styled && <HeldRows entryId={entryId} scope="section" flush={flush} />}
      <PageSetupZone entry={entry} switches scope="section" onWrote={bump} hideKeys={styled ? STYLE_ROWS : undefined} />
    </>
  );
  if (quiet) {
    return (
      <>
        <FootFold k="pagesetup" label={t('reorgDocPageSetup')} quiet={`${t('reorgPageLetter')}, ${quiet.spacing}`} onToggle={() => setAll(false)}>
          <div className="reorg-v2-setup" data-v2-setup-folds="">{pageRows}</div>
        </FootFold>
        {hasSections(entryId) && (
          <FootFold k="sectionsetup" label={t('reorgDocSectionSetup')} quiet={quiet.own ? sectionName() : t('reorgSetupSameAsPage')}>
            <div className="reorg-v2-setup">{sectionRows}</div>
          </FootFold>
        )}
      </>
    );
  }
  return (
    <div className="reorg-v2-setup" data-v2-setup-folds="">
      {/* the "?" note stands on the fold's heading line (Fable, Dec 19, 9:03 pm and 11:02 pm), not alone on a line above "Apply to All Sections" */}
      <TextFold k="pagesetup" on label={t('reorgDocPageSetup')} onToggle={() => setAll(false)} aside={<DrawerNote label="About export and print">{t('pageSetupExportNote')}</DrawerNote>}>
        {pageRows}
      </TextFold>
      {hasSections(entryId) && (
        // Section Settings says which Section (Fable, Dec 22, 9:19 pm; the drawing's "Section Settings Results")
        <TextFold k="sectionsetup" on label={t('reorgDocSectionSetup')} after={sectionName()}>
          {sectionRows}
        </TextFold>
      )}
    </div>
  );
}
