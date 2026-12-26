// THE FIGURES TAB (INK, Dec 23; Fable's figures-build-brief-dec23.md, tip 1b; the Wrizors' set 3, pictures 01 and 12): the Front menu's middle place on a Paper, a Work and an Article. Every figure of the piece in order, each a row: a small drawing of its kind, its number
// and caption, and its page; a press goes there. The list is read from the words through the engine (store/figureRows.ts, store/figures.ts): COUNTED when the tab opens, when she moves to another Section and two seconds after she stops, never on a key and never while the menu is
// shut. The three buttons that make a figure (Table, Chart, Picture): the Picture button is tip 2's (a file chosen here, with its tools: caption, description, note, width, Another Picture, up, down, remove); Table and Chart are tips 3 and 4 and are not drawn until they act.
import { memo, useCallback, useEffect, useRef, useState, type ChangeEvent, type MouseEvent, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { rangeFromPlainOffsets, setCaretOffset } from '../store/caretOffset';
import { useDeskLexicon } from '../store/deskLexicon';
import { editFigures } from '../store/figureEdit';
import { setCell, useCell, getCell } from '../store/figureCell';
import { figureMoved, figureTaken, keepCaret, pictureCaption, pictureFacts, pictureFile } from '../store/figurePicture';
import { tableCaption, tableCols, tableNew, tableRows } from '../store/figureTable';
import { setFigureAttrs } from '../store/figures';
import { placePictures } from '../store/figurePlace';
import { ChartTools } from './ChartTools';
import { chartsIn } from '../store/chartDraft';
import { addPicture } from '../store/figureAdd';
import { readFigures, type Figure } from '../store/figures';
import { fileUrl } from '../store/files';
import { whisperLine } from '../store/voiceWall';
import { deskTerm } from '../store/deskLexicon';
import { figureRows, type FigureRow } from '../store/figureRows';
import { baselineOf, setBaseline } from '../store/figureBaseline';
import { changeAll, marksOf, renumbered, stalePlaces, type Place } from '../store/figureRefs';
import { editorPlainText } from '../store/lineRows';
import { getPageBreaks, pageAt } from '../store/pageBreaks';
import { flushNow, getJournalEntry, saveJournalEntry } from '../store/persistence';
import { routeForEntry } from '../store/routeForEntry';
import { movingToSection } from './menuCarry';
import { partsOfDoc } from './partsSeam';
import { lightPressed } from './search/searchLight';

const holdFocus = (e: MouseEvent) => e.preventDefault();
// × closes, and nothing else wears it (the menus' rules, Dec 25): taking a figure out is the bin, a row or a column out is a minus
const BIN = <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.400" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M3 4.500h10M6.300 4.500V3h3.400v1.500M4.400 4.500l.7 8.500h5.800l.7-8.500" /></svg>;
const LESS = <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.600" strokeLinecap="round" aria-hidden="true"><path d="M3.500 8h9" /></svg>;
const AFTER_MS = 2000;
const LOOK_FRAMES = 90;

/** The drawing at a row's head: a table's rows, a chart's bars, a pie, a line, dots, a picture's frame. Plain shapes in the menu's own ink; the figure itself is drawn on the page. */
function Thumb({ row }: { row: FigureRow }) {
  const p = { viewBox: '0 0 40 28', width: 40, height: 28, 'aria-hidden': true as const, fill: 'none', stroke: 'currentColor', strokeWidth: 1.3 };
  if (row.kind === 'table') return <svg {...p}><path d="M3 4h34v20H3zM3 10h34M3 16h34M14 4v20M25 4v20" /></svg>;
  if (row.kind === 'picture') return <svg {...p}><path d="M3 4h34v20H3z" /><path d="M3 20l9-8 7 6 5-4 13 9" /><circle cx="28" cy="10" r="2" /></svg>;
  if (row.chart === 'pie') return <svg {...p}><circle cx="20" cy="14" r="10" /><path d="M20 14V4M20 14l8.5 5" /></svg>;
  if (row.chart === 'line') return <svg {...p}><path d="M3 4v20h34M6 20l9-8 7 4 12-11" /></svg>;
  if (row.chart === 'dots') return <svg {...p}><path d="M3 4v20h34" /><circle cx="12" cy="17" r="1.6" /><circle cx="20" cy="10" r="1.6" /><circle cx="29" cy="15" r="1.6" /></svg>;
  return <svg {...p}><path d="M3 24h34M8 24V14M16 24V8M24 24V12M32 24V6" /></svg>;
}

export const FiguresTab = memo(function FiguresTab({ entryId, open }: { entryId: string; open: boolean }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const [counted, setCounted] = useState<{ rows: FigureRow[]; ms: number; n: number } | null>(null);
  const times = useRef(0);
  const [tools, setTools] = useState<PicRef | null>(null);   // the picture whose tools are open
  const chooser = useRef<HTMLInputElement>(null);
  const back = useCallback(() => { setTools(null); window.setTimeout(() => countRef.current(), 0); }, []);   // her own act in a tool: the list is counted at once, not two seconds after
  const cell = useCell();
  // a chart's tools (Figures tip 4): a new one at her caret, or one on the page by its place among the charts
  const [chart, setChart] = useState<{ nth: number | null; at: number; key: number } | null>(null);
  const chartKey = useRef(0);
  const openChart = (nth: number | null, at = 0) => { setTools(null); setCell(null); chartKey.current += 1; setChart({ nth, at, key: chartKey.current }); };
  const closeChart = useCallback(() => { setChart(null); window.setTimeout(() => countRef.current(), 0); }, []);
  const chartMade = useCallback((nth: number) => setChart((c) => (c ? { ...c, nth } : c)), []);
  const makeChart = () => { let at = 0; editFigures((_text, caret) => { at = caret; return null; }); openChart(null, at); };
  useEffect(() => { if (cell || tools) setChart(null); }, [cell?.nth, tools?.id]);   // eslint-disable-line react-hooks/exhaustive-deps
  // a cell pressed on the page: the table's tools take the place of a picture's; a picture pressed: the cell is let go (the editor does that)
  useEffect(() => { if (cell) setTools(null); }, [cell?.nth]);   // eslint-disable-line react-hooks/exhaustive-deps
  const makeTable = () => {
    let nth = -1;
    const done = editFigures((text, caret) => { const r = tableNew(text, caret); if (!r) return null; nth = readFigures(r.text).filter((f) => f.kind === 'table' && f.start < r.start).length; return { text: r.text, caret: r.caret }; });
    if (done && nth >= 0) { setTools(null); setCell({ nth, r: -1, c: 0, editing: true }); }
  };
  // Change All: this Section's words through the page's own door (one step of Undo), every other Section's as saved; then they stand as they are now
  const changeNumbers = () => {
    if (!moved) return;
    const { map, places } = moved;
    editFigures((text, caret) => { const next = changeAll(text, map); return next === text ? null : { text: next, caret }; });
    for (const id of new Set(places.map((p) => p.section))) {
      if (id === entryId) continue;
      const e = getJournalEntry(id);
      if (e) saveJournalEntry({ ...e, text: changeAll(e.text ?? '', map), updatedAt: new Date().toISOString() });
    }
    setMoved(null);
    window.setTimeout(() => { setBaseline(entryId, marksOf(sectionsOf(entryId))); count(); }, 0);
  };
  const leaveNumbers = () => { setBaseline(entryId, marksOf(sectionsOf(entryId))); setMoved(null); };
  const choose = (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])];
    e.target.value = '';
    if (files.length) void placePictures(files, (id) => { const t = pictureRefOf(id); if (t) setTools(t); });
  };
  const countRef = useRef<() => void>(() => {});
  // her sentences that still say a number the figures no longer have (store/figureRefs.ts): found when the list is counted, offered here, changed only when she says
  const [moved, setMoved] = useState<{ map: Map<string, string>; places: Place[] } | null>(null);
  const count = useCallback(() => {
    const from = performance.now();
    const sections = sectionsOf(entryId);
    const rows = figureRows(sections, pageInDoc(entryId));
    const marks = marksOf(sections), was = baselineOf(entryId);
    const map = was ? renumbered(was, marks) : null;
    const places = map ? stalePlaces(sections, map) : [];
    if (!was || !map || places.length === 0) { setBaseline(entryId, marks); setMoved(null); }   // nothing moved, or nothing of hers says a number: this is how they stand now
    else setMoved({ map, places });
    times.current += 1;
    setCounted({ rows, ms: Math.round((performance.now() - from) * 10) / 10, n: times.current });
  }, [entryId]);
  countRef.current = count;
  useEffect(() => {
    if (!open) return undefined;
    count();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(count, AFTER_MS); };
    document.addEventListener('input', later, true);
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); document.removeEventListener('keydown', later, true); };
  }, [open, count]);

  // a press on a picture on the page opens its tools here (the editor says which: its file and which of that file's pictures)
  useEffect(() => {
    if (!open) return undefined;
    const pressed = (e: Event) => { const d = (e as CustomEvent<PicRef>).detail; if (d?.id) setTools({ id: d.id, nth: d.nth }); };
    window.addEventListener('wz-figure-pressed', pressed);
    const charted = (e: Event) => { const d = (e as CustomEvent<{ nth: number }>).detail; if (d && d.nth >= 0) openChart(d.nth); };
    window.addEventListener('wz-chart-pressed', charted);
    return () => { window.removeEventListener('wz-figure-pressed', pressed); window.removeEventListener('wz-chart-pressed', charted); };
  }, [open]);

  // a press: this Section's words are looked at again (the place is the one on the screen), then the caret goes there; another Section is gone to, as Names does
  const go = (row: FigureRow) => {
    const sections = sectionsOf(entryId);
    const fresh = figureRows(sections).find((r) => r.label === row.label && r.section === row.section);
    if (!fresh) return;
    if (fresh.section === entryId) { const editor = document.querySelector<HTMLElement>('.forward-only-editor'); if (editor) land(editor, fresh); return; }
    const to = getJournalEntry(fresh.section);
    if (!to) return;
    const before = sections.find((s) => s.id === fresh.section)?.text.slice(0, fresh.end) ?? '';
    flushNow();
    movingToSection(to.id);   // her own move between Sections: the menu stays open on Figures (./menuCarry.ts)
    navigate(routeForEntry(to));
    landWhenShown(fresh, before);
  };

  if (!counted) return <div className="wz-figs" data-figures="" data-counts={0} />;
  const { rows } = counted;
  const makeStrip = (
    <div className="wz-figs-make" data-figure-makes="">
      <button type="button" className="wz-figs-mk" data-figure-make="table" aria-label={t('figuresTable')} title={t('figuresTable')} onMouseDown={holdFocus} onClick={makeTable}><Thumb row={TABLE_ROW} /></button>
      <button type="button" className="wz-figs-mk" data-figure-make="chart" aria-label={t('figuresChart')} title={t('figuresChart')} onMouseDown={holdFocus} onClick={makeChart}><Thumb row={CHART_ROW} /></button>
      <button type="button" className="wz-figs-mk" data-figure-make="picture" aria-label={t('figuresPicture')} title={t('figuresPicture')} onMouseDown={holdFocus} onClick={() => chooser.current?.click()}><Thumb row={PICTURE_ROW} /></button>
      <input ref={chooser} type="file" accept="image/png,image/jpeg,image/webp" multiple hidden data-figure-file="" onChange={choose} />
    </div>
  );
  if (chart) {
    return (
      <div className="wz-figs" data-figures="" data-counts={counted.n} data-ms={counted.ms}>
        {makeStrip}
        <ChartTools key={chart.key} nth={chart.nth} at={chart.at} onBack={closeChart} onMade={chartMade} />
      </div>
    );
  }
  if (cell && !tools) {
    return (
      <div className="wz-figs" data-figures="" data-counts={counted.n} data-ms={counted.ms}>
        {makeStrip}
        <TableTools key={cell.nth} nth={cell.nth} onBack={() => { setCell(null); window.setTimeout(count, 0); }} recount={count} />
      </div>
    );
  }
  if (tools) {
    return (
      <div className="wz-figs" data-figures="" data-counts={counted.n} data-ms={counted.ms}>
        {makeStrip}
        <PictureTools key={tools.id + ':' + tools.nth} pic={tools} onBack={back} onRef={setTools} recount={count} />
      </div>
    );
  }
  return (
    <div className="wz-figs" data-figures="" data-counts={counted.n} data-ms={counted.ms}>
      {makeStrip}
      {moved && (
        <div className="wz-figs-moved" data-figure-moved="">
          <p>{t('figuresMoved').replace('{n}', String(moved.map.size))} {moved.places.length === 1 ? t('figuresMovedSayOne') : t('figuresMovedSay').replace('{m}', String(moved.places.length))}</p>
          {moved.places.slice(0, 4).map((p, i) => (
            <p key={i} className="wz-figs-ref" data-figure-ref="">…{p.before}<s>{p.old}</s> <b>{p.next}</b>{p.after}</p>
          ))}
          <div className="wz-figs-moved-acts">
            <button type="button" className="wz-figs-go" data-figure-change-all="" onMouseDown={holdFocus} onClick={changeNumbers}>{t('figuresChangeAll').replace('{m}', String(moved.places.length))}</button>
            <button type="button" className="wz-figs-leave" data-figure-leave="" onMouseDown={holdFocus} onClick={leaveNumbers}>{t('figuresLeave')}</button>
          </div>
        </div>
      )}
      {/* what this Page already holds; with nothing yet the three buttons stand alone, and say what can be made (no "nothing yet") */}
      {rows.length > 0 && (<>
          <div className="wz-figs-head"><span className="wz-figs-title" data-figures-title="">{t('figuresOnPage')} <span data-figures-count="">{rows.length}</span></span></div>
          <ul className="wz-figs-list">
            {rows.map((r) => (
              <li key={`${r.section}:${r.start}`} className="wz-fig-row" data-figure-row={r.label} data-figure-kind={r.kind}>
                <button type="button" className="wz-fig" data-figure-go="" onMouseDown={holdFocus} onClick={() => go(r)}>
                  <span className="wz-fig-thumb" aria-hidden="true"><Thumb row={r} /></span>
                  <span className="wz-fig-words"><span className="wz-fig-label" data-figure-label="">{r.label}</span><span className="wz-fig-caption" data-figure-caption="">{r.caption}</span></span>
                  {r.page !== null && <span className="wz-fig-page" data-figure-page={r.page}>{t('reorgScenePage').replace('{n}', String(r.page))}</span>}
                </button>
                {r.kind === 'table' && r.section === entryId && (
                  <button type="button" className="wz-fig-more" data-figure-open="" aria-label={t('figuresOpen')} title={t('figuresOpen')} onMouseDown={holdFocus}
                    onClick={(e) => { const nth = tableNthAt(r.start); if (nth !== null) setCell({ nth, r: -1, c: 0, editing: e.detail === 0 }); else go(r); }}>›</button>
                )}
                {r.kind === 'chart' && r.section === entryId && (
                  <button type="button" className="wz-fig-more" data-figure-open="" aria-label={t('figuresOpen')} title={t('figuresOpen')} onMouseDown={holdFocus}
                    onClick={() => { const editor = document.querySelector<HTMLElement>('.forward-only-editor'); const nth = editor ? chartsIn(editorPlainText(editor)).findIndex((f) => f.start === r.start) : -1; if (nth >= 0) openChart(nth); else go(r); }}>›</button>
                )}
                {r.kind === 'picture' && (
                  <button type="button" className="wz-fig-more" data-figure-open="" aria-label={t('figuresOpen')} title={t('figuresOpen')} onMouseDown={holdFocus}
                    onClick={() => { const ref = r.section === entryId ? pictureRefAt(r.start) : null; if (ref) setTools(ref); else go(r); }}>›</button>
                )}
              </li>
            ))}
          </ul>
      </>)}
    </div>
  );
});

