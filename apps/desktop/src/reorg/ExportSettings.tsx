// THE EXPORT WINDOW'S MIDDLE COLUMN (the Wrizors' export-01 to 05): what goes out, the Page's own settings, and what the chosen way does with them.
// Its writes are the app's own and no new one: a tick is the Publish sheet's pick (publishPick.ts), a move is the Sections list's (parts.ts movePart),
// and Margins, Line Spacing, Page Numbers, Header and Footer are Page Settings' (components/cascade/PagePanel.tsx). Folds are this window's alone.
import { useMemo } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { AppSwitch } from '../components/settings/Seg';
import { ExportAttach } from './ExportAttach';
import { FileArt, type ProseKind } from './exportArt';
import { ExportSectionList } from './ExportSectionList';
import { ExportFold } from './exportShell';
import { hasMadeDoc, setDocSetting } from './docSettings';
import { departedKeys } from './pageSetupScope';
import { setIncludePlan, togglePick } from './publishPick';
import { attachables, type PubDoc } from './publishing';

/** What stands in the settings' place: the "?" card, or one Section's own settings. */
export type Panel = null | { kind: 'about' } | { kind: 'section'; id: string };

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

interface Props {
  entryId: string;
  doc: PubDoc;
  way: ProseKind;
  off: ReadonlySet<string>;
  plan: boolean;
  attached: number;
  /** her Comments: whether this Doc has any, how many go out, and her tick (Word alone carries them) */
  comments: { any: boolean; going: number; on: boolean; pick: (on: boolean) => void };
  choosing: boolean;
  setChoosing: (on: boolean) => void;
  applyAll: boolean;
  setApplyAll: (on: boolean) => void;
  closed: ReadonlySet<string>;
  toggleFold: (id: string) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
  onWrote: () => void;
}

