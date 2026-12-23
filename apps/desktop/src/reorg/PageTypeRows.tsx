// PAGE SETTINGS' TWO ROWS (Fable, Dec 22, 8:26 pm; picture 16; round 2 section 7): Type, and Middle Tab with only what is built. Type writes what a preset writes, in the same place (reorg/docSettings.ts:
// the Doc's record, or the Page's own settings where it has none). Blank keeps no type: today's menus. A script has no row (it is its structure) and a Board has no Page Settings.
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow } from '../store/persistence';
import { CHOSEN_TYPES, setDocSetting } from './docSettings';
import { middleChoicesFor, middleTabToKeep, type MiddleChoice } from './pageTypes';
import { useMiddleTab } from './middleTab';
import { usePageType } from './styleHold';

const TYPE_WORD = { blank: 'reorgTypeBlank', story: 'reorgTypeStory', poem: 'reorgTypePoem', paper: 'reorgTypePaper', work: 'reorgTypeWork', article: 'reorgTypeArticle' } as const;
const TAB_WORD = { ink: 'inkModeInk', names: 'reorgMiddleNames', figures: 'reorgMiddleFigures' } as const;

export function PageTypeRows({ entryId, flush }: { entryId: string; /** the Page's unsaved words, saved before the write */ flush: () => void }) {
  const { t } = useDeskLexicon();
  const type = usePageType(entryId);
  const choices = middleChoicesFor(type);
  // what stands in the middle now (./middleTab.ts): a Page with ink on it keeps Ink, so the others can't be picked there
  const standing = useMiddleTab(entryId);
  const middle = standing === 'names' ? 'names' : 'ink';
  const kept = standing === 'ink-kept';
  const pick = (value: string) => {
    flush();
    setDocSetting(entryId, { menuType: (CHOSEN_TYPES as readonly string[]).includes(value) && value !== 'blank' ? (value as (typeof CHOSEN_TYPES)[number]) : null });
    flushNow();
  };
  const tab = (c: MiddleChoice) => { flush(); setDocSetting(entryId, { middleTab: middleTabToKeep(type, c) }); flushNow(); };
  return (
    <div className="reorg-type-rows" data-type-rows="">
      <div className="wz-page-setup-row">
        <label className="wz-page-setup-label" htmlFor="wz-page-type">{t('reorgTypeLabel')}</label>
        <select id="wz-page-type" className="reorg-type-select drawn-box" data-page-type="" value={type ?? 'blank'} onChange={(e) => pick(e.target.value)}>
          {CHOSEN_TYPES.map((k) => <option key={k} value={k}>{t(TYPE_WORD[k])}</option>)}
        </select>
      </div>
      {choices.length > 1 && (
        <div className="wz-page-setup-row">
          <span className="wz-page-setup-label">{t('reorgMiddleTabLabel')}</span>
          <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('reorgMiddleTabLabel')}>
            {choices.map((c) => <button key={c} type="button" role="radio" aria-checked={middle === c} className="wz-page-setup-chip" data-middle-tab={c} disabled={kept && c !== 'ink'} title={kept && c !== 'ink' ? t('reorgMiddleInkKept') : undefined} onClick={() => tab(c)}>{t(TAB_WORD[c])}</button>)}
          </div>
        </div>
      )}
    </div>
  );
}
