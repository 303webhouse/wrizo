// TRUST step C3b: WHICH WEEKS AND MONTHS THE NIGHTLY TOTALS JOB MAY FILL TONIGHT (Fable, Dec 13, 4:01 pm: the counts take the day as an argument and never read the clock).
// A PURE FUNCTION: no database, no clock. A span is a week (Monday to Sunday, UTC) or a calendar month, named by its first day ("2026-12-07", "2026-12-01"). A span is filled once, only when it is CLOSED, never while it is still being written, oldest first.
//   accounts  a span's account numbers are due the day after its last day;
//   sessions  its session numbers wait three more days (a phone that was off the network syncs its sessions late).
//   cohort    a month's COMING-BACK (of the writers who joined that month, who wrote on day 1, days 7 to 13, days 28 to 34) waits 38: the last joiner's day 34, then the sync days (Fable, Dec 13, 6:02 pm).
// The first span ever filled is the first FULL one on or after the day the dashboard began: a part-week would undercount and read as a bad week. A night the job did not run is made up the next night; one run fills at most eight spans. Held by apps/desktop/scripts/harness/dash-weeks.mjs.
const DAY = 86400000;
const ISO = /^(\d{4})-(\d{2})-(\d{2})$/;
const LAG_DAYS = {
  accounts: 0,
  sessions: 3,
  cohort: 38,
} as const;
const MAX_PER_RUN = 8;

export type Span = 'week' | 'month' | 'day';
export type Lag = keyof typeof LAG_DAYS;

/** Days since 1970-01-01, or null when the text is not a real calendar day. */
function dayNumber(day: unknown): number | null {
  if (typeof day !== 'string') return null;
  const m = ISO.exec(day);
  if (!m) return null;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  const d = Number(m[3]);
  const t = Date.UTC(y, mo - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== mo - 1 || back.getUTCDate() !== d) return null;
  return t / DAY;
}
const dayText = (n: number): string => new Date(n * DAY).toISOString().slice(0, 10);

export function addDays(day: string, n: number): string {
  const d = dayNumber(day);
  if (d === null) throw new Error('not a day');
  return dayText(d + n);
}

/** The Monday on or before a day (1 January 1970 was a Thursday). */
export function weekStart(day: string): string {
  const d = dayNumber(day);
  if (d === null) throw new Error('not a day');
  return dayText(d - ((((d + 3) % 7) + 7) % 7));
}

export function monthStart(day: string): string {
  if (dayNumber(day) === null) throw new Error('not a day');
  return `${day.slice(0, 7)}-01`;
}

function nextMonthStart(day: string): string {
  const y = Number(day.slice(0, 4));
  const mo = Number(day.slice(5, 7));
  return mo === 12 ? `${y + 1}-01-01` : `${String(y).padStart(4, '0')}-${String(mo + 1).padStart(2, '0')}-01`;
}

const nextStart = (span: Span, start: string): string => (span === 'day' ? addDays(start, 1) : span === 'week' ? addDays(start, 7) : nextMonthStart(start));

/** The first span start that begins on or after firstDay. */
function firstSpanStart(span: Span, firstDay: string): string {
  // FIRST-BEGIN
  if (span === 'day') return firstDay;   // S6: a day has no part-span to skip
  const here = span === 'week' ? weekStart(firstDay) : monthStart(firstDay);
  return here === firstDay ? here : nextStart(span, here);
}

export interface DueArgs { span: Span; today: string; firstDay: string; filled: string[]; lag: Lag }

/** The closed, unfilled spans to fill tonight, oldest first, at most eight. Anything it cannot read gives nothing. */
export function spansDue(a: DueArgs): string[] {
  if (!a || (a.span !== 'week' && a.span !== 'month' && a.span !== 'day') || !Object.prototype.hasOwnProperty.call(LAG_DAYS, a.lag) || !Array.isArray(a.filled)) return [];
  const today = dayNumber(a.today);
  if (today === null || dayNumber(a.firstDay) === null) return [];
  // CLOCK-BEGIN
  const have = new Set(a.filled);
  const out: string[] = [];
  let start = firstSpanStart(a.span, a.firstDay);
  for (let i = 0; i < 1200 && out.length < MAX_PER_RUN; i += 1) {
    const next = nextStart(a.span, start);
    const dueOn = dayNumber(next)! + LAG_DAYS[a.lag];
    if (today < dueOn) break;
    if (!have.has(start)) out.push(start);
    start = next;
  }
  // ORDER-BEGIN
  return out;
}
