import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { planName } from '../../components/PlanFlag';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { useDeskLexicon } from '../../store/deskLexicon';
import { namedKindOf } from '../../store/boardKind';
import { flushNow, getJournalEntry, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { keepLook, restoreTripPage, startBoardTrip, startTagTrip, takeTripBack, type SplitLook } from './fullTrip';
import { openScriptPlace, restOpenScript } from '../search/openScript';
import { plainLines } from '../../store/entryText';
import { liveBoxes } from '../../store/boxTombstones';
import { recordCopy } from '../../store/voiceWall';
import { clampFrac, closeSplit, dragSplit, openSplit, setSplitWidth, useSplit, useSplitWidth, type SplitRef } from './splitStore';
import { later } from '../../components/later';
import { leaveForWorld } from '../world/worldTrip';
import { characterPath, goingIn, takeBeside, waitBeside, whoOf } from '../character/door';
import { faceKind } from '../CardFields';
import { useIconTip } from '../../components/iconTip';

// a Board beside her Page comes when she asks for one (components/later.tsx)
const SplitBoard = later(4, () => import('./SplitBoard').then((m) => m.SplitBoard));

// the whole World beside her Page (PRESETS-B; the World room brief, 3a): the room's table, fetched only when it is asked for
const WorldBeside = lazy(() => import('../world/WorldRoom').then((m) => ({ default: m.WorldBeside })));
const worldOfRef = (ref: SplitRef): string | null => (ref.entryId.startsWith('world:') ? ref.entryId.slice(6) : null);
// one person in a column (VISUAL-B; reorg/character/, the Character screen's brief, "Split Screen"): fetched when it is asked for
const CharacterBeside = lazy(() => import('../character/CharacterRoom').then((m) => ({ default: m.CharacterBeside })));

// A MAP BESIDE HER PAGE KEEPS BUILD 129's WIDTH (Fable, Dec 30; N4): the wider half of a small laptop drew the old Map just past half size, where a long place name broke in two. When
// the new Map takes the old one's place its names never break, and the wider half can come back then. The whole World counts as a Map, so her Page stays put as its tabs change.
// THE SPLIT SCREEN (the reorg, phase 4.2, behind ?reorg=1 in Machina). An asset opens on the RIGHT at half the room right of the rail, with a grip between the
// two sides. THE PAGE MOVES - Nick's one exception to "the page never moves" (Nov 10) - and only by a shift: its size and its top never change, it sits in the
// middle of its own side (Cursor 112), and closing the split takes the shift away, so the page is exactly where it was. Both menus are off in a split (Nick,
// Nov 14): they are hidden, not closed, so they come back as she left them (Cursor 116). The Typewriter is not offered in a split (splitBlocked).
// Nothing here is written to a page or an asset: the asset is read-only beside the page (it is a reader, as the dock is); only the grip's width is kept.

const SIDE_GAP = 16;    // the page's side starts this far right of the rail (Cursor 112)
const PAGE_GAP = 5;     // and ends this far short of the asset's side
const EDGE = 16;        // the asset's side stops this far short of the window's right edge
// AT A MIDDLE SIZE THE ASSET MAY LIE OVER HER PAGE'S EMPTY RIGHT MARGIN, as the menus do (Fable, Dec 27: it could be no wider than what the whole sheet left, 418 at
// 1366 and 341 at 1180). The divider goes as far as her words: with PAGE_GAP this air keeps the grip (9 px left of the asset) off the last letter.
const MIDDLE_W = 1600;
const WORDS_AIR = 5;
const ASSET_MIN = 336;  // never narrower than one Block and its margins (Cursor 114)
const STEP = 16;        // an arrow key moves the grip this far

interface Geo { left: number; top: number; height: number; width: number; min: number; max: number; roomLeft: number; roomW: number }

const PAPER = '.mode-page, .script-sheet';

/** Where the asset's side stands for a width fraction, and how far the page must be shifted to sit in the middle of its own side. Pure arithmetic over measured numbers.
 *  `span` is how much of the page, from its left edge, stays in sight: the whole of it, or less where the asset may lie over its empty margin. */
export function splitGeometry(railRight: number, winW: number, frac: number, pageW: number, span = pageW): { assetLeft: number; min: number; max: number } {
  const roomW = Math.max(1, winW - railRight);
  const min = railRight + SIDE_GAP + span + PAGE_GAP;        // the page's side is never narrower than what of the page stays in sight
  const max = winW - EDGE - ASSET_MIN;                         // the asset's side is never narrower than ASSET_MIN
  const want = railRight + roomW * clampFrac(frac);
  const assetLeft = max < min ? min : Math.min(max, Math.max(min, want));
  return { assetLeft, min, max };
}

export function SplitHost({ pageId }: { pageId: string }) {
  const ref = useSplit(pageId);
  // leaving the page (or the app's surface) ends the split: the next page opens alone (Cursor 118)
  useEffect(() => () => closeSplit(), [pageId]);
  // back from where a person's column beside this Page led her (reorg/character/door.ts): it stands there again
  useEffect(() => { const who = takeBeside(pageId); if (who) openSplit(pageId, { entryId: who }); }, [pageId]);
  // BACK FROM A BOARD'S FULL SCREEN (§3b item 3, ./fullTrip.ts): the page she left takes the trip back - the split opens again on the same Board and
  // her scroll and caret are put back. Any other arrival at a page ends the trip.
  useEffect(() => {
    const trip = takeTripBack(pageId);
    if (!trip) return;
    if (trip.look) keepLook(trip.boardId, trip.look);
    if (trip.beside !== false) openSplit(pageId, { entryId: trip.boardId });
    const place = trip.script;
    if (!place) return restoreTripPage(trip.wb);
    // a screenplay puts her back itself, once it has said it is open (after this, its child's, effect)
    const timer = window.setTimeout(() => restOpenScript(pageId, place), 60);
    return () => window.clearTimeout(timer);
  }, [pageId]);
  return ref ? <SplitOpen pageId={pageId} asset={ref} /> : null;
}

function SplitOpen({ pageId, asset }: { pageId: string; asset: SplitRef }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const frac = useSplitWidth();
  const [geo, setGeo] = useState<Geo | null>(null);
  // FULL SCREEN (§3b item 3; Fable, Nov 21 11:45 am): a Block or a Doc fills the window over the faded page and split, which stay mounted and still;
  // Esc or Back gives the split back as it was. A Board opens its own screen instead (the trip, ./fullTrip.ts). Kept in memory only.
  const [full, setFull] = useState(false);
  const fullBtn = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { setFull(false); }, [asset.entryId, asset.boxId]);
  const besideEntry = getJournalEntry(asset.entryId);
  const mapBeside = !!worldOfRef(asset) || (!!besideEntry && namedKindOf(besideEntry) === 'map');
  const onFull = (btn: HTMLButtonElement) => {
    fullBtn.current = btn;
    const world = worldOfRef(asset);
    if (world) {   // the World's Full Screen is the room itself; its way back stands it beside her Page again
      leaveForWorld(pageId, world, true);
      flushNow();
      navigate(`/world/${world}`);
      return;
    }
    const person = whoOf(asset.entryId);
    if (person) {   // their Full Screen is their own screen; its way back stands them beside her Page again
      const page = getJournalEntry(pageId);
      waitBeside(pageId, asset.entryId);
      flushNow();
      goingIn(page ? routeForEntry(page) : `/page/${pageId}`);
      navigate(characterPath(person.board, person.card));
      return;
    }
    const e = getJournalEntry(asset.entryId);
    if (e && e.pageType === 'board' && !asset.boxId) {
      startBoardTrip(pageId, e.id, openScriptPlace(pageId));
      flushNow();
      navigate(routeForEntry(e));
      return;
    }
    setFull(true);
  };
  // a chip on a Card of the Board beside her is a door to that tag's view; the view's Back (or any road back to this page) brings all of this back (./fullTrip.ts)
  const onTag = (tag: string, look: SplitLook) => {
    startTagTrip(pageId, asset.entryId, openScriptPlace(pageId), look);
    flushNow();
    navigate(`/tags/${encodeURIComponent(tag)}`, { state: { fromId: pageId } });
  };
  const closeFull = () => { setFull(false); window.setTimeout(() => fullBtn.current?.focus(), 0); };
  const shiftRef = useRef(0);
  const rest = useRef<{ winW: number; left: number; width: number; span: number } | null>(null);   // her Page as it stands with no list of the rail open
  const dragging = useRef(false);

  const measure = () => {
    const stage = document.querySelector<HTMLElement>('.desk-frame-stage');
    const strip = document.querySelector<HTMLElement>('.desk-frame-strip');
    const paper = stage?.querySelector<HTMLElement>(PAPER);
    if (!stage || !strip || !paper) return;
    const sr = stage.getBoundingClientRect();
    const pr = paper.getBoundingClientRect();
    const railRight = strip.getBoundingClientRect().right;
    const winW = window.innerWidth;
    // her words' column ends one right margin short of the paper's edge (the margin is painted at the paper's own scale)
    const k = paper.offsetWidth ? pr.width / paper.offsetWidth : 1;
    // the paper's size and place WITHOUT the shift this host has applied: the shift is only ever a translate, so it is subtracted exactly. And without what her Page lends an open list of the rail (components/DeskFrame.tsx): while one stands
    // open, what is beside her Page keeps to where the Page was before it
    const lent = stage.hasAttribute('data-split-lent') && rest.current?.winW === winW ? rest.current : null;
    const her = lent ?? { winW, left: pr.left - shiftRef.current, width: pr.width, span: winW <= MIDDLE_W && !mapBeside ? pr.width - (parseFloat(getComputedStyle(paper).paddingRight) || 0) * k + WORDS_AIR : pr.width };
    rest.current = her;
    const g = splitGeometry(railRight, winW, frac, her.width, her.span);
    const sideLeft = railRight + SIDE_GAP;
    const sideRight = g.assetLeft - PAGE_GAP;
    const target = Math.max((sideLeft + sideRight) / 2, sideLeft + her.width / 2);   // over her margin: the page stays clear of the rail
    const shift = Math.round((target - (her.left + her.width / 2)) * 100) / 100;
    shiftRef.current = shift;
    stage.style.setProperty('--wz-split-shift', `${shift}px`);
    // where the asset lies over her margin, what stands under her Page (the count, the Run) ends before it
    const over = Math.ceil(her.left + shift + her.width + PAGE_GAP - g.assetLeft);
    stage.toggleAttribute('data-split-over', over > 0);
    if (over > 0) stage.style.setProperty('--wz-split-over', `${over}px`); else stage.style.removeProperty('--wz-split-over');
    stage.setAttribute('data-split', 'true');
    document.documentElement.setAttribute('data-wz-split', 'true');   // for what stands outside the stage (the corner mark): no rule may look for this with :has()
    setGeo({ left: g.assetLeft, top: sr.top, height: sr.height, width: winW - EDGE - g.assetLeft, min: g.min, max: g.max, roomLeft: railRight, roomW: Math.max(1, winW - railRight) });
  };

  useLayoutEffect(() => {
    measure();
    const stage = document.querySelector<HTMLElement>('.desk-frame-stage');
    const ro = stage ? new ResizeObserver(() => measure()) : null;
    if (stage && ro) ro.observe(stage);
    window.addEventListener('resize', measure);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', measure);
      // closing the split gives the page back exactly: the shift and the mark go, nothing else was ever touched
      stage?.removeAttribute('data-split');
      document.documentElement.removeAttribute('data-wz-split');
      stage?.style.removeProperty('--wz-split-shift');
      stage?.removeAttribute('data-split-over');
      stage?.style.removeProperty('--wz-split-over');
      shiftRef.current = 0;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frac, mapBeside]);

  const fracAt = (clientX: number): number => (geo ? (clientX - geo.roomLeft) / geo.roomW : frac);
  const clampLeft = (left: number): number => (geo ? (geo.max < geo.min ? geo.min : Math.min(geo.max, Math.max(geo.min, left))) : left);
  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragging.current = true;
    (e.currentTarget as HTMLDivElement).setPointerCapture?.(e.pointerId);
    e.preventDefault();
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current || !geo) return;
    dragSplit(fracAt(clampLeft(e.clientX)));
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging.current) return;
    dragging.current = false;
    (e.currentTarget as HTMLDivElement).releasePointerCapture?.(e.pointerId);
    if (geo) setSplitWidth(fracAt(clampLeft(e.clientX)));
  };
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (!geo || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
    e.preventDefault();
    setSplitWidth(fracAt(clampLeft(geo.left + (e.key === 'ArrowLeft' ? -STEP : STEP))));
  };

  if (!geo) return null;
  return (<>{createPortal(
    // a key pressed in the split's side is not the page's and not the menus': the Tutor's own document-level key rule would close its (hidden) drawer on the grip's arrow keys, and the menus must come back as she left them
    <aside className="wz-split-asset" onKeyDown={(e) => e.nativeEvent.stopPropagation()} data-split-asset={asset.entryId} {...(asset.boxId ? { 'data-split-box': asset.boxId } : {})}
      style={{ left: `${geo.left}px`, top: `${geo.top}px`, height: `${geo.height}px`, width: `${geo.width}px` }} aria-label={t('reorgSplitLabel')}>
      <div className="wz-split-grip" role="separator" aria-orientation="vertical" aria-label={t('reorgSplitGrip')} tabIndex={0}
        aria-valuemin={Math.round(geo.min)} aria-valuemax={Math.round(Math.max(geo.min, geo.max))} aria-valuenow={Math.round(geo.left)}
        onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onKeyDown={onKeyDown} />
      <SplitReader pageId={pageId} asset={asset} onFull={onFull} onTag={onTag} />
    </aside>,
    document.body,
  )}{full && <SplitFull asset={asset} onClose={closeFull} />}</>);
}

