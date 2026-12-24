import type { Box, CardKindDef } from '../types';
import { liveBoxes } from './boxTombstones';
import { landRecord } from './boardLand';
import { boardStructure, type OutlineNode } from './boardStructure';
import { kindsOn } from './cardKinds';
import { splitOutlineText } from './outlineRow';
import { PEOPLE_FIELD_IDS, PEOPLE_KIND_IDS } from './peopleKinds';
import { keptShape } from './cardShape';

// A BOARD'S SHAPE (PRESETS-B; Fable, Dec 10, 11:30 am: GO on the plan's nine lines). Pure: what a saved Board preset keeps of a Board, and the Board it makes.
// KEPT: the kind of Board and the view it opens in, its canvas, lane names; each Card's place, size, colour, shape, turn, lane, order and level; the kinds of Card with their field names; the
// question under a Card. NEVER HER WORDS: no Card text, field value, picture, drawing, placed Page, line between Cards or tag, and no id of anything of hers.
// The two People kinds keep their fixed ids and their fields' (Fable, Dec 22: "they are the app's kinds, not hers"; store/peopleKinds.ts), so the family chart and the pickers still know them.
// ONE EXCEPTION, hers to make: a Card's first line is kept where she ticks it (`ticked`), all unticked to start.

export const TITLE_MAX = 120;

export interface ShapeField { name: string; type: 'text' | 'link'; to?: number | 'page'; id?: string }   // `to`: the position of a kind in `kinds`, or a Page; `id`: a People kind's own field
export interface ShapeKind { name: string; fields: ShapeField[]; app?: string }   // `app`: which of the app's kinds this is (person, house)
/** `ask` is Box.prompt, `hint` Box.planHint; `lane`, `parent` and `kind` are positions in `lanes`, `cards` and `kinds`. */
export interface ShapeCard {
  x: number; y: number; w: number; h: number; colour?: string; ask?: string; hint?: string; lane?: number; seq?: number; parent?: number; kind?: number; hand?: true; title?: string; cardShape?: string; cardTurn?: number;
}
export interface BoardShape {
  boardKind?: Box['boardKind']; view?: Box['homeView']; canvas?: { w: number; h: number }; lanes: string[]; kinds: ShapeKind[]; cards: ShapeCard[];
  land?: Omit<NonNullable<Box['land']>, 'at'>;   // a Map Board's land, its look and 2D or 3D; the new Board gives it its own time
}
export interface CardLine { id: string; title: string; lane?: string; level: number; colour?: string }

// a Card of the shape: written on the Board itself. A Card that mirrors a Page (`sourceEntryId`) and a saved talk are not.
const isOwnCard = (b: Box): boolean => b.kind === 'text' && !b.sourceEntryId && !b.talk;
const firstLine = (text: string | undefined): string => splitOutlineText(text).title.replace(/\s+/g, ' ').trim().slice(0, TITLE_MAX);

/** The Board's Cards in its own order: lane by lane, each lane's tree in order. */
function ordered(boxes: Box[]): { card: Box; level: number; lane: number; laneTitle: string; parent?: string }[] {
  const live = liveBoxes(boxes);
  const meta = live.find((b) => b.kind === 'board-meta');
  const own = live.filter(isOwnCard);
  const byId = new Map(own.map((b) => [b.id, b]));
  const out: { card: Box; level: number; lane: number; laneTitle: string; parent?: string }[] = [];
  boardStructure(meta ? [meta, ...own] : own).lanes.forEach((lane) => {
    const at = (meta?.lanes ?? []).findIndex((l) => l.id === lane.id);
    const walk = (nodes: OutlineNode[], level: number, parent?: string): void => {
      for (const n of nodes) {
        const card = byId.get(n.boxId);
        if (!card) continue;
        out.push({ card, level, lane: at, laneTitle: lane.title, parent });
        walk(n.children, level + 1, card.id);
      }
    };
    walk(lane.items, 0);
  });
  return out;
}

/** "What It Will Make": every Card's first line, so she can tick the ones to keep. */
export function cardLines(boxes: Box[]): CardLine[] {
  return ordered(boxes).map(({ card, level, laneTitle }) => ({
    id: card.id, title: firstLine(card.text), ...(laneTitle ? { lane: laneTitle } : {}), level, ...(card.color ? { colour: card.color } : {}),
  }));
}

function kindShapes(defs: CardKindDef[]): ShapeKind[] {
  return defs.map((def) => {
    const app = PEOPLE_KIND_IDS.has(def.id) ? def.id : undefined;
    return {
      name: def.name, ...(app ? { app } : {}),
      fields: def.fields.filter((f) => !f.hidden).map((f) => {
        const at = f.to && f.to !== 'page' ? defs.findIndex((d) => d.id === f.to) : -1;
        const to: number | 'page' | undefined = f.to === 'page' ? 'page' : at >= 0 ? at : undefined;
        return { name: f.name, type: f.type, ...(to !== undefined ? { to } : {}), ...(app && PEOPLE_FIELD_IDS.has(f.id) ? { id: f.id } : {}) };
      }),
    };
  });
}

