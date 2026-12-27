// WHAT THE TWO EXPORT WINDOWS SHARE (a prose Page's, ExportWindow.tsx; a screenplay's, ExportScript.tsx): her focus and caret, Tab going round, It Makes at rest,
// the head, a way's card, one laid PDF sheet, and "Rename the Page to This".
import { ensureFaceLoaded } from '../store/fontRoster';
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { useDeskLexicon, type DeskTermId } from '../store/deskLexicon';
import { flushNow, getDrawer, getJournalEntry, getProject, saveProject } from '../store/persistence';
import { partsOfDoc, renamePart } from './partsSeam';
import { BackIcon, DownIcon, FileArt, type ArtKind } from './exportArt';
import { jpegUrl } from '../store/figureOut';
import { worldOf } from '../store/worldRoomStore';
import { useTheme } from '../store/theme';
import { FINAL } from '../nomad/glyphs';
import type { PdfPage } from '../store/prosePdf';

export const MAKES_ID = 'wz-export-makes';

/** Her picked face's letters for the Word, Web Page and e-book pictures (the PDF's picture declares its own): the picture's markup says which. */
export function wearPicked(html: string): void {
  const worn = /<div style="font-family:'([^']+)'/.exec(html);
  if (worn) void ensureFaceLoaded(worn[1]);
}

/** A .fdx's own paragraphs, each set as its type, from the file's XML (its first sheetful). */
export function FdxSheet({ content }: { content: string }) {
  const lines = useMemo(() => {
    const d = new DOMParser().parseFromString(content, 'application/xml');
    return Array.from(d.querySelectorAll('FinalDraft > Content > Paragraph')).slice(0, 80).map((p) => [p.getAttribute('Type') ?? 'General', p.querySelector('Text')?.textContent ?? '']);
  }, [content]);
  return <div className="wz-export-sheet wz-export-word wz-export-fdx" data-export-sheet="fdx">{lines.map(([type, text], i) => <p key={i} data-type={type}>{text}</p>)}</div>;
}
const REST_MS = 350;     // It Makes waits this long for the pointer to rest

/** The window takes the focus as it opens and gives it back as it goes: to what had it, with her caret when it stood there (Ctrl + Shift + E comes from the middle of a sentence). */
export function useHeldFocus(ref: RefObject<HTMLElement | null>, key: string): void {
  useEffect(() => {
    const was = document.activeElement as HTMLElement | null;
    const sel = window.getSelection();
    const caret = was && sel && sel.rangeCount && was.contains(sel.anchorNode) ? sel.getRangeAt(0).cloneRange() : null;
    ref.current?.focus({ preventScroll: true });
    // what had the focus inside the window is sometimes taken from under her (the "?" card in the settings' place, Back out of it): the window takes it, so its keys still work
    const win = ref.current;
    const keep = new MutationObserver(() => { if (document.activeElement === document.body) win?.focus({ preventScroll: true }); });
    if (win) keep.observe(win, { childList: true, subtree: true });
    return () => {
      keep.disconnect();
      if (!was || !was.isConnected) return;
      was.focus({ preventScroll: true });
      if (caret && caret.startContainer.isConnected && caret.endContainer.isConnected) { const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(caret); }
    };
  }, [ref, key]);
}

/** Tab goes round inside the window, as in the app's other windows, never to the page under it. */
export function tabRound(e: KeyboardEvent, root: HTMLElement | null): void {
  const stops = Array.from(root?.querySelectorAll<HTMLElement>('button, input, select, textarea, [tabindex="0"]') ?? []).filter((el) => !el.hasAttribute('disabled') && el.tabIndex >= 0 && el.getClientRects().length > 0);
  const at = document.activeElement, from = stops[0], to = stops[stops.length - 1];
  if (from && to && (e.shiftKey ? at === from || at === root : at === to)) { e.preventDefault(); (e.shiftKey ? to : from).focus(); }
}

