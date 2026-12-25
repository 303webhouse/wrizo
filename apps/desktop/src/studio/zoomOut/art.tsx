// ZOOMING OUT PAST THE BOARD: THE TILES' OWN PICTURES (MOBILE-B; Fable, Dec 24, zoom-out-build-brief-dec24.md and Fable's ten notes, 6:36 am). A Board is the Board itself seen from far: its own paper and its Cards'
// paper as the theme has them, her ties as thin lines; on a land, a small mark at each place and nothing for the rest. A Page is a sheet of the page's own paper with the shape of her lines: never a letter.
import { useEffect, useRef, type CSSProperties } from 'react';
import { read } from '../land/land';
import { drawLand } from '../map/draw';
import { paint } from '../map/paint';
import { painter, type Painter } from '../map/looks/door';
import { coloursFor } from '../map/looks/MapPicture';
import { PLAIN } from '../map/looks/plain';
import { lookInForce } from '../map/looks/names';
import type { BoardTile, PageTile, Sheet } from './read';
import { layout } from './layout';

/** A land's sheet is 1600 by 1000, and a Board's own units are its width: the land stands on 0 to 1 across and 0 to 0.625 down. */
export const LAND_SHAPE = 0.625;
const extentOf = (b: BoardTile) => Math.max(0.62, ...b.blocks.map((c) => c.y + c.h));
/** A Board's paper, height for width: a land's is its sheet; else as tall as its Cards reach, and never less than the Board she is on. */
export const shapeOf = (b: BoardTile, here: number): number => (b.land ? LAND_SHAPE : Math.max(here, extentOf(b)));
/** The biggest paper of that shape inside w by h. */
export const fitted = (shape: number, w: number, h: number) => { const pw = Math.max(8, Math.floor(Math.min(w, h / shape))); return { w: pw, h: Math.round(pw * shape) }; };

async function landPicture(paints: Painter, held: string, look: ReturnType<typeof lookInForce>, view: '3d' | undefined, night: boolean, w: number, h: number): Promise<HTMLCanvasElement | null> {
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  const ctx = out.getContext('2d')!;
  if (look === 'machina') {
    const land = read(held);
    if (!land) return null;
    paint(ctx, drawLand(land, w, h, { ...(view ? { view } : {}), night }));
    return out;
  }
  const picture = await paints.paint({ held, look, view, night, colours: coloursFor(look), w, h });
  if (!picture) return null;
  const bytes = document.createElement('canvas');
  bytes.width = w; bytes.height = h;
  bytes.getContext('2d')!.putImageData(picture.image, 0, 0);
  const under = PLAIN[look];
  if (under && picture.image.data[3] < 255) { ctx.fillStyle = (night && under.night ? under.night : under).sea; ctx.fillRect(0, 0, w, h); }
  ctx.drawImage(bytes, 0, 0);
  return out;
}

/** The land of a Map Board, in the look in force: its plain paper until it is painted. */
function Land({ board, theme, w }: { board: BoardTile; theme: string; w: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const across = w > 320 ? 800 : w > 120 ? 480 : 240;
  useEffect(() => {
    if (!board.land) return undefined;
    let live = true, paints: Painter | null = painter();
    const night = document.documentElement.getAttribute('data-page') === 'dark';
    void landPicture(paints, board.land.held, lookInForce(board.land.look, theme), board.land.view, night, across, Math.round(across * LAND_SHAPE)).then((picture) => {
      if (live && picture) ref.current?.getContext('2d')?.drawImage(picture, 0, 0);
      paints?.end(); paints = null;
    });
    return () => { live = false; paints?.end(); paints = null; };
  }, [board, theme, across]);
  return board.land ? <canvas ref={ref} className="wz-zo-land" width={across} height={Math.round(across * LAND_SHAPE)} aria-hidden="true" /> : null;
}

export function Paper({ board, theme, w, h, style, bare = false }: { board: BoardTile; theme: string; w: number; h: number; style?: CSSProperties; /** at All Projects a Card is plain */ bare?: boolean }) {
  const centre = (i: number): [number, number] => { const c = board.blocks[i]!; return [(c.x + c.w / 2) * w, (c.y + c.h / 2) * w]; };
  return (
    <span className="wz-zo-art wz-zo-paper" style={{ width: w, height: h, ...style }}>
      {board.land ? (<>
        <Land board={board} theme={theme} w={w} />
        {board.places.map((p, i) => <i key={i} className="wz-zo-place" style={{ left: p.x * w, top: p.y * w }} />)}
      </>) : (<>
        {board.ties.length > 0 && (
          <svg className="wz-zo-ties" width={w} height={h} aria-hidden="true">{board.ties.map(([a, b], i) => { const p = centre(a), q = centre(b); return <line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} />; })}</svg>
        )}
        {board.blocks.map((c, i) => {
          const bw = Math.max(2, c.w * w), bh = Math.max(2, c.h * w), shaped = !bare && c.name > 0 && bw > 24 && bh > 14, thick = Math.max(2, Math.min(7, bh * 0.1));
          return (
            <i key={i} className="wz-zo-block" style={{ left: c.x * w, top: c.y * w, width: bw, height: bh, ...(c.colour ? { borderTopColor: c.colour, borderTopWidth: Math.max(2, c.h * w * 0.16) } : {}) }}>
              {shaped && <i className="wz-zo-cardname" style={{ left: bw * 0.09, top: bh * 0.2, width: bw * 0.82 * c.name, height: thick }} />}
              {shaped && c.words && <i className="wz-zo-cardwords" style={{ left: bw * 0.09, top: bh * 0.2 + thick * 2.4, width: bw * 0.68, height: Math.max(1, thick * 0.5) }} />}
            </i>
          );
        })}
      </>)}
    </span>
  );
}

