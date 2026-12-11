import type { Box } from '../../types';
import { getPageLinksOf, getPagePlanIds } from '../../store/persistence';
import { shownPlanId } from '../../store/planShowing';
import { liveBoxes } from '../../store/boxTombstones';
import { cardLines, shapeFromBoard, type BoardShape, type CardLine } from '../../store/boardPreset';
import { listOf } from '../railData';
import { getBoxes } from '../railMemory';
import { cleanName } from '../parts';
import { NAME_MAX, planBoardRows, shapeFromPage, typedName, type PresetShape } from './myPresets';

// A PROJECT'S SHAPE (PRESETS-B; Fable, Dec 10, 6:25 pm: GO on the plan's five lines). KEPT: each Page in order with the name she typed and its shape as a Page preset; each Board with the name she typed and its shape as a
// Board preset; which Boards are linked to which Page, and which is a Page's Plan Board (its rows then stand on that Board, under the Page preset's own rule for row names); the box's colour and letters, never its picture.
// NEVER HER WORDS beyond those names and the Card first lines she ticks. Positions only: no id of anything of hers.

export interface ProjectShapePage extends PresetShape { name?: string }
/** `at`: the Page whose Doc the Board sits in. `links`: Pages it is linked to. `planOf`: the Page it is the Plan of. `joins`: [Card, Section] of that Plan's rows. All are positions. */
export interface ProjectShapeBoard extends BoardShape { name?: string; at?: number; links?: number[]; planOf?: number; joins?: [number, number][] }
export interface ProjectShape { box?: { letters?: string; colour?: string }; pages: ProjectShapePage[]; boards: ProjectShapeBoard[] }

/** A Board as the save box reads it: its Cards' first lines, the ones its Plan keeps without a tick, and where it belongs. */
export interface ReadBoard { key: string; name?: string; all: Box[]; lines: CardLine[]; plan: ReadonlySet<string>; at?: number; links: number[]; planOf?: number; joins: [number, number][] }
export interface ProjectRead { box?: ProjectShape['box']; pages: ProjectShapePage[]; boards: ReadBoard[] }

export const tickKey = (board: string, card: string): string => `${board} ${card}`;

const joined = (a: string, b: string): boolean => getPageLinksOf(a).some((l) => l.bEntryId === b && !l.aBoxId && !l.bBoxId);

/** The Project as it stands, read once. `untitled` is the app's own stand-in name, never kept as hers. */
export function readProject(drawerId: string, untitled: string): ProjectRead {
  const { docs, boards: loose } = listOf(drawerId);
  // a Page's rows are one of its OWN Plans: the one showing, else its first. A Page may SHOW the Project's series Plan, which is the Project's Board and is kept as one, its words by her ticks.
  const plans = docs.map(({ parts }): string | null => {
    const own = getPagePlanIds(parts[0].id);
    const showing = shownPlanId(parts[0].id);
    return showing && own.includes(showing) ? showing : own[0] ?? null;
  });
  const pages = docs.map(({ set, parts }, i): ProjectShapePage => {
    const shape = shapeFromPage(parts[0].id, plans[i]);
    const own = parts.length === 1 ? cleanName(parts[0].pageSettings?.name ?? '').slice(0, NAME_MAX) : '';
    const name = own || typedName(set?.title, parts[0].id, untitled);
    if (!shape) return { ...(name ? { name } : {}), sections: [{ level: 0 }], rows: [] };
    const { words: _words, ...bare } = shape;
    void _words;
    return { ...(name ? { name } : {}), ...bare };
  });

  const found = [
    ...docs.flatMap((d, i) => d.boards.map((board) => ({ board, at: i as number | undefined }))),
    ...loose.map(({ board }) => ({ board, at: undefined as number | undefined })),
  ];
  const boards = found.map(({ board, at }): ReadBoard => {
    const all = liveBoxes(board.boxes);
    const lines = cardLines(all);
    const planOf = docs.findIndex((d, i) => d.parts[0].planBoardId === board.id && plans[i] === board.id);   // its Page's first Plan, and the one kept
    const rows = planOf >= 0 ? planBoardRows(docs[planOf].parts[0].id, board.id) : [];
    if (planOf >= 0) pages[planOf] = { ...pages[planOf], rows: [] };   // the Board carries them
    const joins = rows.flatMap(({ boxId, row }): [number, number][] => {
      const card = lines.findIndex((l) => l.id === boxId);
      return card >= 0 && row.section !== undefined ? [[card, row.section]] : [];
    });
    const links = docs.flatMap((d, i) => (d.parts.some((p) => joined(p.id, board.id) || joined(board.id, p.id)) ? [i] : []));
    const name = cleanName((board.text ?? '').split('\n')[0]).slice(0, NAME_MAX);
    return { key: board.id, ...(name ? { name } : {}), all, lines, plan: new Set(rows.map((r) => r.boxId)), ...(at !== undefined ? { at } : {}), links, ...(planOf >= 0 ? { planOf } : {}), joins };
  });

  const look = getBoxes()[drawerId];
  const box = { ...(look?.letters !== undefined ? { letters: look.letters } : {}), ...(look?.colour ? { colour: look.colour } : {}) };
  return { ...(Object.keys(box).length ? { box } : {}), pages, boards };
}

export function shapeFromProject(read: ProjectRead, ticked: ReadonlySet<string>): ProjectShape {
  return {
    ...(read.box ? { box: read.box } : {}),
    pages: read.pages,
    boards: read.boards.map((b): ProjectShapeBoard => ({
      ...shapeFromBoard(b.all, new Set(b.lines.filter((l) => b.plan.has(l.id) || ticked.has(tickKey(b.key, l.id))).map((l) => l.id))),
      ...(b.name ? { name: b.name } : {}), ...(b.at !== undefined ? { at: b.at } : {}), ...(b.links.length ? { links: b.links } : {}),
      ...(b.planOf !== undefined ? { planOf: b.planOf } : {}), ...(b.joins.length ? { joins: b.joins } : {}),
    })),
  };
}