/** A picture named by its file and which of that file's pictures it is (the same file may stand twice): it survives words typed above it. */
interface PicRef { id: string; nth: number }
const PICTURE_ROW = { kind: 'picture' } as FigureRow;
const TABLE_ROW = { kind: 'table' } as FigureRow;
const CHART_ROW = { kind: 'chart', chart: 'bars' } as FigureRow;

/** The tools of one picture, in the picture's own words: Another Picture, Caption, Description, Note and Width, and up, down and remove. Each change goes through the page's own door as one step of Undo (a caption typed is one coalesced step). */
function PictureTools({ pic, onBack, onRef, recount }: { pic: PicRef; onBack: () => void; onRef: (p: PicRef) => void; recount: () => void }) {
  const { t } = useDeskLexicon();
  const first = pictureNow(pic);
  const [vals, setVals] = useState({ caption: first?.f.caption ?? '', alt: attrOf(first?.f, 'alt'), note: attrOf(first?.f, 'note') });
  const [fit, setFit] = useState(attrOf(first?.f, 'fit') || 'full');
  const [src, setSrc] = useState<string | null>(null);
  const another = useRef<HTMLInputElement>(null);
  const boxes = useRef<Record<string, HTMLElement | null>>({});
  const ref = useRef(pic);
  ref.current = pic;
  // read again from the words: when the tools open, after her own act, and two seconds after a key (Undo can change what is here)
  const look = useCallback(() => {
    const now = pictureNow(ref.current);
    if (!now) { onBack(); return; }
    const on = document.activeElement;
    setVals((v) => ({
      caption: on === boxes.current.caption ? v.caption : now.f.caption,
      alt: on === boxes.current.alt ? v.alt : attrOf(now.f, 'alt'),
      note: on === boxes.current.note ? v.note : attrOf(now.f, 'note'),
    }));
    setFit(attrOf(now.f, 'fit') || 'full');
    void fileUrl(`file:${now.f.id}`).then(setSrc, () => setSrc(null));
  }, [onBack]);
  useEffect(() => {
    look();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(look, AFTER_MS); };
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', later, true); };
  }, [look]);

  const change = (make: (text: string, start: number) => string | null, kind: 'char' | 'atomic' = 'atomic') => {
    const done = editFigures((text, caret) => {
      const f = findPicture(text, ref.current);
      const next = f ? make(text, f.start) : null;
      return next === null ? null : { text: next, caret: keepCaret(text, next, caret) };
    }, kind);
    if (done) window.setTimeout(() => { look(); recount(); }, 0);
    return done;
  };
  const type = (key: 'caption' | 'alt' | 'note', v: string) => {
    setVals((x) => ({ ...x, [key]: v }));
    change((text, start) => (key === 'caption' ? pictureCaption(text, start, v) : pictureFacts(text, start, { [key]: v })), 'char');
  };
  const width = (v: string) => { setFit(v); change((text, start) => pictureFacts(text, start, { fit: v === 'full' ? null : v })); };
  const chosen = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    e.target.value = '';
    const old = pictureNow(ref.current)?.f;
    if (!file || !old) return;
    void addPicture(file,
      (id, w, h) => {
        // the new file's place is read from the words just made (the page may not have drawn them yet): the same picture, under its new name
        let nt: PicRef | null = null;
        if (change((text, start) => { const r = pictureFile(text, start, id, w, h); if (r) { const same = readFigures(r).filter((x) => x.kind === 'picture' && x.id === id); nt = { id, nth: Math.max(0, same.findIndex((x) => x.start === start)) }; ref.current = nt; } return r; }) && nt) onRef(nt);   // `ref.current` moves at once: the read that follows the act (look) must find the picture under its new name, or it would shut the tools as a picture gone
      },
      () => { if (old.id) change((text, start) => pictureFile(text, start, old.id as string, old.w as number, old.h as number)); },
    ).then((line) => { if (line) whisperLine(deskTerm(line)); });
  };
  const move = (dir: 'up' | 'down') => { editFigures((text, caret) => { const f = findPicture(text, ref.current); const r = f ? figureMoved(text, f.start, dir) : null; return r ? { text: r.text, caret: keepCaret(text, r.text, caret) } : null; }); window.setTimeout(() => { look(); recount(); }, 0); };
  const remove = () => { editFigures((text, caret) => { const f = findPicture(text, ref.current); const r = f ? figureTaken(text, f.start) : null; return r ? { text: r.text, caret: keepCaret(text, r.text, caret) } : null; }); onBack(); };
  const FITS: [string, string][] = [['full', t('figuresFull')], ['two-thirds', t('figuresTwoThirds')], ['half', t('figuresHalf')]];
  return (
    <div className="wz-figs-tools" data-figure-tools="picture">
      <div className="wz-figs-bar">
        <button type="button" className="wz-figs-ib" data-figure-back="" aria-label={t('figuresBack')} title={t('figuresBack')} onMouseDown={holdFocus} onClick={onBack}>‹</button>
        <span className="wz-figs-name">{t('figuresPicture')}</span>
        <button type="button" className="wz-figs-ib" data-figure-up="" aria-label={t('figuresUp')} title={t('figuresUp')} onMouseDown={holdFocus} onClick={() => move('up')}>↑</button>
        <button type="button" className="wz-figs-ib" data-figure-down="" aria-label={t('figuresDown')} title={t('figuresDown')} onMouseDown={holdFocus} onClick={() => move('down')}>↓</button>
        <button type="button" className="wz-figs-ib" data-figure-remove="" aria-label={t('figuresRemove')} title={t('figuresRemove')} onMouseDown={holdFocus} onClick={remove}>{BIN}</button>
      </div>
      <div className="wz-figs-pic">
        <span className="wz-figs-img" aria-hidden="true">{src && <img src={src} alt="" draggable={false} />}</span>
        <button type="button" className="wz-figs-another" data-figure-another="" onMouseDown={holdFocus} onClick={() => another.current?.click()}>{t('figuresAnother')}</button>
        <input ref={another} type="file" accept="image/png,image/jpeg,image/webp" hidden data-figure-another-file="" onChange={chosen} />
      </div>
      <label className="wz-figs-label"><span>{t('figuresCaption')}</span>
        <input data-curls="" ref={(e) => { boxes.current.caption = e; }} className="wz-figs-in" data-figure-caption-in="" type="text" value={vals.caption} onChange={(e) => type('caption', e.target.value)} />
      </label>
      <label className="wz-figs-label"><span>{t('figuresAlt')} <em>{t('figuresAltFor')}</em></span>
        <textarea data-curls="" ref={(e) => { boxes.current.alt = e; }} className="wz-figs-in" data-figure-alt-in="" rows={2} value={vals.alt} placeholder={t('figuresAltHint')} onChange={(e) => type('alt', e.target.value)} />
      </label>
      <label className="wz-figs-label"><span>{t('figuresNote')}</span>
        <input data-curls="" ref={(e) => { boxes.current.note = e; }} className="wz-figs-in" data-figure-note-in="" type="text" value={vals.note} placeholder={t('figuresNoteHint')} onChange={(e) => type('note', e.target.value)} />
      </label>
      <div className="wz-figs-label"><span>{t('figuresWidth')}</span>
        <div className="wz-figs-fits" role="group" aria-label={t('figuresWidth')}>
          {FITS.map(([k, name]) => <button key={k} type="button" className="wz-figs-fit" data-figure-fit={k} aria-pressed={fit === k} aria-label={name} title={name} onMouseDown={holdFocus} onClick={() => width(k)}><i style={{ width: k === 'full' ? '100%' : k === 'half' ? '50%' : '66%' }} /></button>)}
        </div>
      </div>
    </div>
  );
}