export function ExportSettings({ entryId, doc, way, off, plan, attached, comments, choosing, setChoosing, applyAll, setApplyAll, closed, toggleFold, panel, setPanel, onWrote }: Props) {
  const { t } = useDeskLexicon();
  const many = doc.parts.length > 1;
  const canMove = many && !!doc.docId;
  // the Sections that keep settings of their own (a screenplay or a Board has its own fixed page and keeps none)
  const own = useMemo(() => new Set(many ? doc.parts.filter((p) => {
    const e = getJournalEntry(p.id);
    return !!e && e.pageType !== 'script' && e.pageType !== 'board' && departedKeys(p.id).length > 0;
  }).map((p) => p.id) : []), [doc, many]);
  const headingOf = (id: string): string => doc.parts.find((p) => p.id === id)?.heading || t('reorgUntitled');

  const fold = (id: string, title: string, note?: string) => <ExportFold id={id} title={title} note={note} shut={closed.has(id)} onToggle={() => toggleFold(id)} />;
  const back = (
    <button type="button" className="wz-export-backline" data-export-panel-back="" onClick={() => setPanel(null)}>‹ {t('exportBack')}</button>
  );

  if (panel?.kind === 'about') {
    return (
      <div className="wz-export-about" data-export-about="">
        {back}
        <div className="wz-export-about-head"><FileArt kind="pdf" /><div><span className="wz-export-lab">{t('exportAbout')}</span><b>{t('exportPdf')}</b></div></div>
        <p>{t('exportAboutFace')}</p>
        <p>{t('exportAboutOwnFace')}</p>
        <p>{t('exportAboutMissing')}</p>
      </div>
    );
  }
  if (panel?.kind === 'section') {
    const section = getJournalEntry(panel.id);
    return (
      <div className="wz-export-section-panel" data-export-section-panel={panel.id}>
        {back}
        <b className="wz-export-section-name">{headingOf(panel.id)}</b>
        <h3>{t('reorgDocSectionSetup')}</h3>
        <div className="wz-export-setup">{section && <PageSetupZone key={panel.id} entry={section} switches scope="section" onWrote={onWrote} />}</div>
      </div>
    );
  }

  const chosen = doc.parts.filter((p) => !off.has(p.id)).length;
  const entry = getJournalEntry(entryId)!;
  const paged = way === 'docx' || way === 'pdf';
  return (
    <>
      {fold('out', t('exportWhat'), many ? fill(t('exportSectionsOf'), { n: chosen, m: doc.parts.length }) : undefined)}
      {!closed.has('out') && (
        <>
          {many && (
            <ExportSectionList doc={doc} canMove={() => canMove} onWrote={onWrote}>
              {(p) => (
                <>
                  <label data-export-part={p.id}><input type="checkbox" checked={!off.has(p.id)} onChange={() => togglePick(entryId, p.id)} /><span>{p.heading || t('reorgUntitled')}</span></label>
                  {own.has(p.id) && <span className="wz-export-own" data-export-own={p.id}>{t('exportOwn')}</span>}
                </>
              )}
            </ExportSectionList>
          )}
          {/* the same switch, in the same row, as Page Numbers below (Fable, Dec 23) */}
          <div className="wz-export-setup" data-export-plan="">
            <div className="wz-page-setup"><div className="wz-page-setup-row">
              <AppSwitch name="includePlan" label={t('exportPlan')} labelClass="wz-page-setup-label" on={plan} onPick={(on) => { setIncludePlan(entryId, on); setDocSetting(entryId, { export: { includePlan: on } }); }} />
            </div></div>
          </div>
          {/* HER COMMENTS (Fable, Dec 23): Word's own comments, each at her words. The other four kinds of file have none, so they show no line. */}
          {way === 'docx' && comments.any && (
            <div className="wz-export-setup" data-export-comments="">
              <div className="wz-page-setup"><div className="wz-page-setup-row">
                <AppSwitch name="exportComments" label={<>{t('exportComments')} <span className="wz-export-n" data-export-comments-n="">{comments.going}</span></>} labelClass="wz-page-setup-label" on={comments.on} onPick={comments.pick} />
              </div></div>
            </div>
          )}
          {/* a Page of no made Doc has no Sources to send (docSettings), so none are offered */}
          {hasMadeDoc(entryId) && (
            <>
              <div className="wz-export-row">
                <span>{t('exportSources')}</span>
                <span className="wz-export-attached">{fill(t('exportAttached'), { n: attached })}</span>
                <button type="button" className="wz-export-btn" data-export-choose="" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>{t('exportChoose')}</button>
              </div>
              {choosing && (attachables(entryId, '').length ? <ExportAttach pageId={entryId} /> : <p className="wz-export-note" data-export-nosources="">{t('exportNoSources')}</p>)}
            </>
          )}
        </>
      )}
      {paged && (
        <>
          {fold('page', t('reorgDocPageSetup'))}
          {!closed.has('page') && (
            <>
              <div className="wz-export-setup" data-export-setup="">
                <PageSetupZone entry={entry} switches scope="page" onWrote={onWrote} applyAll={applyAll} onApplyAll={setApplyAll} noteUp />
              </div>
              {doc.parts.filter((p) => own.has(p.id)).map((p) => (
                <div key={p.id} className="wz-export-row wz-export-ownline" data-export-ownline={p.id}>
                  <span>{fill(t('exportKeepsOwn'), { name: p.heading || t('reorgUntitled') })}</span>
                  <button type="button" className="wz-export-btn" data-export-section={p.id} onClick={() => setPanel({ kind: 'section', id: p.id })}>{t('reorgDocSectionSetup')}</button>
                </div>
              ))}
            </>
          )}
        </>
      )}
      {way === 'pdf' && (
        <>
          {fold('way', t('exportPdf'))}
          {!closed.has('way') && (
            <div className="wz-export-row" data-export-note="pdf">
              <span>{t('exportNoteFace')}</span>
              <button type="button" className="wz-export-icon wz-export-q" data-export-ask="" aria-label={t('exportAboutOpen')} title={t('exportAboutOpen')} onClick={() => setPanel({ kind: 'about' })}>?</button>
            </div>
          )}
        </>
      )}
      {(way === 'html' || way === 'epub' || way === 'md' || way === 'txt') && (
        <>
          {fold('way', t(way === 'html' ? 'exportWeb' : way === 'epub' ? 'exportEpub' : way === 'md' ? 'exportMd' : 'exportTxt'))}
          {!closed.has('way') && <p className="wz-export-note" data-export-note={way}>{t(way === 'html' ? 'exportNoteWeb' : way === 'epub' ? 'exportNoteEpub' : way === 'md' ? 'exportNoteMd' : 'exportNoteTxt')}</p>}
        </>
      )}
    </>
  );
}
