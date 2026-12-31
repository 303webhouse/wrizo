// TRUST step C3a: THE WEEK'S COUNTS, AS PLAIN QUERIES (Fable, Dec 13, 4:01 pm: the counts take the week's start as an argument and never read the clock). NOTHING CALLS THIS YET: the nightly totals job (C3c) will, off by a constant, once the notice says so.
// Raw numbers only: nothing here applies the floor. The job passes each count and its group through dashFloor and the table checks it a second time. The reading is meant for the FILLING ROLE (dash_fill), which may read only the named columns of three tables:
//   users        id, created_at, account_deleted_at, words_written, alpha_consent_at
//   sessions_log user_id, started_at, desk_opened_at, first_keystroke_at, duration_sec, words, surface
//   alpha_events user_id, door, at
// so a query that reaches for anything else fails with a permission error, and the check (apps/server/scripts/dash-counts-pg.mjs) runs it as that role. The day is always an argument, UTC, 'YYYY-MM-DD'.
//   "wrote"   a session of one word or more
//   a week    Monday to Sunday: its first second in, the next week's first second out
//   a door    counted once per writer however often, only for those who said yes to the Alpha record, only the words of the fixed list
import { ALPHA_DOORS } from './alphaDoors';

export interface Queryable { query(sql: string, params?: unknown[]): Promise<{ rows: any[] }> }
export interface Amount { value: number | null; writers: number }
export interface WeekCounts {
  week: string;
  counts: Record<string, number>;
  amounts: Record<string, Amount>;
  parts: { writers_door: Record<string, number>; writers_surface: Record<string, number> };
  groups: { alpha_open: number };
}
export interface Cohort { month: string; counts: Record<string, number> }
/** S6a the Tutor's daily count: one day's calls let through (asked) and refused (stopped), from tutor_daily (a day, a word, a number). */
export interface TutorDay { day: string; tutor: Record<string, number> }
/** S5 First Steps: the week's visits per step, from the daily totals (first_steps_daily: a day, a step and a number, nothing else). */
export interface Visits { week: string; visits: Record<string, number> }

// the same four words the wall allows (dashWall.ts, writers_surface), and the fixed list of doors
const SURFACES: readonly string[] = ['page', 'journal', 'sprint', 'script'];
const DOORS: readonly string[] = ALPHA_DOORS;

// A day of writing is a sitting she typed in (a first key). Not the Page's words: a Page only read carries them too, and counted as a day of writing until Dec 30 (Fable, 7:34 pm). Right for old rows as well.
const WROTE = 'first_keystroke_at is not null';
const CONSENTED = 'alpha_consent_at is not null';
// S7a Q12 "Leave me out of the totals": an account that is out is in no count made from accounts, from the week counted after she turns it on; a week already stored is never recounted. The visit, Tutor and storage totals hold no account (or measure the disk) and never read it.
const NOT_OUT = 'totals_out_at is null';
const NOT_OUT_SESSIONS = 'user_id not in (select id from users where totals_out_at is not null)';
const IN_WEEK = 'started_at >= $1::timestamptz and started_at < $2::timestamptz';
const OPEN_ACCOUNTS = 'created_at < $2::timestamptz';
const DISTINCT_DAYS = "count(distinct (started_at at time zone 'UTC')::date)";
// days after the day she joined (the day she joined is day 0)
const DAY1 = [1, 1];
const WEEK1 = [7, 13];
const WEEK4 = [28, 34];

const DAY_MS = 86400000;
function span(day: string, kind: 'week' | 'month'): [string, string] {
  const at = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN;
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== day) throw new Error('not a day');
  if (kind === 'month') {
    if (!day.endsWith('-01')) throw new Error('not the first of a month');
    const d = new Date(at);
    return [`${day}T00:00:00Z`, new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1)).toISOString()];
  }
  return [`${day}T00:00:00Z`, new Date(at + 7 * DAY_MS).toISOString()];
}

function middle(values: number[]): number | null {
  if (!values.length) return null;
  const v = [...values].sort((a, b) => a - b);
  const i = v.length >> 1;
  return Math.round(v.length % 2 ? v[i] : (v[i - 1] + v[i]) / 2);
}
const num = (x: unknown): number => (x === null || x === undefined ? 0 : Number(x));

