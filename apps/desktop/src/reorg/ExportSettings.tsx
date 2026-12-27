// THE EXPORT WINDOW'S MIDDLE COLUMN (the Wrizors' export-01 to 05): what goes out, the Page's own settings, and what the chosen way does with them.
// Its writes are the app's own and no new one: a tick is the Publish sheet's pick (publishPick.ts), a move is the Sections list's (parts.ts movePart),
// and Margins, Line Spacing, Page Numbers, Header and Footer are Page Settings' (components/cascade/PagePanel.tsx). Folds are this window's alone.
import { useMemo, useState } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { getJournalEntry } from '../store/persistence';
import { PageSetupZone } from '../components/cascade/PagePanel';
import { AppSwitch } from '../components/settings/Seg';
import { ExportAttach } from './ExportAttach';
import { LecternIcon, ManuscriptIcon, type ProseKind } from './exportArt';
import type { SubmissionFace } from '../store/submissionFacts';
import { ExportSectionList } from './ExportSectionList';
import { ExportFold } from './exportShell';
import { BookHeads, ExportFormat, NameField } from './ExportFormat';
import { authorOf, type BookPicks } from './bookCover';
import { dresses, headName, headsOf, withFormat, type DocFormat } from './docFormat';
import { isBook } from '../store/proseDoc';
import { hasMadeDoc, setDocSetting } from './docSettings';
import { departedKeys, pageSettingsOf } from './pageSetupScope';
import { setIncludePlan, togglePick } from './publishPick';
import { attachables, type PubDoc } from './publishing';

/** What stands in the settings' place: the "?" card, or one Section's own settings. */
export type Panel = null | { kind: 'section'; id: string };

/** As a Submission (a prose Page, Word and PDF): whether it is offered, her switch, the face, and what this one file needs from her. */
export interface SubmissionUi {
  offered: boolean; on: boolean; pick: (on: boolean) => void;
  face: SubmissionFace; pickFace: (f: SubmissionFace) => void;
  asks: { name: boolean; contact: boolean };
  name: string; setName: (v: string) => void;
  contact: string; setContact: (v: string) => void;
  /** a story of more than one Section: they run on, a # between */
  scenes: boolean;
  /** nothing gives the manuscript its title: a field names the Page */
  untitled: boolean;
}

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

interface Props {
  entryId: string;
  doc: PubDoc;
  way: ProseKind;
  off: ReadonlySet<string>;
  /** the Sections with nothing in them (beforeExportRules.ts stayHome) */
  home: ReadonlySet<string>;
  plan: boolean;
  attached: number;
  /** her Comments: whether this Doc has any, how many go out, and her tick (Word alone carries them) */
  comments: { any: boolean; going: number; on: boolean; pick: (on: boolean) => void };
  /** her Track Changes: whether this Doc has changes, how many go out, and her tick (Word alone shows them) */
  changes: { any: boolean; going: number; on: boolean; pick: (on: boolean) => void };
  choosing: boolean;
  setChoosing: (on: boolean) => void;
  applyAll: boolean;
  setApplyAll: (on: boolean) => void;
  closed: ReadonlySet<string>;
  toggleFold: (id: string) => void;
  panel: Panel;
  setPanel: (p: Panel) => void;
  onWrote: () => void;
  sub: SubmissionUi;
  /** the whole document as she has set it for this file (reorg/docFormat.ts); this window's alone */
  read: PubDoc; format: DocFormat; onFormat: (next: DocFormat) => void;
  /** her book's cover and author (reorg/bookCover.ts), held by the window and kept with the document */
  book: BookPicks;
}

