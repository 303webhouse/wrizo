import { useEffect, useReducer, useRef, useState, type ReactNode } from 'react';
import type { NavigateFunction } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { DrawerNote } from '../DrawerNote';
import { saveJournalEntry } from '../../store/persistence';
import { setUserPageDefaults } from '../../store/pageDefaults';
import type { PageSettings } from '../../types';
import { wholePageSettings } from '../../store/wholePageSettings';
import { PageFace, type PageFaceSubject } from '../PageFace';
import { SectionsPopout } from '../SectionsPopout';
import { PlacesPanel } from '../PlacesPanel';
import type { JournalEntry } from '../../types';
import { AppSwitch } from '../settings/Seg';
import { VERSE_SWITCH } from '../../store/verse';
import { menuTypeOf } from '../../reorg/docSettings';
import { backToPage, departedKeys, hasSections, lineNumbersOn, pageSettingsOf, writeLineNumbers, writePageHere, writePageRest, writeSection, type SetupKey } from '../../reorg/pageSetupScope';
import { getJournalEntry } from '../../store/persistence';
import { reorgFor } from '../../reorg/themeGate';

// the Page pop-out: New Page (a loose page via createLooseHomePage, opened at /page/:id), then the Page face, then Places [CascadePanels §4]
export function PagePanel({ subject, navigate }: { subject: PageFaceSubject; navigate: NavigateFunction }) {
  const { t } = useDeskLexicon();
  // BIG PROJECTS 1a - THE PAGES POP-OUT (components/SectionsPopout.tsx) replaces the New Page door and the Open Pages list: the place's sections in
  // the writer's own order, + New Page (into where you are), + New set, Presets, and X out to the Journal. The Page face, Page Setup and Places stay
  // beneath it until step 1b moves them into the page header.
  // ITEM 83 M6 (R13.i/ii) - on a BOARD the pop-out's rows keep their secondary act, "Place on this board" (PW1 S3).
  const onBoard = subject.entry.pageType === 'board';
  return (
    <>
      {/* A Fragment, not a second `.wz-cascade-panel-body` wrapper -
          PageFace already carries its own `.wz-pageface` padding, so
          nesting a second panel-body around both would double it up. */}
      <SectionsPopout view="pages" currentId={subject.entry.id} navigate={navigate} boardId={onBoard ? subject.entry.id : undefined} journalLabel={t('drawerPlaceJournal')} />
      <PageFace subject={subject} />
      {/* ITEM 83 M3 (R6) — the Page menu's charter: general page options
          governing the OPEN page. Sits between the page's own face and its
          Places, because it is about this sheet rather than about where the
          sheet lives. */}
      {/* PAGE SETUP IS ONE PLACE (POLISH, Dec 18; Nick, 11:03 am; Fable's order of 12:10 pm): with the redesign on, which is every writer, it stands on the Front menu's Text tab (reorg/PageSetupFolds.tsx) and not here. The old panel keeps it
          where it stood when the redesign is off (`?reorg=0`, the tests' way back; Fable, Dec 19, 5:02 pm: item83f's Make Default read it here). As it stood: <PageSetupZone entry={subject.entry} /> */}
      {/* a script reads none of Page Setup, so it is offered none (Fable, Dec 22) */}
      {!reorgFor(typeof document !== 'undefined' ? document.documentElement.getAttribute('data-theme') : null) && subject.entry.pageType !== 'script' && <PageSetupZone entry={subject.entry} />}
      {/* B2 S4 — Places: the Home zone (single-select) + Boards zone (true
          checkboxes), for the page underfoot. Supersedes PageFace's own
          retired Move/Copy verb. */}
      <PlacesPanel entry={subject.entry} />
    </>
  );
}

// ITEM 170 (P0), kept as history: the list that used to stand here (Open Pages) was the way to OPEN a page - a click on a row GOES, placing it on a
// board is the row's secondary act, one list of every live page that is not a board, uncapped. BIG PROJECTS 1a replaced the list with
// SectionsPopout, which keeps all three properties (the row opens the page; "Place on this board" stays behind the row's more-menu on a board;
// nothing is capped) and scopes it to where the writer is.

