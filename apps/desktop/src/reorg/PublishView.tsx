import { ensureFaceLoaded } from '../store/fontRoster';
import { STORY_FACE_NAME } from '../store/storyDocs';
import { memo, useEffect, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { numberNotes } from '../store/noteMarks';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushForReload, getJournalEntry, subscribe } from '../store/persistence';
import { MarksBar } from '../components/MarksBar';
import { addWord, inIndex } from './indexActs';
import { handOverOn } from '../store/showingMark';
import { IndexPublished } from '../components/IndexSheet';
import { homeOf, readPublication, downloadPublication, downloadWord, downloadProsePdf, copyPublication, publicationSignature, publicationPlan, publicationAttach, type PubViewPart } from './publishing';
import { fillPictures } from '../store/figureArt';
import { attachedOf, includePlanOf } from './docSettings';
import { usePublishPages } from './publishPages';
import { fillVersion, subscribeFill } from '../store/fillSpaceAct';
import { DownIcon } from './exportArt';
import { attachedNow, closePick, includePlanNow, openPick, setPickOff, togglePick, usePickOff } from './publishPick';
import { coveredTitle, type PubFormat } from './publishingText';

// PUBLISHING AS A VIEW (reorg-plan-v2 #5; the prototype's FINALIZE page, docs/mockups/reorg/app.js renderPage "whole", reorg.css .whole-part and .whole-label): the whole Doc as one read-only scroll,
// each Part under its heading, with what goes out and how at the foot. Behind ?reorg=1 in Machina, on a Page, and only after she presses Publish.
//
// PAGE IS PRIMARY: this is a sheet laid over the paper from the paper's own overlay slot (ModeStage's `readouts`), inside .mode-page, absolutely placed. The paper, the column and the editor do not move,
// resize or unmount; her caret, her scroll and her words are exactly where she left them. The way back is one tap: Back to writing, the Publish tab again, a stage tab, or Escape.
// It is a READ: it never writes the store (the ticks that choose what goes out are session state, publishPick.ts, shared with the Front menu's PARTS tab and saved nowhere), and it takes no typing.
// The one press that does write: ADD TO INDEX on words she selected (Fable, Dec 24), which adds to her Project's Index and to none of her words.
// Out of it (Fable, Nov 20, 1:27 pm): Copy Text, Copy as Formatted, and Export > Markdown, Plain Text, Web (HTML).

const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));
// a press on the sheet is never a press on the paper (ModeStage onPaperPress would put the caret into the editor under it)
const stop = (e: React.SyntheticEvent) => e.stopPropagation();

interface Props { entryId: string; onClose: () => void; /** the Export window (reorg/ExportWindow.tsx), where this theme has it */ onExport?: () => void }

