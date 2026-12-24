import type { Box } from '../types';
import type { Held } from './cast';
import { stripCites } from './citeMarks';
import { whenOf } from './eventKind';
import { promptToShow } from './guided';
import { escapeTyped } from './hiddenMarks';
import { stripLine } from './markRuns';
import { walkOrder } from './walk';

// HER TIMELINE ON HER PAGE, ITS READING (FIX; Fable, Dec 24, 12:10 am; world-sections-build-brief-dec23.md sections 1, 2, 5). Pure: nothing here writes or reads the clock -
// every press hands in its time. The law: BY ITSELF a Timeline shows nothing; an event is on her Page only because she let it in, in the words she held then, at the place it had then. What is drawn is
// worked out each time; the Board may change and the Page does not, until she presses Take It.
// THE SHAPE is TRUST's approved tip 0 (`pageSettings.builds`), no key added.

export type { Held };   // `mine` is her copy; `was`, what the Card said that day, kept only where she trimmed it (store/cast.ts)
export interface TimelineCard {
  who?: { in: boolean; at: string };
  held?: { when?: Held; line?: Held; words?: Held };
  place?: { v: number; at: string };
  show?: { words?: { on: boolean; at: string } };
}
export interface TimelineBuilds {
  kind: 'timeline';
  board: { id: string; at: string };
  head?: { v: string; at: string };
  own?: { v: boolean; at: string };
  cards?: Record<string, TimelineCard>;
}
export interface EventNow { card: string; when: string; line: string; words: string }   // what the Card says today
export interface EventShown extends EventNow { gone: boolean }
export type Field = 'when' | 'line' | 'words';
export interface Change { gone?: true; moved?: true; fields?: { field: Field; was: string; now: string }[] }

