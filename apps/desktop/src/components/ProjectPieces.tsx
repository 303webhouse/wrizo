// WHAT A PROJECT IS MADE OF, AS PICTURES (Fable, Jan 1, 2027; Nick, Dec 31: "a lot of our Board UIs, preset lists, etc. are very sparse, text-heavy, uninspiring, thin, or confusing. We need organized, visual, engaging hand-holding"). Its Pages as sheets and its
// Boards as small Boards, with every note where it stands. The New Project gallery (reorg/newWindow/ProjectNew.tsx) draws what a type will make, from the very act that makes it; a Project's room (reorg/room/ProjectRoom.tsx) draws what is there now. Lines and
// blocks only: nothing in a picture is a sample of writing. Nothing is saved and nothing is read but what is handed in.
import { memo, type ReactNode } from 'react';
import type { Box } from '../types';
import type { DeskTermId } from '../store/lexicon/terms';
import { liveBoxes } from '../store/boxTombstones';
import { kindsOn } from '../store/cardKinds';
import { PRESETS, bornParts } from '../reorg/docKinds';
import { PLAN_PRESETS } from '../reorg/backMenu/planPresets';
import { boxesFor } from '../reorg/projects/projectGuideActs';
import type { ProjectType } from '../reorg/projects/projectTypes';
import type { CardMapShape } from '../decks/cardMap';
import type { Ground } from '../decks/shapes';
import { groundsOf } from './board/PresetGround';
import { COAST } from './CardMap';
import { OneSheet, paged, type Paged } from './PagePicture';
import { SmallMap } from './PresetPicture';
import '../styles/80-preset-gallery.css';
import '../styles/85-project-gallery.css';

/** `line`: what it is for, in a few words (the type's own: projects/projectTypes.ts `room`) */
export interface PagePiece { name: string; line?: DeskTermId; of: Paged }
type Rect = readonly [number, number, number, number];
export interface BoardPiece { name: string; line?: DeskTermId; /** the part of it that is filled, in sixteen hundredths of the Board's width */ at: Rect; notes: readonly Rect[]; ground: readonly Ground[]; ties: readonly string[]; /** drawn in the small measure of the other small maps: a land, or what it is for */ small: CardMapShape | null; /** nothing stands on it yet, so it is drawn in outline */ ghost: boolean; /** a Plan reads as a list: how far in each of its first rows stands */ rows?: readonly number[] }
export interface Pieces { pages: PagePiece[]; boards: BoardPiece[] }

// what an empty Board of a kind is for, in the same 64 by 44 as the other small maps
const FAMILY: CardMapShape = {
  boxes: [[13, 5, 14, 9], [37, 5, 14, 9], [4, 29, 14, 9], [25, 29, 14, 9], [46, 29, 14, 9]], threads: [],
  lines: [[[27, 9.5], [37, 9.5]], [[32, 9.5], [32, 21]], [[11, 29], [11, 21], [53, 21], [53, 29]], [[32, 21], [32, 29]]],
};
const LINE: CardMapShape = { boxes: [], threads: [], lines: [[[3, 24], [61, 24]], [[10, 21], [10, 27]], [[24, 21], [24, 27]], [[38, 21], [38, 27]], [[52, 21], [52, 27]]] };
const NOTES: CardMapShape = { boxes: [[6, 7, 15, 12], [25, 7, 15, 12], [44, 7, 15, 12], [6, 25, 15, 12], [25, 25, 15, 12]], threads: [], lines: [] };
const GHOSTS: readonly [RegExp, CardMapShape][] = [[/^(person|house)$/, FAMILY], [/^(place|studio-place)$/, COAST], [/^event$/, LINE]];

