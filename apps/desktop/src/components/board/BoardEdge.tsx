// THE BOARD'S EDGES (VISUAL-B; the menu build brief, piece H, Dec 25). Its tools stand on the Board's left edge, always out: Card, Line, Draw, Picture, A Page, a Preset; a press, and for a Card
// a drag to where she wants it. On the right edge what comes in and what is said back: Bring In, Feedback. A Board has no text to crowd, so nothing here hides.
// A square wears its word only when Rail Names is on (Fable, Dec 25, 1:15 am: one switch for every strip); off, the word comes out under the pointer, as on the rail.
import { useEffect, useLayoutEffect, useRef, type DragEvent, type KeyboardEvent, type ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useRailNames } from '../../reorg/railNames';
import { closeDrawer, openMenuAt } from '../../store/menusDrawers';
import { ONE_SIGN } from '../../nomad/newLand';
import { noteEdge, useHasTab, useOpenTab } from '../../store/pageEdge';
import { useTheme } from '../../store/theme';
import { nextTab } from '../DrawerTabs';
import { useIconTip } from '../iconTip';

/** what a Card's square carries while it is dragged onto the Board */
export const CARD_DRAG = 'application/x-wrizo-new-card';

const MARK: Record<string, ReactNode> = {
  card: <><rect x="2.5" y="4" width="15" height="12" /><path d="M5.5 8h9M5.5 11h6" /></>,
  line: <><circle cx="4.5" cy="15.5" r="2" /><circle cx="15.5" cy="4.5" r="2" /><path d="M6 14L14 6" /></>,
  draw: <path d="M3.5 16.5l1-3.5 9.5-9.5 2.5 2.5L7 15.5zM12 5.5l2.5 2.5" />,
  picture: <><rect x="2.5" y="4" width="15" height="12" /><circle cx="7" cy="8" r="1.4" /><path d="M3 15l4.5-4 3 2.5 3-3 4 4.5" /></>,
  page: <path d="M5 2.5h7l3.5 3.5v11.5H5zM12 2.5v4h3.5" />,
  preset: <path d="M10 2.8l2.2 4.6 5 .7-3.6 3.5.9 5-4.5-2.4-4.5 2.4.9-5L2.8 8.1l5-.7z" />,
  bring: <><path d="M4 3.5v13M8 3.5v13" /><path d="M11 4.2l3-.7 3 12.6-3 .7z" /></>,
  feedback: <path d="M3 4.5h14v9H9l-4 3v-3H3z" />,
};

function Square({ id, word, on, onPress, drag, named }: { id: string; word: DeskTermId; on?: boolean; onPress: () => void; drag?: string; named: boolean }) {
  const { t } = useDeskLexicon();
  const tip = useIconTip(id === 'bring' || id === 'feedback' ? 'left' : 'right');
  return (
    <button type="button" className="wz-edge-btn" data-board-edge={id} aria-pressed={on === undefined ? undefined : on} {...(named ? {} : tip.names(t(word)))} onClick={() => { tip.hide(); onPress(); }}
      draggable={drag ? true : undefined} onDragStart={drag ? (e: DragEvent) => { e.dataTransfer.setData(drag, '1'); e.dataTransfer.effectAllowed = 'copy'; } : undefined}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">{MARK[id]}</svg>
      {named && <span>{t(word)}</span>}
      {tip.node}
    </button>
  );
}

/** The arrows move along a strip of squares, Home and End to its ends; Enter presses, as on any button. Tab leaves it. */
const along = (e: KeyboardEvent<HTMLElement>): void => {
  const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')], ids = all.map((_, i) => String(i)), at = all.indexOf(document.activeElement as HTMLButtonElement);
  const to = at < 0 ? null : nextTab(ids, String(at), e.key);
  if (to === null) return;
  e.preventDefault();
  all[Number(to)].focus();
};

