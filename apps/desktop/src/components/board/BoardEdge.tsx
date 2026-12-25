// THE BOARD'S EDGES (VISUAL-B; the menu build brief, piece H, Dec 25). Its tools stand on the Board's left edge, always out: Card, Line, Draw, Picture, A Page, a Preset; a press, and for a Card
// a drag to where she wants it. On the right edge what comes in and what is said back: Bring In, Feedback. A Board has no text to crowd, so nothing here hides.
// A square wears its word only when Rail Names is on (Fable, Dec 25, 1:15 am: one switch for every strip); off, the word comes out under the pointer, as on the rail.
import type { DragEvent, ReactNode } from 'react';
import { useDeskLexicon, type DeskTermId } from '../../store/deskLexicon';
import { useRailNames } from '../../reorg/railNames';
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
  const tip = useIconTip();
  return (
    <button type="button" className="wz-edge-btn" data-board-edge={id} aria-pressed={on === undefined ? undefined : on} {...(named ? {} : tip.names(t(word)))} onClick={() => { tip.hide(); onPress(); }}
      draggable={drag ? true : undefined} onDragStart={drag ? (e: DragEvent) => { e.dataTransfer.setData(drag, '1'); e.dataTransfer.effectAllowed = 'copy'; } : undefined}>
      <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">{MARK[id]}</svg>
      {named && <span>{t(word)}</span>}
      {tip.node}
    </button>
  );
}

export function BoardEdge({ strip = true, top, lineOn, drawOn, onCard, onLine, onDraw, onPicture, onPage, onPreset, onBringIn, onFeedback }: {
  /** a Map has a strip of its own (MAPS's): this one is not drawn there */ strip?: boolean;
  /** where the Board's canvas begins, under whatever stands over it */ top: number; lineOn: boolean; drawOn: boolean;
  onCard: () => void; onLine: () => void; onDraw: () => void; onPicture: () => void; onPage: () => void; onPreset?: () => void; onBringIn: () => void; onFeedback: () => void;
}) {
  const { t } = useDeskLexicon();
  const named = useRailNames(), sq = `wz-edge ${named ? 'named ' : ''}`;
  return (
    <>
      {strip && <div className={`${sq}wz-edge-left`} data-board-strip="" role="toolbar" aria-orientation="vertical" aria-label={t('boardEdgeTools')} style={{ top }}>
        <Square named={named} id="card" word="boardEdgeCard" onPress={onCard} drag={CARD_DRAG} />
        <Square named={named} id="line" word="boardEdgeLine" on={lineOn} onPress={onLine} />
        <Square named={named} id="draw" word="boardEdgeDraw" on={drawOn} onPress={onDraw} />
        <Square named={named} id="picture" word="boardEdgePicture" onPress={onPicture} />
        <Square named={named} id="page" word="boardEdgePage" onPress={onPage} />
        {onPreset && <Square named={named} id="preset" word="boardEdgePreset" onPress={onPreset} />}
      </div>}
      <div className={`${sq}wz-edge-right`} role="toolbar" aria-orientation="vertical" aria-label={t('boardEdgeAbout')} style={{ top }}>
        <Square named={named} id="bring" word="boardEdgeBring" onPress={onBringIn} />
        <Square named={named} id="feedback" word="boardEdgeFeedback" onPress={onFeedback} />
      </div>
    </>
  );
}