const ROOM = 1600, MOST = 90, n0 = (n: number): number => Math.round(n);
/** A Board as it stands: each note where it is, its ties, and the shape under a preset's notes. `time`: a Timeline's, a line of time while nothing is on it. `plan`: a Page's own Plan, a list. */
export function boardPiece(name: string, all: readonly Box[], line?: DeskTermId, time = false, plan = false): BoardPiece {
  const boxes = liveBoxes(all as Box[]), here = boxes.filter((b) => b.kind === 'text' || b.kind === 'ink' || (b.kind === 'page-pin' && b.onCanvas !== false)).slice(0, MOST), land = boxes.some((b) => b.kind === 'board-meta' && b.land);
  const none = { name, line, at: [0, 0, 64, 44] as const, notes: [], ground: [], ties: [] };
  if (land) return { ...none, small: COAST, ghost: false };
  if (!here.length) {
    const ids = kindsOn(boxes).map((k) => k.id);
    return { ...none, small: GHOSTS.find(([is]) => ids.some((id) => is.test(id)))?.[1] ?? (time ? LINE : NOTES), ghost: true };
  }
  if (plan) return { ...none, small: null, ghost: false, rows: here.map((b) => (b.parentId ? 1 : 0)) };
  const notes = here.map((b): Rect => [n0(b.x * ROOM), n0(b.y * ROOM), n0(b.w * ROOM), n0(Math.max(b.h * ROOM, 60))]), mid = new Map(here.map((b, i) => [b.id, `${n0(notes[i][0] + notes[i][2] / 2)} ${n0(notes[i][1] + notes[i][3] / 2)}`]));
  const x0 = Math.min(...notes.map((r) => r[0])), y0 = Math.min(...notes.map((r) => r[1])), x1 = Math.max(...notes.map((r) => r[0] + r[2])), y1 = Math.max(...notes.map((r) => r[1] + r[3]));
  return {
    name, line, notes, small: null, ghost: false, at: [x0 - 50, y0 - 50, x1 - x0 + 100, y1 - y0 + 100], ground: groundsOf(here),
    ties: boxes.flatMap((b) => { const a = b.kind === 'connection' && b.connA ? mid.get(b.connA) : undefined, z = b.connB ? mid.get(b.connB) : undefined; return a && z ? [`M${a}L${z}`] : []; }),
  };
}

const AS_PLAIN = { id: '', group: '', kind: 'prose' };
/** A Page by the names of its Sections; with none, a sheet with its name alone. */
export const pagePiece = (name: string, sections: readonly string[], script = false, line?: DeskTermId): PagePiece => ({ name, line, of: sections.length ? paged({ ...AS_PLAIN, kind: script ? 'screenplay' : 'prose' }, sections) : { sheets: script ? ['script'] : ['named'], more: false } });

/** What a type will make, by the act that makes it (projectGuideActs.ts). `plan`: her Plan tick, which that act honours. */
export function typePieces(type: ProjectType, t: (k: DeskTermId) => string, plan = true): Pieces {
  const steps = plan && type.plan?.structure ? PLAN_PRESETS.find((x) => x.id === type.plan?.structure) : undefined;
  return {
    pages: type.pages.map((p, i) => {
      const preset = PRESETS.find((x) => x.id === p.preset), name = p.name ? t(p.name) : preset?.label ?? '', line = type.room?.pages[i];
      return preset ? { name, line, of: paged(preset, bornParts(preset)) } : pagePiece(name, p.sections ?? [], false, line);
    }),
    boards: type.boards.map((b, i) => {
      const piece = boardPiece(t(b.name), boxesFor(b, t), type.room?.boards[i], b.deck === 'timeline');
      if (steps && type.plan?.board === i) return { ...piece, small: null, ghost: false, rows: steps.rows.map((r) => r.depth) };
      return piece.ghost && /Places$/.test(b.name) ? { ...piece, small: COAST } : piece;
    }),
  };
}

export const BoardPicture = memo(function BoardPicture({ of }: { of: BoardPiece }) {
  if (of.small) return <SmallMap of={of.small} />;
  if (of.rows) return <svg className="wz-shape wz-pp-rows" viewBox="0 0 64 44" aria-hidden="true">{of.rows.slice(0, 7).map((d, i) => <g key={i}><rect x={4 + d * 6} y={3.4 + i * 5.6} width={3.4} height={3.4} /><path d={`M${11 + d * 6} ${5.1 + i * 5.6}H${[52, 44, 57, 40, 49, 55, 43][i]}`} data-k="soft" /></g>)}</svg>;
  return (
    <svg className="wz-shape" viewBox={of.at.join(' ')} aria-hidden="true">
      {of.ground.map((l, i) => <path key={`g${i}`} d={l.d} data-k={l.k} />)}
      {of.ties.map((d, i) => <path key={`t${i}`} d={d} data-k="soft" />)}
      {of.notes.map(([x, y, w, h], i) => <g key={i} className="wz-shape-note"><rect x={x} y={y} width={w} height={h} /><path d={`M${x + 24} ${y + 34}h${Math.min(w - 48, 130)}`} /></g>)}
    </svg>
  );
});