const TAG = /(^|[\s([{"'“‘«])#\p{L}[\p{L}\p{M}\p{N}_/-]*/gu;
// a Card's line as it may stand on her Page: what it shows, without its cite codes and its tags (section 1: never tags)
const shownOf = (line: string): string => stripLine(stripCites(line).trimStart(), { lists: true }).replace(TAG, '$1').replace(/\s{2,}/g, ' ').replace(/\s+([.,;:!?])/g, '$1').trim();

/** The events offered: her Board's one order; never a Card made by Save This Talk, never one that holds only the app's question (section 1). */
export function eventsOf(boxes: Box[], words = { event: 'Event', when: 'When' }): EventNow[] {
  return walkOrder(boxes).flatMap((b) => {
    if (b.talk || promptToShow(b)) return [];
    const lines = (b.text ?? '').split('\n').map(shownOf).filter(Boolean);
    const when = whenOf(boxes, b, words)?.trim() ?? '';
    return lines.length || when ? [{ card: b.id, when, line: lines[0] ?? '', words: lines.slice(1).join('\n') }] : [];
  });
}

const cardOf = (b: TimelineBuilds, id: string): TimelineCard => b.cards?.[id] ?? {};
const withCard = (b: TimelineBuilds, id: string, more: TimelineCard): TimelineBuilds => ({ ...b, cards: { ...(b.cards ?? {}), [id]: { ...cardOf(b, id), ...more } } });
const isIn = (b: TimelineBuilds, id: string): boolean => cardOf(b, id).who?.in === true;
const wordsOn = (b: TimelineBuilds, id: string): boolean => cardOf(b, id).show?.words?.on === true;
// the let-in Cards, in the Page's own order (the order held, not the Board's)
const letInIds = (b: TimelineBuilds): string[] => Object.keys(b.cards ?? {}).filter((id) => isIn(b, id)).sort((a, c) => (cardOf(b, a).place?.v ?? 0) - (cardOf(b, c).place?.v ?? 0) || (a < c ? -1 : 1));

// where a Card goes among those that hold a place: after the nearest one before it on the Board; with none before, ahead of them all
function placeFor(b: TimelineBuilds, events: EventNow[], id: string): number {
  const at = events.findIndex((e) => e.card === id);
  const placed = Object.entries(b.cards ?? {}).filter(([k, c]) => k !== id && c.place).map(([k, c]) => ({ k, v: (c.place as { v: number }).v }));
  if (!placed.length) return Math.max(0, at);
  const before = events.slice(0, Math.max(0, at)).reverse().map((e) => placed.find((p) => p.k === e.card)).find(Boolean);
  if (!before) return Math.min(...placed.map((p) => p.v)) - 1;
  const next = placed.map((p) => p.v).filter((v) => v > before.v);
  return next.length ? (before.v + Math.min(...next)) / 2 : before.v + 1;
}

const hold = (v: string, at: string): Held => ({ mine: v, at });

/** One event let in: her copy of its words as the Card says them now, at the place it has now. One she had before keeps her copy. */
export function letIn(b: TimelineBuilds, events: EventNow[], id: string, now: string): TimelineBuilds {
  const e = events.find((x) => x.card === id);
  if (!e || isIn(b, id)) return b;
  const c = cardOf(b, id);
  const held = { ...(c.held ?? {}) };
  held.when ??= hold(e.when, now);
  held.line ??= hold(e.line, now);
  if (wordsOn(b, id)) held.words ??= hold(e.words, now);
  return withCard(b, id, { who: { in: true, at: now }, held, place: c.place ?? { v: placeFor(b, events, id), at: now } });
}

export const takeOff = (b: TimelineBuilds, id: string, now: string): TimelineBuilds => withCard(b, id, { who: { in: false, at: now } });

/** This event and every one before it on the Board. One she took off stays off, unless it is the row she pressed. */
export function upToHere(b: TimelineBuilds, events: EventNow[], id: string, now: string): TimelineBuilds {
  const end = events.findIndex((x) => x.card === id);
  return events.slice(0, end + 1).reduce((acc, e) => (e.card !== id && cardOf(acc, e.card).who?.in === false ? acc : letIn(acc, events, e.card, now)), b);
}

/** "Words": written on each listed event's own (no `all`); her copy of the words only for an event that is in. */
export function pressWords(b: TimelineBuilds, events: EventNow[], on: boolean, now: string): TimelineBuilds {
  return events.reduce((acc, e) => {
    const held = { ...(cardOf(acc, e.card).held ?? {}) };
    if (on && isIn(acc, e.card)) held.words ??= hold(e.words, now);
    return withCard(acc, e.card, { show: { words: { on, at: now } }, ...(Object.keys(held).length ? { held } : {}) });
  }, b);
}

/** Her trim of a held word: the Card is not touched, and `was` keeps what it said that day. */
export function trim(b: TimelineBuilds, id: string, field: Field, text: string, now: string): TimelineBuilds {
  const held = cardOf(b, id).held?.[field];
  if (!held) return b;
  const said = held.was ?? held.mine;
  return withCard(b, id, { held: { ...cardOf(b, id).held, [field]: { mine: text, ...(text === said ? {} : { was: said }), at: now } } });
}

/** What stands on the Page: the let-in events in the held order, in her held words. */
export function shows(b: TimelineBuilds, events: EventNow[]): EventShown[] {
  const live = new Set(events.map((e) => e.card));
  return letInIds(b).map((id) => {
    const h = cardOf(b, id).held ?? {};
    return { card: id, when: h.when?.mine ?? '', line: h.line?.mine ?? '', words: wordsOn(b, id) ? h.words?.mine ?? '' : '', gone: !live.has(id) };
  });
}

// the longest run of the Page's order that the Board still keeps: whatever falls outside it is what she moved
function moved(pageOrder: string[], boardOrder: string[]): Set<string> {
  const rank = new Map(boardOrder.map((id, i) => [id, i]));
  const ids = pageOrder.filter((id) => rank.has(id));
  const best: string[][] = [];
  for (const id of ids) {
    const longest = best.filter((run) => (rank.get(run[run.length - 1]) as number) < (rank.get(id) as number)).sort((a, c) => c.length - a.length)[0] ?? [];
    best.push([...longest, id]);
  }
  const kept = new Set(best.sort((a, c) => c.length - a.length)[0] ?? []);
  return new Set(ids.filter((id) => !kept.has(id)));
}

/** What the Board says differently from what is held, per let-in Card. A trimmed word is not a change: the Card is compared with what it said that day. */
export function changed(b: TimelineBuilds, events: EventNow[]): Record<string, Change> {
  const byId = new Map(events.map((e) => [e.card, e]));
  const page = letInIds(b);
  const shifted = moved(page, events.map((e) => e.card));
  const out: Record<string, Change> = {};
  for (const id of page) {
    const e = byId.get(id);
    if (!e) { out[id] = { gone: true }; continue; }
    const fields = (['when', 'line', 'words'] as const).flatMap((field) => {
      const h = cardOf(b, id).held?.[field];
      if (!h || (field === 'words' && !wordsOn(b, id))) return [];
      const was = h.was ?? h.mine;
      return was === e[field] ? [] : [{ field, was, now: e[field] }];
    });
    if (fields.length || shifted.has(id)) out[id] = { ...(shifted.has(id) ? { moved: true as const } : {}), ...(fields.length ? { fields } : {}) };
  }
  return out;
}

/** "Take It": this event's words and place as the Board has them now. */
export function takeIt(b: TimelineBuilds, events: EventNow[], id: string, now: string): TimelineBuilds {
  const e = events.find((x) => x.card === id);
  if (!e || !isIn(b, id)) return b;
  const c = cardOf(b, id);
  const held = { ...(c.held ?? {}), when: hold(e.when, now), line: hold(e.line, now), ...(c.held?.words || wordsOn(b, id) ? { words: hold(e.words, now) } : {}) };
  const place = changed(b, events)[id]?.moved ? { v: placeFor(b, events, id), at: now } : c.place;
  return withCard(b, id, { held, place });
}

/** What goes out, as the markdown a Page holds (TRUST's one way): her line at its head, then each event, neighbours with one When under it once. Nothing let in: nothing at all. */
export function timelineMarkdown(b: TimelineBuilds, events: EventNow[]): string {
  const rows = shows(b, events);
  if (!rows.length) return '';
  const md = (s: string): string => escapeTyped(s, '', 0);
  const head = b.head?.v.trim() ? `>< *${md(b.head.v.trim())}*\n\n` : '';   // centred, as on the page
  return head + rows.map((r, i) => {
    const when = r.when && r.when !== rows[i - 1]?.when ? `*${md(r.when)}*\n` : '';
    return `${when}${r.line ? `**${md(r.line)}**` : ''}${r.words ? `\n${md(r.words)}` : ''}`;
  }).join('\n\n');
}
