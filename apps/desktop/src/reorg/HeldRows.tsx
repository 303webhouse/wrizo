// THE THREE ROWS A STYLE GUIDE HOLDS, AND THEIR LOCK LINE (Fable, Dec 22; pictures 07, 08, 15 and menus-2-12): Margins, Line Spacing, Page Numbers. Drawn twice on a Paper and an Article: under the Style Guide at
// the head of the Text tab (the Page's values), and in Section Settings (this Section's own), each with its own "Set by" line and Change. Held, they are greyed; Change wakes them; a row she changes gets a
// dot and says what the guide wants; Back to the guide writes those rows again. Every write goes the road Page Settings' own go (pageSetupScope.ts): a Page write one save a gesture, a Section write its own.
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow } from '../store/persistence';
import type { DocStyle } from './docKinds';
import { backToPage, departedKeys, pageSettingsOf, writePage, writePageHere, writePageRest, writeSection, type SetupPatch } from './pageSetupScope';
import { backToGuide, numbersAt, type HeldKey, type Place } from './styleHeld';
import { setWoken, useStyleHold } from './styleHold';

export const GUIDE_WORD = { none: 'reorgDocStyleNone', mla: 'styleGuideMla', apa: 'styleGuideApa', chicago: 'styleGuideChicago', ap: 'styleGuideAp' } as const;
const MARGIN_WORD = { normal: 'pageSetupMarginsNormal', narrow: 'pageSetupMarginsNarrow', wide: 'pageSetupMarginsWide' } as const;
const PLACE_WORD = { off: 'styleNumbersOff', foot: 'styleNumbersFoot', head: 'styleNumbersHead' } as const;