/** IT MAKES (the Wrizors' export-02): resting on a way she has not chosen shows what it makes, beside the cards, at her card's height, inside the window. */
export function useRestPlate<W extends string>(win: RefObject<HTMLElement | null>, chosen: W) {
  const [rest, setRest] = useState<{ way: W; top: number; left: number } | null>(null);
  const plate = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  useLayoutEffect(() => {
    const p = plate.current, w = win.current;
    if (!p || !w || !rest) return;
    const most = w.clientHeight - p.offsetHeight - 12;
    p.style.top = `${Math.max(12, Math.min(rest.top, most))}px`;
    p.style.left = `${Math.max(12, Math.min(rest.left, w.clientWidth - p.offsetWidth - 12))}px`;
  }, [rest, win]);
  const unrest = () => { window.clearTimeout(timer.current); setRest(null); };
  const restOn = (w: W, card: HTMLElement, delay = REST_MS) => {
    window.clearTimeout(timer.current);
    if (w === chosen) { setRest(null); return; }
    timer.current = window.setTimeout(() => {
      const root = win.current, grid = card.parentElement;
      if (!root || !grid || !card.isConnected) return;
      const a = card.getBoundingClientRect(), g = grid.getBoundingClientRect(), b = root.getBoundingClientRect();
      setRest({ way: w, top: Math.round(a.top - b.top), left: Math.round(g.right - b.left) + 12 });
    }, delay);
  };
  return { rest: rest && rest.way !== chosen ? rest : null, plate, restOn, unrest };
}

const icon = (d: ReactNode) => <svg className="wz-export-sorticon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{d}</svg>;

