import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { getJournalEntry, subscribe } from '../../store/persistence';
import { routeForEntry } from '../../store/routeForEntry';
import { InkTip } from '../../components/ink/InkTip';
import { RailBox } from '../RailBox';
import { StoryMark } from '../story/StoryViews';
import { projectType } from '../projects/projectTypes';
import { closeRoom, useRoom, useRoomOn, type RoomOpen } from './roomDoor';
import { roomOf, type RoomCard } from './roomData';

// THE PROJECT ROOM (build step 3's last slice, T3; Fable, Dec 9, 1:19 pm; mockup C11): a Project's Pages, then its Boards, as cards, each opening what it is. Read only: it saves nothing.
//
// PAGE IS PRIMARY: a sheet laid beside the rail, under the top bar, over whatever screen she is on. One host beside the routes (never around them), so it cannot move or unmount a page. While it is up the keys stay
// in it; Escape, its close button, a press anywhere outside it (that press still does its own job) or leaving the screen takes it away.
// At a Project's arrival the type is at hand, so the room says its line, "new", each card's line and its foot (for a Project that arrived without the room, the first look from its row: roomDoor.ts); any later
// visit has none of those (a Project does not remember its type).

const fill = (s: string, key: string, v: string | number): string => s.replace(`{${key}}`, String(v));

export function ProjectRoomHost() {
  const room = useRoom();
  const on = useRoomOn();
  const { pathname } = useLocation();
  // the room is bound to the screen it was opened over; it is closed on leaving it, never merely because the route has not arrived there yet
  const reached = useRef<RoomOpen | null>(null);
  useEffect(() => {
    if (!room) return;
    if (!on) { closeRoom(); return; }
    if (pathname === room.at) reached.current = room;
    else if (reached.current === room) closeRoom();
  }, [room, on, pathname]);
  if (!room || !on || pathname !== room.at) return null;
  return <ProjectRoom key={room.drawerId} room={room} />;
}

const PageMark = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d="M6 3h9l3 3v15H6z" /><path d="M9 10h6M9 14h6" /></svg>;
const BoardMark = () => <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><rect x="4" y="4" width="7" height="7" /><rect x="13" y="4" width="7" height="7" /><rect x="4" y="13" width="7" height="7" /><rect x="13" y="13" width="7" height="7" /></svg>;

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

function ProjectRoom({ room }: { room: RoomOpen }) {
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
    if (i < 0) return c.id === room.arrival.planBoardId ? lines.plan : undefined;
    return (c.kind === 'page' ? lines.pages : lines.boards)[i];
  };

  const open = (c: RoomCard) => {
    const entry = getJournalEntry(c.id);
    closeRoom();
    if (!entry) return;
    const to = routeForEntry(entry);
    if (to.split('?')[0] === pathname) return;
    const fromId = /^\/page\/([^/]+)$/.exec(pathname)?.[1];
    const from = fromId ? getJournalEntry(fromId) : null;
    const title = from?.text.trim().split('\n')[0].slice(0, 60);
    navigate(to, from && title ? { state: { fromBoardId: from.id, fromBoardTitle: title } } : undefined);
  };

  const card = (c: RoomCard) => {
    const line = lineOf(c);
    const count = c.kind === 'page' ? fill(t(c.count === 1 ? 'reorgQuickPresetOne' : 'reorgQuickPresetMany'), 'n', c.count) : c.count === 1 ? t('graftPlanCardsOne') : fill(t('graftPlanCardsMany'), 'n', c.count);
    const edge = c.hex ?? (c.slot ? `var(--reorg-tag-${c.slot}-edge)` : undefined);
    return (
      <li key={c.id}>
        <button type="button" className="wz-room-card" data-room-card={c.id} data-room-kind={c.kind} style={edge ? { borderLeftColor: edge } : undefined} onClick={() => open(c)}>
          <span className="wz-room-card-top">{c.kind === 'page' ? <PageMark /> : <BoardMark />}<span className="wz-room-card-name" data-room-card-name="">{c.name}</span></span>
          <span className="wz-room-card-meta"><span data-room-card-tag="">{t(c.kind === 'page' ? 'linksKindPage' : 'linksKindBoard')}</span><span data-room-card-count="">{count}</span></span>
          {line && <span className="wz-room-card-line" data-room-card-line="">{t(line)}</span>}
          {(c.words || c.list.length > 0) && (
            <span className="wz-room-card-inside">
              {c.words ? <span className="wz-room-card-words" data-room-card-words="">{c.words}</span> : c.list.map((item, i) => <span key={i} className="wz-room-card-item" data-room-card-item="">{item}</span>)}
            </span>
          )}
        </button>
      </li>
    );
  };

  const group = (id: 'pages' | 'boards', head: string, cards: RoomCard[]) => (
    <section className="wz-room-group" data-room-group={id} aria-label={head}>
      <h2 className="wz-room-group-head" data-room-head="">{head} · {cards.length}</h2>
      <ul className="wz-room-cards">{cards.map(card)}</ul>
    </section>
  );

  return (
    <div ref={ref} className="wz-room" data-project-room={room.drawerId} role="dialog" aria-label={data.name} tabIndex={-1} style={{ left: at.left, top: at.top }}>
      <div className="wz-room-sheet">
        <header className="wz-room-head">
          <RailBox id={room.drawerId} name={data.name} size="row" />
          <div className="wz-room-title">
            <h1 className="wz-room-name" data-room-name="">{data.name}</h1>
            <p className="wz-room-line" data-room-line="">{type && lines ? `${t(type.word)} · ${t('guideProjRoomNew')} · ${t(lines.line)}` : t('reorgListTitle')}</p>
          </div>
          <button type="button" className="wz-room-close" data-room-close="" aria-label={t('guideClose')} data-tip={t('guideClose')} onClick={closeRoom}><span aria-hidden="true">{'×'}</span></button>
        </header>
        {group('pages', t('reorgListDocs'), data.pages)}
        {group('boards', t('graftGroupBoards'), data.boards)}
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
