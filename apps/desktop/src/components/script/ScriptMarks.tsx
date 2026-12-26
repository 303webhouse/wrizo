// HER MARKS ON A SCREENPLAY, ON THE PAGE (Fable, Dec 25, 11:45). The three highlights and Comment over what she has chosen, the list at the head of Feedback, a Comment's box. The state is a Page's
// (store/markState.ts) with her lines beside it (store/scriptMarks.ts); the highlights are drawn by the browser's own highlight ranges, so no line of hers is rebuilt for them. Nothing here reads
// or writes a word of hers, and no file, print or Publish takes a mark.
import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { MarksBar } from '../MarksBar';
import { MarkBox } from '../MarkBox';
import { MARK_EVENT, type MarkAsk } from '../../store/markEvents';
import { markBin, markBox, markCloseBox, markEye, markFlush, markMarkAt, markOffset, markEnd, markOpenBox, markPaint, markRecolour, markRefresh, markReviveLast, markScriptChanged, markScriptLoad, markSetEye, markSetSelected, markSubscribe, markView, markForget } from '../../store/markState';
import { onLines, scriptText, type Line } from '../../store/scriptMarks';
import { placeOf, pointOf, lineOf } from './passage';
import type { MarkAct } from '../../store/markActs';
import type { ScriptEl } from '../../types';

const NAMES = ['wz-mk-1', 'wz-mk-2', 'wz-mk-3'] as const;
type Lights = { set(name: string, h: unknown): void; delete(name: string): void };
const lights = (): Lights | null => (globalThis as { CSS?: { highlights?: Lights } }).CSS?.highlights ?? null;
const Light = (globalThis as unknown as { Highlight?: new (...r: Range[]) => unknown }).Highlight;

