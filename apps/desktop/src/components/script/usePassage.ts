import { useEffect, useLayoutEffect, useRef, useState, type MutableRefObject, type RefObject } from 'react';
import { extractIncomingText, notePasteBlocked, recordShadow, shadowAllows } from '../../store/voiceWall';
import { newElement } from '../../store/scriptDoc';
import type { ScriptEl, ScriptElType } from '../../types';
import { lineOf, piecesOf, placeAt, placeOf, plainOf, pointOf, putIn, rowFrom, caretBox, spanOf, without, typedOver, brokenAt, allAs, type Left, type Passage, type Piece, type Place, type Span } from './passage';

// THE PASSAGE ON THE PAGE (Fable, Dec 25; components/script/passage.ts). It begins when a press is drawn from one line into another, when Shift reaches past her line's edge, or with Ctrl + A; while it stands no line is open to write in, so the browser's own
// choosing runs over every line and sheet, and the keys are read here. Delete, a letter, Enter, cut and paste act on it in one step of Undo. A press or Esc lets it go. Free Write has none: it only goes forward.

/** Lines she copied or cut, kept while the app is open, so they come back as the lines they were (their words alone go to the clipboard). */
let held: { plain: string; pieces: Piece[] } | null = null;

export interface PassageHost {
  /** off in Free Write, and while a window is open over the page */
  on: boolean;
  root: RefObject<HTMLElement>;
  /** the lines as they stand, the open line's own typing in them */
  lines: () => ScriptEl[];
  /** the open line and the two ends of what is chosen in it (the same when nothing is) */
  open: () => { i: number; anchor: number; focus: number } | null;
  /** her act: the lines as it leaves them and where her caret goes; `from`, where she was before it */
  act: (left: Left, from: Place) => void;
  /** her caret, put somewhere with nothing changed */
  put: (i: number, offset: number) => void;
  after: (t: ScriptElType) => ScriptElType;
  /** Ctrl and a number: which element */
  numbered: (n: number) => ScriptElType;
  /** her open line, left as a finished one, as a passage begins */
  leave: () => void;
  /** her line is drawn again at this place, and takes neither the keyboard nor the scroll: she is elsewhere */
  rest: (at: Place) => void;
  undo: (back: boolean) => void;
}

const KEYS = new Set(['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End']);
const field = (el: Element | null): boolean => !!el?.closest?.('input, textarea, select, [contenteditable="true"], [contenteditable="plaintext-only"]');

