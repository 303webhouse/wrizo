// THE STYLE GUIDE IN PAGE SETTINGS (Fable, Dec 22, 8:26 pm; picture 16). The box at Sections' head is gone; a Paper and an Article choose their guide at the head of the Text tab (./StyleSection.tsx), and every
// other Page chooses it here, with the same act (docKindActs.ts: the Doc's record, its Page Setup onto each Section, the sources Part's name).
import { useSyncExternalStore } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, subscribe } from '../store/persistence';
import { STYLES, type DocStyle } from './docKinds';
import { applyStyleGuide } from './docKindActs';
import { styleGuideOf } from './docSettings';

const GUIDE_WORD = { none: 'reorgDocStyleNone', mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' } as const;

export function StyleGuideRow({ entryId, flush }: { entryId: string; /** the Page's unsaved words, saved before the guide writes its settings */ flush: () => void }) {
  const { t } = useDeskLexicon();
  const guide: DocStyle = useSyncExternalStore(subscribe, () => styleGuideOf(entryId) ?? 'none');
  return (
    <div className="wz-page-setup-row reorg-guide-row">
      <label className="wz-page-setup-label" htmlFor="wz-style-guide">{t('reorgDocStyleGuide')}</label>
      <select id="wz-style-guide" className="reorg-type-select drawn-box" data-style-guide-row="" value={guide}
        onChange={(e) => { flush(); applyStyleGuide(entryId, e.target.value as DocStyle); flushNow(); }}>
        {STYLES.map((g) => <option key={g} value={g}>{t(GUIDE_WORD[g])}</option>)}
      </select>
    </div>
  );
}
