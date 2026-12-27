// PAGE NUMBERS S3: PUBLISH WITH ITS PAGES (Fable, Dec 23, 7 pm, "yes, all of it as you drew it"): one reading column; where a page ends, her footer and the number, a hairline for the sheet's edge, the next
// page's header; page 1's header over the title; the last page's footer at the end. A page ends at the same word as in Revise and in the Word file (one measure). IT COUNTS WHAT GOES OUT: an unticked Section
// has no page in it and the count runs on past it, and the count at the window's foot reads the same pages.
// HER WORDS FIRST: the view opens as it did; the pages are counted in idle slices after it has painted and laid in at once. A seam holds no text, so a selection is her words.
import { useEffect, type RefObject } from 'react';
import { fillsOf, seamAt, shows } from '../components/usePageBreaks';
import { fillThisSpace } from '../store/fillSpaceAct';
import { hasFigureDoor } from '../store/figureEdit';
import { dressOf, headed } from '../store/pageMeasure';
import { pageAt, setShownPages } from '../store/pageBreaks';
import { countDoc, startPages } from './countDoc';
import type { PageSetup } from '../store/proseDoc';
import type { PageNote } from '../store/pageNotes';
import { inline } from '../store/proseDoc';
import { fillOf, type Seam } from '../store/seams';
import type { PubDoc } from './publishing';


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

// A TABLE LONGER THAN A PAGE SAYS ITS COLUMN NAMES AGAIN at the head of each page it runs on to (figures-build-brief-dec23.md F2), as the Word file and the PDF do: drawn (CSS content), so a selection and Copy are her words
/** Before the row that holds offset `b` of the table that starts at `start` in `text`, in the drawn `figure`. */
function headsBefore(figure: HTMLElement, text: string, start: number, b: number): (() => void) | null {
  const lines = text.slice(start, b).split('\n').length - 1, block = text.slice(start).split('\n');
  const row = lines - 1 - (/^\{.*\}$/.test(block[1] ?? '') ? 1 : 0) - 2;
  const heads = Array.from(figure.querySelectorAll('thead th')), at = figure.querySelectorAll('tbody tr')[Math.max(0, row)];
  if (!heads.length || !at) return null;
  const tr = document.createElement('tr');
  tr.className = 'wz-pub-heads';
  tr.setAttribute('data-pub-page', '');
  tr.setAttribute('data-pub-heads', '');
  tr.setAttribute('aria-hidden', 'true');
  for (const th of heads) { const td = document.createElement('td'); td.className = th.className; td.setAttribute('data-a', th.textContent ?? ''); tr.append(td); }
  return () => { at.before(tr); };
}