export function usePassage(host: PassageHost): {
  passage: Passage | null; live: MutableRefObject<Passage | null>;
  /** the open line's own keys: true where the key was the passage's (or a row's) */
  key: (e: React.KeyboardEvent) => boolean;
  /** the press that ends a drag, or a Shift and press, opens no line */
  spent: () => boolean;
  /** every line of it made this element; false where there is none */
  retype: (t: ScriptElType) => boolean;
  drop: () => void;
  /** where she is while several lines are chosen: the end she moved */
  place: () => Place | null;
  /** the keyboard comes home from a field to that very place (Search shut with nothing pressed): what was chosen is chosen again */
  wake: (at: Place) => boolean;
} {
  const [passage, setPassage] = useState<Passage | null>(null);
  const live = useRef<Passage | null>(null);
  live.current = passage;
  const h = useRef(host);
  h.current = host;
  const goal = useRef<number | null>(null);   // her column, kept while she goes up or down
  const over = useRef(false);                 // the click that follows is not hers
  const drawn = useRef(false);                // a drag is still running: the browser draws the choosing itself
  const asleep = useRef<Passage | null>(null);   // let go because the keyboard went to a field

  const choose = (p: Passage) => { if (!live.current) h.current.leave(); live.current = p; setPassage(p); };
  const drop = () => { live.current = null; setPassage(null); };
  const show = (el: HTMLElement) => el.scrollIntoView({ block: 'nearest' });

  // the sheets are drawn anew when the window crosses 640 px (another layout): what listens on them is put on the ones that stand now
  const [sheets, setSheets] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => { setSheets(h.current.root.current); });

  // what is chosen is drawn by the browser: set again whenever the lines are drawn anew
  useLayoutEffect(() => {
    if (!passage) return;
    const lines = h.current.lines(), root = h.current.root.current, a = lines.findIndex((l) => l.id === passage.anchor.id), f = lines.findIndex((l) => l.id === passage.focus.id);
    if (!root || a < 0 || f < 0) { drop(); return; }
    const A = pointOf(root, a, passage.anchor.offset), F = pointOf(root, f, passage.focus.offset);
    if (A && F) window.getSelection()?.setBaseAndExtent(A[0], A[1], F[0], F[1]);
  }, [passage]);

  const retype = (t: ScriptElType): boolean => {
    const s = span(), at = live.current, lines = h.current.lines();
    if (!s || !at) return false;
    h.current.act({ lines: allAs(lines, s, t), at: Math.max(0, lines.findIndex((l) => l.id === at.focus.id)), offset: at.focus.offset }, at.focus);
    choose({ ...at });   // it stays chosen: she may try another
    const a = document.activeElement as HTMLElement | null;
    if (a && a !== document.body && !field(a) && !h.current.root.current?.contains(a)) a.blur();   // pressed in the menu: the keys are the passage's again
    return true;
  };
  const span = (): Span | null => (live.current ? spanOf(live.current, h.current.lines()) : null);
  const end = (left: Left) => { const from = live.current!.focus; drop(); h.current.act(left, from); };

  // the mouse: a press drawn into another line; Shift and a press
  useEffect(() => {
    const root = sheets;
    if (!host.on || !root) return undefined;
    let from: Place | null = null, x0 = 0;
    const down = (e: MouseEvent) => {
      over.current = false; goal.current = null; from = null; drawn.current = false; asleep.current = null;
      if (e.button !== 0) return;
      const lines = h.current.lines(), at = placeAt(e.clientX, e.clientY, lines);   // (from the sheet's margin too: the nearest letter)
      if (e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey) {
        const o = h.current.open(), start = live.current?.anchor ?? (o ? { id: lines[o.i]!.id, offset: o.anchor } : null);
        if (at && start && (live.current || at.id !== start.id)) { e.preventDefault(); over.current = true; choose({ anchor: start, focus: at }); }
        return;
      }
      from = at; x0 = e.clientX;
    };
    const move = (e: MouseEvent) => {
      if (!from || drawn.current || !(e.buttons & 1)) return;
      const at = placeAt(e.clientX, e.clientY, h.current.lines());
      if (!at || at.id === from.id) return;
      drawn.current = true;
      choose({ anchor: from, focus: at });
    };
    const up = (e: MouseEvent) => {
      if (!drawn.current) {
        // a few words of one line that is not her open one: they stay chosen (the press used to open the line at that place, and they were let go)
        const s = window.getSelection(), line = lineOf(s?.anchorNode ?? null), lines = h.current.lines();
        if (from && s && !s.isCollapsed && line && !line.isContentEditable && line === lineOf(s.focusNode) && Math.abs(e.clientX - x0) > 4) {
          const a = placeOf(s.anchorNode, s.anchorOffset, lines), f = placeOf(s.focusNode, s.focusOffset, lines);
          if (a && f && a.id === from.id) { over.current = true; choose({ anchor: a, focus: f }); window.setTimeout(() => { over.current = false; }, 0); }
        }
        from = null;
        return;
      }
      drawn.current = false; from = null; over.current = true;
      const s = window.getSelection(), lines = h.current.lines(), a = s && placeOf(s.anchorNode, s.anchorOffset, lines), f = s && placeOf(s.focusNode, s.focusOffset, lines);
      if (a && f && a.id === f.id && a.offset === f.offset) { drop(); h.current.put(lines.findIndex((l) => l.id === a.id), a.offset); }   // drawn out and back again: a press
      else if (a && f) choose({ anchor: a, focus: f });
      // (a click comes only where the press and its end share an element: the next press is never taken for this one's)
      window.setTimeout(() => { over.current = false; }, 0);
    };
    root.addEventListener('mousedown', down, true);
    window.addEventListener('mousemove', move);
    window.addEventListener('mouseup', up);
    return () => { root.removeEventListener('mousedown', down, true); window.removeEventListener('mousemove', move); window.removeEventListener('mouseup', up); };
  }, [host.on, sheets]);

  useEffect(() => { if (!host.on && live.current) drop(); }, [host.on]);

  // WHAT IS SEEN CHOSEN IS WHAT THE KEYS ACT ON. A choosing over the lines that came to be some other way is taken as a passage; and where the browser has let the highlight go (a press on a bare part of the app), the passage goes with it, so no
  // key ever takes away lines she no longer sees chosen. A finger's own choosing is left to the phone
  useEffect(() => {
    if (!host.on || window.matchMedia?.('(pointer: coarse)').matches) return undefined;
    let timer = 0, held_ = false;
    const look = () => {
      const root = h.current.root.current, s = window.getSelection(), a = document.activeElement;
      if (held_) { timer = window.setTimeout(look, 160); return; }   // a press is still on: what it does comes first
      if (drawn.current || !root || !s || (a && field(a) && !lineOf(a))) return;
      const p = lineOf(s.anchorNode), q = lineOf(s.focusNode), lines = h.current.lines();
      const from = p && root.contains(p) ? placeOf(s.anchorNode, s.anchorOffset, lines) : null, to = q && root.contains(q) ? placeOf(s.focusNode, s.focusOffset, lines) : null;
      const was = live.current;
      if (s.isCollapsed || !from || !to) { if (was) { drop(); h.current.rest(was.focus); } return; }
      if (was) { if (was.anchor.id !== from.id || was.anchor.offset !== from.offset || was.focus.id !== to.id || was.focus.offset !== to.offset) choose({ anchor: from, focus: to }); return; }
      if (!lineOf(a)) choose({ anchor: from, focus: to });   // (in the line she writes in, it is that line's own)
    };
    const on = () => { window.clearTimeout(timer); timer = window.setTimeout(look, 160); };
    const press = (e: MouseEvent) => { held_ = e.type === 'mousedown'; };
    document.addEventListener('selectionchange', on);
    window.addEventListener('mousedown', press, true); window.addEventListener('mouseup', press, true);
    return () => { window.clearTimeout(timer); document.removeEventListener('selectionchange', on); window.removeEventListener('mousedown', press, true); window.removeEventListener('mouseup', press, true); };
  }, [host.on]);

  // where a key takes an end of it
  const reach = (e: { key: string; ctrlKey: boolean; metaKey: boolean }, at: Place): Place | null => {
    const lines = h.current.lines(), root = h.current.root.current, i = lines.findIndex((l) => l.id === at.id), mod = e.ctrlKey || e.metaKey;
    if (i < 0 || !root) return null;
    const line = lines[i]!, first = { id: lines[0]!.id, offset: 0 }, last = { id: lines[lines.length - 1]!.id, offset: lines[lines.length - 1]!.text.length };
    if (e.key === 'Home') return mod ? first : { id: line.id, offset: 0 };
    if (e.key === 'End') return mod ? last : { id: line.id, offset: line.text.length };
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      const dir = e.key === 'ArrowRight' ? 1 : -1;
      if (mod) {   // a word at a time
        const rest = dir > 0 ? /^\s*\S+\s*/.exec(line.text.slice(at.offset))?.[0].length ?? 0 : /\S+\s*$/.exec(line.text.slice(0, at.offset))?.[0].length ?? 0;
        if (rest) return { id: line.id, offset: at.offset + dir * rest };
      } else if (dir > 0 ? at.offset < line.text.length : at.offset > 0) return { id: line.id, offset: at.offset + dir };
      const next = lines[i + dir];
      return next ? { id: next.id, offset: dir > 0 ? 0 : next.text.length } : null;
    }
    const x = goal.current ?? caretBox(root, i, at.offset)?.left ?? 0;
    goal.current = x;
    return rowFrom(root, lines, i, at.offset, e.key === 'ArrowDown' ? 1 : -1, x, show) ?? (e.key === 'ArrowDown' ? last : first);
  };

  // the open line's keys: Shift past its edge begins a passage; Ctrl + A takes the whole script
  const key = (e: React.KeyboardEvent): boolean => {
    const mod = e.ctrlKey || e.metaKey, all = mod && !e.shiftKey && e.key.toLowerCase() === 'a';
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown' && e.key !== 'Shift') goal.current = null;
    if (!h.current.on || e.altKey || e.nativeEvent.isComposing || !(all || (e.shiftKey && KEYS.has(e.key)))) return false;   // (a letter costs nothing here; from line to line with no Shift is ScriptEditor's own: NOMAD's walk with no mouse)
    const lines = h.current.lines(), o = h.current.open(), root = h.current.root.current;
    if (!o || !root) return false;
    const line = lines[o.i]!;
    if (all) {
      if (lines.length < 2) return false;
      e.preventDefault();
      choose({ anchor: { id: lines[0]!.id, offset: 0 }, focus: { id: lines[lines.length - 1]!.id, offset: lines[lines.length - 1]!.text.length } });
      return true;
    }
    const to = reach(e, { id: line.id, offset: o.focus });
    if (!to || to.id === line.id) return false;
    e.preventDefault();
    choose({ anchor: { id: line.id, offset: o.anchor }, focus: to });
    return true;
  };

  // its own keys, its cut, its copy, its paste
  useEffect(() => {
    if (!passage) return undefined;
    const mine = () => { const a = document.activeElement; return !!live.current && (!a || a === document.body || (!field(a) && !!h.current.root.current?.contains(a))); };
    const copy = (e: ClipboardEvent): boolean => {
      const s = span();
      if (!s || !e.clipboardData) return false;
      const pieces = piecesOf(h.current.lines(), s), plain = plainOf(pieces);
      e.preventDefault();
      e.clipboardData.setData('text/plain', plain);
      recordShadow(plain); held = { plain, pieces };
      return true;
    };
    const onCopy = (e: ClipboardEvent) => { if (mine()) copy(e); };
    const onCut = (e: ClipboardEvent) => { const s = mine() ? span() : null; if (s && copy(e)) end(without(h.current.lines(), s)); };
    const onPaste = (e: ClipboardEvent) => {
      const s = mine() ? span() : null;
      if (!s) return;
      e.preventDefault();
      const text = extractIncomingText(e);
      if (!shadowAllows(text)) { notePasteBlocked(); return; }
      const w = without(h.current.lines(), s);
      end(putIn(w.lines, w.at, w.offset, piecesFrom(text), newElement));
    };
    const onKey = (e: KeyboardEvent) => {
      if (!mine() || e.isComposing || e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
      const mod = e.ctrlKey || e.metaKey, s = span(), lines = h.current.lines();
      const stop = () => { e.preventDefault(); e.stopPropagation(); };
      if (!s) return;
      if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') goal.current = null;
      const letGo = (at: { i: number; offset: number }) => { drop(); h.current.put(at.i, at.offset); };
      if (KEYS.has(e.key) && !e.altKey) {
        stop();
        if (e.shiftKey) { const to = reach(e, live.current!.focus); if (to) { choose({ anchor: live.current!.anchor, focus: to }); const el = pointOf(h.current.root.current!, lines.findIndex((l) => l.id === to.id), to.offset); if (el) lineOf(el[0])?.scrollIntoView({ block: 'nearest' }); } return; }
        const back = e.key === 'ArrowLeft' || e.key === 'ArrowUp' || e.key === 'Home';
        letGo(mod && e.key === 'Home' ? { i: 0, offset: 0 } : mod && e.key === 'End' ? { i: lines.length - 1, offset: lines[lines.length - 1]!.text.length } : back ? s.from : s.to);
        return;
      }
      if (e.key === 'Escape') { stop(); const f = lines.findIndex((l) => l.id === live.current!.focus.id); letGo({ i: Math.max(0, f), offset: live.current!.focus.offset }); return; }
      if (e.key === 'Delete' || e.key === 'Backspace') { stop(); end(without(lines, s)); return; }
      if (mod && !e.altKey) {
        const k = e.key.toLowerCase();
        if (k === 'a') { stop(); choose({ anchor: { id: lines[0]!.id, offset: 0 }, focus: { id: lines[lines.length - 1]!.id, offset: lines[lines.length - 1]!.text.length } }); return; }
        if (k === 'z' || k === 'y') { stop(); drop(); h.current.undo(k === 'z' && !e.shiftKey); return; }
        if (k === 'x') { stop(); document.execCommand('copy'); end(without(lines, s)); return; }   // (a page with no line open has nothing the browser will cut)
        if (/^[1-8]$/.test(k)) { stop(); retype(h.current.numbered(Number(k))); return; }
        return;   // copy and paste come as their own events, and the rest is the app's
      }
      if (e.key === 'Enter' && !e.altKey) { stop(); end(brokenAt(lines, s, h.current.after, newElement)); return; }
      if (e.key.length === 1 && (!e.altKey || e.getModifierState('AltGraph'))) { stop(); end(typedOver(lines, s, e.key)); }
    };
    // the keyboard goes to a field (Search, a name): the passage is let go, and no line takes it back
    const onFocus = (e: FocusEvent) => { if (field(e.target as Element) && !h.current.root.current?.contains(e.target as Node)) { const was = live.current!; asleep.current = was; drop(); h.current.rest(was.focus); } };
    window.addEventListener('keydown', onKey, true);
    document.addEventListener('copy', onCopy, true); document.addEventListener('cut', onCut, true); document.addEventListener('paste', onPaste, true);
    document.addEventListener('focusin', onFocus);
    return () => { window.removeEventListener('keydown', onKey, true); document.removeEventListener('copy', onCopy, true); document.removeEventListener('cut', onCut, true); document.removeEventListener('paste', onPaste, true); document.removeEventListener('focusin', onFocus); };
  }, [passage]);

  // lines pasted into the open line come in as lines, with the elements they had
  useEffect(() => {
    const root = sheets;
    if (!host.on || !root) return undefined;
    const paste = (e: ClipboardEvent) => {
      if (live.current || e.defaultPrevented) return;
      const o = h.current.open(), text = extractIncomingText(e);
      if (!o || !text.includes('\n') || !shadowAllows(text)) return;
      e.preventDefault(); e.stopPropagation();
      const lines = h.current.lines(), a = Math.min(o.anchor, o.focus), b = Math.max(o.anchor, o.focus), w = without(lines, { from: { i: o.i, offset: a }, to: { i: o.i, offset: b } });
      h.current.act(putIn(w.lines, w.at, w.offset, piecesFrom(text), newElement), { id: lines[o.i]!.id, offset: o.focus });
    };
    root.addEventListener('paste', paste, true);
    return () => root.removeEventListener('paste', paste, true);
  }, [host.on, sheets]);

  return {
    passage, live, key, drop, retype,
    place: () => live.current?.focus ?? null,
    wake: (at) => {
      const p = asleep.current;
      asleep.current = null;
      if (!p || live.current || !h.current.on || !spanOf(p, h.current.lines()) || at.id !== p.focus.id || at.offset !== p.focus.offset) return false;
      choose(p);
      return true;
    },
    spent: () => { const was = over.current; over.current = false; return was; },
  };
}

/** What is on the clipboard as lines: hers as she copied them, or her own words from elsewhere, a line each. */
function piecesFrom(text: string): Piece[] {
  const norm = (s: string) => s.replace(/\r\n?/g, '\n').trim();
  if (held && norm(held.plain) === norm(text)) return held.pieces;
  const rows = text.replace(/\r\n?/g, '\n').split('\n').map((r) => r.trim()).filter(Boolean);
  return rows.map((r) => ({ t: 'action' as const, text: r }));
}