function PublishViewImpl({ entryId, onClose, onExport }: Props) {
  const { t } = useDeskLexicon();
  // read as she opened it (the host flushed the open page's typing first, so this is the newest), and again only when the LIST changes (a Part moved from the Front menu): never on her words
  const sig = useSyncExternalStore(subscribe, () => publicationSignature(entryId));
  const filled = useSyncExternalStore(subscribeFill, fillVersion);   // Fill This Space moved a figure, or its Undo: her words are read again
  const [added, setAdded] = useState(0);   // words she added to her Index from here: read again, so the Index in this view holds them
  const doc = useMemo(() => readPublication(entryId), [entryId, sig, filled, added]);   // eslint-disable-line react-hooks/exhaustive-deps
  const off = usePickOff(entryId);
  // every in-world document in it in its own face, not only the open Section's (store/storyDocs.ts)
  useEffect(() => { for (const p of doc?.parts ?? []) if (p.story) void ensureFaceLoaded(STORY_FACE_NAME[p.story]); }, [doc]);
  const [said, setSaid] = useState<string | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    openPick(entryId, includePlanOf(entryId), attachedOf(entryId), homeOf(entryId));   // the "Include the Plan" tick and the assets she attached are remembered per Doc (docSettings export.includePlan, export.attach), so the sheet opens as she left it
    const was = document.activeElement as HTMLElement | null;
    ref.current?.focus({ preventScroll: true });
    return () => { closePick(entryId); if (was && was.isConnected) was.focus({ preventScroll: true }); };
  }, [entryId]);
  usePublishPages(ref, entryId, doc, off);   // her words first; the pages are laid in after
  // the notes' numbers run on from Section to Section, over those that go out, as the PDF and Word number them (store/noteMarks.ts)
  useLayoutEffect(() => {
    fillPictures(ref.current);   // a figure's picture on the reading page, once its address is known
    let base = { fn: 0, en: 0 };
    ref.current?.querySelectorAll<HTMLElement>('[data-pub-part]').forEach((part) => {
      const words = part.querySelector<HTMLElement>('.reorg-pub-words');
      if (!words) return;
      const next = numberNotes(words, base);
      if (part.dataset.pubIn === 'true') base = next;
    });
  });
  if (!doc) return null;
  const here = getJournalEntry(entryId), indexDoc = here?.projectId && here.pageType !== 'script' ? here.projectId : null;
  const many = doc.parts.length > 1;
  const chosen = doc.parts.filter((p) => !off.has(p.id)).map((p) => p.id);
  const ids = many ? chosen : null;
  const choose = (next: ReadonlySet<string>) => { setSaid(null); setPickOff(entryId, next); };
  const toggle = (id: string) => { setSaid(null); togglePick(entryId, id); };
  // the Plan goes only if she ticked "Include the Plan" in the Back menu's Plan tab (item 5a): read at the moment she presses, so it is the Plan as she left it
  const planNow = () => (includePlanNow(entryId) ? publicationPlan(entryId, t('reorgBackPlan'), t('reorgUntitled')) : null);
  // the assets go only if she ticked them in the Back menu's Assets tab (item 5b; stage menus A4): none by default, read at the moment she presses
  const attachNow = () => publicationAttach(entryId, t('drawerLinks'), t('reorgUntitled'), attachedNow(entryId));
  const go = async (format: PubFormat) => setSaid((await downloadPublication(doc, format, ids, planNow(), attachNow())) ? t('publishDownloadConfirm') : t('publishDownloadFailed'));
  const word = async () => setSaid((await downloadWord(doc, ids, planNow(), attachNow())) ? t('publishDownloadConfirm') : t('publishDownloadFailed'));
  const pdf = async () => {
    const r = await downloadProsePdf(doc, ids, planNow(), attachNow());
    setSaid(typeof r === 'string' ? t(r === 'ok' ? 'publishDownloadConfirm' : 'publishDownloadFailed') : t('publishPdfMissing').replace('{letters}', () => r.missing.slice(0, 12).join(' ')));
  };
  const copy = async (kind: 'text' | 'formatted') => setSaid((await copyPublication(doc, kind, ids, planNow(), attachNow())) ? t('publishCopyWordsConfirm') : t('publishCopyFailed'));
  const none = many && chosen.length === 0;
  const head = (p: PubViewPart) => {
    if (!many && !p.name) return null;
    const Tag = p.level === 0 ? 'h2' : p.level === 1 ? 'h3' : 'h4';
    // what the files print, as they print it (Fable, Jan 2: "This is how it will look"): her name for it, with no number of ours. A Section she has not named has no heading in a file, so here it has our own word, small and quiet, as has a name no file prints (a Title Page's, a letter's "Why Me")
    return <Tag className="reorg-pub-head" data-unprinted={!p.name || (p.bare && !p.pictured) ? '' : undefined} data-said={p.name ? undefined : ''}>{p.name || fill(t('reorgPartN'), { n: p.n })}</Tag>;
  };
  const back = <button type="button" className="reorg-pub-btn" data-pub-back onClick={onClose}>{t('reorgPubBack')}</button>;
  return (
    <div ref={ref} className="reorg-pub" data-reorg-pub tabIndex={-1} role="region" aria-label={t('reorgPubLabel')}
      onClick={stop} onMouseDown={stop} onPointerDown={stop} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      {/* PUBLISH SAYS FIRST (Fable, Dec 25, the way out) */}
      <div className="reorg-pub-label"><span data-pub-nothing="">{t('publishNothingPosted')}</span></div>
      <div className="reorg-pub-scroll" data-pub-scroll>
        {doc.title !== null && !coveredTitle(doc.parts.filter((p) => !off.has(p.id))) && <h1 className="reorg-pub-title">{doc.title}</h1>}
        {doc.parts.map((p) => {
          const on = !off.has(p.id);
          return (
            <section key={p.id} className={`reorg-pub-part${on ? '' : ' is-off'}`} data-pub-part={p.id} data-pub-in={on ? 'true' : 'false'} data-level={p.level}>
              {many && (
                <label className="reorg-pub-tick">
                  <input type="checkbox" checked={on} onChange={() => toggle(p.id)} aria-label={fill(t('reorgPubTick'), { n: p.n })} />
                </label>
              )}
              {head(p)}
              {p.empty ? <p className="reorg-pub-empty">{t('reorgPubEmptyPart')}</p> : p.index ? <IndexPublished entryId={p.id} docId={p.index} ids={chosen} plan={planNow()} read={doc} /> : <div className="reorg-pub-words" data-story={p.story} dangerouslySetInnerHTML={{ __html: p.view }} />}
            </section>
          );
        })}
      </div>
      <div className="reorg-pub-foot" data-pub-ways={onExport ? 'window' : 'row'}>
        {!onExport && back}
        <span className="reorg-pub-count" data-pub-count>{many ? fill(t('reorgPubCount'), { n: chosen.length, total: doc.parts.length }) : ''}</span>
        <span className="reorg-pub-said" role="status" data-pub-said>{said ?? ''}</span>
        {many && (
          <>
            <button type="button" className="reorg-pub-btn is-quiet" data-pub-all onClick={() => choose(new Set())}>{t('reorgPubAll')}</button>
            <button type="button" className="reorg-pub-btn is-quiet" data-pub-none onClick={() => choose(new Set(doc.parts.map((p) => p.id)))}>{t('reorgPubNone')}</button>
          </>
        )}
        <span className="reorg-pub-break" aria-hidden="true" />
        {/* THE WAY OUT (Fable, Dec 25): with the window her ticks take the line above, and Back and Export the line below; the two Copies stand in the window, and only a host with no window keeps them here */}
        {onExport && back}
        {!onExport && (<>
          <button type="button" className="reorg-pub-btn" data-pub-copy="text" disabled={none} onClick={() => { void copy('text'); }}>{t('reorgPubCopyText')}</button>
          <button type="button" className="reorg-pub-btn" data-pub-copy="formatted" disabled={none} onClick={() => { void copy('formatted'); }}>{t('reorgPubCopyFormatted')}</button>
        </>)}
        {/* SHOW (MOBILE-B; Fable, Dec 24, 4:53 pm: "Publish, in the row with Copy Text and Export"): her tablet handed to someone in the room. A touch screen only, behind the same switch; it leaves for the phone app's Show */}
        {handOverOn() && window.matchMedia('(pointer: coarse)').matches && <button type="button" className="reorg-pub-btn" data-pub-show onClick={() => { flushForReload(); window.location.assign(`/m/?from=${encodeURIComponent(window.location.hash)}#/show/${encodeURIComponent(entryId)}`); }}>{t('mobileShow')}</button>}
        {/* MACHINA HAS THE WINDOW (Fable, Dec 23): one Export here, not two beside each other; every theme that has this view gives it one (tip 3); the row stays for a host that gives none */}
        {onExport ? <button type="button" className="reorg-pub-btn" data-pub-window title={t('exportOpenTip')} onClick={onExport}><DownIcon />{t('exportTitle')}</button> : (<>
          <span className="reorg-pub-exportlabel" data-pub-exportlabel>{t('reorgPubExport')} <span aria-hidden="true">{'▸'}</span></span>
          <button type="button" className="reorg-pub-btn" data-pub-export="docx" disabled={none} onClick={() => { void word(); }}>{t('reorgPubWord')}</button>
          <button type="button" className="reorg-pub-btn" data-pub-export="pdf" disabled={none} onClick={() => { void pdf(); }}>{t('reorgPubPdf')}</button>
          <button type="button" className="reorg-pub-btn" data-pub-export="md" disabled={none} onClick={() => { void go('md'); }}>{t('reorgPubMd')}</button>
          <button type="button" className="reorg-pub-btn" data-pub-export="txt" disabled={none} onClick={() => { void go('txt'); }}>{t('reorgPubTxt')}</button>
          <button type="button" className="reorg-pub-btn" data-pub-export="html" disabled={none} onClick={() => { void go('html'); }}>{t('reorgPubHtml')}</button>
        </>)}
      </div>
      {indexDoc && <MarksBar entryId={entryId} marks={false} host="[data-pub-scroll] .reorg-pub-words" index={{ has: (term) => inIndex(indexDoc, term),
        add: (term) => { if (addWord(indexDoc, term)) { setAdded((v) => v + 1); setSaid(fill(t('idxSaidAdded'), { word: term })); } } }} />}
    </div>
  );
}

/** The sheet over the paper. Memoized on the page's id: her typing underneath never renders it. */
export const PublishView = memo(PublishViewImpl);