export async function weekCounts(db: Queryable, weekStart: string): Promise<WeekCounts> {
  const [from, to] = span(weekStart, 'week');
  const p = [from, to];

  const acc = (await db.query(
    `select count(*) filter (where ${OPEN_ACCOUNTS})::int as open,
            count(*) filter (where created_at >= $1::timestamptz and created_at < $2::timestamptz)::int as joined,
            count(*) filter (where account_deleted_at >= $1::timestamptz and account_deleted_at < $2::timestamptz)::int as leaving,
            count(*) filter (where ${OPEN_ACCOUNTS} and ${CONSENTED})::int as alpha_open
       from users where ${NOT_OUT}`, p)).rows[0];

  const tot = (await db.query(
    `select count(distinct user_id)::int as writers,
            count(distinct user_id) filter (where duration_sec is not null)::int as writers_secs,
            coalesce(sum(duration_sec), 0)::bigint as secs, coalesce(sum(words), 0)::bigint as words,
            percentile_cont(0.5) within group (order by duration_sec) as mid_secs,
            percentile_cont(0.5) within group (order by words) as mid_words
       from sessions_log where ${IN_WEEK} and ${WROTE} and ${NOT_OUT_SESSIONS}`, p)).rows[0];

  const days = (await db.query(
    `select count(*) filter (where days = 1)::int as d1, count(*) filter (where days between 2 and 3)::int as d23, count(*) filter (where days >= 4)::int as d4
       from (select user_id, ${DISTINCT_DAYS} as days from sessions_log where ${IN_WEEK} and ${WROTE} and ${NOT_OUT_SESSIONS} group by user_id) x`, p)).rows[0];

  const surfaceRows = (await db.query(`select surface, count(distinct user_id)::int as n from sessions_log where ${IN_WEEK} and ${WROTE} and ${NOT_OUT_SESSIONS} group by surface`, p)).rows;
  const surfaces: Record<string, number> = Object.fromEntries(SURFACES.map((w) => [w, 0]));
  for (const row of surfaceRows) if (SURFACES.includes(row.surface)) surfaces[row.surface] = num(row.n);

  const doorRows = (await db.query(
    `select e.door, count(distinct e.user_id)::int as n from alpha_events e join users u on u.id = e.user_id
      where e.at >= $1::date and e.at < $2::date and ${CONSENTED} and u.${NOT_OUT} group by e.door`, p)).rows;
  const doors: Record<string, number> = Object.fromEntries(DOORS.map((w) => [w, 0]));
  for (const row of doorRows) if (DOORS.includes(row.door)) doors[row.door] = num(row.n);

  // the time from the desk to the first key: the desk time is text, so a bad one is left out here, never an error in the query
  const keyRows = (await db.query(
    `select user_id, desk_opened_at, first_keystroke_at from sessions_log
      where ${IN_WEEK} and ${WROTE} and ${NOT_OUT_SESSIONS} and desk_opened_at is not null and first_keystroke_at is not null`, p)).rows;
  const seconds: number[] = [];
  const keyWriters = new Set<string>();
  for (const row of keyRows) {
    const gap = (new Date(row.first_keystroke_at).getTime() - Date.parse(String(row.desk_opened_at))) / 1000;
    if (Number.isFinite(gap) && gap >= 0) { seconds.push(gap); keyWriters.add(String(row.user_id)); }
  }

  const writers = num(tot.writers);
  const d1 = num(days.d1), d23 = num(days.d23), d4 = num(days.d4);
  return {
    week: weekStart,
    counts: {
      accounts_open: num(acc.open), accounts_joined: num(acc.joined), accounts_leaving: num(acc.leaving), writers_wrote: writers,
      writers_1_day: d1, writers_2_3_days: d23, writers_4_days: d4, writers_1to3_days: d1 + d23, writers_2plus_days: d23 + d4,
    },
    amounts: {
      minutes_written: { value: Math.round(num(tot.secs) / 60), writers: num(tot.writers_secs) },
      words_written: { value: num(tot.words), writers },
      middle_session_minutes: { value: tot.mid_secs === null ? null : Math.round(num(tot.mid_secs) / 60), writers: num(tot.writers_secs) },
      middle_session_words: { value: tot.mid_words === null ? null : Math.round(num(tot.mid_words)), writers },
      middle_seconds_to_key: { value: middle(seconds), writers: keyWriters.size },
    },
    parts: { writers_door: doors, writers_surface: surfaces },
    groups: { alpha_open: num(acc.alpha_open) },
  };
}