/** The tools of one table, in the table's own words: which row and column she is at, add and remove each, the caption and the Note, and up, down and remove for the table itself. Each act goes through the page's own door as one step of Undo. */
function TableTools({ nth, onBack, recount }: { nth: number; onBack: () => void; recount: () => void }) {
  const { t } = useDeskLexicon();
  const cell = useCell();
  const first = tableNow(nth);
  const [vals, setVals] = useState({ caption: first?.caption ?? '', note: attrOf(first ?? undefined, 'note') });
  const boxes = useRef<Record<string, HTMLElement | null>>({});
  const look = useCallback(() => {
    const now = tableNow(nth);
    if (!now) { onBack(); return; }
    const on = document.activeElement;
    setVals((v) => ({ caption: on === boxes.current.caption ? v.caption : now.caption, note: on === boxes.current.note ? v.note : attrOf(now, 'note') }));
  }, [nth, onBack]);
  useEffect(() => {
    look();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(look, AFTER_MS); };
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', later, true); };
  }, [look]);
  const change = (make: (text: string, start: number) => string | null, kind: 'char' | 'atomic' = 'atomic') => {
    const done = editFigures((text, caret) => {
      const f = readFigures(text).filter((x) => x.kind === 'table')[nth];
      const next = f ? make(text, f.start) : null;
      return next === null ? null : { text: next, caret: keepCaret(text, next, caret) };
    }, kind);
    if (done) window.setTimeout(() => { look(); recount(); }, 0);
    return done;
  };
  const at = cell ?? { nth, r: 0, c: 0, editing: false };
  const dims = tableNow(nth);
  const rows = (dims?.rows ?? []).length, cols = (dims?.header ?? []).length;
  const row = (op: 'above' | 'below' | 'delete') => {
    const r = Math.max(0, at.r);
    if (op === 'delete') { if (change((text, s) => tableRows(text, s, 'delete', r))) setCell({ ...at, r: Math.min(r, rows - 2), editing: false }); return; }
    if (change((text, s) => tableRows(text, s, 'add', op === 'above' ? r : r + 1))) setCell({ ...at, r: op === 'above' ? r + 1 : r, editing: false });
  };
  const col = (op: 'left' | 'right' | 'delete') => {
    if (op === 'delete') { if (change((text, s) => tableCols(text, s, 'delete', at.c))) setCell({ ...at, c: Math.min(at.c, cols - 2), editing: false }); return; }
    if (change((text, s) => tableCols(text, s, 'add', op === 'left' ? at.c : at.c + 1))) setCell({ ...at, c: op === 'left' ? at.c + 1 : at.c, editing: false });
  };
  const move = (dir: 'up' | 'down') => { editFigures((text, caret) => { const f = readFigures(text).filter((x) => x.kind === 'table')[nth]; const r = f ? figureMoved(text, f.start, dir) : null; return r ? { text: r.text, caret: keepCaret(text, r.text, caret) } : null; }); setCell(null); window.setTimeout(recount, 0); };
  const remove = () => { editFigures((text, caret) => { const f = readFigures(text).filter((x) => x.kind === 'table')[nth]; const r = f ? figureTaken(text, f.start) : null; return r ? { text: r.text, caret: keepCaret(text, r.text, caret) } : null; }); setCell(null); onBack(); };
  const type = (key: 'caption' | 'note', v: string) => {
    setVals((x) => ({ ...x, [key]: v }));
    change((text, s) => (key === 'caption' ? tableCaption(text, s, v) : setFigureAttrs(text, s, { note: v })), 'char');
  };
  const ib = (label: string, glyph: ReactNode, on: () => void, attr: string, off = false) => <button type="button" className="wz-figs-ib" {...{ [attr]: '' }} aria-label={label} title={label} disabled={off} onMouseDown={holdFocus} onClick={on}>{glyph}</button>;
  return (
    <div className="wz-figs-tools" data-figure-tools="table">
      <div className="wz-figs-bar">
        {ib(t('figuresBack'), '‹', onBack, 'data-figure-back')}
        <span className="wz-figs-name">{t('figuresTable')} {nth + 1}</span>
        {ib(t('figuresUp'), '↑', () => move('up'), 'data-figure-up')}
        {ib(t('figuresDown'), '↓', () => move('down'), 'data-figure-down')}
        {ib(t('figuresRemove'), BIN, remove, 'data-figure-remove')}
      </div>
      <div className="wz-figs-line"><span className="wz-figs-at" data-figure-row-at="">{at.r >= 0 ? `${t('figuresRow')} ${at.r + 1}` : t('figuresHeadRow')}</span>
        {ib(t('figuresRowAbove'), '⤒', () => row('above'), 'data-figure-row-above', at.r < 0)}
        {ib(t('figuresRowBelow'), '⤓', () => row('below'), 'data-figure-row-below')}
        {ib(t('figuresDeleteRow'), LESS, () => row('delete'), 'data-figure-row-delete', at.r < 0 || rows <= 1)}
      </div>
      <div className="wz-figs-line"><span className="wz-figs-at" data-figure-col-at="">{t('figuresColumn')} {at.c + 1}</span>
        {ib(t('figuresColLeft'), '⇤', () => col('left'), 'data-figure-col-left')}
        {ib(t('figuresColRight'), '⇥', () => col('right'), 'data-figure-col-right')}
        {ib(t('figuresDeleteCol'), LESS, () => col('delete'), 'data-figure-col-delete', cols <= 1)}
      </div>
      <label className="wz-figs-label"><span>{t('figuresCaption')}</span>
        <input data-curls="" ref={(e) => { boxes.current.caption = e; }} className="wz-figs-in" data-figure-caption-in="" type="text" value={vals.caption} onChange={(e) => type('caption', e.target.value)} />
      </label>
      <label className="wz-figs-label"><span>{t('figuresNote')}</span>
        <input data-curls="" ref={(e) => { boxes.current.note = e; }} className="wz-figs-in" data-figure-note-in="" type="text" value={vals.note} placeholder={t('figuresNoteTableHint')} onChange={(e) => type('note', e.target.value)} />
      </label>
      <p className="wz-figs-hint">{t('figuresTableHint')}</p>
    </div>
  );
}