export function BoardEdge({ strip = true, lane = false, top, lineOn, drawOn, onCard, onLine, onDraw, onPicture, onPage, onPreset }: {
  /** the Board's other views (Storyboard, Walk, Table) have no canvas for it to stand on: its two right squares stand in the lane beside them */ lane?: boolean;
  /** a Map has a strip of its own (MAPS's): this one is not drawn there */ strip?: boolean;
  /** where the Board's canvas begins, under whatever stands over it */ top: number; lineOn: boolean; drawOn: boolean;
  onCard: () => void; onLine: () => void; onDraw: () => void; onPicture: () => void; onPage: () => void; onPreset?: () => void;
}) {
  const { t } = useDeskLexicon();
  const named = useRailNames() && !lane, sq = `wz-edge ${named ? 'named ' : ''}`;
  // THE TWO ON THE RIGHT ARE THAT MENU'S TABS (Fable, Dec 25, 4:00 am): the open one is lit, the other changes the menu, the lit one shuts it. One that has nothing to open is not drawn (Feedback, with No AI on)
  const openRight = useOpenTab('right'), hasFeedback = useHasTab('right', 'tutor');
  const press = (tab: 'notes' | 'feedback', id: string) => () => { if (openRight === id) closeDrawer('tutor'); else openMenuAt(tab); };
  // NOMAD'S ONE FLOATING SIGN (nomad/OneSign.tsx) has a Board's signs too: the same squares, told here, and the two strips are not drawn (styles/nomad-one-sign.css). A Map keeps its own strip
  const oneSign = useTheme() === 'nomad' && ONE_SIGN, now = useRef({ onCard, onLine, onDraw, onPicture, onPage, onPreset, press });
  now.current = { onCard, onLine, onDraw, onPicture, onPage, onPreset, press };
  const hasPreset = !!onPreset, leftOn = drawOn ? 'draw' : lineOn ? 'line' : '';
  useEffect(() => {
    if (!oneSign) return undefined;
    const n = () => now.current, row = (ids: [string, DeskTermId][]) => ids.map(([id, word]) => ({ id, label: t(word) }));
    if (strip) noteEdge('left', { side: 'left', board: true, mark: '[data-board-edge="*"]', carry: { id: 'card', as: CARD_DRAG }, value: leftOn, open: leftOn !== '', items: row([['card', 'boardEdgeCard'], ...(lane ? [] : [['line', 'boardEdgeLine'], ['draw', 'boardEdgeDraw'], ['picture', 'boardEdgePicture']] as [string, DeskTermId][]), ['page', 'boardEdgePage'], ...(hasPreset ? [['preset', 'boardEdgePreset'] as [string, DeskTermId]] : [])]),
      press: (id) => ({ card: n().onCard, line: n().onLine, draw: n().onDraw, picture: n().onPicture, page: n().onPage, preset: n().onPreset } as Record<string, (() => void) | undefined>)[id]?.() });
    noteEdge('right', { side: 'right', board: true, mark: '[data-board-edge="*"]', value: openRight === 'links' ? 'bring' : openRight === 'tutor' ? 'feedback' : '', open: openRight === 'links' || openRight === 'tutor', items: row([['bring', 'boardEdgeBring'], ...(hasFeedback ? [['feedback', 'boardEdgeFeedback'] as [string, DeskTermId]] : [])]),
      press: (id) => (id === 'bring' ? n().press('notes', 'links') : n().press('feedback', 'tutor'))() });
    return () => { noteEdge('left', null); noteEdge('right', null); };
  }, [oneSign, strip, lane, hasPreset, leftOn, openRight, hasFeedback, t]);
  // while these stand, a Board's two old handles do not (styles/70-page-edge.css)
  const right = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => { const stage = right.current?.closest('.desk-frame-stage'); stage?.setAttribute('data-board-edges', ''); return () => stage?.removeAttribute('data-board-edges'); }, []);
  return (
    <>
      {strip && <div className={`${sq}wz-edge-left`} data-board-strip="" data-lane={lane ? '' : undefined} role="toolbar" aria-orientation="vertical" aria-label={t('boardEdgeTools')} style={{ top }} onKeyDown={along}>
        <Square named={named} id="card" word="boardEdgeCard" onPress={onCard} drag={CARD_DRAG} />
        {/* Line, Draw and Picture are the canvas's own; a Card, a Page and a Preset are added from any view (to the end of its order) */}
        {!lane && <><Square named={named} id="line" word="boardEdgeLine" on={lineOn} onPress={onLine} />
          <Square named={named} id="draw" word="boardEdgeDraw" on={drawOn} onPress={onDraw} />
          <Square named={named} id="picture" word="boardEdgePicture" onPress={onPicture} /></>}
        <Square named={named} id="page" word="boardEdgePage" onPress={onPage} />
        {onPreset && <Square named={named} id="preset" word="boardEdgePreset" onPress={onPreset} />}
      </div>}
      <div ref={right} className={`${sq}wz-edge-right`} data-lane={lane ? '' : undefined} role="toolbar" aria-orientation="vertical" aria-label={t('boardEdgeAbout')} style={{ top }} onKeyDown={along}>
        <Square named={named} id="bring" word="boardEdgeBring" on={openRight === 'links'} onPress={press('notes', 'links')} />
        {hasFeedback && <Square named={named} id="feedback" word="boardEdgeFeedback" on={openRight === 'tutor'} onPress={press('feedback', 'tutor')} />}
      </div>
    </>
  );
}