// FULL SCREEN for a Block or a Doc: the asset over the whole window, the page and the split faded behind it (a shade, not a move: nothing under it
// changes size or place, and nothing unmounts). Its keys stop at its own edge, as the split's do; Esc closes it first, never the split.
function SplitFull({ asset, onClose }: { asset: SplitRef; onClose: () => void }) {
  const { t } = useDeskLexicon();
  const v = useAssetView(asset);
  const backRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => { backRef.current?.focus(); }, []);
  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    e.nativeEvent.stopPropagation();
    if (e.key === 'Escape') { e.preventDefault(); onClose(); }
  };
  return createPortal(
    <div className="wz-split-full" data-split-fullscreen={asset.entryId} role="dialog" aria-modal="true" aria-label={v.title} onKeyDown={onKeyDown}>
      <div className="wz-split-full-shade" data-split-full-shade="" aria-hidden="true" onClick={onClose} />
      <div className="wz-split-full-panel wz-split-reader" data-talk-card={v.talk ? '' : undefined} onCopy={() => { const sel = String(document.getSelection() || ''); if (sel) recordCopy(sel); }}>
        <div className="wz-split-head">
          <span className="wz-link-dock-kind">{v.kind}</span>
          <button type="button" ref={backRef} className="wz-link-dock-close" data-split-full-back="" onClick={onClose}>{t('reorgFullBack')}</button>
        </div>
        <div className="wz-link-dock-title">{v.title}</div>
        <div className="wz-link-dock-text">{v.lines.map((l, i) => <p key={i}>{l}</p>)}</div>
      </div>
    </div>,
    document.body,
  );
}

