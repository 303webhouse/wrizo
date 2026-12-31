// HER RECORD, READ FOR HER PROFILE (Fable, Dec 30; Nick, Dec 2 and Dec 30). Everything here is worked out when the profile opens, from what is already kept: the rows of her sittings (store/sessionLog.ts) and her Pages. Nothing is written.
// No number here can fall while she writes, none counts a day she did not write, and none is asked of anybody but her. A number with nothing behind it is null and is not shown.
//   Before RECORD_TRUE_SINCE a row's words and time are not hers (the whole Page's count, the time it stood open): from those rows only the days, the hour and the quick start are taken, which were always right.
import { RECORD_TRUE_SINCE, SITTING_GAP_MS } from '../store/sessionLog';
import type { SessionLog } from '../types';

export interface PageMark { id: string; at: number; words: number; name: string; note: boolean }
export interface Month { key: string; words: number }
export interface HerRecord {
  days: number; sittings: number; longestSec: number | null; bestDay: { day: string; words: number } | null; quickestSec: number | null; hour: number | null; hours: number[]; since: number | null;
  /** the days she wrote on, newest last, as local dates: a habit is counted from them */
  dates: string[];
  /** words a sitting since the record is right, by when: a goal in words with no Project is counted from them */
  written: { at: number; words: number }[];
  pages: PageMark[]; months: Month[]; pageWords: number;
}

const two = (n: number): string => String(n).padStart(2, '0');
export const dayOf = (at: number): string => { const d = new Date(at); return `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`; };
const monthOf = (at: number): string => dayOf(at).slice(0, 7);

export function readRecord(rows: readonly SessionLog[], pages: readonly PageMark[]): HerRecord {
  const true_ = Date.parse(RECORD_TRUE_SINCE), hours = new Array<number>(24).fill(0), days = new Set<string>(), byDay = new Map<string, number>(), months = new Map<string, number>();
  const wrote = rows.filter((r) => r.firstKeystrokeAt && !r.deletedAt).map((r) => ({ from: Date.parse(r.startedAt), first: Date.parse(r.firstKeystrokeAt!), end: Date.parse(r.endedAt ?? r.firstKeystrokeAt!), words: Math.max(0, r.words || 0), sec: Math.max(0, r.durationSec || 0) }))
    .filter((r) => !Number.isNaN(r.from) && !Number.isNaN(r.first)).sort((a, b) => a.first - b.first);
  let sittings = 0, last = -Infinity, sec = 0, longest = 0, quickest = Infinity;
  const written: { at: number; words: number }[] = [];
  for (const r of wrote) {
    const right = r.from >= true_;
    days.add(dayOf(r.first)); hours[new Date(r.first).getHours()]! += 1;
    const quick = (r.first - r.from) / 1000;
    if (quick > 0.05) quickest = Math.min(quickest, quick);   // a sitting that began with a key of its own had nothing to open
    // one sitting, though she went from Page to Page in it: the next key within half an hour of the last
    if (r.first - last > SITTING_GAP_MS) { sittings += 1; sec = 0; }
    last = right ? Math.max(last, r.end) : Math.max(last, r.first);
    if (!right) continue;
    sec += r.sec; longest = Math.max(longest, sec);
    byDay.set(dayOf(r.first), (byDay.get(dayOf(r.first)) ?? 0) + r.words);
    if (r.words) { written.push({ at: r.first, words: r.words }); months.set(monthOf(r.first), (months.get(monthOf(r.first)) ?? 0) + r.words); }
  }
  // the months before the record is right: the words of the Pages she began in each
  for (const p of pages) if (p.at < true_ && p.words) months.set(monthOf(p.at), (months.get(monthOf(p.at)) ?? 0) + p.words);
  const best = [...byDay].reduce<{ day: string; words: number } | null>((a, [day, words]) => (words > (a?.words ?? 0) ? { day, words } : a), null);
  const most = Math.max(...hours), oldest = Math.min(wrote[0]?.from ?? Infinity, ...pages.map((p) => p.at));
  return {
    days: days.size, sittings, longestSec: longest >= 60 ? longest : null, bestDay: best, quickestSec: Number.isFinite(quickest) ? quickest : null, hour: most > 0 ? hours.indexOf(most) : null, hours, since: Number.isFinite(oldest) ? oldest : null,
    dates: [...days].sort(), written, pages: [...pages].sort((a, b) => a.at - b.at), months: [...months].map(([key, words]) => ({ key, words })).sort((a, b) => (a.key < b.key ? -1 : 1)), pageWords: pages.reduce((n, p) => n + p.words, 0),
  };
}
