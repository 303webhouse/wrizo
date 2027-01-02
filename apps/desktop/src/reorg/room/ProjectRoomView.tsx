import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { pageHere } from '../../store/pageHere';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { InkTip } from '../../components/ink/InkTip';
import { BoardPicture, boardPiece, pagePiece } from '../../components/ProjectPieces';
import { OneSheet } from '../../components/PagePicture';
import { RailBox } from '../RailBox';
import { StoryMark } from '../story/StoryViews';
import { projectType } from '../projects/projectTypes';
import { closeRoom, type RoomOpen } from './roomDoor';
import { roomOf, type RoomCard } from './roomData';
import '../../styles/41-project-room.css';

// THE PROJECT ROOM (build step 3's last slice, T3; Fable, Dec 9, 1:19 pm): a Project's Pages, then its Boards, each opening what it is. Read only: it saves nothing. Since Jan 1 they are pictures (Nick, Dec 31: "very sparse, text-heavy, uninspiring"): a Page is a sheet
// with its own first lines on it, or the kind of page it will be while it has none; a Board is that Board, small, with every note where it stands.
//
// PAGE IS PRIMARY: a sheet laid beside the rail, under the top bar, over whatever screen she is on. While it is up the keys stay in it; Escape, its close button, a press anywhere outside it (that press still does its own job) or leaving the screen takes it away.
// At a Project's arrival the type is at hand, so the room says what each piece is for, and where to begin (for a Project that arrived without the room, the first look from its row: roomDoor.ts); any later visit has none of those (a Project does not remember its type).

const fill = (s: string, key: string, v: string | number): string => s.replace(`{${key}}`, String(v));
const capital = (s: string): string => s.slice(0, 1).toUpperCase() + s.slice(1);

/** The place beside the rail and under the top bar, measured from what is drawn. */
function usePlace(): { left: number; top: number } {
  const [at, setAt] = useState({ left: 0, top: 0 });
  useLayoutEffect(() => {
    const measure = () => {
      const rail = document.querySelector('[data-reorg-rail]')?.getBoundingClientRect();
      const bar = document.querySelector('[data-reorg-top-row]')?.getBoundingClientRect();
      const next = { left: Math.round(rail?.right ?? 0), top: Math.round(bar?.bottom ?? 0) };
      setAt((was) => (was.left === next.left && was.top === next.top ? was : next));
    };
    measure();
    // a screen that has only just arrived draws its bar a moment later
    const later = window.setTimeout(measure, 250);
    window.addEventListener('resize', measure);
    return () => { window.clearTimeout(later); window.removeEventListener('resize', measure); };
  }, []);
  return at;
}