// what the reader draws for an asset: its kind, its title and its lines (a Board draws its canvas instead)
function useAssetView(asset: SplitRef): { e: ReturnType<typeof getJournalEntry>; isBoard: boolean; kind: string; title: string; lines: string[]; talk: boolean } {
  const { t } = useDeskLexicon();
  const snap = useSyncExternalStore(subscribe, () => {
    const e = getJournalEntry(asset.entryId);
    return e ? e.updatedAt + '|' + liveBoxes(e.boxes).length : '';
  });
  void snap;
  const e = getJournalEntry(asset.entryId);
  const isBoard = !!e && e.pageType === 'board' && !asset.boxId;
  let title = t('linkDockGone');
  let kind = t('linksKindPage');
  let lines: string[] = [];
  let talk = false;   // a saved talk's Card
  if (e) {
    if (asset.boxId) {
      const b = liveBoxes(e.boxes).find((x) => x.id === asset.boxId);
      kind = t('linksKindCard');
      talk = !!b?.talk;
      if (b && b.kind === 'text') { lines = plainLines(b.text ?? ''); title = lines[0] ?? t('linkDockGone'); lines = lines.length > 1 ? lines.slice(1) : []; }
    } else if (isBoard) {
      kind = t('linksKindBoard');
      title = plainLines(e.text ?? '')[0] || planName(e, t('cascadePlanOwnSuffix')) || t('reorgUntitledBoard');
    } else {
      lines = plainLines(e.text ?? '');
      title = lines[0] ?? t('linkDockGone');
      lines = lines.length > 1 ? lines.slice(1) : [];
    }
  }
  return { e, isBoard, kind, title, lines, talk };
}

