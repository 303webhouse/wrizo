// THE CHART'S TOOLS IN THE FIGURES TAB (Figures tip 4, FIX; drawings menus-3-07 to 11 and the colour set). Four kinds, the row of colour dots, her names and numbers in two columns, the caption and the
// Note. A new chart is the tab's own until her first whole row (the page shows a grey box where it will stand, drawn by CSS from an attribute: no word changes); after that every change is one act on the
// block in her words (store/figureEdit.ts), so Undo, the save and the count go as for her typing. A half-typed row stays in its boxes and off the page.
import { useCallback, useEffect, useRef, useState, type ClipboardEvent, type FocusEvent as BoxFocus, type KeyboardEvent as BoxKey, type MouseEvent, type ReactNode } from 'react';
import { useDeskLexicon } from '../store/deskLexicon';
import { editFigures } from '../store/figureEdit';
import { figureMoved, figureTaken, insertBlock, keepCaret } from '../store/figurePicture';
import { readFigures } from '../store/figures';
import { CHART_COLOURS, pieRefusal } from '../store/chartDraw';
import { chartBlock, chartsIn, cleanNumber, draftOf, emptyDraft, withSpare, wholeRows, type ChartDraft } from '../store/chartDraft';
import { editorPlainText } from '../store/lineRows';

const holdFocus = (e: MouseEvent) => e.preventDefault();
const liveEditor = (): HTMLElement | null => [...document.querySelectorAll<HTMLElement>('.forward-only-editor')].find((e) => !e.closest('.wz-letter-measure')) ?? null;

const KINDS: [ChartDraft['kind'], ReactNode][] = [
  ['bars', <path key="b" d="M3 3v18h18M7 21v-6M12 21V9M17 21v-9" />],
  ['line', <path key="l" d="M3 3v18h18M7 16l4-5 3 3 5-7" />],
  ['pie', <path key="p" d="M12 3a9 9 0 1 0 9 9h-9zM15 3.5A9 9 0 0 1 20.5 9H15z" />],
  ['dots', <path key="d" d="M3 3v18M6 7h12M6 12h12M6 17h12M16 7h.01M10 12h.01M14 17h.01" />],
];
const COLOUR_WORDS = ['chartInkBlue', 'chartClay', 'chartPine', 'chartOchre', 'chartPlum', 'chartSea', 'chartMadder', 'chartHeather'] as const;

