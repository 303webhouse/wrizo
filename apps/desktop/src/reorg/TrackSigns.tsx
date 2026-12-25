// TRACK CHANGES, STEP 2: THE PENCIL ON HER PAGE (TRUST; the Wrizors' track-changes-look-dec24.md, sections 1, 3 and 4; Fable, Dec 24, 7:00 pm). One mark a change, in a pencil's gray: a corner over the first word
// added and one under the last (filled where she typed those over others), a small triangle under the gap where words went, and a thin line in the left margin beside each changed line. A layer beside the
// words, as the Comments' numbers are (components/MarkNumbers.tsx): fixed, so her page, its rows and its words are untouched (PAGE IS PRIMARY). Only what is in sight is placed, at her pause, at a scroll and at
// a resize. NO SIGN MOVES ON A KEY: the first key puts away what stands at and below the line she types in, and nothing more is done until she stops. The Marks eye hides these too.
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import { seenFrom, sheetOf } from '../components/MarkNumbers';
import { editorPlainText, lineOf, rowsFor, rowsRectAt, rowsSelectionOffsets } from '../store/lineRows';
import { markSubscribe, markView, type MarkCause } from '../store/markState';
import { subscribe } from '../store/persistence';
import { changesOf, type Change } from '../store/track';
import { trackOf, useTracked } from './TrackChanges';
import './trackSigns.css';

const editorNow = () => document.querySelector<HTMLElement>('.forward-only-editor');
const listen = (id: string) => (fn: () => void) => markSubscribe(id, (cause: MarkCause) => { if (cause !== 'text' && cause !== 'sel') fn(); });
const AFTER = 900;   // her pause

interface Sign { key: string; kind: 'open' | 'shut' | 'over' | 'gone' | 'line'; from: number; left: number; top: number; width: number; height: number }

/** The words in sight, as offsets: the first and last lines the window shows. */
function inSight(ed: HTMLElement, top: number, bottom: number): [number, number] {
  const R = rowsFor(ed);
  if (!R || R.rows.some((r) => !r)) return [0, Infinity];
  const first = (test: (r: DOMRect) => boolean): number => { let lo = 0, hi = R.rows.length; while (lo < hi) { const mid = (lo + hi) >> 1; if (test(R.rows[mid]!.getBoundingClientRect())) hi = mid; else lo = mid + 1; } return lo; };
  const a = first((r) => r.bottom > top), b = first((r) => r.top >= bottom) - 1;
  return a > b ? [Infinity, -1] : [R.starts[a]!, R.starts[b]! + R.lines[b]!.length + 1];
}

/** Every sign of the changes in sight, where it stands on the screen. */
function place(ed: HTMLElement, changes: readonly Change[]): Sign[] {
  const sheet = sheetOf(ed), seen = seenFrom(ed, sheet), box = ed.getBoundingClientRect(), cs = getComputedStyle(ed);
  const w = parseFloat(cs.fontSize) || 16, line = parseFloat(cs.lineHeight) || w * 1.5, ink = w * 1.25, margin = box.left + (parseFloat(cs.paddingLeft) || 0) - 1.15 * w;
  const text = editorPlainText(ed), [lo, hi] = inSight(ed, seen.top, seen.bottom);
  const letter = (at: number): DOMRect | null => (at >= 0 && at < text.length && text[at] !== '\n' ? rowsRectAt(ed, at, at + 1) : null);
  const lineTop = (r: DOMRect) => r.top + r.height / 2 - line / 2, baseline = (r: DOMRect) => r.top + r.height * 0.78;
  const out: Sign[] = [], runs: [number, number, number][] = [];
  const add = (s: Sign) => { if (s.top + s.height > seen.top && s.top < seen.bottom) out.push(s); };
  for (const c of changes) {
    if (c.to < lo || c.from > hi) continue;
    let a = c.from, b = c.to;
    while (a < b && /\s/.test(text[a] ?? '')) a += 1;
    while (b > a && /\s/.test(text[b - 1] ?? '')) b -= 1;
    if (c.kind === 'removed' || a >= b) {
      // under the gap: before the letter that follows it, or after the one that came before, at a line's end
      const next = letter(c.from), prev = next ? null : letter(c.from - 1), r = next ?? prev;
      if (!r) continue;
      add({ key: `gone ${c.keptFrom} ${c.from}`, kind: 'gone', from: c.from, left: (next ? r.left : r.right) - 0.31 * w, top: baseline(r) + 0.07 * w, width: 0.62 * w, height: 0.35 * w });
      runs.push([lineTop(r), lineTop(r) + line, c.from]);
      continue;
    }
    const first = letter(a), last = letter(b - 1);
    if (first) add({ key: `open ${c.from} ${c.to}`, kind: 'open', from: c.from, left: first.left - 0.19 * w, top: lineTop(first) + 0.1 * line, width: 0.42 * w, height: 0.34 * w });
    if (last) add({ key: `end ${c.from} ${c.to}`, kind: c.kind === 'changed' ? 'over' : 'shut', from: c.from, left: last.right + 0.16 * w - 0.42 * w, top: baseline(last) + 0.37 * w - 0.34 * w, width: 0.42 * w, height: 0.34 * w });
    const all = rowsRectAt(ed, a, b);
    if (all) runs.push([all.top - Math.max(0, (line - ink) / 2), all.bottom + Math.max(0, (line - ink) / 2), c.from]);
  }
  // the margin: lines that touch run together
  runs.sort((x, y) => x[0] - y[0]);
  const joined: [number, number, number][] = [];
  for (const r of runs) { const at = joined[joined.length - 1]; if (at && r[0] <= at[1] + 2) at[1] = Math.max(at[1], r[1]); else joined.push([...r]); }
  for (const [top, bottom, from] of joined) {
    const t = Math.max(top, seen.top), end = Math.min(bottom, seen.bottom);
    if (end > t) out.push({ key: `line ${from} ${Math.round(top)}`, kind: 'line', from, left: margin, top: t, width: 2, height: end - t });
  }
  return out;
}