// page setup: the paper is the preview (margins and spacing write custom properties on the live sheet, no Apply); numbers, headers and footers are stored for print and export and do not paint on screen [CascadePanels §5]
export function PageSetupZone({ entry, switches = false, scope = 'entry', onWrote, applyAll, onApplyAll, noteUp, hideKeys, headFields }: { entry: JournalEntry; /** the redesign's menus: each On · Off is the app's switch (the old panel stays as it was) */ switches?: boolean;
  /** 'entry' is the zone as it was (the one entry it is handed); 'page' (Page Setup) reads the Page's value and writes the touched key to every Section; 'section' (Section Setup) reads and writes only this Section, and offers "back to the Page's" on a row that differs [reorg/pageSetupScope.ts] */
  scope?: 'entry' | 'page' | 'section'; onWrote?: () => void;
  /** Page Setup on a Page of more than one Section: the "Apply to All Sections" box (ticked: the touched key goes to every Section and clears every Section's own; unticked: a Section holding the key as its own keeps it). The fold owns the tick and unticks it each time it opens. */
  applyAll?: boolean; onApplyAll?: (on: boolean) => void; /** the "?" note is drawn elsewhere (the fold's heading line), so this zone draws no title row of its own */ noteUp?: boolean;
  /** a Paper or an Article: the rows drawn by the style guide's own component instead (reorg/HeldRows.tsx) */
  hideKeys?: ReadonlySet<SetupKey>;
  /** what stands where the Header's one field does (the Export window's printed book has two, or none in a Section's own panel); absent: the field */
  headFields?: ReactNode }) {
  const { t } = useDeskLexicon();
  const [saved, setSaved] = useState(false);
  const leadId = scope === 'entry' ? 'wz-page-leading' : `wz-page-leading-${scope}`;   // two zones can stand in one menu: one id each
  // one read of a missing number here blanked the window (Dec 3, `lineSpacing.toFixed`): the record is read whole, never as it lies
  // PAGE SETUP, ONE SAVE A GESTURE (Fable, Dec 18, 7:03 pm): the Section she is on follows live (the sheet previews as it always did); the other Sections are written ONCE, when she lets go,
  // leaves the field, presses Enter, or has been still 400 ms. What is waiting is held here and read over the saved value, so a control never snaps back while she drags or types.
  const pending = useRef<Partial<PageSettings>>({});
  const idle = useRef<number | undefined>(undefined);
  const onWroteRef = useRef(onWrote);
  onWroteRef.current = onWrote;
  const applyRef = useRef(!!applyAll);
  applyRef.current = !!applyAll;
  const [, redraw] = useReducer((n: number) => n + 1, 0);
  const flushRest = (id: string) => {
    window.clearTimeout(idle.current);
    const waiting = pending.current;
    if (!Object.keys(waiting).length) return;
    pending.current = {};
    writePageRest(id, waiting, applyRef.current);
    onWroteRef.current?.();
    redraw();
  };
  useEffect(() => { const id = entry.id; return () => flushRest(id); }, [entry.id]);   // leaving the sheet (or the Section) lets go
  const current = scope === 'page' ? { ...pageSettingsOf(entry.id), ...pending.current } : wholePageSettings((scope === 'section' ? getJournalEntry(entry.id) ?? entry : entry).pageSettings);
  // Section Setup: the rows on which this Section is not the Page's, each with one press back
  const departed: ReadonlySet<SetupKey> = scope === 'section' ? new Set(departedKeys(entry.id)) : new Set();
  const back = (k: SetupKey) => departed.has(k)
    ? <button type="button" className="wz-page-setup-back" data-setup-back={k} aria-label={t('reorgSetupBackToPage')} data-tip={t('reorgSetupBackToPage')} onClick={() => { backToPage(entry.id, k); onWrote?.(); }}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6.5h6a3.5 3.5 0 0 1 0 7H6" /><path d="M5.5 3.5 2.8 6.5l2.7 3" /></svg>
      </button> : null;

  // One writer, one shape: every control funnels through here, so a partial
  // update can never drop a sibling field.
  const patch = (next: Partial<PageSettings>, hold = false) => {
    if (scope === 'page') {                                    // Page Setup: the key she touched, on every Section of her Page
      writePageHere(entry.id, next, applyRef.current);
      pending.current = { ...pending.current, ...next };
      window.clearTimeout(idle.current);
      if (hold) idle.current = window.setTimeout(() => flushRest(entry.id), 400);   // a drag or typing: the rest wait for her to be still
      else flushRest(entry.id);                                // a press is one gesture
    } else if (scope === 'section') writeSection(entry.id, next);   // Section Setup: on this Section only
    else {
      const merged: PageSettings = { ...current, ...next };
      saveJournalEntry({ ...entry, pageSettings: merged, updatedAt: new Date().toISOString() });
    }
    setSaved(false);
    onWrote?.();
    redraw();
  };
  const letGo = () => flushRest(entry.id);

  return (
    <div className="wz-cascade-panel-body wz-page-setup">
      {scope !== 'section' && !noteUp && (
      <div className="wz-cascade-panel-title">
        {scope === 'entry' && <>{t('pageSetupHeading')}{' '}</>}
        {/* the export note sits behind a "?" beside the heading [CascadePanels §6] */}
        <DrawerNote label="About export and print">{t('pageSetupExportNote')}</DrawerNote>
      </div>
      )}
      {scope === 'section' && departed.size === 0 && <p className="wz-page-setup-note wz-page-setup-note--same" data-setup-same="">{t('reorgSetupSameAsPage')}</p>}

      {!hideKeys?.has('margins') && (<div className="wz-page-setup-row">
        <span className="wz-page-setup-label">{t('pageSetupMargins')}</span>
        <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('pageSetupMargins')}>
          {(['normal', 'narrow', 'wide'] as const).map(m => (
            <button key={m} type="button" role="radio" aria-checked={current.margins === m}
              className="wz-page-setup-chip" onClick={() => patch({ margins: m })}>
              {t(m === 'normal' ? 'pageSetupMarginsNormal' : m === 'narrow' ? 'pageSetupMarginsNarrow' : 'pageSetupMarginsWide')}
            </button>
          ))}
        </div>
        {back('margins')}
      </div>)}

      {!hideKeys?.has('lineSpacing') && (<div className="wz-page-setup-row">
        <label className="wz-page-setup-label" htmlFor={leadId}>{t('pageSetupLineSpacing')}</label>
        <input id={leadId} className="wz-page-setup-range" type="range"
          min="1.2" max="2.2" step="0.1" value={current.lineSpacing}
          onChange={e => patch({ lineSpacing: Number(e.target.value) }, true)} onPointerUp={letGo} onKeyUp={letGo} onBlur={letGo} />
        <span className="wz-page-setup-value">{current.lineSpacing.toFixed(1)}</span>
        {back('lineSpacing')}
      </div>)}

      {/* THE VERSE PAGE (store/verse.ts): a Poem's line numbers. Her choice is kept with the Page's settings (Nick, Dec 24, 5:12 pm: yes) */}
      {VERSE_SWITCH && scope !== 'section' && menuTypeOf(entry.id) === 'poem' && (
        <div className="wz-page-setup-row">
          <AppSwitch name="lineNumbers" label={t('verseLineNumbers')} labelClass="wz-page-setup-label" on={lineNumbersOn(entry.id)}
            onPick={(on) => { writeLineNumbers(entry.id, on); setSaved(false); onWrote?.(); redraw(); }} />
        </div>
      )}

      {!hideKeys?.has('pageNumbers') && (<>
      <div className="wz-page-setup-row">
        {switches ? <AppSwitch name="pageNumbers" label={t('pageSetupNumbers')} labelClass="wz-page-setup-label" on={current.pageNumbers.on} onPick={(on) => patch({ pageNumbers: { ...current.pageNumbers, on } })} /> : <>
        <span className="wz-page-setup-label">{t('pageSetupNumbers')}</span>
        <button type="button" className="wz-page-setup-chip" aria-pressed={current.pageNumbers.on}
          onClick={() => patch({ pageNumbers: { ...current.pageNumbers, on: !current.pageNumbers.on } })}>
          {t(current.pageNumbers.on ? 'pageSetupOn' : 'pageSetupOff')}
        </button>
        </>}
        {back('pageNumbers')}
      </div>
      {current.pageNumbers.on && (
        <div className="wz-page-setup-seg wz-page-setup-seg--wrap" role="radiogroup" aria-label={t('pageSetupNumbers')}>
          {(['bottom-center', 'bottom-right', 'top-right'] as const).map(p => (
            <button key={p} type="button" role="radio" aria-checked={current.pageNumbers.placement === p}
              className="wz-page-setup-chip" onClick={() => patch({ pageNumbers: { ...current.pageNumbers, placement: p } })}>
              {t(p === 'bottom-center' ? 'pageSetupNumbersPlacementBottomCenter'
                : p === 'bottom-right' ? 'pageSetupNumbersPlacementBottomRight'
                : 'pageSetupNumbersPlacementTopRight')}
            </button>
          ))}
        </div>
      )}
      </>)}

      {(['headers', 'footers'] as const).map(k => (
        <div key={k}>
          <div className="wz-page-setup-row">
            {switches ? <AppSwitch name={k} label={t(k === 'headers' ? 'pageSetupHeaders' : 'pageSetupFooters')} labelClass="wz-page-setup-label" on={current[k].on} onPick={(on) => patch({ [k]: { ...current[k], on } } as Partial<PageSettings>)} /> : <>
            <span className="wz-page-setup-label">{t(k === 'headers' ? 'pageSetupHeaders' : 'pageSetupFooters')}</span>
            <button type="button" className="wz-page-setup-chip" aria-pressed={current[k].on}
              onClick={() => patch({ [k]: { ...current[k], on: !current[k].on } } as Partial<PageSettings>)}>
              {t(current[k].on ? 'pageSetupOn' : 'pageSetupOff')}
            </button>
            </>}
            {back(k)}
          </div>
          {current[k].on && (k === 'headers' && headFields !== undefined ? headFields : (
            <input className="wz-page-setup-text" type="text" value={current[k].text}
              aria-label={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')}
              placeholder={t(k === 'headers' ? 'pageSetupHeaderText' : 'pageSetupFooterText')}
              onChange={e => patch({ [k]: { ...current[k], text: e.target.value } } as Partial<PageSettings>, true)}
              onBlur={letGo} onKeyDown={e => { if (e.key === 'Enter') letGo(); }} />
          ))}
        </div>
      ))}

      {/* under the rows it governs (Fable, Dec 23; picture 12 of set 2) */}
      {scope === 'page' && onApplyAll && hasSections(entry.id) && (
        <label className="wz-page-setup-apply" data-setup-apply="">
          <input type="checkbox" checked={!!applyAll} onChange={(e) => onApplyAll(e.target.checked)} />
          <span>{t('reorgApplyAllSections')}</span>
        </label>
      )}

      {/* R6's own closing clause: the writer's defaults live at the bottom of
          the PAGE menu, and are a COPY of this page's settings (see
          store/pageDefaults.ts on why a copy rather than a live link). */}
      {scope !== 'section' && <>
      <button type="button" className="wz-cascade-action"
        onClick={() => { setUserPageDefaults(current); setSaved(true); }}>
        {t('pageSetupSaveDefaults')}
      </button>
      {saved && <p className="wz-page-setup-note wz-page-setup-note--ok">{t('pageSetupSavedDefaults')}</p>}
      </>}
    </div>
  );
}

