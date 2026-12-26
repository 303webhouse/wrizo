import type { MutableRefObject } from 'react';
import { PRESSABLE, darkSheetInk, inkColor, nearestNib, nibWidth, renderStroke, strokeColor, thinStraight } from '../../store/ink';
import { GUTTER_PX, cutFrames, frameEnd, screenRatio } from '../../store/inkFrame';
import { alongLetter } from '../../store/inkAlong';
import { letterStroke, newLetter } from '../../store/inkLetter';
import { lineLookOn } from '../../store/mapLines';
import { roundEnd, shapeStroke } from '../../store/inkShape';
import { cornerAt, lineFor, mirrored, project, stepOf, type GuideSet, type Line } from '../../store/inkGuides';
import { guidesOn } from './guideTool';
import { askWords, inkToolNow } from './inkTool';
import type { Stroke, StrokePoint } from '../../types';
import { inkOriginY, paintBox, paintCommitted, syncCanvas, type InkPen } from '../InkStratum';
import { inMargin, outsideColumn, paintMargins, paperOf } from './inkMargins';

// VISUAL 1a.1 - THE INPUT THAT MAKES STROKES, moved here verbatim from InkStratum's `edit` effect so it is fetched on the first INK open and never before. InkStratum attaches it
// while its permission is `edit`; everything it touches is handed in, and the returned function detaches every listener.

export interface CaptureHost {
  sheet: HTMLElement;
  committedRef: MutableRefObject<HTMLCanvasElement | null>;
  activeRef: MutableRefObject<HTMLCanvasElement | null>;
  ringRef: MutableRefObject<HTMLDivElement | null>;
  dotRef: MutableRefObject<HTMLDivElement | null>;
  strokesRef: MutableRefObject<Stroke[]>;
  activeStrokeRef: MutableRefObject<Stroke | null>;
  drawingRef: MutableRefObject<boolean>;
  captureRectRef: MutableRefObject<DOMRect | null>;
  penSeenRef: MutableRefObject<boolean>;
  penRef: MutableRefObject<InkPen>;
  eraserArmedRef: MutableRefObject<boolean>;
  onCommitRef: MutableRefObject<(next: Stroke[]) => void>;
  stepRef: MutableRefObject<(before: Stroke[], after: Stroke[]) => void>;
}

// VISUAL 1b.1 - SMOOTHING is done as the points are taken, so nothing already drawn ever moves: a step shorter than this (painted px) is only partly followed, which calms a shaky hand; a longer,
// deliberate step is taken exactly. The stroke still ends where she lifts.
const SMOOTH_PX = 12;
const SMOOTH_MIN = 0.35;
const SHAPE_MIN_PX = 4;   // VISUAL 2.4: a shape smaller than this was a tap, and draws nothing
const NEAR_PX = 12;       // GUIDES: how close a stroke starts to the ruler or a grid line to run along it, and how far it goes before it says which way it set off
const NAME_MIN_PX = 24;   // MAPS: a line shorter than this has no room for a name

