// PAGE NUMBERS S3: PUBLISH WITH ITS PAGES (Fable, Dec 23, 7 pm, "yes, all of it as you drew it"): one reading column; where a page ends, her footer and the number, a hairline for the sheet's edge, the next
// page's header; page 1's header over the title; the last page's footer at the end. A page ends at the same word as in Revise and in the Word file (one measure). IT COUNTS WHAT GOES OUT: an unticked Section
// has no page in it and the count runs on past it, and the count at the window's foot reads the same pages.
// HER WORDS FIRST: the view opens as it did; the pages are counted in idle slices after it has painted and laid in at once. A seam holds no text, so a selection is her words.
import { useEffect, type RefObject } from 'react';
import { framed, framesOf, holds, seamAt, shows } from '../components/usePageBreaks';
import { pageAt, paginate, setShownPages, type RunPart } from '../store/pageBreaks';
import { LetterPage, chainKey, docRun, dressKey, dressOf, familyOf, liveChain, type DocPart, type Laid } from '../store/pageMeasure';
import { WORD_FACE } from '../store/pageGeometry';
import { ensureFaceLoaded } from '../store/fontRoster';
import type { PageSetup } from '../store/proseDoc';
import { readFigures } from '../store/figures';
import { figureBlocks } from '../store/pageFigures';
import { endUnits, noteRule, sectionNotes, type PageNote } from '../store/pageNotes';
import { inline } from '../store/proseDoc';
import type { Seam } from '../store/seams';
import type { PubDoc } from './publishing';

const SLICE_ROWS = 50;
const KEEP = 64;
const kept = new Map<string, Laid>();   // Sections as last laid, by chain, dress and words: a tick or a second opening lays nothing again

// the view shows her text as it stands, save a cite turned to its printed form and a figure's block drawn: there the break's next words are looked for near where they should be
function inView(raw: string, view: string, at: number, near: number): number {
  if (raw === view) return at;
  const words = raw.slice(at, at + 24);
  let best = -1;
  for (let j = view.indexOf(words, Math.max(0, near - 600)); words && j >= 0 && j < near + 600; j = view.indexOf(words, j + 1)) if (best < 0 || Math.abs(j - near) < Math.abs(best - near)) best = j;
  return Math.max(0, Math.min(view.length - 1, best >= 0 ? best : near));
}

/** The places a rendered Section's offsets stand at, and where the screen line holding one begins. Reads only: every place is found before anything is put in. */
function places(words: HTMLElement) {
  const nodes: Text[] = [], starts: number[] = [];
  const walk = document.createTreeWalker(words, NodeFilter.SHOW_TEXT, { acceptNode: (n) => (n.parentElement?.closest('figure.wz-fig') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
  let total = 0;
  for (let n = walk.nextNode(); n; n = walk.nextNode()) { nodes.push(n as Text); starts.push(total); total += (n as Text).data.length; }
  const view = nodes.map((n) => n.data).join('');
  const range = document.createRange();
  const at = (v: number): [Text, number] => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid]! <= v) lo = mid; else hi = mid - 1; } return [nodes[lo]!, v - starts[lo]!]; };
  const topFrom = (from: number, to: number): number => {
    for (let v = from; v <= to; v += 1) {
      const [n, o] = at(v);
      if (o >= n.data.length) continue;
      range.setStart(n, o); range.setEnd(n, o + 1);
      for (const r of range.getClientRects()) if (r.height >= 4 && r.width > 0) return r.top;
    }
    return Infinity;
  };
  const lineStart = (v: number): [Text, number] => {
    const top = topFrom(v, view.length - 1);
    let lo = view.lastIndexOf('\n', v - 1) + 1, hi = v;
    while (lo < hi) { const mid = (lo + hi) >> 1; if (topFrom(mid, v) >= top - 2) hi = mid; else lo = mid + 1; }
    return at(lo);
  };
  return { view, lineStart };
}