export function shapeFromBoard(boxes: Box[], ticked: ReadonlySet<string>): BoardShape {
  const meta = liveBoxes(boxes).find((b) => b.kind === 'board-meta');
  const defs = kindsOn(boxes);
  const rows = ordered(boxes);
  const cards = rows.map(({ card, lane, parent }): ShapeCard => {
    const up = parent ? rows.findIndex((r) => r.card.id === parent) : -1;
    const kind = card.cardKind ? defs.findIndex((d) => d.id === card.cardKind) : -1;
    const title = ticked.has(card.id) ? firstLine(card.text) : '';
    return {
      x: card.x, y: card.y, w: card.w, h: card.h,
      ...(card.color ? { colour: card.color } : {}), ...(card.prompt ? { ask: card.prompt } : {}), ...(card.planHint ? { hint: card.planHint } : {}),
      ...(lane >= 0 ? { lane } : {}), ...(card.seq != null ? { seq: card.seq } : {}), ...(up >= 0 ? { parent: up } : {}), ...(kind >= 0 ? { kind } : {}),
      ...(card.sizedByHand ? { hand: true as const } : {}), ...keptShape(card), ...(title ? { title } : {}),
    };
  });
  const kept = landRecord(meta?.land);
  return {
    ...(kept?.held ? { land: { held: kept.held, ...(kept.look ? { look: kept.look } : {}), ...(kept.view ? { view: kept.view } : {}), ...(kept.cover !== undefined ? { cover: kept.cover } : {}) } } : {}),
    ...(meta?.boardKind ? { boardKind: meta.boardKind } : {}), ...(meta?.homeView ? { view: meta.homeView } : {}),
    ...(meta?.canvasW && meta?.canvasH ? { canvas: { w: meta.canvasW, h: meta.canvasH } } : {}),
    lanes: (meta?.lanes ?? []).map((l) => l.title), kinds: kindShapes(defs), cards,
  };
}

/** The boxes of a new Board of this shape: every id new, nothing pointing back. */
export function boardFromShape(shape: BoardShape, newId: () => string, now: string): Box[] {
  const none = (id: string, kind: Box['kind']): Box => ({ id, kind, x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: now });
  const lanes = shape.lanes.map((title) => ({ id: newId(), title }));
  const metaId = newId();
  const kindIds = shape.kinds.map((k) => (k.app && PEOPLE_KIND_IDS.has(k.app) ? k.app : newId()));
  const defs: Box[] = shape.kinds.map((k, i) => ({
    ...none(`kind-${kindIds[i]}`, 'connection'),
    cardKindDef: {
      id: kindIds[i], name: k.name,
      fields: k.fields.map((f) => {
        const to = f.to === 'page' ? 'page' : typeof f.to === 'number' ? kindIds[f.to] : undefined;
        return { id: k.app && f.id && PEOPLE_FIELD_IDS.has(f.id) ? f.id : newId(), name: f.name, type: f.type, ...(to ? { to } : {}) };
      }),
    },
  }));
  const cardIds = shape.cards.map(() => newId());
  const seqd = shape.cards.some((c) => c.seq !== undefined);   // an ordered Board keeps its order whole: every Card gets its place
  const cards: Box[] = shape.cards.map((c, i) => ({
    id: cardIds[i], kind: 'text', x: c.x, y: c.y, w: c.w, h: c.h, z: i + 1, text: c.title ?? '', updatedAt: now,
    ...(c.colour ? { color: c.colour } : {}), ...(c.ask ? { prompt: c.ask } : {}), ...(c.hint ? { planHint: c.hint } : {}),
    ...(c.lane !== undefined && lanes[c.lane] ? { laneId: lanes[c.lane].id } : {}), ...(seqd ? { seq: i + 1 } : {}),
    ...(c.parent !== undefined && cardIds[c.parent] ? { parentId: cardIds[c.parent] } : {}),
    ...(c.kind !== undefined && kindIds[c.kind] ? { cardKind: kindIds[c.kind] } : {}), ...(c.hand ? { sizedByHand: true as const } : {}), ...keptShape(c),
  }));
  const meta: Box = {
    ...none(metaId, 'board-meta'),
    ...(shape.boardKind ? { boardKind: shape.boardKind } : {}), ...(shape.view ? { homeView: shape.view } : {}),
    ...(shape.canvas ? { canvasW: shape.canvas.w, canvasH: shape.canvas.h } : {}), ...(lanes.length ? { lanes } : {}),
    ...(shape.land ? { land: { ...shape.land, at: now } } : {}),
  };
  const bare = !shape.boardKind && !shape.view && !shape.canvas && !lanes.length && !shape.land;
  return [...(bare ? [] : [meta]), ...cards, ...defs];
}
