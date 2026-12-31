// THE MAP'S TOOLS, A STRIP ON ITS LEFT EDGE (MAPS; Nick's yes, Dec 25, 12:41 am: the menus, piece I). In the order she reaches for them: Land, Shape, River, Place, Road, Border, Name, Pen, Ruler;
// then under a line New Card and A Page. Each is one press; the one in her hand is lit, and pressed again it is put down. With Rail Names on each wears its word, else a tip on hover and focus.
import { useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { nextTab } from '../../components/DrawerTabs';
import { InkTip } from '../../components/ink/InkTip';
import { setInkTool, useInkTool } from '../../components/ink/inkTool';
import { useRailNames } from '../../reorg/railNames';
import { useNomadNamed } from '../../nomad/wordsFact';
import { useDeskLexicon } from '../../store/deskLexicon';
import type { Brush } from './BrushPicture';
import './mapStrip.css';

export type MapTool = 'land' | 'shape' | 'river' | 'place' | 'road' | 'border' | 'name' | 'pen' | 'ruler' | 'card' | 'page';
const ORDER: readonly MapTool[] = ['land', 'shape', 'river', 'place', 'road', 'border', 'name', 'pen', 'ruler', 'card', 'page'];
/** a star chart and a town take no brushes, the place brush among them */
const GROUND: readonly MapTool[] = ['shape', 'river', 'place', 'road', 'border'];
/** the arrows move along the strip and Enter presses: Ctrl + [ puts her on its first square, as on a Board (Fable, Dec 25, 4:00 am) */
const along = (e: React.KeyboardEvent<HTMLElement>): void => {
  const all = [...e.currentTarget.querySelectorAll<HTMLButtonElement>('button')], at = all.indexOf(document.activeElement as HTMLButtonElement);
  const to = at < 0 ? null : nextTab(all.map((_, i) => String(i)), String(at), e.key);
  if (to === null) return;
  e.preventDefault(); e.stopPropagation();
  all[Number(to)].focus();
};

const PICTURE: Record<MapTool, React.ReactNode> = {
  land: <><path d="M3.5 10.5c1.5-4 4.5-6 7.5-5s2.5 3.5 4.5 4 .5 4-2.5 4.5-5 1-7.5-.5-2.5-2-2-3Z" /><path d="M3 17.5c1.5-1 3-1 4.5 0s3 1 4.5 0 3-1 4.5 0" /></>,
  shape: <><path d="M13 3l4 4-7.5 7.5-4-4Z" /><path d="M5.5 10.5c-2 1-1.5 3-3.5 5 2.5 1.5 6 1 7.5-1" /></>,
  river: <><path d="M4 2.5c5 2-.5 5.5 4 8s2.5 4 1.5 7" /><path d="M10 2.5c5 2-.5 5.5 4 8s2.5 4 1.5 7" /></>,
  place: <><path d="M10 18s-5.5-5.2-5.5-9.5a5.5 5.5 0 0 1 11 0C15.5 12.8 10 18 10 18Z" /><circle cx="10" cy="8.5" r="2" /></>,
  road: <><path d="M7.5 3 4 17M12.5 3 16 17" /><path d="M10 4v2M10 9v2M10 14v2" /></>,
  border: <><path d="M3 16 17 4" strokeDasharray="3.2 2.6" /><circle cx="3" cy="16" r="1.4" /><circle cx="17" cy="4" r="1.4" /></>,
  name: <><path d="M3 13 6.5 4 10 13M4.4 9.8h4.2" /><path d="M16.5 8.5a3 3 0 1 0 0 4.5M16.5 8v5.5" /><path d="M2.5 17c5-2 10-2 15 0" /></>,
  pen: <><path d="M3 17l1.2-4.2L13.6 3.4l3 3L7.2 15.8Z" /><path d="M11.8 5.2l3 3" /></>,
  ruler: <><path d="M2 13.8 13.8 2 18 6.2 6.2 18Z" /><path d="M5.6 10.2l2 2M8.1 7.7l1.5 1.5M10.6 5.2l2 2" /></>,
  card: <><rect x="3" y="4" width="14" height="12" rx="1" /><path d="M6 8h8M6 11.5h5" /></>,
  page: <><path d="M5 2.5h7l4 4V17.5H5Z" /><path d="M12 2.5v4h4" /></>,
};

/** what the strip takes up lives on the Board (BoardEditor): its one map tool, the brush, the pen, the land's tray, and its two ways to add */
export interface MapHands {
  tool: 'ruler' | 'draw' | null;
  takeTool: (tool: 'ruler' | 'draw' | null) => void;
  /** whether the pen comes back when the tool is put away */
  penWas: { current: boolean };
  /** whose column is open (a shape brush, or one of the lines and the place), and the taking of a brush */
  column: Brush; setBrush: (brush: Brush) => void;
  terrain: boolean; setTerrain: (open: boolean) => void;
  ink: boolean; setInk: (on: boolean) => void;
  newCard: () => void; addPage: () => void;
}
const LINES: readonly string[] = ['river', 'road', 'border', 'place'];

export default function MapStrip({ area, noGround, noInk, board }: {
  /** the Board's area: the strip stands on the canvas's left edge, and stays there while the Map is scrolled */
  area: React.RefObject<HTMLElement | null>;
  noGround: boolean;
  /** where her pen cannot be taken up */
  noInk: boolean;
  board: MapHands;
}) {
  const { t } = useDeskLexicon();
  const pen = useInkTool();
  const words: Record<MapTool | 'tools', string> = { tools: t('mapTools'), land: t('drawLand'), shape: t('mapShape'), river: t('drawRiver'), place: t('drawPlace'), road: t('drawRoad'), border: t('drawBorder'), name: t('mapName'), pen: t('modeBarPen'), ruler: t('mapRuler'), card: t('beginNewCard'), page: t('mapAPage') };
  const held: MapTool | null = board.terrain ? 'land' : board.tool === 'ruler' ? 'ruler' : board.tool === 'draw' ? (LINES.includes(board.column) ? board.column as MapTool : 'shape') : !board.ink ? null : pen.form === 'letter' && pen.along ? 'name' : 'pen';
  // one tool in her hand at a time; the one in it, pressed again, is put down
  const onPick = (tool: MapTool, down: boolean) => {
    board.setTerrain(tool === 'land' && !down);
    if (tool === 'card' || tool === 'page' || tool === 'land' || tool === 'name' || tool === 'pen') {   // these take no map tool: the pen is in hand only where she asks for it
      board.penWas.current = false;
      board.takeTool(null);
      board.setInk(!down && (tool === 'name' || tool === 'pen'));
      if (tool === 'name' || tool === 'pen') setInkTool(tool === 'name' && !down ? { form: 'letter', letter: 'text', along: true, select: false } : { form: null, select: false });
      if (tool === 'card') board.newCard();
      if (tool === 'page') board.addPage();
      return;
    }
    if (tool !== 'ruler') board.setBrush(tool === 'shape' ? 'land' : tool);
    const kept = board.penWas.current;
    board.takeTool(down ? null : tool === 'ruler' ? 'ruler' : 'draw');
    if (!down && board.tool) board.penWas.current = kept;   // from one tool to another: the pen she had before the first still waits for her
  };
  const railNamed = useRailNames(), nomadNamed = useNomadNamed(), named = railNamed || nomadNamed;
  const root = useRef<HTMLDivElement>(null);
  const [at, setAt] = useState<{ host: HTMLElement; top: number; left: number; room: number } | null>(null);
  const [late, setLate] = useState(0);
  useLayoutEffect(() => {
    const host = area.current, wrap = host?.querySelector<HTMLElement>('.board-canvas-wrap');
    // On every Map but the first this file is already loaded, so the strip is drawn in one breath with the Board, before the Board has named its area: it looks again at once
    // (Fable, Dec 25: the second Map she opened, and the first one when she came back to it, had no tools at all)
    if (!host || !wrap) { if (late < 3) setLate(late + 1); return undefined; }
    // measured from the area itself: the canvas sits inside a box of its own, so its offsetLeft says nothing of the room the area has made
    const stand = () => { const a = host.getBoundingClientRect(), c = wrap.getBoundingClientRect(); setAt({ host, top: c.top - a.top + host.scrollTop + 16, left: c.left - a.left + host.scrollLeft, room: c.height - 16 }); };
    stand();
    const watch = new ResizeObserver(stand);
    watch.observe(wrap);
    watch.observe(host);
    return () => watch.disconnect();
  }, [area, late]);
  if (!at) return null;
  const shown = ORDER.filter((tool) => !(noGround && GROUND.includes(tool)) && !(noInk && (tool === 'name' || tool === 'pen')));
  // its word under each, only with Rail Names on: a tall square where the canvas has the height for them all, a shorter one where it has not (Fable, Dec 25, 1:15 am)
  const spelt = named && at.room >= shown.length * 52, tight = spelt && at.room < shown.length * 66 + 1;
  return createPortal(
    <div ref={root} className="wz-map-tools" data-map-tools="" data-named={spelt || undefined} data-tight={tight || undefined} role="toolbar" aria-orientation="vertical" aria-label={words.tools} style={{ top: at.top, left: at.left }}
      onPointerDown={(e) => e.stopPropagation()} onDoubleClick={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onKeyDown={along}>
      {shown.map((tool) => (
        <button key={tool} type="button" data-map-tool={tool} aria-pressed={tool === 'card' || tool === 'page' ? undefined : held === tool} aria-label={words[tool]} data-tip={spelt ? undefined : words[tool]}
          onClick={() => onPick(tool, held === tool)}>
          <svg viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round" strokeLinecap="round" aria-hidden="true">{PICTURE[tool]}</svg>
          {spelt ? <span>{words[tool]}</span> : null}
        </button>
      ))}
      <InkTip root={root} beside />
    </div>, at.host);
}