/** Full Screen's corners and Close's cross, drawn as the Board's view icons are (components/ShowAs.tsx). */
function ActIcon({ d }: { d: string }) {
  return <svg viewBox="0 0 18 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={d} /></svg>;
}

// the asset, read-only: a Block (one card's words), a Doc (its text) or a Board (on its own canvas, with its views, pans and zooms: ./SplitBoard.tsx, §3b item 2a;
// it was its cards as a list, in the board's own order, until Nov 21). Full Screen stands beside Close for every asset (§3b item 3).
function SplitReader({ pageId, asset, onFull, onTag }: { pageId: string; asset: SplitRef; onFull: (btn: HTMLButtonElement) => void; onTag: (tag: string, look: SplitLook) => void }) {
  const { t } = useDeskLexicon();
  const { e, isBoard, kind, title, lines, talk } = useAssetView(asset);
  const tip = useIconTip();
  const world = worldOfRef(asset), person = whoOf(asset.entryId);
  if (person) {
    // the column's word is the Card's kind: the same screen stands a House and a Place
    const boxes = liveBoxes(getJournalEntry(person.board)?.boxes ?? []), card = boxes.find((b) => b.id === person.card), is = card ? faceKind(boxes, card) : null;
    return (
      <div className="wz-split-reader wz-split-who">
        <div className="wz-split-head">
          <span className="wz-link-dock-kind">{t(is === 'house' ? 'peopleKindHouse' : is === 'place' ? 'placeKind' : 'peopleKindPerson')}</span>
          <span className="wz-split-head-acts">
            <button type="button" className="wz-split-act" data-split-full="" {...tip.names(t('reorgSplitFull'))} onClick={(ev) => { tip.hide(); onFull(ev.currentTarget); }}><ActIcon d="M3.5 7V3.5H7M11 3.5h3.5V7M14.5 11v3.5H11M7 14.5H3.5V11" /></button>
            <button type="button" className="wz-split-act" data-split-close="" {...tip.names(t('reorgSplitClose'))} onClick={() => { tip.hide(); closeSplit(); }}><ActIcon d="M4.5 4.5l9 9M13.5 4.5l-9 9" /></button>
          </span>
          {tip.node}
        </div>
        <Suspense fallback={null}><CharacterBeside boardId={person.board} cardId={person.card} pageId={pageId} /></Suspense>
      </div>
    );
  }
  if (world) {
    return (
      <div className="wz-split-reader wz-split-world">
        <div className="wz-split-head">
          <span className="wz-link-dock-kind">{t('worldRoom')}</span>
          <span className="wz-split-head-acts">
            <button type="button" className="wz-split-act" data-split-full="" {...tip.names(t('reorgSplitFull'))} onClick={(ev) => { tip.hide(); onFull(ev.currentTarget); }}><ActIcon d="M3.5 7V3.5H7M11 3.5h3.5V7M14.5 11v3.5H11M7 14.5H3.5V11" /></button>
            <button type="button" className="wz-split-act" data-split-close="" {...tip.names(t('reorgSplitClose'))} onClick={() => { tip.hide(); closeSplit(); }}><ActIcon d="M4.5 4.5l9 9M13.5 4.5l-9 9" /></button>
          </span>
          {tip.node}
        </div>
        <Suspense fallback={null}><WorldBeside drawerId={world} /></Suspense>
      </div>
    );
  }
  return (
    // text copied from the reader is the writer's own, so it passes the Voice Wall when pasted (the dock's own rule)
    <div className="wz-split-reader" data-talk-card={talk ? '' : undefined} onCopy={() => { const sel = String(document.getSelection() || ''); if (sel) recordCopy(sel); }}>
      <div className="wz-split-head">
        <span className="wz-link-dock-kind">{kind}</span>
        <span className="wz-split-head-acts">
          <button type="button" className="wz-split-act" data-split-full="" disabled={!e} {...tip.names(t('reorgSplitFull'))} onClick={(ev) => { tip.hide(); onFull(ev.currentTarget); }}><ActIcon d="M3.5 7V3.5H7M11 3.5h3.5V7M14.5 11v3.5H11M7 14.5H3.5V11" /></button>
          <button type="button" className="wz-split-act" data-split-close="" {...tip.names(t('reorgSplitClose'))} onClick={() => { tip.hide(); closeSplit(); }}><ActIcon d="M4.5 4.5l9 9M13.5 4.5l-9 9" /></button>
        </span>
        {tip.node}
      </div>
      <div className="wz-link-dock-title">{title}</div>
      {isBoard && e
        // keyed by the asset: another Board, or the split opened again, starts at home (Open, scale 1, the pan home): nothing of the view is kept
        ? <SplitBoard key={asset.entryId} entry={e} onTag={onTag} />
        : <div className="wz-link-dock-text">{lines.map((l, i) => <p key={i}>{l}</p>)}</div>}
    </div>
  );
}