// The helpers stand at the foot (function declarations are hoisted): the hooks-order scanner on a Windows checkout reads a `return` above a component as an early return.
/** The piece's Sections as her Page has them, each with its words: the open Section's are the screen's (the Page saves on its own clock). A figure's lines are the words, so no footnote line is cut here: the footnotes stand after the figures. */
function sectionsOf(entryId: string): { id: string; text: string }[] {
  const entry = getJournalEntry(entryId);
  if (!entry) return [];
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  const shown = editor ? editorPlainText(editor) : '';
  return partsOfDoc(entry).parts.filter((p) => p.kind === 'text').map((p) => ({ id: p.id, text: (p.id === entryId && shown) || (getJournalEntry(p.id)?.text ?? '') }));
}

/** The page a place stands on, as the page list has it for the open Section (the Doc's page: the Sections above count first); a place in another Section has none until that Section is open. */
function pageInDoc(entryId: string): (section: string, at: number) => number | null {
  return (section, at) => {
    const st = getPageBreaks();
    if (st.version === 0 || st.id !== entryId || section !== entryId) return null;
    return st.before + pageAt(st.breaks, at);
  };
}

/** The figure's lines on the screen: her caret just before them (never selecting, so typing can't replace them), brought into view and lit in Search's own mark for a moment. */
function land(editor: HTMLElement, row: FigureRow): void {
  editor.focus({ preventScroll: true });
  setCaretOffset(editor, row.start, { preventScroll: true });
  const range = rangeFromPlainOffsets(editor, row.start, Math.min(row.end, row.start + 1));
  if (!range) return;
  range.startContainer.parentElement?.scrollIntoView({ block: 'center' });
  lightPressed(range);
}