export function ScriptMarks({ entryId, lines, root, stepped, onAct }: {
  entryId: string; lines: ScriptEl[]; root: RefObject<HTMLElement>;
  /** set by the Page when Undo or Redo has just walked a step: words put back bring their highlights */ stepped: MutableRefObject<boolean>;
  /** her act on a mark, for the Page's Undo */ onAct: (act: MarkAct) => void;
}) {
  const now = useRef(lines);
  now.current = lines;
  const [drawn, setDrawn] = useState(0);
  const act = useRef(onAct);
  act.current = onAct;
  useLayoutEffect(() => { markScriptLoad(entryId, now.current); return () => { markFlush(entryId); markForget(entryId); }; }, [entryId]);
  const was = useRef(lines);
  useLayoutEffect(() => {
    if (was.current !== lines) { was.current = lines; markScriptChanged(entryId, lines); }
    if (stepped.current) { stepped.current = false; markReviveLast(entryId); }
    setDrawn((n) => n + 1);
  }, [lines, entryId, stepped]);
  useEffect(() => markSubscribe(entryId, (cause) => {
    if (cause === 'pause') markRefresh(entryId, scriptText(now.current));
    if (cause !== 'sel' && cause !== 'note' && cause !== 'lit') setDrawn((n) => n + 1);
  }), [entryId]);

  // THE HIGHLIGHTS: her marks' stretches, line by line, handed to the browser's own highlighter
  useLayoutEffect(() => {
    const over = lights(), at = root.current;
    if (!over || !Light || !at) return undefined;
    const ranges: Range[][] = [[], [], []];
    if (markEye(entryId)) {
      const colours = new Map(markView(entryId).rows.map((r) => [r.id, r.c]));
      const where = new Map(now.current.map((l, i) => [l.id, i]));
      for (const [from, to, id] of places(entryId)) {
        for (const p of onLines(now.current, { start: from, end: to })) {
          const i = where.get(p.id)!, a = pointOf(at, i, p.from), b = pointOf(at, i, p.to);
          if (!a || !b) continue;
          const r = document.createRange();
          r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]);
          ranges[(colours.get(id) ?? 1) - 1].push(r);
        }
      }
    }
    NAMES.forEach((name, i) => { if (ranges[i].length) over.set(name, new Light(...ranges[i])); else over.delete(name); });
    return undefined;
  });
  useEffect(() => () => { const over = lights(); if (over) NAMES.forEach((n) => over.delete(n)); }, []);

  // HER CHOOSING, as places in the script; and what the list and the bar ask
  useEffect(() => {
    let last: { start: number; end: number } | null = null;
    const startOf = (i: number) => now.current.slice(0, i).reduce((n, l) => n + l.text.length + 1, 0);
    const selected = (): { start: number; end: number } | null => {
      const s = window.getSelection(), at = root.current;
      if (!s || s.isCollapsed || !at || !lineOf(s.anchorNode) || !at.contains(s.anchorNode) || !at.contains(s.focusNode)) return null;
      const a = placeOf(s.anchorNode, s.anchorOffset, now.current), f = placeOf(s.focusNode, s.focusOffset, now.current);
      if (!a || !f) return null;
      const i = now.current.findIndex((l) => l.id === a.id), j = now.current.findIndex((l) => l.id === f.id);
      const x = startOf(i) + a.offset, y = startOf(j) + f.offset;
      return x === y ? null : { start: Math.min(x, y), end: Math.max(x, y) };
    };
    const onSelection = () => {
      const sel = selected();
      if (sel) last = sel;
      else if (last && lineOf(document.activeElement)) last = null;
      markSetSelected(entryId, !!(sel ?? last));
    };
    let held: Range | null = null;
    const closeBox = () => { const done = markCloseBox(entryId); if (done) act.current(done); held = null; };
    const openBox = (mark: string) => {
      const b = markBox(entryId);
      if (b && b.mark === mark) return;
      if (b) closeBox();
      else { const s = window.getSelection(); held = s && s.rangeCount ? s.getRangeAt(0).cloneRange() : null; }
      markOpenBox(entryId, mark);
    };
    const onAsk = (e: Event) => {
      const d = (e as CustomEvent).detail as ({ id: string } & MarkAsk) | undefined;
      if (!d || d.id !== entryId) return;
      const text = scriptText(now.current);
      if (d.op === 'paint' || d.op === 'comment') {
        const sel = selected() ?? last;
        if (!sel) return;
        if (d.op === 'comment') { const there = markMarkAt(entryId, sel.start, sel.end); if (there) { openBox(there); return; } }
        const p = markPaint(entryId, text, sel.start, sel.end, d.op === 'paint' ? d.c : 1);
        if (d.op === 'paint' && p.refused === 'comment' && p.id) { openBox(p.id); return; }
        if (p.act) act.current(p.act);
        if (d.op === 'comment' && p.id && !p.refused) openBox(p.id);
        return;
      }
      if (d.op === 'box') { openBox(d.mark); return; }
      if (d.op === 'unbox') { const back = held; closeBox(); if (back?.startContainer.isConnected) { const s = window.getSelection(); s?.removeAllRanges(); s?.addRange(back); } return; }
      if (d.op === 'recolour') { const p = markRecolour(entryId, d.mark, d.c); if (p.act && markBox(entryId)?.mark !== d.mark) act.current(p.act); return; }
      if (d.op === 'bin') { const p = markBin(entryId, d.mark); if (p.act) act.current(p.act); return; }
      if (d.op === 'eye') { markSetEye(entryId, !markEye(entryId)); return; }
      if (d.op === 'jump') {
        const from = markOffset(entryId, d.mark);
        if (from === null || !root.current) return;
        const one = onLines(now.current, { start: from, end: markEnd(entryId, d.mark) ?? from + 1 })[0];
        const el = one && root.current.querySelector<HTMLElement>(`.script-el[data-doc-index="${now.current.findIndex((l) => l.id === one.id)}"]`);
        el?.scrollIntoView({ block: 'center' });
      }
    };
    window.addEventListener(MARK_EVENT, onAsk);
    document.addEventListener('selectionchange', onSelection);
    return () => { if (markBox(entryId)) closeBox(); window.removeEventListener(MARK_EVENT, onAsk); document.removeEventListener('selectionchange', onSelection); markSetSelected(entryId, false); };
  }, [entryId, root]);

  const rectAt = (start: number) => {
    const at = root.current, one = onLines(now.current, { start, end: start + 1 })[0];
    if (!at || !one) return null;
    const i = now.current.findIndex((l) => l.id === one.id), a = pointOf(at, i, one.from), b = pointOf(at, i, one.to);
    const sheet = at.querySelector(`.script-el[data-doc-index="${i}"]`)?.closest('.script-sheet');
    if (!a || !b || !sheet) return null;
    const r = document.createRange();
    r.setStart(a[0], a[1]); r.setEnd(b[0], b[1]);
    return { box: r.getBoundingClientRect(), sheet: sheet.getBoundingClientRect() };
  };
  return <><MarksBar entryId={entryId} host=".script-sequence" /><MarkBox entryId={entryId} rectAt={rectAt} /><span hidden data-script-marks={drawn} /></>;
}

/** Each standing mark as [from, to, id], in the whole script. */
function places(id: string): Array<[number, number, string]> {
  const rows = markView(id).rows;
  return rows.flatMap((r) => { const end = r.start === null ? null : markEnd(id, r.id); return r.start === null || end === null ? [] : [[r.start, end, r.id] as [number, number, string]]; });
}