function half(kind: 'foot' | 'head' | 'edge', a = '', b = '', right = false): HTMLElement {
  const e = document.createElement('span');
  e.className = `wz-pub-${kind}`;
  if (kind !== 'edge') { e.setAttribute('data-a', a); e.setAttribute('data-b', b); if (right) e.setAttribute('data-right', ''); }
  return e;
}
function block(...halves: HTMLElement[]): HTMLElement {
  const e = document.createElement('span');
  e.className = 'wz-pub-seam';
  e.contentEditable = 'false';
  e.setAttribute('aria-hidden', 'true');
  e.setAttribute('data-pub-page', '');
  e.append(...halves);
  return e;
}
const footOf = (s: Seam): HTMLElement => half('foot', s.foot, s.footNum, s.footRight);
const headOf = (s: Seam): HTMLElement => half('head', s.head, s.headNum, true);
// HER NOTES, AS THE FILE SETS THEM: a footnote at its page's foot, the endnotes after the last words. Their words are drawn from attributes, so a selection is still her words.
const roman = (n: number): string => { const T: Array<[number, string]> = [[10, 'x'], [9, 'ix'], [5, 'v'], [4, 'iv'], [1, 'i']]; let r = ''; let k = n; for (const [v, s] of T) while (k >= v) { r += s; k -= v; } return r; };
function notes(kind: 'notes' | 'ends', list: ReadonlyArray<{ k: string; text: string }>): HTMLElement {
  const e = document.createElement('span');
  e.className = `wz-pub-${kind}`;
  e.contentEditable = 'false';
  e.setAttribute('data-pub-page', '');
  for (const n of list) {
    const line = document.createElement('span');
    line.className = 'wz-pub-note';
    line.setAttribute('data-n', n.k);
    for (const s of inline(n.text, {}, new Map())) {
      const run = document.createElement('span');
      run.setAttribute('data-t', s.text);
      if (s.bold) run.setAttribute('data-b', '');
      if (s.italic) run.setAttribute('data-i', '');
      line.append(run);
    }
    e.append(line);
  }
  return e;
}
const unseen = (): HTMLElement => { const e = document.createElement('span'); e.className = 'wz-pub-mark'; e.setAttribute('data-pub-page', ''); return e; };