/** The chart's tools. `nth` names a chart already on the page (which of its charts), null a new one, made at `at` (her caret when she pressed Chart). */
export function ChartTools({ nth, at, onBack, onMade }: { nth: number | null; at: number; onBack: () => void; onMade: (nth: number) => void }) {
  const { t } = useDeskLexicon();
  const [draft, setDraft] = useState<ChartDraft>(() => {
    const editor = liveEditor();
    const f = nth !== null && editor ? chartsIn(editorPlainText(editor))[nth] : null;
    return f ? draftOf(f) : emptyDraft();
  });
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const nthRef = useRef(nth);
  nthRef.current = nth;
  const picker = useRef<HTMLInputElement>(null);
  const focused = useRef<string | null>(null);

  // the grey box where a new chart will stand: an attribute on the line's row, so it is in no word; put back after her keys, taken away with the tools
  useEffect(() => {
    if (nth !== null) return undefined;
    const put = () => {
      const editor = liveEditor();
      if (!editor) return;
      const line = editorPlainText(editor).slice(0, at).split('\n').length - 1;
      editor.querySelectorAll('[data-chart-ghost]').forEach((r) => r.removeAttribute('data-chart-ghost'));
      const row = editor.querySelectorAll<HTMLElement>('.wz-row')[line];
      row?.setAttribute('data-chart-ghost', t('chartHere'));
    };
    put();
    let timer = 0;
    const later = () => { window.clearTimeout(timer); timer = window.setTimeout(put, 250); };
    document.addEventListener('input', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', later, true); liveEditor()?.querySelectorAll('[data-chart-ghost]').forEach((r) => r.removeAttribute('data-chart-ghost')); };
  }, [nth, at, t]);

  // Undo, Redo or her own typing on the page can change the chart under the tools: read it again, leaving the box she is in as it is
  const look = useCallback(() => {
    const n = nthRef.current, editor = liveEditor();
    if (n === null || !editor) return;
    const f = chartsIn(editorPlainText(editor))[n];
    if (!f) { onBack(); return; }
    const next = draftOf(f);
    setDraft((d) => (chartBlock(d) === chartBlock(next) ? d : next));
  }, [onBack]);
  useEffect(() => {
    let timer = 0;
    const later = (e: Event) => { if ((e.target as Element | null)?.closest?.('[data-figure-tools]') && !(e instanceof KeyboardEvent && (e.ctrlKey || e.metaKey))) return; window.clearTimeout(timer); timer = window.setTimeout(look, 300); };
    document.addEventListener('keydown', later, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('keydown', later, true); };
  }, [look]);

  // a change in the boxes: held here, and written when the rows make a chart
  const change = (patch: Partial<ChartDraft>, kind: 'char' | 'atomic' = 'atomic') => {
    const next = { ...draftRef.current, ...patch };
    if (patch.rows) next.rows = withSpare(patch.rows);
    draftRef.current = next;
    setDraft(next);
    const block = chartBlock(next);
    if (!block) return;
    const n = nthRef.current;
    if (n === null) {
      let made = -1;
      editFigures((text) => {
        const r = insertBlock(text, at, block);
        made = chartsIn(r.text).findIndex((f) => f.start === r.start);
        return { text: r.text, caret: Math.min(at, r.text.length) };
      });
      if (made >= 0) { nthRef.current = made; onMade(made); }
      return;
    }
    editFigures((text, caret) => {
      const f = chartsIn(text)[n];
      if (!f) return null;
      const out = text.slice(0, f.start) + block + text.slice(f.end);
      return out === text ? null : { text: out, caret: keepCaret(text, out, caret) };
    }, kind);
  };

  const row = (i: number, col: 0 | 1, v: string) => {
    const rows = draft.rows.map((r) => [...r] as [string, string]);
    while (rows.length <= i) rows.push(['', '']);
    rows[i]![col] = v;
    change({ rows }, 'char');
  };
  // two columns from a spreadsheet, from the box she is in on
  const paste = (i: number) => (e: ClipboardEvent) => {
    const got = e.clipboardData.getData('text/plain');
    if (!/[\t\n]/.test(got.trim())) return;
    e.preventDefault();
    const lines = got.replace(/\r/g, '').split('\n').filter((l) => l.trim());
    const rows = draft.rows.map((r) => [...r] as [string, string]);
    lines.forEach((l, k) => { const [a = '', b = ''] = l.split('\t'); while (rows.length <= i + k) rows.push(['', '']); rows[i + k] = [a.trim(), b.trim()]; });
    change({ rows });
  };

  // ENTER GOES DOWN A ROW, as in a spreadsheet and as her table's cells do (walk 8: "12Tuesday" went into a number): at the column she began the run in, the one she pressed into or Enter brought her to; Shift
  // and Enter goes up. A spare row always stands below the last, so there is somewhere to go.
  const run = useRef(0), tabbed = useRef(false);
  const came = (e: BoxFocus) => { const box = e.target as HTMLElement; if (!tabbed.current && box.closest('[data-chart-row]')) run.current = box.hasAttribute('data-chart-number') ? 1 : 0; tabbed.current = false; };
  const down = (e: BoxKey) => {
    if (e.key === 'Tab') { tabbed.current = true; return; }
    const box = e.target as HTMLInputElement, pair = box.closest('[data-chart-row]'), head = box.getAttribute('data-chart-col');
    if (e.key !== 'Enter' || e.nativeEvent.isComposing || (!pair && !head)) return;
    e.preventDefault();
    const row = pair ? Number(pair.getAttribute('data-chart-row')) + (e.shiftKey ? -1 : 1) : 0, number = pair ? run.current === 1 : head === 'number';
    const next = e.currentTarget.querySelector<HTMLInputElement>(`[data-chart-row="${row}"] ${number ? '[data-chart-number]' : '[data-chart-name]'}`);
    next?.focus(); next?.select();
  };
  const figure = (): number => {
    const editor = liveEditor();
    if (!editor) return 1;
    const all = readFigures(editorPlainText(editor)).filter((f) => f.kind !== 'table');
    const mine = nth === null ? null : chartsIn(editorPlainText(editor))[nth];
    return mine ? all.findIndex((f) => f.start === mine.start) + 1 : all.length + 1;
  };
  const act = (make: (text: string, start: number) => { text: string } | null) => {
    if (nth === null) return;
    editFigures((text, caret) => { const f = chartsIn(text)[nth]; const r = f ? make(text, f.start) : null; return r ? { text: r.text, caret: keepCaret(text, r.text, caret) } : null; });
  };
  const rows = wholeRows(draft.rows);
  const refused = pieRefusal(rows);
  const pieSay = refused === 'many' ? t('chartEightAtMost').replace('{n}', String(rows.filter((r) => r.value > 0).length)) : refused === 'negative' ? t('chartNoNegative') : null;
  const dot = (value: string, label: string, style: string, on: boolean, press: () => void) => (
    <button key={value} type="button" className="wz-figs-dot" data-chart-dot={value} aria-pressed={on} aria-label={label} title={label} style={{ background: style }} onMouseDown={holdFocus} onClick={press} />
  );
  const eight = draft.kind === 'pie';
  const page = liveEditor();
  const pageInk = page ? getComputedStyle(page).color : 'currentColor';
  const own = draft.colour && draft.colour !== 'ink' && !CHART_COLOURS.includes(draft.colour) ? draft.colour : null;

  return (
    <div className="wz-figs-tools" data-figure-tools="chart">
      <div className="wz-figs-bar">
        <button type="button" className="wz-figs-ib" data-figure-back="" aria-label={t('figuresBack')} title={t('figuresBack')} onMouseDown={holdFocus} onClick={onBack}>‹</button>
        <span className="wz-figs-name">{t('figuresFigure')} {figure()}</span>
        <button type="button" className="wz-figs-ib" data-figure-up="" aria-label={t('figuresUp')} title={t('figuresUp')} disabled={nth === null} onMouseDown={holdFocus} onClick={() => act((text, s) => figureMoved(text, s, 'up'))}>↑</button>
        <button type="button" className="wz-figs-ib" data-figure-down="" aria-label={t('figuresDown')} title={t('figuresDown')} disabled={nth === null} onMouseDown={holdFocus} onClick={() => act((text, s) => figureMoved(text, s, 'down'))}>↓</button>
        <button type="button" className="wz-figs-ib" data-figure-remove="" aria-label={t('figuresRemove')} title={t('figuresRemove')} onMouseDown={holdFocus} onClick={() => { if (nth !== null) act((text, s) => figureTaken(text, s)); onBack(); }}>✕</button>
      </div>
      <div className="wz-figs-kinds" role="group">
        {KINDS.map(([k, glyph]) => {
          const off = k === 'pie' && pieSay !== null;
          const word = t(k === 'bars' ? 'chartBars' : k === 'line' ? 'chartLine' : k === 'pie' ? 'chartPie' : 'chartDots');
          return (
            <button key={k} type="button" className="wz-figs-kind" data-chart-kind={k} aria-pressed={draft.kind === k} aria-disabled={off || undefined} aria-label={word} title={off ? pieSay! : word}
              onMouseDown={holdFocus} onClick={() => { if (!off) change({ kind: k }); }}>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">{glyph}</svg>
            </button>
          );
        })}
      </div>
      <div className="wz-figs-dots" role="group" aria-label={t('chartColours')}>
        {eight && dot('set', t('chartAllEight'), `conic-gradient(${CHART_COLOURS.map((c, i) => `${c} ${i * 45}deg ${(i + 1) * 45}deg`).join(',')})`, !draft.colour, () => change({ colour: null }))}
        {CHART_COLOURS.map((c, i) => dot(c, t(COLOUR_WORDS[i]!), c, draft.colour === c || (!draft.colour && !eight && i === 0), () => change({ colour: c })))}
        {/* the Ink dot is her page's own ink (the themes note: on a dark page, its light one) */}
        {dot('ink', t('chartInk'), pageInk, draft.colour === 'ink', () => change({ colour: 'ink' }))}
        {dot('own', t('chartOwnColour'), own ?? 'transparent', !!own, () => picker.current?.click())}
        <input ref={picker} type="color" hidden data-chart-own="" value={own ?? CHART_COLOURS[0]} onChange={(e) => change({ colour: e.target.value.toUpperCase() })} />
      </div>
      <div className="wz-figs-grid" data-chart-grid="" onKeyDown={down} onFocus={came}>
        <input data-curls="" className="wz-figs-in wz-figs-col" data-chart-col="name" value={draft.name} placeholder={t('chartName')} aria-label={t('chartName')} onChange={(e) => change({ name: e.target.value }, 'char')} />
        <input className="wz-figs-in wz-figs-col wz-figs-num" data-chart-col="number" value={draft.number} placeholder={t('chartNumber')} aria-label={t('chartNumber')} onChange={(e) => change({ number: e.target.value }, 'char')} />
        {draft.rows.map(([a, b], i) => (
          <div key={i} className="wz-figs-pair" data-chart-row={i}>
            <input data-curls="" className="wz-figs-in" data-chart-name="" value={a} aria-label={`${t('chartName')} ${i + 1}`} autoFocus={i === 0 && nth === null} onFocus={() => { focused.current = `${i}`; }} onPaste={paste(i)} onChange={(e) => row(i, 0, e.target.value)} />
            <input className="wz-figs-in wz-figs-num" data-chart-number="" inputMode="decimal" value={b} aria-label={`${t('chartNumber')} ${i + 1}`} onPaste={paste(i)} onChange={(e) => row(i, 1, e.target.value)} onBlur={() => { const v = cleanNumber(b); if (v !== null && v !== b) row(i, 1, v); }} />
          </div>
        ))}
      </div>
      {nth === null && <p className="wz-figs-hint">{t('chartHint')}</p>}
      <label className="wz-figs-label"><span>{t('figuresCaption')}</span>
        <input data-curls="" className="wz-figs-in" data-figure-caption-in="" type="text" value={draft.caption} placeholder={t('chartCaptionHint')} onChange={(e) => change({ caption: e.target.value }, 'char')} />
      </label>
      <label className="wz-figs-label"><span>{t('figuresNote')}</span>
        <input data-curls="" className="wz-figs-in" data-figure-note-in="" type="text" value={draft.note} placeholder={t('figuresNoteTableHint')} onChange={(e) => change({ note: e.target.value }, 'char')} />
      </label>
    </div>
  );
}