export function attachCapture(h: CaptureHost): () => void {
  const { sheet, committedRef, activeRef, ringRef, dotRef, strokesRef, activeStrokeRef, drawingRef, captureRectRef, penSeenRef, penRef, eraserArmedRef, onCommitRef, stepRef } = h;

  // The pointer that started the current stroke, or -1. Per-attach state in a
  // closure, because the listeners below are attached once per permission.
  let activeId = -1;
  let activeType = '';                      // what that pointer is: a finger's stroke gives way to a pen (a resting hand)
  let lifted: StrokePoint | null = null;   // where the pointer really is: the stroke's end when she lifts
  let cutting = false;                     // VISUAL 2.2: the line being drawn is a cut, shown as she drags and never kept
  let lettering: { x: number; y: number } | null = null;   // VISUAL 2.3: where the press that drags out a piece of lettering landed
  // GUIDES: what lies on this Sheet for the stroke under way, the line it runs along (if any), and whether it has yet to say which way it goes
  let guide: GuideSet | null = null, rail: Line | null = null, open = false;
  const near = (): number => NEAR_PX / (captureRectRef.current?.width || 1);
  const step = (): number => (guide?.grid ? stepOf(guide.grid, guide.cell) / (sheet.offsetWidth || 1) : 0);
  const corner = <P extends { x: number; y: number }>(p: P): P => (guide ? { ...p, ...cornerAt(guide, step(), near(), p) } : p);
  const onRail = <P extends { x: number; y: number }>(p: P): P => (rail ? { ...p, ...project(p, rail) } : p);
  const twinOf = (s: Stroke): Stroke | null => (guide?.mirror ? mirrored(s) : null);
  let naming = false;   // MAPS: the line being drawn is a name's, on a map's sheet

  const normPoint = (e: PointerEvent, press: boolean | undefined): StrokePoint => {
    const rect = captureRectRef.current ?? sheet.getBoundingClientRect();
    const w = rect.width || 1;
    // Normalized by WIDTH on both axes (J8) — the same scale, so a circle
    // stays a circle. y may exceed 1.0 on a page taller than it is wide.
    const point: StrokePoint = { x: (e.clientX - rect.left) / w, y: (e.clientY - rect.top - inkOriginY(sheet, rect)) / w };
    // VISUAL 1b.1 (data D1): how hard she pressed is kept for a real pen's stroke only (`press`); a mouse or a finger has no true pressure to keep
    if (press && e.pressure > 0) point.p = Math.round(e.pressure * 1000) / 1000;
    return point;
  };

  // THE POINTER CONTRACT, decided by the INSTRUMENT and not the device
  // (ink pass §0.2). The Journal asks "is this a pen?"; the page asks "am I
  // a sketch pad?" — and if it is, the pointer draws. Pen first; mouse and
  // trackpad draw because the laptop is the primary target and a surface
  // the primary target cannot draw on is not a sketch pad. Touch draws too
  // UNLESS a pen has been seen this session, in which case the finger goes
  // back to being a scroll (and a resting palm registers as touch, so it is
  // rejected for free — J9's own accident, inherited).
  const draws = (e: PointerEvent): boolean => {
    if (e.pointerType === 'pen') { penSeenRef.current = true; return true; }
    if (e.pointerType === 'touch') return !penSeenRef.current;
    return true; // mouse, trackpad, anything else the platform reports
  };

  // J2 — "rubbing, not stamping": committed and active are separate canvases,
  // so painting destination-out onto the empty, per-frame-cleared active
  // canvas would erase nothing visible. An in-progress erase instead paints
  // straight onto the COMMITTED canvas each move (no clear — destination-out
  // only removes, so redrawing the accumulated path is idempotent); onUp's
  // full repaint reproduces the same result, and onCancel repaints from
  // strokesRef to undo any live rub-out.
  const paintActive = () => {
    const stroke = activeStrokeRef.current;
    const rect = captureRectRef.current;
    if (!stroke || !rect) return;
    // a stroke that has left the column is shown on the paper's layer as it is drawn (the column's own canvases end at its edges)
    if (outsideColumn(sheet, [stroke])) paintMargins(sheet, [...strokesRef.current, stroke]);
    const oy = inkOriginY(sheet, rect);   // measured from the text [InkStratum §8]
    const box = paintBox(sheet, rect);
    if (stroke.eraser) {
      const ctx = committedRef.current?.getContext('2d');
      if (ctx) { ctx.save(); ctx.translate(0, oy); for (const s of [stroke, twinOf(stroke)]) if (s) renderStroke(ctx, s, box.width, inkColor()); ctx.restore(); }
      return;
    }
    const canvas = activeRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, box.width, box.height);
    // A marker's `multiply` overlap (I5) is only visible against ink already
    // on the COMMITTED canvas; the live preview draws on its own transparent
    // canvas, so the crossing darkens on commit rather than mid-stroke. The
    // Journal's two-canvas split is what buys the flicker-free preview, and
    // that tradeoff is worth one frame of a marker looking slightly light.
    ctx.save(); ctx.translate(0, oy); for (const s of [stroke, twinOf(stroke)]) if (s) renderStroke(ctx, s, box.width, inkColor(), undefined, darkSheetInk(sheet)); ctx.restore();
  };
  const clearActive = () => {
    const canvas = activeRef.current;
    const rect = captureRectRef.current;
    if (!canvas || !rect) return;
    const box = paintBox(sheet, rect);
    canvas.getContext('2d')?.clearRect(0, 0, box.width, box.height);
  };

  // VISUAL 2.4 - SHAPES: the press is one end and the pointer is the other; the points are made again from the two as she drags. Nothing is smoothed and no pressure is kept.
  const reshape = (e: PointerEvent) => {
    const stroke = activeStrokeRef.current;
    if (stroke?.letter && lettering) {
      const { letter, upright } = inkToolNow();
      activeStrokeRef.current = letterStroke(stroke, newLetter(letter, lettering, corner(normPoint(e, false)), paintBox(sheet, captureRectRef.current ?? undefined).width, upright));
      return;
    }
    if (!stroke?.shape) return;
    const { kind, a } = stroke.shape;
    const at = normPoint(e, false);
    // GUIDES: a line or an arrow runs along the ruler or toward a point; with Snap on, and for every other shape, its corners stand on the grid
    const l = guide && (kind === 'line' || kind === 'arrow') && !(guide.grid && guide.snap) ? lineFor(guide, step(), near(), a, at) : null;
    const to = l ? { ...at, ...project(at, l) } : corner(at);
    const b = kind === 'circle' ? roundEnd(a, to) : kind === 'frame' ? frameEnd(a, to, screenRatio(inkToolNow().screen)) : to;
    activeStrokeRef.current = shapeStroke(stroke, { kind, a, b }, paintBox(sheet, captureRectRef.current ?? undefined).width);
  };

  // THE ERASER'S RING, placed by one code for the hover and for a stroke under way (Nick, Dec 4: it stayed where the stroke began, a stroke's moves being heard on window and stopped there). PAGE-SIZE: the
  // sheet may be PAINTED at a scale and the ring is positioned in its LAYOUT px. A stroke uses the rect and the scale of its press, as its points do, so a move only writes style.
  let ringScale = 1;
  const scaleOf = (rect: DOMRect) => (sheet.offsetWidth > 0 ? rect.width / sheet.offsetWidth : 1) || 1;
  const placeRing = (e: PointerEvent, rect: DOMRect, sc: number) => {
    if (ringRef.current) Object.assign(ringRef.current.style, { display: 'block', left: `${(e.clientX - rect.left) / sc}px`, top: `${(e.clientY - rect.top) / sc}px` });
  };
  const liftRing = () => { if (!eraserArmedRef.current && ringRef.current) ringRef.current.style.display = 'none'; };   // the pen's eraser end: its ring goes as she lifts

  const onDown = (e: PointerEvent) => {
    // VISUAL 1b.1 - A RESTING HAND: a pen arriving drops the stroke a finger had begun; a finger arriving during any stroke is the hand, and is ignored
    if (e.pointerType === 'pen' && drawingRef.current && activeType === 'touch') cancelStroke();
    if (e.pointerType === 'touch' && drawingRef.current) return;
    if (!draws(e)) return; // falls through to the page — finger scroll
    // The on-sheet ink controls (undo) are real buttons; a press on one is
    // not a stroke. Same guard the Journal carries for its own.
    if ((e.target as Element | null)?.closest?.('.ink-undo, .ink-redo')) return;
    // Keep the pointer off the editable text node entirely: no caret, no
    // selection, and — with the capture-phase intercept firing first — no OS
    // handwriting-to-text, which is the whole point of I0's hardening.
    e.stopPropagation();
    // I0 slice-2 hardening (Samsung S25 / Chrome S-Pen), ported whole. The
    // OS recognizer watches the FOCUSED editable and is largely independent
    // of touch-action and JS defaults, so for the duration of a stroke the
    // editable is made a NON-target: blurred, so there is nowhere to insert.
    // Restored on lift; the writer taps to resume typing.
    const edit = sheet.querySelector<HTMLElement>('.forward-only-editor');
    if (edit) { try { edit.blur(); } catch { /* */ } }
    // A short stroke over existing text was starting a TEXT SELECTION (which
    // yanks the writer out of drawing). Clear any live selection and forbid
    // selection on the sheet for the stroke's duration; restored on lift.
    try { window.getSelection()?.removeAllRanges(); } catch { /* */ }
    sheet.style.setProperty('user-select', 'none');
    sheet.style.setProperty('-webkit-user-select', 'none');
    captureRectRef.current = sheet.getBoundingClientRect();
    const ac = activeRef.current;
    if (ac) { const box = paintBox(sheet, captureRectRef.current); syncCanvas(ac, box.width, box.height); }
    drawingRef.current = true;
    activeId = e.pointerId;   // only THIS pointer may drive or end the stroke
    activeType = e.pointerType;
    lifted = null;
    // the toggle is the guaranteed path; the eraser tip (buttons bit 32) is a bonus; the barrel button is left unread [InkStratum §9]
    const hwErase = (e.buttons & 32) !== 0;
    guide = guidesOn(sheet); rail = null; open = false;
    const p = penRef.current;
    const stroke: Stroke = { points: [] };
    if (eraserArmedRef.current || hwErase) {
      // an eraser carries no tip, nib or ink: the geometry is the whole of it [InkStratum §10]
      stroke.eraser = true;
      cutting = false;
      lettering = null;
      naming = false;
    } else {
      stroke.tip = p.tip;
      // VISUAL 1a.2: a stroke of any size keeps the nearest nib, and her own colour goes in place of the named ink, so a client that reads only the old fields still paints it sensibly
      stroke.nib = p.size != null ? nearestNib(p.tip, p.size) : p.nib;
      if (p.hex) stroke.hex = p.hex; else stroke.ink = p.ink;
      if (p.size != null && p.size !== nibWidth(p.tip, stroke.nib)) stroke.size = p.size;
      if (p.alpha != null && p.alpha < 1) stroke.alpha = p.alpha;
      const form = inkToolNow().form;
      cutting = form === 'cut';
      lettering = null;
      naming = form === 'letter' && inkToolNow().along && !!lineLookOn(sheet);   // her line is drawn freehand, and becomes a name as she lifts (MAPS)
      if (naming) { /* plain points until then */ }
      else if (form === 'letter') {
        const { letter, upright } = inkToolNow();
        lettering = corner(normPoint(e, false));
        stroke.letter = newLetter(letter, lettering, lettering, paintBox(sheet, captureRectRef.current ?? undefined).width, upright);
      } else if (form) { const at = form === 'cut' ? normPoint(e, false) : corner(normPoint(e, false)); stroke.shape = { kind: form === 'cut' ? 'line' : form, a: at, b: at }; }
      else if (e.pointerType === 'pen' && PRESSABLE.includes(p.tip)) stroke.press = true;
    }
    stroke.points.push(normPoint(e, stroke.press));
    if (guide && !stroke.eraser && !stroke.shape && !stroke.letter) { rail = lineFor(guide, step(), near(), stroke.points[0], null); open = !rail; stroke.points[0] = onRail(stroke.points[0]); }
    if (dotRef.current) dotRef.current.style.display = 'none';   // the landing dot is out of sight for the length of a stroke: the line, or the ring, shows where she is
    if (stroke.eraser) { ringScale = scaleOf(captureRectRef.current); placeRing(e, captureRectRef.current, ringScale); }

    activeStrokeRef.current = stroke;
    // best effort only: move and release are heard on window, so a capture that fails or does not reroute can no longer lose a stroke [InkStratum §11]
    try { sheet.setPointerCapture(e.pointerId); } catch { /* best effort */ }
    e.preventDefault();
    paintActive();
  };

  const onMove = (e: PointerEvent) => {
    if (!drawingRef.current || e.pointerId !== activeId) return;
    e.preventDefault();
    e.stopPropagation();
    if (activeStrokeRef.current?.shape || activeStrokeRef.current?.letter) { reshape(e); paintActive(); return; }
    const stroke = activeStrokeRef.current;
    if (stroke) {
      if (stroke.eraser && captureRectRef.current) placeRing(e, captureRectRef.current, ringScale);
      const raw = normPoint(e, stroke.press), last = stroke.points[stroke.points.length - 1];
      // pressure is calmed too, so a nervous sensor does not bead the line
      if (raw.p != null && last.p != null) raw.p = Math.round((last.p + (raw.p - last.p) * 0.5) * 1000) / 1000;
      lifted = raw;
      // an eraser rubs exactly where it is put; ink is calmed
      const far = Math.hypot(raw.x - last.x, raw.y - last.y) * (captureRectRef.current?.width || 1);
      const k = stroke.eraser ? 1 : Math.min(1, Math.max(SMOOTH_MIN, far / SMOOTH_PX));
      stroke.points.push(onRail(k >= 1 ? raw : { ...raw, x: last.x + (raw.x - last.x) * k, y: last.y + (raw.y - last.y) * k }));
      // GUIDES: once it has gone far enough to say which way, it may take a line, and what it has drawn goes onto it
      const first = stroke.points[0], now = stroke.points[stroke.points.length - 1];
      if (open && guide && Math.hypot(now.x - first.x, now.y - first.y) >= near()) { open = false; rail = lineFor(guide, step(), near(), first, now); if (rail) stroke.points = stroke.points.map(onRail); }
    }
    paintActive();
  };

  const restoreSheet = () => {
    sheet.style.removeProperty('user-select');
    sheet.style.removeProperty('-webkit-user-select');
  };

  const onUp = (e: PointerEvent) => {
    if (!drawingRef.current || e.pointerId !== activeId) return;
    e.preventDefault();
    e.stopPropagation();
    drawingRef.current = false;
    activeId = -1;
    restoreSheet();
    liftRing();
    reshape(e);
    const stroke = activeStrokeRef.current;
    activeStrokeRef.current = null;
    try { sheet.releasePointerCapture(e.pointerId); } catch { /* */ }
    const ends = stroke?.shape ?? stroke?.letter;
    let tapped = !!ends && Math.hypot(ends.b.x - ends.a.x, ends.b.y - ends.a.y) * (captureRectRef.current?.width || 1) < SHAPE_MIN_PX;
    // the smoothed line lags a little: it is carried to where she lifted
    const tail = stroke?.points[stroke.points.length - 1];
    if (stroke && tail && lifted && Math.hypot(lifted.x - tail.x, lifted.y - tail.y) * (captureRectRef.current?.width || 1) > 0.5) stroke.points.push(onRail(lifted));
    lifted = null;
    if (stroke?.press) stroke.points = thinStraight(stroke.points, captureRectRef.current?.width ?? 0);
    if (naming && stroke) {
      // a name along a line (MAPS): the line becomes lettering, in the map's capitals; a tap or a scrap of a line names nothing
      const long = stroke.points.reduce((sum, p, i) => (i ? sum + Math.hypot(p.x - stroke.points[i - 1].x, p.y - stroke.points[i - 1].y) : 0), 0) * (captureRectRef.current?.width || 1);
      if (long < NAME_MIN_PX) tapped = true;
      else { stroke.letter = alongLetter(stroke.points, paintBox(sheet, captureRectRef.current ?? undefined).width); stroke.along = 'look'; }
    }
    naming = false;
    const cut = cutting && ends ? ends : null;
    lettering = null;
    cutting = false;
    const before = strokesRef.current;
    // MIRROR: what she draws on one side is drawn on the other too, a stroke of its own and the same step
    const twin = stroke && !cut ? twinOf(stroke) : null;
    const next = cut ? cutFrames(before, cut.a, cut.b, GUTTER_PX[inkToolNow().gutter] / (paintBox(sheet).width || 1)) : stroke ? [...before, stroke, ...(twin ? [twin] : [])] : before;
    if (stroke && stroke.points.length > 0 && !tapped && next !== before) {
      strokesRef.current = next;
      paintCommitted(committedRef.current, sheet, next); // paint now — no 1-frame gap
      clearActive();
      stepRef.current(before, next);   // a step: the array as it stood
      onCommitRef.current(next);
      if (stroke.letter) askWords(next.length - 1);
    } else {
      clearActive();
      if (tapped) paintMargins(sheet, strokesRef.current);
    }
  };

  const cancelStroke = () => {
    if (!drawingRef.current) return;
    drawingRef.current = false;
    restoreSheet();
    liftRing();
    const wasErasing = activeStrokeRef.current?.eraser;
    activeStrokeRef.current = null;
    try { if (activeId !== -1) sheet.releasePointerCapture(activeId); } catch { /* */ }
    activeId = -1;
    clearActive();
    // J2 — a cancelled erase already rubbed pixels straight onto the
    // committed canvas with no matching entry in strokesRef; repaint from
    // the authoritative array to undo the stray in-progress rub-out.
    if (wasErasing) paintCommitted(committedRef.current, sheet, strokesRef.current);
    else paintMargins(sheet, strokesRef.current);   // the abandoned stroke leaves the margins too
  };
  const onCancel = (e: PointerEvent) => {
    if (e.pointerId !== activeId) return;
    cancelStroke();
  };
  // A window that loses focus mid-stroke will never deliver the release.
  // Cancel rather than leave a stroke open that the next press would extend.
  const onBlur = () => cancelStroke();

  // J2 — ring preview: a quiet ERASER_WIDTH-diameter ring follows the pointer
  // while the eraser is armed, so aim is possible before touching down.
  // Render-only: bubble-phase, PASSIVE, never intercepts input or changes
  // capture behaviour; positioned imperatively (not React state) so a
  // pointermove never costs a render.
  const placeDot = (e: PointerEvent) => {
    // VISUAL 1b.1 - THE DOT: where the stroke will land, the pen's own width and colour; for a pen or a mouse (a finger has no hover), never with the eraser in hand (its ring says that)
    const dot = dotRef.current;
    if (!dot) return;
    if (eraserArmedRef.current || e.pointerType === 'touch') { dot.style.display = 'none'; return; }
    const rect = sheet.getBoundingClientRect(), box = paintBox(sheet, rect), p = penRef.current;
    const sc = sheet.offsetWidth > 0 ? rect.width / sheet.offsetWidth : 1;
    const size = Math.max(3, (p.size ?? nibWidth(p.tip, p.nib)) / (box.scale || 1));
    dot.style.display = 'block';
    dot.style.width = `${size}px`;
    dot.style.height = `${size}px`;
    dot.style.background = strokeColor({ points: [], ink: p.ink, hex: p.hex }, inkColor(), darkSheetInk(sheet));
    dot.style.left = `${(e.clientX - rect.left) / (sc || 1)}px`;
    dot.style.top = `${(e.clientY - rect.top) / (sc || 1)}px`;
  };
  const onHover = (e: PointerEvent) => {
    // a pen seen hovering is a pen in the room: the finger's stroke under way was her hand
    if (e.pointerType === 'pen') { penSeenRef.current = true; if (drawingRef.current && activeType === 'touch') cancelStroke(); }
    placeDot(e);
    const ring = ringRef.current;
    if (!ring) return;
    if (!eraserArmedRef.current) { ring.style.display = 'none'; return; }
    const rect = sheet.getBoundingClientRect();
    placeRing(e, rect, scaleOf(rect));
  };
  const onLeave = () => { const ring = ringRef.current; if (ring) ring.style.display = 'none'; if (dotRef.current) dotRef.current.style.display = 'none'; };

  // ITEM 126 — WHERE EACH LISTENER LIVES, AND WHY THAT MOVED.
  // The PRESS stays on the sheet: whether a stroke begins is a question about
  // the paper. The MOVE, RELEASE and CANCEL are heard on WINDOW, because a
  // stroke is not over until the writer lets go, and they may let go anywhere.
  // Before this, all four lived on the sheet and relied on pointer capture to
  // reroute a release that landed outside it. MEASURED: a trusted MOUSE stroke
  // ending past the paper's edge got capture, lost it, never delivered its
  // release to the sheet — and the stroke was SILENTLY DISCARDED. That is the
  // laptop, the primary target. Item 121's own mouse leg passed only because
  // it happened to release inside the sheet. Every handler below is guarded by
  // the pointer id, so only the pointer that started a stroke can extend or end
  // it — which a window listener would otherwise not guarantee.
  const opts = { passive: false, capture: true } as const;
  sheet.addEventListener('pointerdown', onDown, opts);
  // A FINGER THAT DRAWS DOES NOT ALSO SCROLL (the tablet walk, Dec 25): below her words a finger's stroke was taken for a scroll and cancelled, so nothing stayed. touch-action is read before anyone knows
  // who is touching; the touchstart comes after the pointerdown that began the stroke, and holds it. A link or a button under the finger keeps its tap, and a finger after a pen still scrolls
  const holdDraw = (e: TouchEvent) => { if (drawingRef.current && e.cancelable && !(e.target as Element).closest('button, a, input, [role="button"]')) e.preventDefault(); };
  sheet.addEventListener('touchstart', holdDraw, { passive: false });
  // INK REACHES THE PAPER'S EDGE (Nov 30): a press in the paper's margins is outside the sheet, so it is heard on the paper
  const paper = paperOf(sheet);
  const onPaperDown = (e: PointerEvent) => { if (inMargin(sheet, e)) onDown(e); };
  const onPaperHover = (e: PointerEvent) => { if (inMargin(sheet, e)) onHover(e); };
  paper?.addEventListener('pointerdown', onPaperDown, opts);
  paper?.addEventListener('touchstart', holdDraw, { passive: false });
  window.addEventListener('pointermove', onMove, opts);
  window.addEventListener('pointerup', onUp, opts);
  window.addEventListener('pointercancel', onCancel, opts);
  window.addEventListener('blur', onBlur);
  const hoverOpts = { passive: true } as const;
  sheet.addEventListener('pointermove', onHover, hoverOpts);
  sheet.addEventListener('pointerleave', onLeave, hoverOpts);
  paper?.addEventListener('pointermove', onPaperHover, hoverOpts);
  paper?.addEventListener('pointerleave', onLeave, hoverOpts);
  return () => {
    paper?.removeEventListener('pointermove', onPaperHover);
    paper?.removeEventListener('pointerleave', onLeave);
    onLeave();
    sheet.removeEventListener('pointerdown', onDown, opts);
    sheet.removeEventListener('touchstart', holdDraw);
    paper?.removeEventListener('touchstart', holdDraw);
    paper?.removeEventListener('pointerdown', onPaperDown, opts);
    window.removeEventListener('pointermove', onMove, opts);
    window.removeEventListener('pointerup', onUp, opts);
    window.removeEventListener('pointercancel', onCancel, opts);
    window.removeEventListener('blur', onBlur);
    sheet.removeEventListener('pointermove', onHover);
    sheet.removeEventListener('pointerleave', onLeave);
    // Leaving INK mid-stroke must not leave the sheet unselectable.
    drawingRef.current = false;
    activeStrokeRef.current = null;
    sheet.style.removeProperty('user-select');
    sheet.style.removeProperty('-webkit-user-select');
  };
}
