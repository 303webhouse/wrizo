// HER GOALS (Nick, Dec 30, 5:30 pm: "yes for A": Wrizo may save them; Fable). Two kinds: words, for a Project or for all she writes, by a day or by none; and a habit, so many days a week. Kept with the account as one fact, `goals`, a field a goal and a
// stamp a field, so two devices that each made one keep both (reorg/prefsSaved.ts). Counted only upward: a day she did not write is never counted, shown or mentioned, and a date that passes changes nothing.
import { useSyncExternalStore } from 'react';
import { getPref, prefsVersion, setPref, subscribePrefs } from '../reorg/prefsSaved';
import type { HerRecord } from './record';
import { dayOf } from './record';

export const GOALS_FACT = 'goals';
const MOST = 60;
export type Goal = { id: string; made: string; /** when she reached it */ done?: string } & ({ kind: 'words'; n: number; project?: string; by?: string } | { kind: 'habit'; days: number });

const isDay = (v: unknown): v is string => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const isTime = (v: unknown): v is string => typeof v === 'string' && !Number.isNaN(Date.parse(v));
/** What is kept of one goal, read with care: an older or a newer app, or another device, may have written it. */
export function goalOf(id: string, v: unknown): Goal | null {
  if (!v || typeof v !== 'object') return null;
  const g = v as Record<string, unknown>;
  if (!isTime(g.made)) return null;
  const base = { id, made: g.made, ...(isTime(g.done) ? { done: g.done } : {}) };
  if (g.kind === 'words' && typeof g.n === 'number' && Number.isFinite(g.n) && g.n >= 1) return { ...base, kind: 'words', n: Math.round(g.n), ...(typeof g.project === 'string' && g.project ? { project: g.project } : {}), ...(isDay(g.by) ? { by: g.by } : {}) };
  if (g.kind === 'habit' && typeof g.days === 'number' && g.days >= 1 && g.days <= 7) return { ...base, kind: 'habit', days: Math.round(g.days) };
  return null;
}
const fields = (): Record<string, unknown> => { const { at: _at, fieldAt: _f, ...rest } = (getPref(GOALS_FACT) ?? { at: '' }) as Record<string, unknown>; void _at; void _f; return rest; };
export function goals(): Goal[] {
  return Object.entries(fields()).map(([id, v]) => goalOf(id, v)).filter((g): g is Goal => !!g).sort((a, b) => (a.made < b.made ? -1 : 1));
}
let seen = -1, kept: Goal[] = [];
export const useGoals = (): Goal[] => useSyncExternalStore(subscribePrefs, () => { const v = prefsVersion(); if (v !== seen) { seen = v; kept = goals(); } return kept; });

function put(id: string, value: unknown): void {
  const was = (getPref(GOALS_FACT) ?? { at: '' }) as { fieldAt?: Record<string, string> }, stamps = { ...(was.fieldAt ?? {}) }, all: Record<string, unknown> = { ...fields(), [id]: value };
  stamps[id] = new Date(Math.max(Date.now(), stamps[id] ? Date.parse(stamps[id]) + 1 : 0)).toISOString();
  // a goal she took away is a 0 with its stamp, so another device takes it away too; the oldest of those go when there are many
  const gone = Object.keys(all).filter((k) => all[k] === 0).sort((a, b) => ((stamps[a] ?? '') < (stamps[b] ?? '') ? -1 : 1));
  for (const k of gone.slice(0, Math.max(0, Object.keys(all).length - MOST))) { delete all[k]; delete stamps[k]; }
  setPref(GOALS_FACT, { ...all, fieldAt: stamps });
}
const bare = (g: Goal): Record<string, unknown> => { const { id: _id, ...rest } = g; void _id; return rest; };
export type NewGoal = { kind: 'words'; n: number; project?: string; by?: string } | { kind: 'habit'; days: number };
export function addGoal(g: NewGoal): string { const id = `g${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`; put(id, { ...g, made: new Date().toISOString() }); return id; }
export const keepGoal = (g: Goal): void => put(g.id, bare(g));
/** Taken away, and the act that brings it back. */
export function removeGoal(g: Goal): () => void { put(g.id, 0); return () => put(g.id, bare(g)); }

export interface Progress { have: number; need: number; /** 0 to 1 */ part: number; reached: boolean; /** a habit: the days she wrote this week, Monday first */ week?: string[] }
/** How far she is. A Project's words are the words that stand in it; without a Project, what she has written since she set it. */
export function progressOf(g: Goal, r: HerRecord, wordsIn: (project: string) => number, now = Date.now()): Progress {
  if (g.kind === 'habit') {
    const since = dayOf(Date.parse(g.made)), d = new Date(now), monday = new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)), from = dayOf(monday.getTime());
    return { have: r.dates.filter((x) => x >= since).length, need: 0, part: 0, reached: false, week: r.dates.filter((x) => x >= from) };
  }
  const made = Date.parse(g.made), have = g.project ? wordsIn(g.project) : r.written.reduce((n, w) => (w.at >= made ? n + w.words : n), 0);
  return { have, need: g.n, part: Math.min(1, have / g.n), reached: have >= g.n };
}
