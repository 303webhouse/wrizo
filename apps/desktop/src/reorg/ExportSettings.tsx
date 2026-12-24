// THE EXPORT WINDOW'S MIDDLE COLUMN (the Wrizors' export-01 to 05): what goes out, the Page's own settings, and what the chosen way does with them.
// Its writes are the app's own and no new one: a tick is the Publish sheet's pick (publishPick.ts), a move is the Sections list's (parts.ts movePart),
// and Margins, Line Spacing, Page Numbers, Header and Footer are Page Settings' (components/cascade/PagePanel.tsx). Folds are this window's alone.
import { useMemo, useState, type DragEvent, type KeyboardEvent } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry } from '../store/persistence';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { AppSwitch } from '../components/settings/Seg';
import { ExportAttach } from './ExportAttach';
import { FileArt, GripIcon, type ArtKind } from './exportArt';
import { hasMadeDoc, setDocSetting } from './docSettings';
import { departedKeys } from './pageSetupScope';
import { movePart, runOf } from './parts';
import { setIncludePlan, togglePick } from './publishPick';
import { attachables, type PubDoc } from './publishing';

/** What stands in the settings' place: the "?" card, or one Section's own settings. */
export type Panel = null | { kind: 'about' } | { kind: 'section'; id: string };

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
const ROW_DRAG = 'application/x-wz-export-section';

interface Props {
  entryId: string;
  doc: PubDoc;
  way: ArtKind;
  off: ReadonlySet<string>;
  plan: boolean;
  attached: number;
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

export function ExportSettings({ entryId, doc, way, off, plan, attached, choosing, setChoosing, applyAll, setApplyAll, closed, toggleFold, panel, setPanel, onWrote }: Props) {
  const { t } = useDeskLexicon();
  const many = doc.parts.length > 1;
  const canMove = many && !!doc.docId;
  const [over, setOver] = useState<{ id: string; after: boolean } | null>(null);
  // the Sections that keep settings of their own (a screenplay or a Board has its own fixed page and keeps none)
  const own = useMemo(() => new Set(many ? doc.parts.filter((p) => {
    const e = getJournalEntry(p.id);
    return !!e && e.pageType !== 'script' && e.pageType !== 'board' && departedKeys(p.id).length > 0;
  }).map((p) => p.id) : []), [doc, many]);
  const headingOf = (id: string): string => doc.parts.find((p) => p.id === id)?.heading || t('reorgUntitled');

  // A MOVE IS THE SECTIONS LIST'S MOVE: the Doc's own order, which every reader of the Doc shares. A Section carries its subsections with it.
  const moveTo = (id: string, to: number) => { flushNow(); if (doc.docId && movePart(doc.docId, id, to)) { flushNow(); onWrote(); } };
  const runAt = (id: string): [number, number] => runOf(doc.parts.map((p) => p.level), doc.parts.findIndex((p) => p.id === id));
  const step = (id: string, by: -1 | 1) => {
    const [s, end] = runAt(id);
    if (by < 0 ? s === 0 : end >= doc.parts.length) return;
    moveTo(id, s + by);
    requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-export-grip="${id}"]`)?.focus({ preventScroll: true }));
  };
  const onGripKey = (id: string) => (e: KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    e.stopPropagation();
    step(id, e.key === 'ArrowUp' ? -1 : 1);
  };
  const dropOn = (from: string, target: string, after: boolean) => {
    if (from === target) return;
    const [s, end] = runAt(from);
    const rest = doc.parts.filter((_, k) => k < s || k >= end);
    const at = rest.findIndex((p) => p.id === target);
    if (at >= 0) moveTo(from, at + (after ? 1 : 0));   // onto its own subsection: nothing moves
  };
  const half = (e: DragEvent) => { const r = e.currentTarget.getBoundingClientRect(); return e.clientY > r.top + r.height / 2; };
  const onDragOver = (id: string) => (e: DragEvent) => {
    if (!e.dataTransfer.types.includes(ROW_DRAG)) return;
    e.preventDefault();
    const after = half(e);
    if (!over || over.id !== id || over.after !== after) setOver({ id, after });
  };
  const onDrop = (id: string) => (e: DragEvent) => {
    const from = e.dataTransfer.getData(ROW_DRAG);
    setOver(null);
    if (!from) return;
    e.preventDefault();
    dropOn(from, id, half(e));
  };

  const fold = (id: string, title: string, note?: string) => (
    <h3 className="wz-export-fold">
      <button type="button" data-export-fold={id} aria-expanded={!closed.has(id)} onClick={() => toggleFold(id)}>
        <span>{title}</span>{note ? <span className="wz-export-fold-note" data-export-count="">{note}</span> : null}<i aria-hidden="true">{closed.has(id) ? '▸' : '▾'}</i>
      </button>
    </h3>
  );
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
            <ul className="wz-export-parts" onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setOver(null); }}>
              {doc.parts.map((p) => (
                <li key={p.id} data-export-row={p.id} data-drop={over?.id === p.id ? (over.after ? 'after' : 'before') : undefined}
                  onDragOver={canMove ? onDragOver(p.id) : undefined} onDrop={canMove ? onDrop(p.id) : undefined}>
                  {canMove && (
                    <button type="button" className="wz-export-grip" data-export-grip={p.id} draggable
                      aria-label={fill(t('exportMoveSection'), { name: p.heading || t('reorgUntitled') })} title={fill(t('exportMoveSection'), { name: p.heading || t('reorgUntitled') })}
                      onDragStart={(e) => { e.dataTransfer.setData(ROW_DRAG, p.id); e.dataTransfer.effectAllowed = 'move'; }} onDragEnd={() => setOver(null)} onKeyDown={onGripKey(p.id)}>
                      <GripIcon />
                    </button>
                  )}
                  <label data-export-part={p.id}><input type="checkbox" checked={!off.has(p.id)} onChange={() => togglePick(entryId, p.id)} /><span>{p.heading || t('reorgUntitled')}</span></label>
                  {own.has(p.id) && <span className="wz-export-own" data-export-own={p.id}>{t('exportOwn')}</span>}
                </li>
              ))}
            </ul>
          )}
          {/* the same switch, in the same row, as Page Numbers below (Fable, Dec 23) */}
          <div className="wz-export-setup" data-export-plan="">
            <div className="wz-page-setup"><div className="wz-page-setup-row">
              <AppSwitch name="includePlan" label={t('exportPlan')} labelClass="wz-page-setup-label" on={plan} onPick={(on) => { setIncludePlan(entryId, on); setDocSetting(entryId, { export: { includePlan: on } }); }} />
            </div></div>
          </div>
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
      {(way === 'html' || way === 'md' || way === 'txt') && (
        <>
          {fold('way', t(way === 'html' ? 'exportWeb' : way === 'md' ? 'exportMd' : 'exportTxt'))}
          {!closed.has('way') && <p className="wz-export-note" data-export-note={way}>{t(way === 'html' ? 'exportNoteWeb' : way === 'md' ? 'exportNoteMd' : 'exportNoteTxt')}</p>}
        </>
      )}
    </>
  );
}