// A PROJECT'S PICTURE, in a frame of 560 by 320: its Pages one behind the other, its Boards beside them, the whole as large as it fits
const WIDE = 560, TALL = 320, SHEET = 302 / 379, BOARD = 64 / 44;
function places(pages: number, boards: number): { pages: Rect[]; boards: Rect[] } {
  const sh = pages > 3 ? 236 : 262, sw = sh * SHEET, most = boards ? 268 : 500, step = pages > 1 ? Math.min(sw * (boards ? 0.66 : 0.86), (most - sw) / (pages - 1)) : 0, pw = sw + step * (pages - 1);
  const across = boards > 2 ? 2 : 1, down = Math.ceil(boards / across), gap = 14, bh = boards === 1 ? 168 : boards === 2 ? 124 : boards < 5 ? 112 : 80, bw = bh * BOARD, all = boards ? across * bw + (across - 1) * gap : 0;
  const wide = pw + (boards ? 30 + all : 0), s = Math.min(1, (WIDE - 36) / wide), x0 = (WIDE - wide * s) / 2, rect = (x: number, y: number, w: number, h: number): Rect => [x0 + x * s, TALL / 2 + y * s, w * s, h * s];
  return {
    pages: Array.from({ length: pages }, (_, i) => rect(i * step, -sh / 2, sw, sh)),
    boards: Array.from({ length: boards }, (_, i) => { const row = Math.floor(i / across), tall = down * bh + (down - 1) * gap, alone = boards % across === 1 && i === boards - 1 && across > 1 ? 0 : i % across; return rect(pw + 30 + alone * (bw + gap), -tall / 2 + row * (bh + gap), bw, bh); }),
  };
}
const r1 = (n: number): string => n.toFixed(1);
const In = ({ at: [x, y, w, h], pad = 0, children }: { at: Rect; pad?: number; children: ReactNode }) => <svg x={r1(x + pad)} y={r1(y + pad)} width={r1(w - pad * 2)} height={r1(h - pad * 2)} overflow="visible">{children}</svg>;

export const ProjectPicture = memo(function ProjectPicture({ of }: { of: Pieces }) {
  const boards = of.boards.slice(0, 6), at = places(of.pages.length, boards.length);
  return (
    <svg className="wz-pp" viewBox={`0 0 ${WIDE} ${TALL}`} aria-hidden="true">
      {of.pages.map((p, i) => <In key={`p${i}`} at={at.pages[i]}><OneSheet of={p.of} /></In>)}
      {boards.map((b, i) => <g key={`b${i}`} data-ghost={b.ghost ? '' : undefined}><rect className="wz-pp-board" x={r1(at.boards[i][0])} y={r1(at.boards[i][1])} width={r1(at.boards[i][2])} height={r1(at.boards[i][3])} /><In at={at.boards[i]} pad={7}><BoardPicture of={b} /></In></g>)}
    </svg>
  );
});

/** Every piece by itself, with its name and what it is for. */
export function NamedPieces({ of, pages, boards, say }: { of: Pieces; pages: ReactNode; boards: ReactNode; say: (k: DeskTermId) => string }) {
  const many = of.pages.length + of.boards.length > 4;
  const row = (name: string, line: DeskTermId | undefined, picture: ReactNode, i: number) => <li key={i}>{picture}<span><b>{name}</b>{line && <span>{say(line)}</span>}</span></li>;
  return (
    <div className="wz-pp-all" data-many={many ? '' : undefined}>
      <h4>{pages}</h4>
      <ul data-pieces="pages">{of.pages.map((p, i) => row(p.name, p.line, <OneSheet of={p.of} />, i))}</ul>
      {of.boards.length > 0 && <><h4>{boards}</h4><ul data-pieces="boards">{of.boards.map((b, i) => row(b.name, b.line, <span className="wz-pp-stand" data-ghost={b.ghost ? '' : undefined} aria-hidden="true"><BoardPicture of={b} /></span>, i))}</ul></>}
    </div>
  );
}