/** "This Page", "This Project" or "Your World": the parts of one switch, filled where she stands. */
export function ScopeSwitch({ world, onPick, board, project, noWorld }: { world: boolean; onPick: (world: boolean) => void; /** the window is a Board's (reorg/ExportBoard.tsx) */ board?: boolean;
  /** her Project's other Pages go out with this one (reorg/ExportProject.tsx) */ project?: { on: boolean; pick: () => void }; /** her Project has no World to send */ noWorld?: boolean }) {
  const { t } = useDeskLexicon();
  return (
    <span className="wz-export-scope" role="group" aria-label={t('exportTitle')} data-export-scope={world ? 'world' : project?.on ? 'project' : board ? 'board' : 'page'}>
      <button type="button" aria-pressed={!world && !project?.on} data-export-scope-pick={board ? 'board' : 'page'} onClick={() => onPick(false)}>{board ? icon(<path d="M4 5h16v14H4zM4 12h16M12 5v14" />) : icon(<><path d="M6 3h8l4 4v14H6z" /><path d="M14 3v4h4M9 12h6M9 16h6" /></>)}{t(board ? 'exportScopeBoard' : 'exportScopePage')}</button>
      {project && <button type="button" aria-pressed={project.on} data-export-scope-pick="project" onClick={project.pick}>{icon(<><path d="M8 3h8l4 4v11H8z" /><path d="M16 3v4h4M4 7v14h11" /></>)}{t('exportScopeProject')}</button>}
      {!noWorld && <button type="button" aria-pressed={world} data-export-scope-pick="world" onClick={() => onPick(true)}>{icon(<><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18" /></>)}{t('exportScopeWorld')}</button>}
    </span>
  );
}

/** This Page's Project, where it has a World to send (a People, Places, Map or Timeline Board, or one of a World kind). Her Project is a Drawer: the Page stands in one of its sets. */
export function hasWorldFor(entryId: string, words: { timeline: string; untitled: string; event: string }): string | null {
  const set = getJournalEntry(entryId)?.projectId;
  const drawer = set ? getDrawer(getProject(set)?.drawerId ?? '') : undefined;
  return drawer && !drawer.deletedAt && worldOf(drawer.id, words).room.has ? drawer.id : null;
}

/** The head: Back, "Export · her Page" and what it holds, the keys, Close. Flux's says "Export // Output" and has its three nodes on a wire; Nomad's has his Export glyph (the Wrizors' export-01). */
export function ExportHead({ name, sum, keys, onClose, scope }: { name: string; sum: string; keys: string; onClose: () => void; scope?: ReactNode }) {
  const { t } = useDeskLexicon();
  const theme = useTheme();
  return (
    <header className="wz-export-head">
      <button type="button" className="wz-export-icon" data-export-back="" aria-label={t('reorgPubBack')} title={t('reorgPubBack')} onClick={onClose}><BackIcon /></button>
      {theme === 'nomad' && <svg className="wz-export-glyph wz-export-mark" data-export-glyph="optional-export" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" dangerouslySetInnerHTML={{ __html: FINAL['optional-export'] }} />}
      <span className="wz-export-title">{t('exportHead')}</span>{theme === 'machina' && <span aria-hidden="true">·</span>}<b data-export-doc="">{name}</b>
      {scope}
      <span className="wz-export-sum" data-export-sum="">{sum}</span>
      {theme === 'machina' && <span className="wz-export-keys">{keys}</span>}
      {theme === 'flux' && <span className="wz-export-steps" data-export-steps="" aria-hidden="true"><span className="wz-export-wire"><i data-export-node="" data-lit="" /><i data-export-node="" data-lit="" /><i data-export-node="" /></span>{t('exportSteps')}</span>}
      <button type="button" className="wz-export-icon wz-export-close" data-export-close="" aria-label={t('exportClose')} title={t('exportClose')} onClick={onClose}>×</button>
    </header>
  );
}

interface CardProps { kind: ArtKind; n: number; ext: string; on: boolean; described: boolean; name: ReactNode; line: ReactNode; quick: string; onPick: () => void; onQuick: () => void; restOn: (card: HTMLElement, delay?: number) => void; unrest: () => void }

/** A fold's head in the middle column: its name, what it says about itself, and its mark. */
/** A tablet held upright, or a phone (Fable, Dec 26): under 900 px wide the window is one column and only its first fold stands open (styles/58-export-window.css). */
export const heldUpright = (): boolean => !!window.matchMedia?.('(max-width: 899px)').matches;

export function ExportFold({ id, title, note, shut, onToggle }: { id: string; title: string; note?: string; shut: boolean; onToggle: () => void }) {
  return (
    <h3 className="wz-export-fold">
      <button type="button" data-export-fold={id} aria-expanded={!shut} onClick={onToggle}>
        <span>{title}</span>{note ? <span className="wz-export-fold-note" data-export-count="">{note}</span> : null}<i aria-hidden="true">{shut ? '▸' : '▾'}</i>
      </button>
    </h3>
  );
}

/** One way out: its picture and name (a press chooses it), and the arrow that exports it at once; in Machina its number key, in Flux its code bar, in Nomad its picture's circle. */
export function ExportCard({ kind, n, ext, on, described, name, line, quick, onPick, onQuick, restOn, unrest }: CardProps) {
  const theme = useTheme();
  return (
    <div className={`wz-export-card${on ? ' is-on' : ''}`} data-export-way={kind} onMouseEnter={(e) => restOn(e.currentTarget)} onMouseLeave={unrest}>
      {theme === 'flux' && <span className="wz-export-code" data-export-code="" aria-hidden="true">{`[0${n}] ${ext}`}</span>}
      <button type="button" className="wz-export-pick" aria-pressed={on} aria-describedby={described ? MAKES_ID : undefined} onClick={onPick}
        onFocus={(e) => { const card = e.currentTarget.parentElement; if (card && e.currentTarget.matches(':focus-visible')) restOn(card, 0); }} onBlur={unrest}>
        {theme === 'nomad' ? <span className="wz-export-halo" data-export-halo=""><FileArt kind={kind} /></span> : <FileArt kind={kind} />}
        <span className="wz-export-name">{name}</span>
        <span className="wz-export-for">{line}</span>
      </button>
      {theme === 'machina' && <span className="wz-export-num" aria-hidden="true">{n}</span>}
      <button type="button" className="wz-export-icon wz-export-quick" data-export-quick={kind} aria-label={quick} title={quick} onClick={onQuick}><DownIcon /></button>
    </div>
  );
}

/** One laid page as the PDF holds it: each run at its own place on its sheet (612 x 792, or its own paper's box). `print`: the same page for the printer (reorg/printPages.tsx), plain white under no room's colours. */
export function PdfSheet({ page, print }: { page: PdfPage; print?: boolean }) {
  const box = page.box ?? { w: 612, h: 792 };
  // (a file set in Times draws here in the Tinos it was measured with, wherever her computer has no Times of its own)
  const times = !!page.family?.includes('Tinos');
  useEffect(() => { if (times) void ensureFaceLoaded('Times New Roman'); }, [times]);
  return (
    <svg className={print ? 'wz-print-sheet' : 'wz-export-sheet'} data-export-sheet={print ? undefined : 'pdf'} data-print-sheet={print ? '' : undefined} viewBox={`0 0 ${box.w} ${box.h}`} role="img" aria-hidden="true" style={page.box && !print ? { aspectRatio: `${box.w} / ${box.h}` } : undefined}>
      <rect width={box.w} height={box.h} fill={print ? '#fff' : '#fbfbf8'} />
      {/* her faces in this file, declared from the same files it holds (store/pdfFaces.ts) */}
      {page.faces && <style>{page.faces}</style>}
      {/* a run's first font says its face, two to a face and eight to a family (store/prosePdf.ts): plain, bold, italic, both */}
      {page.runs.map((r, i) => { const face = Math.floor(((r.fonts?.[0] ?? 0) % 8) / 2), family = r.family ?? page.family; return <text key={i} x={r.x} y={box.h - r.y} fontSize={r.size ?? 12} fontWeight={face % 2 ? 700 : 400} fontStyle={face > 1 ? 'italic' : 'normal'} style={family ? { fontFamily: family, fontKerning: 'none' } : undefined} xmlSpace="preserve">{r.text}</text>; })}
      {page.images?.map((im, i) => <image key={`i${i}`} x={im.x} y={box.h - im.y - im.h} width={im.w} height={im.h} href={jpegUrl(im.jpeg)} {...(im.over ? { style: { mixBlendMode: 'multiply' as const }, preserveAspectRatio: 'none', 'data-drawing': '' } : {})} />)}
      {page.rules.map((r, i) => <line key={`r${i}`} x1={r.x1} x2={r.x2} y1={box.h - r.y} y2={box.h - r.y} />)}
    </svg>
  );
}

// A PRINTED BOOK IN THE WINDOW'S PICTURE (Fable, Dec 26: "two pages side by side for these sizes"). The book as it opens: her cover alone, page 1 alone on the right, then two and two. A side with no page is null.
export function bookViews(pages: readonly PdfPage[]): (PdfPage | null)[][] {
  const front = pages[0]?.cover ? 1 : 0, run = pages.slice(front);
  const out: (PdfPage | null)[][] = front ? [[pages[0]!]] : [];
  if (run.length) out.push([null, run[0]!]);
  for (let i = 1; i < run.length; i += 2) out.push([run[i]!, run[i + 1] ?? null]);
  return out;
}

/** Where she is once the pages are laid again: the same step, or the last that exists (a printed book steps by its openings, any other file by its pages). */
export const stays = (at: number, pages: readonly PdfPage[] | null, book: boolean): number => Math.max(0, Math.min(at, (pages ? (book ? bookViews(pages).length : pages.length) : 1) - 1));

/** The pages a view shows, as the pager says them: "Cover", "Page 3 of 12", "Pages 4–5 of 12". Her cover is counted in none. */
export function pagesSaid(t: (id: DeskTermId) => string, view: readonly (PdfPage | null)[], pages: readonly PdfPage[]): string {
  if (view.some((p) => p?.cover)) return t('exportCover');
  const front = pages[0]?.cover ? 1 : 0, at = view.flatMap((p) => (p ? [pages.indexOf(p) + 1 - front] : [])), m = String(pages.length - front);
  return at.length > 1 ? t('exportPagesOf').replace('{n}', String(at[0])).replace('{o}', String(at[1])).replace('{m}', m) : t('exportPageOf').replace('{n}', String(at[0])).replace('{m}', m);
}

const shape = (box: { w: number; h: number }): CSSProperties => ({ aspectRatio: `${box.w} / ${box.h}` });
/** The side of a spread with no page on it: the same paper, blank. */
function BlankSheet({ box }: { box: { w: number; h: number } }) {
  return <svg className="wz-export-sheet" data-export-blank="" viewBox={`0 0 ${box.w} ${box.h}`} aria-hidden="true" style={shape(box)}><rect width={box.w} height={box.h} fill="#fbfbf8" /></svg>;
}
/** Two sheets side by side, as large as the picture's place lets them be (58-export-window.css). */
function Spread({ box, children }: { box: { w: number; h: number }; children: ReactNode }) {
  return <div className="wz-export-spread" data-export-spread="" style={{ '--wz-page': box.w / box.h } as CSSProperties}>{children}</div>;
}

/** One view of a printed book's PDF: her cover alone, or a spread. */
export function BookPages({ sides }: { sides: readonly (PdfPage | null)[] }) {
  if (sides.length === 1) return <PdfSheet page={sides[0]!} />;
  const box = (sides[0] ?? sides[1])?.box ?? { w: 432, h: 648 };
  return <Spread box={box}>{sides.map((p, i) => (p ? <PdfSheet key={i} page={p} /> : <BlankSheet key={i} box={box} />))}</Spread>;
}

/** A printed book's first page as the Word file sets it: a right-hand page beside a blank one, its words drawn point for point inside the page's own box, so they keep their size against the paper. */
export function WordSpread({ box, html, style, ...attrs }: { box: { w: number; h: number }; html: string; style: CSSProperties } & Record<`data-${string}`, string | undefined>) {
  return (
    <Spread box={box}>
      <BlankSheet box={box} />
      <svg className="wz-export-sheet" viewBox={`0 0 ${box.w} ${box.h}`} style={shape(box)}>
        <foreignObject width={box.w} height={box.h}>
          <div className="wz-export-word wz-export-wordpage" data-export-sheet="docx" {...attrs} style={style} dangerouslySetInnerHTML={{ __html: html }} />
        </foreignObject>
      </svg>
    </Spread>
  );
}

/** An e-book's cover, as a reader shows it: her whole picture on the reader's screen (the file's cover page, store/epubFile.ts). */
export function CoverSheet({ url }: { url: string }) {
  return <div className="wz-export-sheet wz-export-word wz-export-cover" data-export-sheet="cover"><img src={url} alt="" /></div>;
}

/** The name renameToTyped writes, as it stands: what a name field left empty gives back. */
export function nameOf(entryId: string): string {
  const e = getJournalEntry(entryId);
  if (!e) return '';
  const set = partsOfDoc(e).doc.set;
  return set ? getProject(set.id)?.title ?? '' : e.pageSettings?.name ?? '';
}
/** "Rename the Page to This": the one place a typed file name becomes the Page's own (a made Doc's set title; a lone Page's own name). False: no such Page. */
export function renameToTyped(entryId: string, typed: string): boolean {
  flushNow();
  const latest = getJournalEntry(entryId);
  if (!latest) return false;
  const parts = partsOfDoc(latest);
  if (parts.doc.set) { const set = getProject(parts.doc.set.id); if (set) saveProject({ ...set, title: typed }); }
  else renamePart(entryId, typed);
  flushNow();
  return true;
}
