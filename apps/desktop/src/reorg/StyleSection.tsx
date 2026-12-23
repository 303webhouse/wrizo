// STYLE ON A PAPER AND AN ARTICLE (Fable, Dec 22; pictures 07, 08 and 15; round 2 section 6). At the head of the Text tab: the Style Guide, then the three rows it holds (./HeldRows.tsx, the Page's values).
// On these two types Page Settings does not repeat those rows, and Section Settings draws the same three of this Section's own (./PageSetupFolds.tsx).
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow } from '../store/persistence';
import { STYLES, type DocStyle } from './docKinds';
import { applyStyleGuide } from './docKindActs';
import { GUIDE_WORD, HeldRows } from './HeldRows';
import { setWoken, useStyleHold } from './styleHold';

export function StyleSection({ entryId, flush }: { entryId: string; /** the Page's unsaved words, saved before a guide writes its settings */ flush: () => void }) {
  const { t } = useDeskLexicon();
  const { styled, guide } = useStyleHold(entryId);
  if (!styled) return null;
  const pick = (g: DocStyle) => {
    if (g === guide) return;   // the chosen one again changes nothing: Back to the guide is the way to write its rows again
    flush(); applyStyleGuide(entryId, g); setWoken(entryId, false); flushNow();
  };
  return (
    <div className="wz-sliver-section reorg-guide" data-style-section="">
      <div className="wz-sliver-h">{t('reorgDocStyleGuide')}</div>
      <div className="wz-page-setup-seg reorg-style-guides" role="radiogroup" aria-label={t('reorgDocStyleGuide')}>
        {STYLES.map((g) => (
          <button key={g} type="button" role="radio" aria-checked={guide === g} className="wz-page-setup-chip" data-style-guide={g} onClick={() => pick(g)}>{t(GUIDE_WORD[g])}</button>
        ))}
      </div>
      <HeldRows entryId={entryId} scope="page" flush={flush} />
    </div>
  );
}