/** A figure in another Section: once that Section is the one on the screen (its words up to the figure), and its own mount has settled her caret. */
function landWhenShown(row: FigureRow, before: string): void {
  let frames = 0;
  const look = () => {
    const editor = document.querySelector<HTMLElement>('.forward-only-editor');
    if (!editor || !window.location.hash.includes(row.section) || !editorPlainText(editor).startsWith(before)) { if (++frames < LOOK_FRAMES) requestAnimationFrame(look); return; }
    requestAnimationFrame(() => requestAnimationFrame(() => land(editor, row)));
  };
  requestAnimationFrame(look);
}

const attrOf = (f: Figure | undefined, key: string): string => f?.attrs.find(([k]) => k === key)?.[1] ?? '';
const findPicture = (text: string, ref: PicRef): Figure | null => readFigures(text).filter((x) => x.kind === 'picture' && x.id === ref.id)[ref.nth] ?? null;
function pictureNow(ref: PicRef): { text: string; f: Figure } | null {
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  if (!editor) return null;
  const text = editorPlainText(editor), f = findPicture(text, ref);
  return f ? { text, f } : null;
}
/** The reference of the picture that starts at `start` in the words on the screen. */
function pictureRefAt(start: number): PicRef | null {
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  if (!editor) return null;
  const same = readFigures(editorPlainText(editor)).filter((x) => x.kind === 'picture');
  const f = same.find((x) => x.start === start);
  return f ? { id: f.id as string, nth: same.filter((x) => x.id === f.id).findIndex((x) => x.start === start) } : null;
}
/** The reference of the last picture of a file (the one just made stands where her caret was; a file twice is the one nearest the caret, which is told apart by its place only when pressed). */
function pictureRefOf(id: string): PicRef | null {
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  if (!editor) return null;
  const n = readFigures(editorPlainText(editor)).filter((x) => x.kind === 'picture' && x.id === id).length;
  return n ? { id, nth: n - 1 } : null;
}
const tableNow = (nth: number): Figure | null => {
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  return editor ? readFigures(editorPlainText(editor)).filter((x) => x.kind === 'table')[nth] ?? null : null;
};
/** The place of the table that starts at `start` among the tables of the words on the screen. */
function tableNthAt(start: number): number | null {
  const editor = document.querySelector<HTMLElement>('.forward-only-editor');
  if (!editor) return null;
  const tables = readFigures(editorPlainText(editor)).filter((x) => x.kind === 'table');
  const k = tables.findIndex((x) => x.start === start);
  return k < 0 ? null : k;
}
