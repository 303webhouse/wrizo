// A PROJECT OF SCREENPLAYS AS ONE .ZIP (Fable, Dec 25, 10:42): where her Project holds only screenplays, This Project gives one file each, in the kind she picks (PDF, Fountain, Final Draft),
// together in one .zip. Each file is made by its own writer (store/scriptPdf.ts, store/scriptExport.ts), as the screenplay's own window makes it, without a storyboard. Her ticks are this
// window's alone; nothing is kept and no Page Settings are read.
import { useEffect, useMemo, useState, type MutableRefObject, type ReactNode, type RefObject } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { flushNow, getJournalEntry } from '../store/persistence';
import { scriptElements, scriptSections } from '../store/scriptWhole';
import { ExportBefore, useLeftOut } from './ExportBefore';
import { textOf, type Held, type Leaving } from './leftOut';
import { scriptPdf } from '../store/scriptPdf';
import { scriptFile } from '../store/scriptExport';
import { uniqueNames, zipStore } from '../store/zipStore';
import { safeFilenameBase } from '../store/pageExport';
import { triggerDownload } from '../store/download';
import type { ProjectScript } from './publishProject';
import { fileNameBase, keptOf } from './exportMemory';
import { ExportMakes } from './ExportMakes';
import { PrintWith } from './printPages';
import { DownIcon, type ProseKind, type ScriptKind } from './exportArt';
import { ExportCard, ExportFold, ExportHead, FdxSheet, MAKES_ID, PdfSheet, useRestPlate } from './exportShell';
import type { PdfPage } from '../store/prosePdf';
import type { DeskTermId } from '../store/lexicon/terms';

type Way = Exclude<ScriptKind, 'pdf-page'>;
const WAYS: { id: Way; ext: string; name: DeskTermId; for: DeskTermId; go: DeskTermId }[] = [
  { id: 'pdf-script', ext: '.pdf', name: 'exportPdf', for: 'exportPdfFor', go: 'exportGoPdf' },
  { id: 'fountain', ext: '.fountain', name: 'exportFountain', for: 'exportFountainFor', go: 'exportGoFountain' },
  { id: 'fdx', ext: '.fdx', name: 'exportFdx', for: 'exportFdxFor', go: 'exportGoFdx' },
];
const SHEETFUL = 6000;   // characters: more than one drawn sheet ever shows
// its Before You Export says only what a file was held back for
const CLEAR = { blocked: false, blocks: [], notes: [], attached: 0 }, NOWHERE = (): void => {};
const fill = (s: string, vals: Record<string, string | number>): string => s.replace(/\{(\w+)\}/g, (m, k: string) => (k in vals ? String(vals[k]) : m));

/** A screenplay's file in the .zip wears its Doc's name, as her list says it, with the writer's own extension. */
const entryName = (s: ProjectScript, writers: string, untitled: string): string => `${safeFilenameBase(s.name, untitled)}${writers.slice(writers.lastIndexOf('.'))}`;

// its scene numbers as she chose them in its own window (kept with its document)
const sidesOf = (id: string) => keptOf(id).picks.sceneNumbers;

/** One screenplay's file in the chosen way, or the letters that stop its PDF. */
type Made = { name: string; data: Uint8Array; titleUnread: boolean; file: Leaving } | { missing: string[] };
const make = async (s: ProjectScript, way: Way): Promise<Made> => {
  if (way === 'pdf-script') {
    const r = await scriptPdf(s.id, s.made ? 'script' : 'page', undefined, sidesOf(s.id));
    return 'missing' in r ? { missing: r.missing } : { name: r.filename, data: r.bytes, titleUnread: r.titleUnread, file: { sheets: r.pages.map((runs) => ({ runs })) } };
  }
  const f = scriptFile(s.id, way, sidesOf(s.id));
  return { name: f.filename, data: new TextEncoder().encode(f.content), titleUnread: f.titleUnread, file: way === 'fdx' ? { page: f.content } : { words: f.content } };
};

/** The first ticked screenplay's file, as the writer made it: what the preview shows. */
type Shown = { way: Way; name: string } & ({ pages: PdfPage[] } | { content: string } | { missing: string[] });

interface Props {
  title: string; list: ProjectScript[]; way0: ProseKind;
  keysRef: MutableRefObject<((key: string, tag: string) => boolean) | null>; winRef: RefObject<HTMLDivElement>; scope?: ReactNode; onClose: () => void;
}