export function TrackSigns({ entryId }: { entryId: string }) {
  const tracked = useTracked(entryId);
  const eye = useSyncExternalStore(listen(entryId), () => markView(entryId).show);
  const [found, setFound] = useState<{ n: number; changes: Change[] }>({ n: 0, changes: [] });
  const [tick, setTick] = useState(0);
  const [put, setPut] = useState<{ n: number; signs: Sign[] }>({ n: 0, signs: [] });
  const layer = useRef<HTMLDivElement>(null);

  // compared at her pause; her first key only puts away what her typing would leave behind
  useEffect(() => {
    if (!tracked) { setFound((was) => (was.changes.length ? { n: was.n + 1, changes: [] } : was)); return undefined; }
    let timer = 0;
    const compare = () => { const track = trackOf(entryId), ed = editorNow(); setFound((was) => ({ n: was.n + 1, changes: track && ed ? changesOf(track.words, editorPlainText(ed)) : [] })); };
    const soon = () => { window.clearTimeout(timer); timer = window.setTimeout(compare, AFTER); };
    const typed = (e: Event) => {
      const ed = editorNow();
      if (!ed || !(e.target instanceof Node) || !ed.contains(e.target)) return;
      const R = rowsFor(ed), at = rowsSelectionOffsets(ed)?.start;
      const from = R && at !== undefined && at !== null ? R.starts[lineOf(R, at)] ?? 0 : 0;
      for (const sign of (layer.current?.children ?? []) as HTMLCollectionOf<HTMLElement>) if (Number(sign.dataset.to) >= from) sign.style.display = 'none';
      soon();
    };
    document.addEventListener('input', typed, true);
    window.addEventListener('wz-track-write', soon);
    const unsubscribe = subscribe(soon);   // a save from another road: undo, a replace, her other window
    timer = window.setTimeout(compare, 60);
    return () => { window.clearTimeout(timer); document.removeEventListener('input', typed, true); window.removeEventListener('wz-track-write', soon); unsubscribe(); };
  }, [tracked, entryId]);

  useEffect(() => {
    let f = 0;
    const again = () => { cancelAnimationFrame(f); f = requestAnimationFrame(() => setTick((x) => x + 1)); };
    window.addEventListener('resize', again);
    document.addEventListener('scroll', again, true);
    return () => { cancelAnimationFrame(f); window.removeEventListener('resize', again); document.removeEventListener('scroll', again, true); };
  }, []);

  useLayoutEffect(() => {
    const ed = editorNow();
    const signs = ed && eye && found.changes.length ? place(ed, found.changes) : [];
    setPut((was) => (!signs.length && !was.signs.length ? was : { n: found.n, signs }));
  }, [found, tick, eye]);

  if (!put.signs.length || typeof document === 'undefined') return null;
  return createPortal(
    <div className="wz-tsigns" data-track-signs="" aria-hidden="true" ref={layer}>
      {put.signs.map((s) => <span key={`${put.n} ${s.key}`} className={`wz-tsign wz-tsign-${s.kind}`} data-sign={s.kind} data-to={s.from} style={{ left: s.left, top: s.top, width: s.width, height: s.height }} />)}
    </div>,
    document.body,
  );
}
