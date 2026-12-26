import type { MutableRefObject } from 'react';
import { clampDelta, translateGroup } from '../../store/ink';
import { boxShape, copySelection, deleteSelection, pickAt, pickInShape, scaleSelection, selectionBox, withErasers, type Pt, type SelBox } from '../../store/inkSelection';
import { groupStrokes, regrouped, ungroupStrokes, withGroups } from '../../store/inkGroup';
import { handlesOf, withHandle } from '../../store/inkLetter';
import { canArrange, lineUp, stepOrder, turnSelection, type ArrangeAct, type Paper } from '../../store/inkArrange';
import type { Stroke } from '../../types';
import { inkOriginY, paintBox, paintCommitted, syncCanvas } from '../InkStratum';
import { inMargin, paintMargins, paperBounds, paperOf } from './inkMargins';
import type { SelectShape } from './inkTool';

// VISUAL 1b.3 - SELECT'S POINTER. InkStratum attaches this INSTEAD of the stroke input while Select is in her hand, so a drag catches ink and draws nothing. Pointer events only.
// A drag on bare paper draws a box or a loop; a tap takes the stroke under it. A drag inside the dashed box moves what was taken; a drag on a corner resizes it about the opposite corner.
// VISUAL 2.4: one shape taken alone is held by its own ends or corners instead (round handles), and dragging one changes the shape; its width on the page stays.

/** Where the selection stands, in the sheet's own layout px, and how many ink strokes are in it: what the Copy and Delete buttons are placed by. */
/** `can` (VISUAL 5.3): the acts that have something to do with it, by name. */
export interface SelInfo { left: number; top: number; right: number; bottom: number; count: number; can: string }
export interface SelectApi { detach: () => void; copy: () => void; remove: () => void; drop: () => void; taken: () => number[]; arrange: (act: ArrangeAct) => void }

export interface SelectHost {
  sheet: HTMLElement;
  committedRef: MutableRefObject<HTMLCanvasElement | null>;
  activeRef: MutableRefObject<HTMLCanvasElement | null>;
  strokesRef: MutableRefObject<Stroke[]>;
  penSeenRef: MutableRefObject<boolean>;
  shapeRef: MutableRefObject<SelectShape>;
  onCommitRef: MutableRefObject<(next: Stroke[]) => void>;
  stepRef: MutableRefObject<(before: Stroke[], after: Stroke[]) => void>;
  onSelection: (info: SelInfo | null) => void;
}

const PAD = 6;          // px between the ink and the dashed box
const GRIP = 10;        // px around a corner that takes it, with a mouse or a pen
const GRIP_TOUCH = 22;  // and with a finger
const TAP = 4;          // px: less than this is a tap, not a drag

type Gesture =
  | { kind: 'shape'; path: Pt[] }
  | { kind: 'move'; from: Pt; dx: number; dy: number }
  | { kind: 'size'; anchor: Pt; corner: Pt; k: number }
  | { kind: 'end'; i: number; stroke: Stroke; handle: number; off: Pt; to: Pt | null };