export function ProjectRoomView({ room }: { room: RoomOpen }) {
  const { t } = useDeskLexicon();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ref = useRef<HTMLDivElement>(null);
  const at = usePlace();
  const [, again] = useReducer((n: number) => n + 1, 0);
  useEffect(() => subscribe(again), []);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const was = document.activeElement as HTMLElement | null;
    let leaving = false;
    el.focus({ preventScroll: true });
    // a page that has only just arrived takes the focus for itself a moment later: while the room is up the keys stay here
    const held = (e: FocusEvent) => { if (!leaving && e.target instanceof Node && !el.contains(e.target)) el.focus({ preventScroll: true }); };
    const outside = (e: PointerEvent) => { if (e.target instanceof Node && !el.contains(e.target)) { leaving = true; closeRoom(); } };
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeRoom(); return; }
      if (e.key !== 'Tab') return;
      const all = [...el.querySelectorAll<HTMLElement>('button')];
      const i = all.indexOf(document.activeElement as HTMLElement);
      const next = e.shiftKey ? (i <= 0 ? all.length - 1 : i - 1) : (i + 1) % all.length;
      e.preventDefault(); e.stopPropagation(); all[next]?.focus();
    };
    document.addEventListener('focusin', held);
    document.addEventListener('pointerdown', outside, true);
    window.addEventListener('keydown', key, true);
    return () => {
      leaving = true;
      document.removeEventListener('focusin', held);
      document.removeEventListener('pointerdown', outside, true);
      window.removeEventListener('keydown', key, true);
      if (was && was.isConnected) was.focus({ preventScroll: true });
    };
  }, []);

  const data = roomOf(room.drawerId, { root: t('placeRootName'), untitled: t('reorgUntitled'), untitledBoard: t('reorgUntitledBoard'), planSuffix: t('cascadePlanOwnSuffix') });
  if (!data) return null;
  const type = room.arrival ? projectType(room.arrival.typeId) : undefined;
  const lines = type?.room;
  const [tipBefore, tipAfter = ''] = lines?.tip ? t(lines.tip).split('{name}') : [''];
  const lineOf = (c: RoomCard): DeskTermId | undefined => {
    if (!lines || !room.arrival) return undefined;
    const i = (c.kind === 'page' ? room.arrival.pageIds : room.arrival.boardIds).indexOf(c.id);
    return i < 0 ? undefined : (c.kind === 'page' ? lines.pages : lines.boards)[i];
  };
  // where to begin: what the type opens on (projects/projectTypes.ts `opens`)
  const first = !type || !room.arrival ? undefined : type.opens === 'board' ? room.arrival.boardIds[0] : room.arrival.pageIds[0];

  const open = (c: RoomCard) => {
    const entry = getJournalEntry(c.id);
    closeRoom();
    if (!entry) return;
    const to = routeForEntry(entry);
    if (to.split('?')[0] === pathname) return;
    const fromId = pageHere(pathname);
    const from = fromId ? getJournalEntry(fromId) : null;
    const title = from?.text.trim().split('\n')[0].slice(0, 60);
    navigate(to, from && title ? { state: { fromBoardId: from.id, fromBoardTitle: title } } : undefined);
  };

  const tile = (c: RoomCard) => {
    const line = lineOf(c), many = c.kind === 'page' ? c.count > 1 : c.count > 0;   // one Section is a Page, and an empty Board says so by its picture: neither is counted
    const count = many && (c.kind === 'page' ? fill(t('reorgQuickPresetMany'), 'n', c.count) : c.count === 1 ? t('graftPlanCardsOne') : fill(t('graftPlanCardsMany'), 'n', c.count));
    const edge = c.hex ?? (c.slot ? `var(--reorg-tag-${c.slot}-edge)` : undefined), piece = c.kind === 'board' ? boardPiece(c.name, c.held, undefined, false, c.plan) : null;
    return (
      <li key={c.id}>
        <button type="button" className="wz-room-tile" data-room-card={c.id} data-room-kind={c.kind} data-room-first={c.id === first ? '' : undefined} onClick={() => open(c)}>
          <span className="wz-room-picture" aria-hidden="true">
            {piece ? <span className="wz-pp-stand" data-ghost={piece.ghost ? '' : undefined}><BoardPicture of={piece} /></span>
              : c.lines ? <span className="wz-room-words" data-script={c.script ? '' : undefined} data-room-card-words="">{c.lines}</span> : <OneSheet of={pagePiece(c.name, c.sections, c.script).of} />}
          </span>
          <span className="wz-room-tile-name">{edge && <i style={{ background: edge }} aria-hidden="true" />}<b className="wz-room-own" data-room-card-name="">{c.name}</b>{count && <small data-room-card-count="">{count}</small>}</span>
          {line && <span className="wz-room-tile-line" data-room-card-line="">{t(line)}</span>}
          {c.id === first && <span className="wz-room-start" data-room-start="">{t('pnStartHere')}</span>}
        </button>
      </li>
    );
  };

  const group = (id: 'pages' | 'boards', head: string, cards: RoomCard[]) => (
    <section className="wz-room-group" data-room-group={id} aria-label={head}>
      <h2 className="wz-room-group-head" data-room-head="">{head}</h2>
      <ul className="wz-room-tiles">{cards.map(tile)}</ul>
    </section>
  );
  const count = (n: number, one: DeskTermId, many: DeskTermId): string => fill(t(n === 1 ? one : many), 'n', n);

  return (
    <div ref={ref} className="wz-room" data-project-room={room.drawerId} role="dialog" aria-label={data.name} tabIndex={-1} style={{ left: at.left, top: at.top }}>
      <div className="wz-room-sheet">
        <header className="wz-room-head">
          <RailBox id={room.drawerId} name={data.name} size="row" />
          <div className="wz-room-title">
            <h1 className="wz-room-name" data-room-name="">{data.name}</h1>
            {type && lines && <p className="wz-room-line" data-room-line="">{data.name === t(type.word) ? capital(t(lines.line)) : `${t(type.word)}, ${t(lines.line)}`}</p>}
          </div>
          <button type="button" className="wz-room-close" data-room-close="" aria-label={t('guideClose')} data-tip={t('guideClose')} onClick={closeRoom}><span aria-hidden="true">{'×'}</span></button>
        </header>
        {data.pages.length > 0 && group('pages', count(data.pages.length, 'olPageOne', 'olPageMany'), data.pages)}
        {data.boards.length > 0 && group('boards', count(data.boards.length, 'olBoardOne', 'olBoardMany'), data.boards)}
        {(lines?.tip || lines?.foot) && (
          <footer className="wz-room-foot">
            {lines.tip && <p className="wz-room-tip" data-room-tip=""><StoryMark /><span>{tipBefore}<strong>{t('reorgStoryOpen')}</strong>{tipAfter}</span></p>}
            {lines.foot && <p className="wz-room-note" data-room-foot="">{t(lines.foot)}</p>}
          </footer>
        )}
      </div>
      <InkTip root={ref} />
    </div>
  );
}