export function usePublishPages(ref: RefObject<HTMLElement | null>, entryId: string, doc: PubDoc | null, off: ReadonlySet<string>): void {
  const gone = [...off].sort().join(' ');
  useEffect(() => {
    const root = ref.current;
    if (!root || !doc) return;
    const scroll = root.querySelector<HTMLElement>('[data-pub-scroll]');
    if (!scroll) return;
    let dead = false, first = 0, resizeT = 0, countRaf = 0, turn = 0, width = scroll.clientWidth;
    let marks: HTMLElement[] = [], total = 0;   // where each page after the first begins, in order
    const sectionOf = (id: string) => root.querySelector<HTMLElement>(`[data-pub-part="${CSS.escape(id)}"]`);
    const clear = () => { root.querySelectorAll('[data-pub-page]').forEach((e) => e.remove()); root.classList.remove('wz-pub-noted'); marks = []; total = 0; };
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
      const picked = doc.parts.filter((p) => !off.has(p.id));
      // a script lays its own pages; a list of sources (plain, hung) is paged with the prose around it, as the count and the files page it
      if (!picked.length || picked.some((p) => p.plain && !p.hang)) return;
      const got = await countDoc(entryId, picked.map((p) => p.id), stale);
      if (!got || stale()) return;
      const { texts, figures: blocks, noted, parts, paged } = got, list = got.list.map((p) => ({ ...p, setup: headed(p) }));
      clear();
      // the notes, numbered as they go out: footnotes 1, 2, 3 in the order they are cited across the chosen Sections, endnotes i, ii, iii (store/proseDoc.ts numbered)
      let fn = 0, en = 0;
      const arabic = list.some((p) => p.paper) && !noted.some((s) => s?.notes.some((n) => !n.end));   // (a paper guide numbers 1, 2: store/proseDoc.ts)
      const numbered = noted.map((s) => new Map<PageNote, string>((s?.notes ?? []).map((n) => [n, n.end && !arabic ? roman(++en) : String(n.end ? ++en : ++fn)])));
      if (noted.some(Boolean)) {
        root.classList.add('wz-pub-noted');
        list.forEach((p, i) => sectionOf(p.id)?.querySelectorAll<HTMLElement>('sup.wz-pub-ref').forEach((ref) => {
          for (const [n, k] of numbered[i]!) if (n.label === ref.getAttribute('data-note')) ref.setAttribute('data-n', k);
        }));
      }
      // her Contents: a row for each Section that goes out, with the page it starts on
      const startsOn = startPages(got);
      root.querySelectorAll<HTMLElement>('.wz-toc-row').forEach((row) => {
        const page = startsOn.get(row.getAttribute('data-toc') ?? '');
        if (page === undefined) row.setAttribute('data-off', ''); else { row.removeAttribute('data-off'); row.setAttribute('data-p', String(page)); }
      });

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
      // under a paper guide her endnotes have a page of their own, headed "Notes", before her list of sources (APA: headed "Footnotes", after it), as the files and the count set it (store/pageNotes.ts notesPage)
      const paper = list.find((p) => p.paper)?.paper;
      const apart = paper ? written.flatMap((w) => [...numbered[w]!].filter(([note]) => note.end && note.line >= 0).map(([note, k]) => ({ k, text: note.text }))) : [];
      const listAt = paper === 'apa' ? -1 : written.findIndex((i) => list[i]!.hang);
      const notesAt = !apart.length ? -1 : listAt < 0 ? written.length : listAt;   // (an index into `written`; its length: after the last words)
      const notesPage = (): HTMLElement => { const e = notes('ends', apart); e.setAttribute('data-head', paper === 'apa' ? 'Footnotes' : 'Notes'); if (paper === 'apa') e.setAttribute('data-bold', ''); return e; };
      /** Her words end on page `last`, the notes stand on the pages up to `to`, and (with `next`) what follows begins the page after. */
      const setApart = (from: { section: HTMLElement; setup: PageSetup }, setup: PageSetup, last: number, to: number, next: HTMLElement | null): void => {
        const seen = shows(from.setup) || shows(setup) || feet.has(last);
        const s1 = seamAt(0, 0, from.setup, setup, last), s2 = seamAt(0, 0, setup, setup, to);
        const foot = seen ? [block(...atFoot(last), footOf(s1), half('edge'))] : [], head = seen ? block(headOf(s1)) : unseen(), el = notesPage();
        const end = next && seen ? [block(footOf(s2), half('edge'))] : [], after = next ? (seen ? block(headOf(s2)) : unseen()) : null;
        puts.push(() => { from.section.append(...foot, head, el, ...end); if (after) next!.prepend(after); });
        for (let k = last; k < to; k += 1) starts.push(head);   // (a mark for each page of notes, so the count of the page being read stays right after them)
        if (after) starts.push(after);
      };
      written.forEach((i, n) => {
        const p = list[i]!, own = paged.parts[i]!, section = sectionOf(p.id);
        if (!section) return;
        const words = section.querySelector<HTMLElement>('.reorg-pub-words');
        if (n === 0 && shows(p.setup)) {
          const top = root.querySelector<HTMLElement>('.reorg-pub-title') ?? sectionOf(picked[0]!.id);
          const el = block(headOf(seamAt(0, 0, p.setup, p.setup, own.before)));
          if (top) puts.push(() => top.before(el));
        }
        if (n === 0 && notesAt === 0) { const el = notesPage(), m = unseen(); puts.push(() => section.prepend(el, m)); starts.push(m); }
        if (above && n === notesAt) {
          const prev = paged.parts[written[n - 1]!]!;
          setApart(above, p.setup, prev.before + prev.breaks.length + 1, own.before, section);
        } else if (above && own.startsPage) {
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
          const d = dressOf(p.setup, p.face, p.points), fills = fillsOf(texts, i, own.breaks, own.left, parts[i]!.units, d.sizePx * d.lineHeight);
          let drift = 0;
          const found = own.breaks.map((b, k) => {
            // a break at a figure's block stands before the figure; any other at the screen line that holds its words
            // (a table longer than a page breaks between its rows: the count goes on, and no seam is drawn in the drawing)
            const fig = figures.findIndex((f) => f.start <= b && b < f.end), within = fig >= 0 && b > figures[fig]!.start;
            const near = b + drift - figures.filter((f) => f.end <= b).reduce((n, f) => n + (f.end - f.start), 0);
            // a page that ends among the endnotes ends after her words
            const after = !!noted[i] && b >= p.text.split('\n').slice(0, noted[i]!.lines).join('\n').length ? words.querySelector('.wz-pub-defs') : null;
            const v = after || (fig >= 0 && drawn[fig]) ? -1 : inView(p.text, at.view, b, near);
            const room = fills.get(b);   // (no press where the open Section's words have no door, as under Free Write)
            if (room && fig >= 0 && drawn[fig] && (p.id !== entryId || hasFigureDoor())) { const press = fillOf(room, 'wz-pub-fill'); press.setAttribute('data-pub-page', ''); press.querySelector('[data-fill-press]')?.setAttribute('data-fill-section', p.id); puts.push(() => drawn[fig]!.before(press)); }
            if (within && drawn[fig] && figures[fig]!.kind === 'table') { const heads = headsBefore(drawn[fig]!, p.text, figures[fig]!.start, b); if (heads) puts.push(heads); }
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
          const trail = written.flatMap((w) => [...numbered[w]!].filter(([note]) => note.line < 0 || (note.end && !paper)).map(([note, k]) => ({ k, text: note.text })));
          if (trail.length) { const el = notes('ends', trail); puts.push(() => section.append(el)); }
          if (notesAt === written.length) setApart({ section, setup: p.setup }, p.setup, own.before + own.breaks.length + 1, paged.total, null);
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
    // FILL THIS SPACE, from the foot of the page: the Section's words are moved, and the view reads them again (PublishView)
    const onFill = (e: Event) => {
      const b = e.target instanceof Element ? e.target.closest<HTMLElement>('.wz-pub-fill [data-fill-press]') : null;
      if (!b || (e instanceof KeyboardEvent && e.key !== 'Enter' && e.key !== ' ')) return;
      e.preventDefault(); e.stopPropagation();
      const section = b.dataset.fillSection ?? '';
      fillThisSpace({ section, start: Number(b.dataset.fillStart), n: Number(b.dataset.fillN), label: b.dataset.fillLabel ?? '' }, section === entryId);
    };
    root.addEventListener('click', onFill, true);
    root.addEventListener('keydown', onFill, true);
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
      root.removeEventListener('click', onFill, true);
      root.removeEventListener('keydown', onFill, true);
      cancelAnimationFrame(raf); cancelAnimationFrame(countRaf); clearTimeout(first); clearTimeout(resizeT);
      clear();
      setShownPages(null);
    };
  }, [ref, entryId, doc, gone]);   // eslint-disable-line react-hooks/exhaustive-deps
}