export function HeldRows({ entryId, scope, flush }: { entryId: string; scope: 'page' | 'section'; /** the Page's unsaved words, saved before a guide's values are written back */ flush: () => void }) {
  const { t } = useDeskLexicon();
  const { guide, values, held, awake, locked } = useStyleHold(entryId, scope);
  // one save a gesture, as Page Settings: her Section follows live; the others are written when she lets go or is still 400 ms (a Section write has no others)
  const pending = useRef<SetupPatch>({});
  const idle = useRef<number | undefined>(undefined);
  const [, setTick] = useState(0);
  const flushRest = (id: string) => {
    window.clearTimeout(idle.current);
    const waiting = pending.current;
    if (!Object.keys(waiting).length) return;
    pending.current = {};
    if (scope === 'page') writePageRest(id, waiting);
    setTick((n) => n + 1);
  };
  useEffect(() => () => { flushRest(entryId); setWoken(entryId, false, scope); }, [entryId]);   // leaving lets go, and the rows are held again
  const shown = { ...values, ...pending.current };
  const patch = (next: SetupPatch, hold = false) => {
    if (scope === 'section') { writeSection(entryId, next); setTick((n) => n + 1); return; }
    writePageHere(entryId, next);
    pending.current = { ...pending.current, ...next };
    window.clearTimeout(idle.current);
    if (hold) idle.current = window.setTimeout(() => flushRest(entryId), 400); else flushRest(entryId);
    setTick((n) => n + 1);
  };
  // Back to the guide: a Page's rows written again; a Section goes back to the Page's value where the Page holds the guide's, else takes the guide's as its own
  const back = () => {
    flush();
    const want = backToGuide(guide) as SetupPatch;
    if (scope === 'page') writePage(entryId, want);
    else for (const k of Object.keys(want) as HeldKey[]) {
      if (!held.rows[k].changed) continue;
      if (JSON.stringify(pageSettingsOf(entryId)[k]) === JSON.stringify(want[k])) backToPage(entryId, k); else writeSection(entryId, { [k]: want[k] } as SetupPatch);
    }
    setWoken(entryId, false, scope); flushNow();
  };
  const name = t(GUIDE_WORD[guide as DocStyle]);
  const says = (k: HeldKey): string => (k === 'margins' ? t(MARGIN_WORD[held.rows.margins.says ?? 'normal'])
    : k === 'lineSpacing' ? (held.rows.lineSpacing.says ?? 2).toFixed(1) : t(PLACE_WORD[held.rows.pageNumbers.says ?? 'head']));
  const place = numbersAt(shown.pageNumbers);
  const put = (p: Place) => patch({ pageNumbers: p === 'off' ? { ...shown.pageNumbers, on: false }
    : { on: true, placement: p === 'head' ? 'top-right' : shown.pageNumbers.placement === 'bottom-right' ? 'bottom-right' : 'bottom-center' } });
  // Section Settings: the rows on which this Section is not the Page's, each with one press back (as before)
  const departed = scope === 'section' ? new Set(departedKeys(entryId)) : new Set<string>();
  const row = (k: HeldKey, label: string, body: ReactNode) => (
    <div className="wz-page-setup-row reorg-style-row" data-style-row={k} data-locked={locked.has(k) ? 'true' : 'false'} data-changed={held.rows[k].changed ? 'true' : 'false'}>
      <span className="wz-page-setup-label">{label}{held.rows[k].changed && <span className="reorg-style-dot" aria-hidden="true" />}</span>
      {held.rows[k].changed && <span className="reorg-style-says" data-style-says="">{t('reorgStyleSays').replace('{guide}', name).replace('{value}', says(k))}</span>}
      {body}
      {departed.has(k) && (
        <button type="button" className="wz-page-setup-back" data-setup-back={k} aria-label={t('reorgSetupBackToPage')} data-tip={t('reorgSetupBackToPage')} onClick={() => { backToPage(entryId, k); setTick((n) => n + 1); }}>
          <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6.5h6a3.5 3.5 0 0 1 0 7H7" /><path d="M5.5 4 3 6.5 5.5 9" /></svg>
        </button>
      )}
    </div>
  );
  return (
    <div className="reorg-held" data-held={scope}>
      {guide !== 'none' && (
        <div className="reorg-style-setby" data-style-setby="">
          {!awake && <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4"><rect x="3.5" y="7" width="9" height="6.5" /><path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" /></svg>}
          <span data-style-setby-words="">{(held.changed ? t('reorgStyleSetByChanged') : t('reorgStyleSetBy')).replace('{guide}', name).replace('{n}', String(held.changed))}</span>
          {!awake && <button type="button" className="wz-page-setup-chip" data-style-change="" onClick={() => setWoken(entryId, true, scope)}>{t('reorgStyleChange')}</button>}
          {held.changed > 0 && <button type="button" className="wz-page-setup-chip" data-style-back="" onClick={back}>{t('reorgStyleBackTo').replace('{guide}', name)}</button>}
        </div>
      )}
      {row('margins', t('pageSetupMargins'), (
        <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('pageSetupMargins')}>
          {(['normal', 'narrow', 'wide'] as const).map((m) => (
            <button key={m} type="button" role="radio" aria-checked={shown.margins === m} className="wz-page-setup-chip" disabled={locked.has('margins')} onClick={() => patch({ margins: m })}>{t(MARGIN_WORD[m])}</button>
          ))}
        </div>
      ))}
      {row('lineSpacing', t('pageSetupLineSpacing'), (
        <>
          <input className="wz-page-setup-range" type="range" min="1" max="2.2" step="0.1" value={shown.lineSpacing} aria-label={t('pageSetupLineSpacing')} disabled={locked.has('lineSpacing')}
            onChange={(e) => patch({ lineSpacing: Number(e.target.value) }, true)} onPointerUp={() => flushRest(entryId)} onKeyUp={() => flushRest(entryId)} onBlur={() => flushRest(entryId)} />
          <span className="wz-page-setup-value">{shown.lineSpacing.toFixed(1)}</span>
        </>
      ))}
      {row('pageNumbers', t('pageSetupNumbers'), (
        <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('pageSetupNumbers')}>
          {(['off', 'foot', 'head'] as const).map((p) => (
            <button key={p} type="button" role="radio" aria-checked={place === p} className="wz-page-setup-chip" data-style-place={p} disabled={locked.has('pageNumbers')} onClick={() => put(p)}>{t(PLACE_WORD[p])}</button>
          ))}
        </div>
      ))}
    </div>
  );
}