export function ExportSettings({ entryId, doc, way, off, home, plan, attached, comments, changes, choosing, setChoosing, applyAll, setApplyAll, closed, toggleFold, panel, setPanel, onWrote, sub, read, format, onFormat, book }: Props) {
  const { t } = useDeskLexicon();
  const [naming, setNaming] = useState(false);   // the Title field stays while she is in it (ExportFormat.tsx NameField)
  const many = doc.parts.length > 1;
  const canMove = many && !!doc.docId;
  // the Sections that keep settings of their own (a screenplay or a Board has its own fixed page and keeps none)
  const own = useMemo(() => {
    const prose = many ? doc.parts.filter((p) => { const e = getJournalEntry(p.id); return !!e && e.pageType !== 'script' && e.pageType !== 'board'; }) : [];
    const page = prose.length ? pageSettingsOf(prose[0].id) : undefined;   // once for them all: once for each Section held the window shut for seconds
    return new Set(prose.filter((p) => departedKeys(p.id, page).length > 0).map((p) => p.id));
  }, [doc, many]);
  const headingOf = (id: string): string => doc.parts.find((p) => p.id === id)?.heading || t('reorgUntitled');

  const fold = (id: string, title: string, note?: string) => <ExportFold id={id} title={title} note={note} shut={closed.has(id)} onToggle={() => toggleFold(id)} />;
  const back = (
    <button type="button" className="wz-export-backline" data-export-panel-back="" onClick={() => setPanel(null)}>‹ {t('exportBack')}</button>
  );

  // a printed book (the paper she picked in this window): its two running heads stand where the Header's one field does (reorg/docFormat.ts)
  const printed = isBook(format.setup?.stock);
  const heads = { ...headsOf(format, book.said ?? authorOf(doc.parts.filter((p) => !off.has(p.id)), book.submitted), headName(doc)),
    set: (side: 'left' | 'right', v: string) => onFormat(withFormat(format, { heads: { ...format.heads, [side]: v } })) };

  if (panel?.kind === 'section') {
    const section = getJournalEntry(panel.id);
    return (
      <div className="wz-export-section-panel" data-export-section-panel={panel.id}>
        {back}
        <b className="wz-export-section-name">{headingOf(panel.id)}</b>
        <h3>{t('reorgDocSectionSetup')}</h3>
        <div className="wz-export-setup">{section && <PageSetupZone key={panel.id} entry={section} switches scope="section" onWrote={onWrote} {...(printed ? { headFields: null } : {})} />}</div>
      </div>
    );
  }

  const chosen = doc.parts.filter((p) => !off.has(p.id)).length;
  const entry = getJournalEntry(entryId)!;
  const paged = way === 'docx' || way === 'pdf';
  // as a submission, the manuscript's own form goes out: her Page's settings, her Plan, her Comments and her Sources stay behind
  const ms = paged && sub.offered && sub.on;
  const who = (key: 'name' | 'contact', label: string, value: string, set: (v: string) => void) => (
    <label className="wz-export-file wz-export-who">
      <span>{label}</span>
      <input type="text" data-export-who={key} autoComplete="off" spellCheck={false} value={value} onChange={(e) => set(e.target.value)} />
    </label>
  );
  return (
    <>
      {fold('out', t('exportWhat'), many ? fill(t('exportSectionsOf'), { n: chosen, m: doc.parts.length }) : undefined)}
      {!closed.has('out') && (
        <>
          {many && (
            <ExportSectionList doc={doc} canMove={() => canMove} onWrote={onWrote}>
              {(p) => (
                <>
                  <label data-export-part={p.id} data-export-home={home.has(p.id) ? '' : undefined}><input type="checkbox" checked={!off.has(p.id)} onChange={() => togglePick(entryId, p.id)} /><span>{p.heading || t('reorgUntitled')}</span></label>
                  {own.has(p.id) && <span className="wz-export-own" data-export-own={p.id}>{t('exportOwn')}</span>}
                  {home.has(p.id) && <span className="wz-export-left" data-export-nothing="">{t('exportNoWords')}</span>}
                </>
              )}
            </ExportSectionList>
          )}
          {paged && sub.offered && (
            <div className="wz-export-setup" data-export-submission="">
              <div className="wz-page-setup">
                <div className="wz-page-setup-row">
                  <AppSwitch name="exportSubmission" label={<><ManuscriptIcon />{t('exportSubmission')}</>} labelClass="wz-page-setup-label" on={sub.on} onPick={sub.pick} />
                </div>
                {sub.on && (
                  <div className="wz-page-setup-row">
                    <span className="wz-page-setup-label">{t('exportSubFont')}</span>
                    <div className="wz-page-setup-seg" role="radiogroup" aria-label={t('exportSubFont')}>
                      {(['times', 'courier'] as const).map((f) => (
                        <button key={f} type="button" role="radio" aria-checked={sub.face === f} className="wz-page-setup-chip" data-export-face={f} onClick={() => sub.pickFace(f)}>{t(f === 'times' ? 'exportSubTimes' : 'exportSubCourier')}</button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              {sub.on && (
                <>
                  {(sub.untitled || naming) && <div className="wz-export-setup"><div className="wz-page-setup"><NameField entryId={entryId} onNamed={onWrote} onNaming={setNaming} /></div></div>}
                  {sub.asks.name && who('name', t('exportSubName'), sub.name, sub.setName)}
                  {sub.asks.contact && who('contact', t('exportSubContact'), sub.contact, sub.setContact)}
                  {(sub.asks.name || sub.asks.contact) && <p className="wz-export-note" data-export-sub-once="">{t('exportSubOnce')}</p>}
                  <p className="wz-export-note" data-export-sub-left="">{t('exportSubLeft')}</p>
                  {sub.scenes && <p className="wz-export-note" data-export-sub-scenes="">{t('exportSubScenes')}</p>}
                </>
              )}
            </div>
          )}
          {/* TO READ ALOUD (Fable, Dec 27, 4:05): under As a Submission, for Word, the PDF and Print (reorg/docFormat.ts). One form at a time: turned on, it turns As a Submission off; a manuscript keeps its own */}
          {paged && (
            <div className="wz-export-setup" data-export-aloud="">
              <div className="wz-page-setup"><div className="wz-page-setup-row">
                <AppSwitch name="exportAloud" label={<><LecternIcon />{t('exportAloud')}</>} labelClass="wz-page-setup-label" on={!!format.aloud && !ms} onPick={(on) => { if (on && sub.on) sub.pick(false); onFormat(withFormat(format, { aloud: on ? true : undefined })); }} />
              </div></div>
            </div>
          )}
          {/* the same switch, in the same row, as Page Numbers below (Fable, Dec 23) */}
          {!ms && <div className="wz-export-setup" data-export-plan="">
            <div className="wz-page-setup"><div className="wz-page-setup-row">
              <AppSwitch name="includePlan" label={t('exportPlan')} labelClass="wz-page-setup-label" on={plan} onPick={(on) => { setIncludePlan(entryId, on); setDocSetting(entryId, { export: { includePlan: on } }); }} />
            </div></div>
          </div>}
          {/* HER COMMENTS (Fable, Dec 23): Word's own comments, each at her words. The other four kinds of file have none, so they show no line. */}
          {!ms && way === 'docx' && comments.any && (
            <div className="wz-export-setup" data-export-comments="">
              <div className="wz-page-setup"><div className="wz-page-setup-row">
                <AppSwitch name="exportComments" label={<>{t('exportComments')} <span className="wz-export-n" data-export-comments-n="">{comments.going}</span></>} labelClass="wz-page-setup-label" on={comments.on} onPick={comments.pick} />
              </div></div>
            </div>
          )}
          {/* HER CHANGES (the Wrizors' picture 4): Word's own ins and del. Off each time the window opens, and it says what goes with the file */}
          {!ms && way === 'docx' && changes.any && (
            <div className="wz-export-setup" data-export-changes="">
              <div className="wz-page-setup"><div className="wz-page-setup-row">
                <AppSwitch name="exportChanges" label={<>{t('exportChanges')} <span className="wz-export-n" data-export-changes-n="">{changes.going}</span></>} labelClass="wz-page-setup-label" on={changes.on} onPick={changes.pick} />
              </div></div>
              {changes.on && <p className="wz-export-note" data-export-changes-note="">{t('exportChangesNote')}</p>}
            </div>
          )}
          {/* a Page of no made Doc has no Sources to send (docSettings), so none are offered */}
          {!ms && hasMadeDoc(entryId) && (
            <>
              <div className="wz-export-row">
                <span>{t('exportSources')}</span>
                <span className="wz-export-attached">{attached > 0 && fill(t('exportAttached'), { n: attached })}</span>
                <button type="button" className="wz-export-btn" data-export-choose="" aria-expanded={choosing} onClick={() => setChoosing(!choosing)}>{t('exportChoose')}</button>
              </div>
              {choosing && (attachables(entryId, '').length ? <ExportAttach pageId={entryId} /> : <p className="wz-export-note" data-export-nosources="">{t('exportNoSources')}</p>)}
            </>
          )}
        </>
      )}
      {dresses(way) && !ms && (
        <>
          {fold('whole', t('formatTitle'))}
          {!closed.has('whole') && <ExportFormat doc={read} ids={many ? doc.parts.filter((p) => !off.has(p.id)).map((p) => p.id) : null} value={format} onChange={onFormat} way={way}
            {...(way === 'epub' || way === 'pdf' ? { cover: { value: book.cover, pick: book.pickCover } } : {})}
            {...(way === 'epub' ? { author: { value: book.said ?? authorOf(doc.parts.filter((p) => !off.has(p.id)), book.submitted), set: book.say } } : {})}
            title={{ entryId, onNamed: onWrote, ...(way === 'epub' ? {} : { author: { value: book.said ?? authorOf(doc.parts.filter((p) => !off.has(p.id)), book.submitted), set: book.say } }) }} />}
        </>
      )}
      {paged && !ms && (
        <>
          {fold('page', t('reorgDocPageSetup'))}
          {!closed.has('page') && (
            <>
              <div className="wz-export-setup" data-export-setup="">
                <PageSetupZone entry={entry} switches scope="page" onWrote={onWrote} applyAll={applyAll} onApplyAll={setApplyAll} noteUp {...(printed ? { headFields: <BookHeads {...heads} /> } : {})} />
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
      {(way === 'html' || way === 'epub' || way === 'md' || way === 'txt') && (
        <>
          {fold('way', t(way === 'html' ? 'exportWeb' : way === 'epub' ? 'exportEpub' : way === 'md' ? 'exportMd' : 'exportTxt'))}
          {!closed.has('way') && <p className="wz-export-note" data-export-note={way}>{t(way === 'html' ? 'exportNoteWeb' : way === 'epub' ? 'exportNoteEpub' : way === 'md' ? 'exportNoteMd' : 'exportNoteTxt')}</p>}
        </>
      )}
    </>
  );
}