export function attachSelect(h: SelectHost): SelectApi {
  const { sheet, committedRef, activeRef, strokesRef, penSeenRef, shapeRef, onCommitRef, stepRef, onSelection } = h;
  let chosen: number[] = [];
  let gesture: Gesture | null = null;
  let activeId = -1;

  const norm = (e: PointerEvent): Pt & { w: number; h: number } => {
    const rect = sheet.getBoundingClientRect();
    const w = rect.width || 1;
    return { x: (e.clientX - rect.left) / w, y: (e.clientY - rect.top - inkOriginY(sheet, rect)) / w, w, h: rect.height };
  };
  // GROUP: a catch of any of a group takes all of it, and the rubs that lie over the whole
  const whole = (found: number[]): number[] => {
    const ink = found.filter((i) => !strokesRef.current[i].eraser), all = withGroups(strokesRef.current, ink);
    return all.length === ink.length ? found : withErasers(strokesRef.current, all);
  };
  const preview = (): Stroke[] => {
    const g = gesture;
    if (g?.kind === 'move') return translateGroup(strokesRef.current, chosen, g.dx, g.dy);
    if (g?.kind === 'size') return scaleSelection(strokesRef.current, chosen, g.anchor, g.k);
    if (g?.kind === 'end' && g.to) {
      const to = g.to, w = paintBox(sheet).width;
      return strokesRef.current.map((s, i) => (i === g.i ? withHandle(g.stroke, g.handle, to, w) : s));
    }
    return strokesRef.current;
  };
  // the one shape taken, when it is the only ink taken (a rub that came with it does not count)
  const lone = (strokes: Stroke[]): { i: number; stroke: Stroke; handles: Pt[] } | null => {
    const ink = chosen.filter((i) => strokes[i] && !strokes[i].eraser);
    const handles = ink.length === 1 ? handlesOf(strokes[ink[0]]) : null;   // VISUAL 2.3: lettering too, with a balloon's tail
    return handles ? { i: ink[0], stroke: strokes[ink[0]], handles } : null;
  };

  // the dashed box and its four corners, or the shape being drawn, on the active canvas
  const paintOver = () => {
    const canvas = activeRef.current;
    if (!canvas) return;
    const rect = paintBox(sheet);
    const ctx = syncCanvas(canvas, rect.width, rect.height);
    if (!ctx) return;
    ctx.clearRect(0, 0, rect.width, rect.height);
    const w = rect.width, oy = inkOriginY(sheet);
    ctx.save();
    ctx.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent-rest').trim() || '#96a05a';
    ctx.lineWidth = 1;
    if (gesture?.kind === 'shape') {
      const path = shapeRef.current === 'box' && gesture.path.length > 1 ? boxShape(gesture.path[0], gesture.path[gesture.path.length - 1]) : gesture.path;
      ctx.setLineDash([4, 3]);
      ctx.beginPath();
      path.forEach((p, i) => (i ? ctx.lineTo(p.x * w, p.y * w + oy) : ctx.moveTo(p.x * w, p.y * w + oy)));
      ctx.closePath();
      ctx.stroke();
      ctx.restore();
      return;
    }
    const box = selectionBox(preview(), chosen);
    if (box) {
      const x0 = box.x0 * w - PAD, y0 = box.y0 * w + oy - PAD, x1 = box.x1 * w + PAD, y1 = box.y1 * w + oy + PAD;
      ctx.setLineDash([4, 3]);
      ctx.strokeRect(x0, y0, x1 - x0, y1 - y0);
      ctx.setLineDash([]);
      ctx.fillStyle = ctx.strokeStyle;
      const one = lone(preview());
      if (one) for (const h of one.handles) { ctx.beginPath(); ctx.arc(h.x * w, h.y * w + oy, 4.5, 0, Math.PI * 2); ctx.fill(); }
      else for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]]) ctx.fillRect(x - 3.5, y - 3.5, 7, 7);
      paintMargins(sheet, preview(), box);   // the part of the outline beside the column
    }
    ctx.restore();
  };
  // the paper a turned drawing must stand on: the paper's edges on a Page, the sheet's own on a Board
  const room = (w: number): Paper => ({ ...(paperBounds(sheet) ?? { minX: 0, maxX: 1, minY: 0 }), maxY: sheet.offsetHeight / w });
  const tell = () => {
    const box = gesture ? null : selectionBox(strokesRef.current, chosen);
    if (!box) { onSelection(null); return; }
    const w = sheet.offsetWidth || 1;
    const pad = parseFloat(getComputedStyle(sheet).paddingTop) || 0;
    onSelection({ left: box.x0 * w, right: box.x1 * w, top: box.y0 * w + pad, bottom: box.y1 * w + pad, count: chosen.filter((i) => !strokesRef.current[i].eraser).length, can: canArrange(strokesRef.current, chosen, w, room(w)) });
  };
  const show = () => { paintCommitted(committedRef.current, sheet, preview()); paintOver(); tell(); };
  const drop = () => {
    if (!chosen.length && !gesture) return;
    chosen = [];
    gesture = null;
    show();
  };
  const commit = (next: Stroke[], keep: number[]) => {
    const before = strokesRef.current;
    strokesRef.current = next;
    chosen = keep;
    stepRef.current(before, next);     // every act of Select is a step of the drawing's own Undo
    show();
    onCommitRef.current(next);
  };

  // which corner of the standing box a press took: the opposite one stays put
  const corner = (p: Pt & { w: number }, box: SelBox, reach: number): { anchor: Pt; corner: Pt } | null => {
    const pad = PAD / p.w;
    for (const [cx, cy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
      const at = { x: cx ? box.x1 + pad : box.x0 - pad, y: cy ? box.y1 + pad : box.y0 - pad };
      if (Math.hypot(p.x - at.x, p.y - at.y) * p.w <= reach) return { anchor: { x: cx ? box.x0 : box.x1, y: cy ? box.y0 : box.y1 }, corner: at };
    }
    return null;
  };
  // which handle of a lone shape a press took; a small shape keeps room between its handles to be moved by
  const grip = (p: Pt & { w: number }, at: Pt[], reach: number): { handle: number; off: Pt } | null => {
    const span = Math.max(...at.map((q) => Math.hypot(q.x - at[0].x, q.y - at[0].y))) * p.w;
    const near = at.map((q) => Math.hypot(p.x - q.x, p.y - q.y) * p.w);
    const best = near.indexOf(Math.min(...near));
    return near[best] <= Math.min(reach, Math.max(6, span * 0.3)) ? { handle: best, off: { x: at[best].x - p.x, y: at[best].y - p.y } } : null;
  };

  const onDown = (e: PointerEvent) => {
    if ((e.target as Element | null)?.closest?.('.ink-undo, .ink-redo, .ink-sel-bar')) return;
    if (e.pointerType === 'pen') penSeenRef.current = true;
    if (e.pointerType === 'touch' && penSeenRef.current) return;   // as in drawing: once a pen is in the room, a finger scrolls
    if (gesture) return;
    e.preventDefault();
    e.stopPropagation();
    try { sheet.querySelector<HTMLElement>('.forward-only-editor')?.blur(); } catch { /* */ }
    try { window.getSelection()?.removeAllRanges(); } catch { /* */ }
    sheet.style.setProperty('user-select', 'none');
    const p = norm(e);
    const box = selectionBox(strokesRef.current, chosen);
    const one = box ? lone(strokesRef.current) : null;
    const held = one ? grip(p, one.handles, e.pointerType === 'touch' ? GRIP_TOUCH : GRIP) : null;
    const took = box && !one ? corner(p, box, e.pointerType === 'touch' ? GRIP_TOUCH : GRIP) : null;
    const reach = (PAD + 2) / p.w;
    if (one && held) gesture = { kind: 'end', i: one.i, stroke: one.stroke, ...held, to: null };
    else if (took) gesture = { kind: 'size', ...took, k: 1 };
    else if (box && p.x >= box.x0 - reach && p.x <= box.x1 + reach && p.y >= box.y0 - reach && p.y <= box.y1 + reach) gesture = { kind: 'move', from: p, dx: 0, dy: 0 };
    else { chosen = []; gesture = { kind: 'shape', path: [{ x: p.x, y: p.y }] }; }
    activeId = e.pointerId;
    try { sheet.setPointerCapture(e.pointerId); } catch { /* best effort */ }
    show();
  };

  const onMove = (e: PointerEvent) => {
    const g = gesture;
    if (!g || e.pointerId !== activeId) return;
    e.preventDefault();
    e.stopPropagation();
    const p = norm(e);
    const maxY = p.h / p.w;
    if (g.kind === 'shape') { g.path.push({ x: p.x, y: p.y }); paintOver(); return; }
    const box = selectionBox(strokesRef.current, chosen);
    if (!box) return;
    const edge = paperBounds(sheet) ?? undefined;     // on a Page the limit is the paper's edge
    if (g.kind === 'end') {
      // the handle keeps its distance from the pointer, and stops at the paper's edge
      g.to = { x: Math.min(edge?.maxX ?? 1, Math.max(edge?.minX ?? 0, p.x + g.off.x)), y: Math.min(maxY, Math.max(edge?.minY ?? 0, p.y + g.off.y)) };
    } else if (g.kind === 'move') {
      const c = clampDelta(box, p.x - g.from.x, p.y - g.from.y, maxY, edge);
      g.dx = c.dx; g.dy = c.dy;
    } else {
      // one factor for both ways: how far along the corner's own diagonal the pointer is. A limit stops at the paper's edge.
      const vx = g.corner.x - g.anchor.x, vy = g.corner.y - g.anchor.y;
      const k = ((p.x - g.anchor.x) * vx + (p.y - g.anchor.y) * vy) / (vx * vx + vy * vy || 1);
      const lim = { minX: Math.min(edge?.minX ?? 0, box.x0), maxX: Math.max(edge?.maxX ?? 1, box.x1), minY: Math.min(edge?.minY ?? 0, box.y0), maxY: Math.max(maxY, box.y1) };
      let top = 5;
      for (const x of [box.x0, box.x1]) { const d = x - g.anchor.x; if (d > 0) top = Math.min(top, (lim.maxX - g.anchor.x) / d); else if (d < 0) top = Math.min(top, (lim.minX - g.anchor.x) / d); }
      for (const y of [box.y0, box.y1]) { const d = y - g.anchor.y; if (d > 0) top = Math.min(top, (lim.maxY - g.anchor.y) / d); else if (d < 0) top = Math.min(top, (lim.minY - g.anchor.y) / d); }
      g.k = Math.min(top, Math.max(0.2, k));
    }
    show();
  };

  const end = (e: PointerEvent) => {
    sheet.style.removeProperty('user-select');
    try { sheet.releasePointerCapture(e.pointerId); } catch { /* */ }
    activeId = -1;
  };
  const onUp = (e: PointerEvent) => {
    const g = gesture;
    if (!g || e.pointerId !== activeId) return;
    e.preventDefault();
    e.stopPropagation();
    end(e);
    const p = norm(e);
    if (g.kind === 'shape') {
      gesture = null;
      const from = g.path[0];
      const span = Math.max(...g.path.map((q) => Math.hypot(q.x - from.x, q.y - from.y))) * p.w;
      if (span < TAP) chosen = whole(pickAt(strokesRef.current, from.x, from.y, p.w));
      else chosen = whole(pickInShape(strokesRef.current, shapeRef.current === 'box' ? boxShape(from, { x: p.x, y: p.y }) : g.path, p.w));
      show();
      return;
    }
    const changed = g.kind === 'move' ? g.dx !== 0 || g.dy !== 0 : g.kind === 'size' ? Math.abs(g.k - 1) > 0.001 : g.to !== null;
    const next = changed ? preview() : null;
    gesture = null;
    if (next) commit(next, chosen); else show();
  };
  const cancel = () => {
    if (!gesture) return;
    sheet.style.removeProperty('user-select');
    gesture = null;
    activeId = -1;
    show();
  };
  const onCancel = (e: PointerEvent) => { if (e.pointerId === activeId) cancel(); };

  const opts = { passive: false, capture: true } as const;
  sheet.addEventListener('pointerdown', onDown, opts);
  const paper = paperOf(sheet);
  const onPaperDown = (e: PointerEvent) => { if (inMargin(sheet, e)) onDown(e); };
  paper?.addEventListener('pointerdown', onPaperDown, opts);
  // as a stroke (inkCapture.ts): a finger that is circling or moving ink does not also scroll
  const holdDraw = (e: TouchEvent) => { if (gesture && e.cancelable && !(e.target as Element).closest('button, a, input, [role="button"]')) e.preventDefault(); };
  sheet.addEventListener('touchstart', holdDraw, { passive: false });
  paper?.addEventListener('touchstart', holdDraw, { passive: false });
  window.addEventListener('pointermove', onMove, opts);
  window.addEventListener('pointerup', onUp, opts);
  window.addEventListener('pointercancel', onCancel, opts);
  window.addEventListener('blur', cancel);

  return {
    copy: () => {
      if (!chosen.length || gesture) return;
      const made = copySelection(strokesRef.current, chosen, sheet.getBoundingClientRect().width);
      commit(regrouped(made.next, made.indices), made.indices);   // a copy of a group is a group of its own
    },
    remove: () => {
      if (!chosen.length || gesture) return;
      commit(deleteSelection(strokesRef.current, chosen), []);
    },
    drop,
    taken: () => [...chosen],
    // VISUAL 5.3: one act on what is taken, a step of the drawing's Undo like any other
    arrange: (act) => {
      if (!chosen.length || gesture) return;
      const strokes = strokesRef.current, w = sheet.offsetWidth || 1;
      if (act === 'group' || act === 'ungroup') { const to = act === 'group' ? groupStrokes(strokes, chosen) : ungroupStrokes(strokes, chosen); if (to) commit(to, chosen); return; }
      if (act === 'back' || act === 'forward') { const to = stepOrder(strokes, chosen, act, w); if (to) commit(to.next, to.indices); return; }
      const next = act === 'turn' || act === 'flip' ? turnSelection(strokes, chosen, act, w, room(w)) : lineUp(strokes, chosen, act, w);
      if (next) commit(next, chosen);
    },
    detach: () => {
      sheet.removeEventListener('pointerdown', onDown, opts);
      paper?.removeEventListener('pointerdown', onPaperDown, opts);
      sheet.removeEventListener('touchstart', holdDraw);
      paper?.removeEventListener('touchstart', holdDraw);
      window.removeEventListener('pointermove', onMove, opts);
      window.removeEventListener('pointerup', onUp, opts);
      window.removeEventListener('pointercancel', onCancel, opts);
      window.removeEventListener('blur', cancel);
      sheet.style.removeProperty('user-select');
      chosen = [];
      gesture = null;
      activeRef.current?.getContext('2d')?.clearRect(0, 0, activeRef.current.width, activeRef.current.height);
      onSelection(null);
      paintCommitted(committedRef.current, sheet, strokesRef.current);
    },
  };
}
