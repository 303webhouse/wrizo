import { lazy, Suspense, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { splitGeometry } from './SplitHost';
import { markSplit, restingPage } from './restingPage';
import { dragSplit, setSplitWidth, useSplitWidth } from './splitStore';
import { circleOpen } from '../../circle/gate';

const CircleSide = lazy(() => import('../../circle/CircleSide').then((m) => ({ default: m.CircleSide })));   // her readers (Fable, Dec 30): the builders' own until its server is there

// WORKSHOP'S RIGHT SIDE (Nick, Nov 30, 2:15 pm; claude/nov30-review-plan.md sections 1.1 and 14): her Page on the left, the readers' interface on the right.
// Until Read's joins are built the right side is a plain "Readers open here soon" panel (WEAVE designs the real one). Its X closes this side only: she stays in
// Workshop, where the Back menu's Feedback is hers again, and pressing the Workshop tab opens the side once more. It stands where the split's side stands, at the
// split's own kept width, with the split's rules: the page moves by a shift only (never its size or its top), both menus are off while it is up, and closing it
// gives the page back exactly. Nothing is read from or written to the page, and nothing new is saved (the width is the split's own preference).

const SIDE_GAP = 16;   // SplitHost's own measures, so the two sides stand in the same place
const PAGE_GAP = 5;
const EDGE = 16;
const STEP = 16;
const PAPER = '.mode-page, .script-sheet';

interface Geo { left: number; top: number; height: number; width: number; min: number; max: number; roomLeft: number; roomW: number }

export function WorkshopSide({ onClose, entryId, title = '', text = '' }: { onClose: () => void; entryId: string; title?: string; text?: string }) {
  const { t } = useDeskLexicon();
  const frac = useSplitWidth();
  const [geo, setGeo] = useState<Geo | null>(null);
  const shiftRef = useRef(0);
  const dragging = useRef(false);

  useLayoutEffect(() => {
    const measure = () => {
      const stage = document.querySelector<HTMLElement>('.desk-frame-stage');
      const strip = document.querySelector<HTMLElement>('.desk-frame-strip');
      const paper = stage?.querySelector<HTMLElement>(PAPER);
      if (!stage || !strip || !paper) return;
      const sr = stage.getBoundingClientRect();
      const pr = paper.getBoundingClientRect();
      const railRight = strip.getBoundingClientRect().right;
      const winW = window.innerWidth;
      const her = restingPage(stage, { winW, left: pr.left - shiftRef.current, width: pr.width, span: pr.width });   // the shift is only ever a translate, so it is subtracted exactly; and what she lends an open list is not read in
      const g = splitGeometry(railRight, winW, frac, her.width);
      const target = (railRight + SIDE_GAP + g.assetLeft - PAGE_GAP) / 2;
      const shift = Math.round((target - (her.left + her.width / 2)) * 100) / 100;
      shiftRef.current = shift;
      stage.style.setProperty('--wz-split-shift', `${shift}px`);
      markSplit(stage);
      setGeo({ left: g.assetLeft, top: sr.top, height: sr.height, width: winW - EDGE - g.assetLeft, min: g.min, max: g.max, roomLeft: railRight, roomW: Math.max(1, winW - railRight) });
    };
    measure();
    const stage = document.querySelector<HTMLElement>('.desk-frame-stage');
    const ro = stage ? new ResizeObserver(measure) : null;
    if (stage && ro) ro.observe(stage);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      stage?.removeAttribute('data-split');
      stage?.style.removeProperty('--wz-split-shift');
      shiftRef.current = 0;
    };
  }, [frac]);

  const fracAt = (clientX: number): number => (geo ? (clientX - geo.roomLeft) / geo.roomW : frac);
  const clampLeft = (left: number): number => (geo ? (geo.max < geo.min ? geo.min : Math.min(geo.max, Math.max(geo.min, left))) : left);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => { if (dragging.current && geo) dragSplit(fracAt(clampLeft(e.clientX))); };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    e.currentTarget.releasePointerCapture?.(e.pointerId);
    if (geo) setSplitWidth(fracAt(clampLeft(e.clientX)));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!geo || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    setSplitWidth(fracAt(clampLeft(geo.left + (e.key === 'ArrowLeft' ? -STEP : STEP))));
  };

  if (!geo) return null;
  return createPortal(
    // a key pressed in this side is not the page's and not the menus' (the split's own rule); Escape closes the side
    <aside className="wz-split-asset wz-workshop-side" data-workshop-side="" aria-label={t('modeWorkshop')}
      style={{ left: `${geo.left}px`, top: `${geo.top}px`, height: `${geo.height}px`, width: `${geo.width}px` }}
      onKeyDown={(e) => { e.nativeEvent.stopPropagation(); if (e.key === 'Escape') { e.preventDefault(); onClose(); } }}>
      <div className="wz-split-grip" role="separator" aria-orientation="vertical" aria-label={t('reorgSplitGrip')} tabIndex={0}
        aria-valuemin={Math.round(geo.min)} aria-valuemax={Math.round(Math.max(geo.min, geo.max))} aria-valuenow={Math.round(geo.left)}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onKeyDown={onKeyDown} />
      {circleOpen() ? <Suspense fallback={null}><CircleSide entryId={entryId} title={title} text={text} onClose={onClose} /></Suspense> : (
      <div className="wz-split-reader">
        <div className="wz-split-head">
          <span className="wz-link-dock-kind">{t('modeWorkshop')}</span>
          <button type="button" className="wz-link-dock-close wz-workshop-x" data-workshop-close="" aria-label={t('reorgSplitClose')} title={t('reorgSplitClose')} onClick={onClose}>×</button>
        </div>
        <p className="wz-workshop-soon" data-workshop-soon="">{t('workshopSoon')}</p>
      </div>
      )}
    </aside>,
    document.body,
  );
}
