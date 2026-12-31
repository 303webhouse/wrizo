// WHAT HER PROFILE IS MADE OF (Nick, Dec 30, 5:30 pm: "yes for B": the line about her, its colors and layout, what she chose to show; Fable). One fact with the account, `profile`, a stamp a field (reorg/prefsSaved.ts). Everything has a default, so a
// writer who has touched nothing has a whole page: the look of her theme, her initials, every number closed to others.
import { useSyncExternalStore } from 'react';
import { getPref, prefsVersion, setPref, subscribePrefs } from '../reorg/prefsSaved';

export const PROFILE_FACT = 'profile';
export const LINE_MAX = 120, WORKS_MAX = 24;
export type Art = 'rings' | 'squares' | 'signal' | 'sky' | 'strokes';
export const ARTS: readonly Art[] = ['rings', 'squares', 'signal', 'sky', 'strokes'];
export type Block = 'goals' | 'work' | 'numbers' | 'earned';
export const BLOCKS: readonly Block[] = ['goals', 'work', 'numbers', 'earned'];
export type Stat = 'words' | 'days' | 'sittings' | 'longest' | 'best' | 'quickest' | 'hour' | 'since';
export const STATS: readonly Stat[] = ['words', 'days', 'sittings', 'longest', 'best', 'quickest', 'hour', 'since'];
export interface ProfileLook {
  line: string; /** up to two letters; empty, her initials */ letters: string; /** #rrggbb; empty, the theme's own */ color: string; /** empty, the theme's own */ art: Art | '';
  /** the two columns, left and right */ columns: [Block[], Block[]];
  /** what is open to others: a number, a goal by its id, `earned`; a piece by its Page's id. Nothing is, until she opens it */ open: string[];
  /** the Pages she put here, in her order */ works: string[];
}
const COLUMNS: [Block[], Block[]] = [['goals', 'work'], ['numbers', 'earned']];
const words = (v: unknown, most: number): string => (typeof v === 'string' ? v.replace(/\s+/g, ' ').slice(0, most) : '');
const list = (v: unknown, most: number): string[] => (Array.isArray(v) ? [...new Set(v.filter((x): x is string => typeof x === 'string' && x.length > 0 && x.length < 80))].slice(0, most) : []);
/** Every block once, wherever she put it: one this app knows and hers does not name stands where it stands for everyone. */
export function columnsOf(v: unknown): [Block[], Block[]] {
  const given = Array.isArray(v) ? v : [], seen = new Set<Block>(), out = [0, 1].map((i) => (Array.isArray(given[i]) ? (given[i] as unknown[]) : []).filter((b): b is Block => BLOCKS.includes(b as Block) && !seen.has(b as Block) && !!seen.add(b as Block))) as [Block[], Block[]];
  COLUMNS.forEach((c, i) => c.forEach((b) => { if (!seen.has(b)) out[i as 0 | 1].push(b); }));
  return out;
}
export function lookOf(fact: Record<string, unknown> | null): ProfileLook {
  const f = fact ?? {};
  return { line: words(f.line, LINE_MAX), letters: [...words(f.letters, 8).replace(/\s/g, '')].slice(0, 2).join(''), color: typeof f.color === 'string' && /^#[0-9a-f]{6}$/i.test(f.color) ? f.color : '', art: ARTS.includes(f.art as Art) ? (f.art as Art) : '', columns: columnsOf(f.columns), open: list(f.open, 200), works: list(f.works, WORKS_MAX) };
}
let seenAt = -1, kept = lookOf(null);
export const useProfileLook = (): ProfileLook => useSyncExternalStore(subscribePrefs, () => { const v = prefsVersion(); if (v !== seenAt) { seenAt = v; kept = lookOf(getPref(PROFILE_FACT)); } return kept; });
export function setProfile(change: Partial<ProfileLook>): void {
  const was = (getPref(PROFILE_FACT) ?? { at: '' }) as Record<string, unknown>, { at: _at, fieldAt, ...rest } = was; void _at;
  const stamps: Record<string, string> = { ...((fieldAt as Record<string, string>) ?? {}) };
  for (const k of Object.keys(change)) stamps[k] = new Date(Math.max(Date.now(), stamps[k] ? Date.parse(stamps[k]) + 1 : 0)).toISOString();
  setPref(PROFILE_FACT, { ...rest, ...change, fieldAt: stamps });
}
/** Two letters of a name, as a mark is drawn. */
export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p));
  const first = (s: string): string => [...s].find((c) => /[\p{L}\p{N}]/u.test(c)) ?? '';
  return (parts.length > 1 ? first(parts[0]!) + first(parts[parts.length - 1]!) : [...(parts[0] ?? '')].filter((c) => /[\p{L}\p{N}]/u.test(c)).slice(0, 2).join('')).toUpperCase();
}