/** How tall a Page's sheet stands, of the room there is: the more it holds the taller, between two limits. */
export const sheetShare = (length: number) => Math.min(1, Math.max(0.55, 0.55 + 0.45 * (Math.log10(1 + length) - 1.5) / 3));

export function PageSheet({ page, w, h, style }: { page: PageTile; w: number; h: number; style?: CSSProperties }) {
  const pad = Math.max(2, w * 0.11), across = w - pad * 2, step = Math.max(2.5, h / 44), thick = Math.max(1, step * 0.3);
  const lines: { left: number; top: number; width: number; height: number; head: boolean }[] = [];
  let top = pad;
  for (const line of page.shape) {
    if (top > h - pad) break;
    lines.push({ left: pad + line.x * across, top, width: Math.max(2, line.w * across), height: line.head ? thick * 1.7 : thick, head: !!line.head });
    top += step * (line.gap ? 1.8 : 1);
  }
  return (
    <span className="wz-zo-art wz-zo-sheet" data-script={page.script ? '' : undefined} style={{ width: w, height: h, ...style }}>
      {lines.map(({ head, ...l }, i) => <i key={i} className={head ? 'wz-zo-line wz-zo-line-head' : 'wz-zo-line'} style={l} />)}
    </span>
  );
}

/** A Project's tile at the last step: up to twelve small Boards and twelve small Pages, laid to fill it, few things large and many small. */
export function Inside({ sheet, theme, w, h, here }: { sheet: Sheet; theme: string; w: number; h: number; here: number }) {
  const boards = sheet.boards.slice(0, 12), pages = sheet.pages.slice(0, 12), more = sheet.boards.length - boards.length + (sheet.pages.length - pages.length);
  const laid = layout(boards.length + pages.length + (more > 0 ? 1 : 0), { w, h }, { nameH: 0, art: 0.66, pad: Math.max(6, Math.round(w * 0.03)), most: Math.floor(w * 0.62) });
  return (<>
    {boards.map((b, i) => {
      const c = laid.cells[i]!, p = fitted(shapeOf(b, here), c.w, laid.art);
      return <span key={b.id} className="wz-zo-mini" data-zo-mini="board" style={{ left: c.x + (c.w - p.w) / 2, top: c.y + (laid.art - p.h) / 2, width: p.w, height: p.h }}><Paper board={b} theme={theme} w={p.w} h={p.h} bare /></span>;
    })}
    {pages.map((pg, j) => {
      const c = laid.cells[boards.length + j]!, tall = Math.round(laid.art * sheetShare(pg.length)), wide = Math.min(c.w, Math.round(laid.art * 0.7));
      return <span key={pg.id} className="wz-zo-mini" data-zo-mini="page" style={{ left: c.x + (c.w - wide) / 2, top: c.y + (laid.art - tall) / 2, width: wide, height: tall }}><PageSheet page={pg} w={wide} h={tall} /></span>;
    })}
    {more > 0 && (() => { const c = laid.cells[boards.length + pages.length]!; return <span className="wz-zo-more" style={{ left: c.x, top: c.y, width: c.w, height: laid.art }}>+{more}</span>; })()}
  </>);
}