export function usePublishPages(ref: RefObject<HTMLElement | null>, entryId: string, doc: PubDoc | null, off: ReadonlySet<string>): void {
  const gone = [...off].sort().join(' ');
  useEffect(() => {
    const root = ref.current;
    if (!root || !doc) return;
    const scroll = root.querySelector<HTMLElement>('[data-pub-scroll]');
    if (!scroll) return;
    let dead = false, timer = 0, first = 0, resizeT = 0, countRaf = 0, turn = 0, width = scroll.clientWidth;
    let marks: HTMLElement[] = [], total = 0;   // where each page after the first begins, in order
    const sectionOf = (id: string) => root.querySelector<HTMLElement>(`[data-pub-part="${CSS.escape(id)}"]`);
    const clear = () => { root.querySelectorAll('[data-pub-page]').forEach((e) => e.remove()); root.classList.remove('wz-pub-noted'); marks = []; total = 0; };
    const later = () => new Promise<void>((r) => { timer = window.setTimeout(r, 0); });
    // the page being read: the one that holds the middle of the reading window
    const count = () => {
      countRaf = 0;
      if (!total) return;
      const mid = scroll.getBoundingClientRect().top + scroll.clientHeight / 2;
      let lo = 0, hi = marks.length;
      while (lo < hi) { const m = (lo + hi) >> 1; if (marks[m]!.getBoundingClientRect().top < mid) lo = m + 1; else hi = m; }
      const end = scroll.scrollTop + scroll.clientHeight >= scroll.scrollHeight - 2 && scroll.scrollTop > 0;
      setShownPages({ id: entryId, page: end ? total : Math.min(total, lo + 1), total });
    };
    const run = async () => {
      const mine = ++turn;
      const stale = () => dead || mine !== turn;
      const ed = document.querySelector<HTMLElement>('.forward-only-editor');
      const chain = ed && liveChain(ed);
      const picked = doc.parts.filter((p) => !off.has(p.id));
      if (!chain || !picked.length || picked.some((p) => p.plain)) return;   // a script lays its own pages
      const sections = docRun(entryId);
      const list = picked.map((p) => sections.parts.find((s) => s.id === p.id)).filter((s): s is DocPart => !!s);
      if (list.length !== picked.length) return;
      const key = chainKey(chain);
      await Promise.all([...new Set([WORD_FACE, ...list.map((p) => p.face)])].map((f) => ensureFaceLoaded(f).then(() => document.fonts.load(`16px ${familyOf(f)}`)).catch(() => undefined)));
      if (stale()) return;
      const texts = list.map((p) => p.text);
      const frames = framesOf(sections.title, list, texts);
      const laid: (Laid | null)[] = [];
      for (let i = 0; i < list.length; i += 1) {
        const p = list[i]!;
        if (!holds(p, texts[i]!)) { laid.push(null); continue; }
        const dress = dressOf(p.setup, p.face, p.points), k = `${key}|${dressKey(dress)}\u0000${texts[i]}`;
        let got = kept.get(k);
        if (!got) {
          const page = new LetterPage(chain, key, dress);
          try {
            page.setLines(texts[i]!.split('\n'));
            while (!page.measureSome(SLICE_ROWS)) { await later(); if (stale()) return; }
            got = page.laid() ?? { lines: [], units: [] };
          } finally { page.destroy(); }
          kept.set(k, got);
          if (kept.size > KEEP) kept.delete(kept.keys().next().value!);
        }
        laid.push(got);
        await later(); if (stale()) return;
      }
      clear();
      const blocks = texts.map((t) => readFigures(t));
      // the notes, numbered as they go out: footnotes 1, 2, 3 in the order they are cited across the chosen Sections, endnotes i, ii, iii (store/proseDoc.ts numbered)
      const noted = list.map((p, i) => (holds(p, texts[i]!) ? sectionNotes(p.id, texts[i]!, p.setup, p.face) : null));
      let fn = 0, en = 0;
      const numbered = noted.map((s) => new Map<PageNote, string>((s?.notes ?? []).map((n) => [n, n.end ? roman(++en) : String(++fn)])));
      if (noted.some(Boolean)) {
        root.classList.add('wz-pub-noted');
        list.forEach((p, i) => sectionOf(p.id)?.querySelectorAll<HTMLElement>('sup.wz-pub-ref').forEach((ref) => {
          for (const [n, k] of numbered[i]!) if (n.label === ref.getAttribute('data-note')) ref.setAttribute('data-n', k);
        }));
      }
      // a figure is as tall as the file sets it, and whole (store/pageFigures.ts): the same measure as Revise's
      const parts: RunPart[] = list.map((p, i) => {
        const its = laid[i], f = frames[i]!;
        return { units: its ? framed(its, f, figureBlocks(entryId, texts[i]!, dressOf(p.setup, p.face, p.points)), noted[i]) : [], H: f.H, newPage: f.newPage, ...(noted[i] ? { sep: noteRule(p.setup, p.face) } : {}) };
      });
      const tail = parts.map((x) => x.units.length > 0).lastIndexOf(true);
      if (tail >= 0) parts[tail] = { ...parts[tail]!, units: [...parts[tail]!.units, ...endUnits(noted, texts[tail]!.length)] };
      const paged = paginate(parts);

      // ---- lay them in: every place is read first, then everything is put in from the last to the first
      const written = list.map((_, i) => i).filter((i) => parts[i]!.units.length > 0);
      const puts: Array<() => void> = [], starts: HTMLElement[] = [];
      const column = root.querySelector<HTMLElement>('.reorg-pub-words');
      if (column) root.style.setProperty('--pub-inch', `${column.clientWidth / 6.5}px`);
      let above: { section: HTMLElement; setup: PageSetup } | null = null;
      // each footnote's page: the page its citing line stands on
      const feet = new Map<number, { k: string; text: string }[]>();
      written.forEach((i) => {
        const own = paged.parts[i]!, lines = texts[i]!.split('\n');
        for (const [note, k] of numbered[i]!) {
          if (note.end || note.line < 0) continue;
          let at = note.col;
          for (let l = 0; l < note.line && l < lines.length; l += 1) at += lines[l]!.length + 1;
          const page = own.before + pageAt(own.breaks, at);
          feet.set(page, [...(feet.get(page) ?? []), { k, text: note.text }]);
        }
      });
      const atFoot = (page: number): HTMLElement[] => { const list = feet.get(page); return list ? [notes('notes', list)] : []; };
      written.forEach((i, n) => {
        const p = list[i]!, own = paged.parts[i]!, section = sectionOf(p.id);
        if (!section) return;
        const words = section.querySelector<HTMLElement>('.reorg-pub-words');
        if (n === 0 && shows(p.setup)) {
          const top = root.querySelector<HTMLElement>('.reorg-pub-title') ?? sectionOf(picked[0]!.id);
          const el = block(headOf(seamAt(0, 0, p.setup, p.setup, own.before)));
          if (top) puts.push(() => top.before(el));
        }
        if (above && own.startsPage) {
          const from: { section: HTMLElement; setup: PageSetup } = above;
          if (shows(from.setup) || shows(p.setup) || feet.has(own.before)) {
            const s = seamAt(0, 0, from.setup, p.setup, own.before);
            const foot = block(...atFoot(own.before), footOf(s), half('edge')), head = block(headOf(s));
            puts.push(() => { from.section.append(foot); section.prepend(head); });
            starts.push(head);
          } else { const m = unseen(); puts.push(() => section.prepend(m)); starts.push(m); }
        }
        if (words && own.breaks.length) {
          const at = places(words), figures = blocks[i]!, drawn = Array.from(words.querySelectorAll<HTMLElement>('figure.wz-fig'));
          let drift = 0;
          const found = own.breaks.map((b, k) => {
            // a break at a figure's block stands before the figure; any other at the screen line that holds its words
            // (a table longer than a page breaks between its rows: the count goes on, and no seam is drawn in the drawing)
            const fig = figures.findIndex((f) => f.start <= b && b < f.end), within = fig >= 0 && b > figures[fig]!.start;
            const near = b + drift - figures.filter((f) => f.end <= b).reduce((n, f) => n + (f.end - f.start), 0);
            // a page that ends among the endnotes ends after her words
            const after = !!noted[i] && b >= p.text.split('\n').slice(0, noted[i]!.lines).join('\n').length ? words.querySelector('.wz-pub-defs') : null;
            const v = after || (fig >= 0 && drawn[fig]) ? -1 : inView(p.text, at.view, b, near);
            if (v >= 0 && p.text !== at.view) drift += v - near;
            const page = own.before + k + 1;
            const el = (shows(p.setup) || feet.has(page)) && !within ? (() => {
              const s = seamAt(b, 0, p.setup, p.setup, page);
              const x = block(...atFoot(page), ...(shows(p.setup) ? [footOf(s), half('edge'), headOf(s)] : [half('edge')]));
              x.setAttribute('data-brk', String(b));
              return x;
            })() : unseen();
            starts.push(el);
            return { el, place: after ? ([after, 0] as [Node, number]) : v < 0 ? ([drawn[fig]!, 0] as [Node, number]) : (at.lineStart(v) as [Node, number]) };
          });
          puts.push(() => {
            for (let k = found.length - 1; k >= 0; k -= 1) {
              let [node, o]: [Node, number] = found[k]!.place;
              // at an element's first character, before the element
              while (o === 0 && node.parentNode && node.parentNode !== words && !node.previousSibling) node = node.parentNode;
              const r = document.createRange();
              if (o === 0) r.setStartBefore(node); else r.setStart(node, o);
              r.collapse(true); r.insertNode(found[k]!.el);
            }
          });
        }
        if (n === written.length - 1) {
          const trail = written.flatMap((w) => [...numbered[w]!].filter(([note]) => note.end || note.line < 0).map(([note, k]) => ({ k, text: note.text })));
          if (trail.length) { const el = notes('ends', trail); puts.push(() => section.append(el)); }
          if (shows(p.setup) || feet.has(paged.total)) {
            const el = block(...atFoot(paged.total), ...(shows(p.setup) ? [footOf(seamAt(0, 0, p.setup, p.setup, paged.total))] : []));
            puts.push(() => section.append(el));
          }
        }
        above = { section, setup: p.setup };
      });
      // the Sections' own words first (their places were read in them), then what stands round them
      puts.forEach((f) => f());
      marks = starts; total = paged.total;
      count();
    };
    const onScroll = () => { if (!countRaf) countRaf = requestAnimationFrame(count); };
    const again = () => { clearTimeout(resizeT); resizeT = window.setTimeout(() => { void run(); }, 150); };
    scroll.addEventListener('scroll', onScroll, { passive: true });
    // a new width wraps the reading column anew
    const ro = new ResizeObserver(() => { if (scroll.clientWidth === width) return; width = scroll.clientWidth; again(); });
    ro.observe(scroll);
    const raf = requestAnimationFrame(() => { first = window.setTimeout(() => { void run(); }, 0); });
    return () => {
      dead = true;
      ro.disconnect();
      scroll.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf); cancelAnimationFrame(countRaf); clearTimeout(first); clearTimeout(timer); clearTimeout(resizeT);
      clear();
      setShownPages(null);
    };
  }, [ref, entryId, doc, gone]);   // eslint-disable-line react-hooks/exhaustive-deps
}