export default function ExportProjectScripts({ title, list, keysRef, winRef, scope, onClose }: Props) {
  const { t } = useDeskLexicon();
  const [off, setOff] = useState<ReadonlySet<string>>(new Set());   // the screenplays she unticked
  const [way, setWay] = useState<Way>('pdf-script');
  const [name, setName] = useState('');
  const [shut, setShut] = useState(false);
  const [said, setSaid] = useState<string | null>(null);
  const gate = useLeftOut();
  const [busy, setBusy] = useState(false);
  const [shown, setShown] = useState<Shown | null>(null);
  const [at, setAt] = useState(0);
  const { rest, plate, restOn, unrest } = useRestPlate(winRef, way);
  const going = useMemo(() => list.filter((s) => !s.empty && !off.has(s.key)), [list, off]);
  const first = going[0];
  const none = !first;
  const lettersSaid = (letters: string[]) => t('publishPdfMissing').replace('{letters}', () => letters.slice(0, 12).join(' '));

  useEffect(() => {
    let live = true;
    setAt(0);
    setShown(null);
    if (!first) return undefined;
    flushNow();
    if (way === 'pdf-script') {
      void scriptPdf(first.id, first.made ? 'script' : 'page', undefined, sidesOf(first.id)).then((r) => {
        if (live) setShown('missing' in r ? { way, name: '', missing: r.missing } : { way, name: entryName(first, r.filename, t('reorgUntitled')), pages: r.pages.map((runs, i) => ({ runs, rules: [], images: r.images[i] })) });
      }, () => { if (live) setShown(null); });
    } else {
      try { const f = scriptFile(first.id, way, sidesOf(first.id)); setShown({ way, name: entryName(first, f.filename, t('reorgUntitled')), content: f.content }); } catch { setShown(null); }
    }
    return () => { live = false; };
  }, [way, first?.id]);   // eslint-disable-line react-hooks/exhaustive-deps

  const own = title.trim() || t('reorgUntitled');
  const typed = name.trim();
  const picked = WAYS.find((w) => w.id === way)!;
  const words = going.reduce((n, s) => n + s.words, 0);
  const total = list.filter((s) => !s.empty).length;
  const choose = (w: Way) => { unrest(); setWay(w); setSaid(null); };
  // NO FILE WITHOUT HER WORDS (reorg/leftOut.ts): every screenplay Section with words of each ticked screenplay, held against the files made for the .zip
  const heldNow = (): Held[] => going.flatMap((s) => (s.made ? scriptSections(s.key) : [getJournalEntry(s.id)!]).flatMap((e) => {
    const text = scriptElements(e).map((el) => el.text).join('\n');
    return text.trim() ? [{ id: e.id, name: [s.name || t('reorgUntitled'), s.made ? e.pageSettings?.name : ''].filter(Boolean).join(' · '), text }] : [];
  }));
  const writing = (w: Way) => [w, [...off].join(' ')].join('|');
  const held = gate.told(writing(way));
  const toScript = (id: string) => { const of = going.find((s) => (s.made ? scriptSections(s.key).some((e) => e.id === id) : s.id === id)); setShut(false); requestAnimationFrame(() => requestAnimationFrame(() => winRef.current?.querySelector<HTMLElement>(`[data-export-page="${of?.key}"] input`)?.focus())); };
  const run = async (w: Way) => {
    if (none || busy) return;
    setBusy(true);
    setSaid(null);
    flushNow();
    const g = gate.gate(writing(w), w, heldNow), files: Leaving[] = [];
    try {
      const made: { name: string; data: Uint8Array }[] = [];
      let unread = false;
      for (const s of going) {
        const r = await make(s, w);
        if ('missing' in r) { setSaid(lettersSaid(r.missing)); return; }
        unread = unread || r.titleUnread;
        files.push(r.file);
        made.push({ name: entryName(s, r.name, t('reorgUntitled')), data: r.data });
      }
      if (!g.leaves({ words: files.map(textOf).join('\n') })) return;
      const names = uniqueNames(made.map((m) => m.name));
      const zip = new Uint8Array(zipStore(made.map((m, i) => ({ name: names[i], data: m.data }))));
      const ok = triggerDownload(`${fileNameBase(typed, own, own)}.zip`, zip, 'application/zip');
      setSaid(t(ok ? (unread ? 'publishPdfNoTitle' : 'publishDownloadConfirm') : 'publishDownloadFailed'));
    } catch { setSaid(t('publishDownloadFailed')); } finally { setBusy(false); }
  };
  // the printer beside Export on the PDF way, as the other windows have it (Ctrl + P presses it): every ticked screenplay's pages, in her list's order
  const printed = async (): Promise<PdfPage[] | null> => {
    setSaid(null);
    flushNow();
    const pages: PdfPage[] = [];
    try {
      for (const s of going) {
        const r = await scriptPdf(s.id, s.made ? 'script' : 'page', undefined, sidesOf(s.id));
        if ('missing' in r) { setSaid(lettersSaid(r.missing)); return null; }
        pages.push(...r.pages.map((runs, i) => ({ runs, rules: [], images: r.images[i] })));
      }
    } catch { setSaid(t('exportPrintFailed')); return null; }
    return gate.gate(writing(way), 'print', heldNow).leaves({ sheets: pages }) ? pages : null;
  };
  keysRef.current = (key, tag) => {
    if (/^[1-9]$/.test(key) && Number(key) <= WAYS.length) { choose(WAYS[Number(key) - 1].id); return true; }
    if (key === 'Enter' && tag !== 'BUTTON') { void run(way); return true; }
    return false;
  };
  const toggle = (key: string) => { setSaid(null); setOff((o) => { const next = new Set(o); if (!next.delete(key)) next.add(key); return next; }); };
  const view = shown && shown.way === way ? shown : null;

  return (
    <>
      <ExportHead name={own} sum={fill(t(going.length === 1 ? 'exportProjectHeadOne' : 'exportProjectHead'), { p: going.length, w: words.toLocaleString('en-US') })} keys={fill(t('exportKeysN'), { n: WAYS.length })} onClose={onClose} scope={scope} />
      <div className="wz-export-cols" data-export-project="scripts">
        <section className="wz-export-ways" aria-label={t('exportWaysOut')}>
          <h3>{t('exportWaysOut')}</h3>
          <div className="wz-export-cards wz-export-cards--script">
            {WAYS.map((w, i) => (
              <ExportCard key={w.id} kind={w.id} n={i + 1} ext={w.ext} on={way === w.id} described={rest?.way === w.id} name={t(w.name)} line={`${w.ext} · ${t(w.for)}`}
                quick={fill(t('exportNow'), { name: t(w.name) })} onPick={() => choose(w.id)} onQuick={() => { choose(w.id); void run(w.id); }} restOn={(card, delay) => restOn(w.id, card, delay)} unrest={unrest} />
            ))}
          </div>
        </section>
        <section className="wz-export-how" data-drawn="">
          <ExportFold id="out" title={t('exportWhat')} note={fill(t('exportProjectOf'), { n: going.length, m: total })} shut={shut} onToggle={() => setShut((v) => !v)} />
          {!shut && (
            <ul className="wz-export-parts wz-export-world">
              {list.map((s) => (
                <li key={s.key} data-export-page={s.key}>
                  <label><input type="checkbox" checked={!s.empty && !off.has(s.key)} disabled={s.empty} onChange={() => toggle(s.key)} /><span className="wz-export-rowname">{s.name || t('reorgUntitled')}</span></label>
                  {s.empty ? <span className="wz-export-left">{t('exportLeftEmpty')}</span> : s.sections > 1 ? <span className="wz-export-board-count">{fill(t('exportProjectSections'), { n: s.sections })}</span> : null}
                </li>
              ))}
            </ul>
          )}
          <p className="wz-export-note" data-export-note="project-zip">{t('exportProjectZip')}</p>
        </section>
        <section className="wz-export-see">
          <div className="wz-export-preview" data-export-preview="">
            {none ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{t('exportNothingPreview')}</p></div>
              : view && ('pages' in view ? view.pages[at] && <PdfSheet page={view.pages[at]} />
                : 'missing' in view ? <div className="wz-export-sheet wz-export-none" data-export-sheet="none"><p>{lettersSaid(view.missing)}</p></div>
                  : way === 'fdx' ? <FdxSheet content={view.content} />
                    : <pre className="wz-export-sheet wz-export-word wz-export-plain" data-export-sheet={way}>{view.content.slice(0, SHEETFUL)}</pre>)}
          </div>
          {!none && view && view.name && (
            <div className="wz-export-pager" data-export-pager="" data-export-first-file={view.name}>
              {'pages' in view ? (
                <>
                  <button type="button" className="wz-export-icon" aria-label={t('exportPrev')} title={t('exportPrev')} onClick={() => setAt((n) => Math.max(0, n - 1))}>‹</button>
                  <span>{view.name} · {fill(t('exportPageOf'), { n: at + 1, m: view.pages.length })}</span>
                  <button type="button" className="wz-export-icon" aria-label={t('exportNext')} title={t('exportNext')} onClick={() => setAt((n) => Math.min(view.pages.length - 1, n + 1))}>›</button>
                </>
              ) : <span>{view.name}</span>}
            </div>
          )}
          {held && !none && <ExportBefore r={CLEAR} many={false} rows={null} left={held} onLeft={toScript} onPlan={NOWHERE} onPart={NOWHERE} onSources={NOWHERE} />}
          <label className="wz-export-file">
            <span>{t('exportName')}</span>
            <span className="wz-export-filename">
              <input type="text" data-export-name="" value={name} placeholder={own} size={Math.max(4, (name || own).length)} onChange={(e) => setName(e.target.value)} />
              <i>.zip</i>
            </span>
          </label>
          {none && total > 0
            ? <button type="button" className="wz-export-go" data-export-tickall="" onClick={() => setOff(new Set())}>{t('exportTickAllPages')}</button>
            : <PrintWith pages={way === 'pdf-script' ? printed : null} disabled={none}><button type="button" className="wz-export-go" data-export-go="" disabled={none || busy} onClick={() => { void run(way); }}><DownIcon />{t(held && !held.written && held.kind === way ? 'exportAnyway' : picked.go)}</button></PrintWith>}
          <p className="wz-export-said" role="status" data-export-said="">{said ?? ''}</p>
        </section>
      </div>
      {rest && <div ref={plate} className="wz-export-rest"><ExportMakes kind={rest.way} id={MAKES_ID} /></div>}
    </>
  );
}