/** Of the writers who joined in one month: how many wrote the day after, in days 7 to 13, and in days 28 to 34. The job may fill it only once the last joiner's day 34 has passed and her sessions have synced. */
// the week's days: Monday in, the next Monday out
const VISIT_DAYS = 'day >= $1::date and day < $2::date';
const FIRST_STEPS = ['started', 'reached', 'theme'];

/** The week's visits per first step, summed from the daily totals. Reads only first_steps_daily's three columns; the day is an argument. */
export async function weekVisits(db: Queryable, weekStart: string): Promise<Visits> {
  const [from, to] = span(weekStart, 'week');
  const r = await db.query(`select step, coalesce(sum(n), 0)::bigint as n from first_steps_daily where ${VISIT_DAYS} group by step`, [from.slice(0, 10), to.slice(0, 10)]);
  const got: Record<string, number> = {};
  for (const x of r.rows) got[String(x.step)] = num(x.n);
  const visits: Record<string, number> = {};
  for (const step of FIRST_STEPS) visits[step] = got[step] ?? 0;
  return { week: weekStart, visits };
}

const TUTOR_DAY = 'day = $1::date';
// S6b storage: the file store read by size and by account, never by name, type, id, hash or byte
const STORAGE_SUM = 'coalesce(sum(size), 0)';
const STORAGE_HOLDERS = 'count(distinct user_id)';

/** The storage numbers as they stand when the job asks: files (bytes, and how many accounts hold any) and the database's own size. Not history. */
export interface Storage { files: { bytes: number; holders: number }; dbBytes: number }
export async function dayStorage(db: Queryable): Promise<Storage> {
  const f = (await db.query(`select ${STORAGE_SUM}::bigint as bytes, ${STORAGE_HOLDERS}::int as holders from stored_files`)).rows[0] ?? {};
  const d = (await db.query('select pg_database_size(current_database())::bigint as bytes')).rows[0] ?? {};
  return { files: { bytes: num(f.bytes), holders: num(f.holders) }, dbBytes: num(d.bytes) };
}

/** One day's Tutor totals. Reads only tutor_daily's three columns; the day is an argument. */
export async function dayTutor(db: Queryable, day: string): Promise<TutorDay> {
  const at = /^\d{4}-\d{2}-\d{2}$/.test(day) ? Date.parse(`${day}T00:00:00Z`) : NaN;
  if (Number.isNaN(at) || new Date(at).toISOString().slice(0, 10) !== day) throw new Error('not a day');
  const r = await db.query(`select kind, coalesce(sum(n), 0)::bigint as n from tutor_daily where ${TUTOR_DAY} group by kind`, [day]);
  const got: Record<string, number> = {};
  for (const x of r.rows) got[String(x.kind)] = num(x.n);
  return { day, tutor: { asked: got.asked ?? 0, stopped: got.stopped ?? 0 } };
}

export async function monthCohort(db: Queryable, monthStart: string): Promise<Cohort> {
  const [from, to] = span(monthStart, 'month');
  const row = (await db.query(
    `with j as (select id, (created_at at time zone 'UTC')::date as jd from users where created_at >= $1::timestamptz and created_at < $2::timestamptz and ${NOT_OUT}),
          d as (select distinct user_id, (started_at at time zone 'UTC')::date as wd from sessions_log where ${WROTE})
     select count(*)::int as joined,
            count(*) filter (where exists (select 1 from d where d.user_id = j.id and d.wd - j.jd between ${DAY1[0]} and ${DAY1[1]}))::int as day1,
            count(*) filter (where exists (select 1 from d where d.user_id = j.id and d.wd - j.jd between ${WEEK1[0]} and ${WEEK1[1]}))::int as week1,
            count(*) filter (where exists (select 1 from d where d.user_id = j.id and d.wd - j.jd between ${WEEK4[0]} and ${WEEK4[1]}))::int as week4
       from j`, [from, to])).rows[0];
  return { month: monthStart, counts: { writers_joined: num(row.joined), writers_back_day1: num(row.day1), writers_back_week1: num(row.week1), writers_back_week4: num(row.week4) } };
}
