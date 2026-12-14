// TRUST step C3c, first half: THE ROWS OF dash.totals FROM THE RAW NUMBERS (Fable, Dec 13, 6:02 pm: C3c on a branch that merges the table, the floor and the weeks; off by its constant). A PURE FUNCTION: no database, no clock. NOTHING CALLS THIS YET: the job (the second half of C3c) will.
// Each raw number from dashCounts.ts is put through dashFloor.ts with ONE group per screen, so the page can draw "none", "under 5", "7" or "26 or more of 30" and nothing else:
//   accounts   open, joined, leaving                      by the week's open accounts (a waiting account counts as open)
//   writing    wrote; the buckets of days written          by the week's open accounts; by the writers who wrote
//   doors      each door of the fixed list                 by the accounts open that said yes to the Alpha record
//   surfaces   each of the four                            by the writers who wrote
//   sums and middles                                       empty when fewer than five writers made them (a sum has no group)
//   coming back (a month)                                  by the writers who joined that month
// The days buckets are a partition of the writers who wrote, so a small one is MERGED with its neighbour (dashFoldParts) and never shown with one part hidden; the merged one is stored under its own measure, and the measures that were folded in are stored empty.
// A group is written only when it is five or more. Held by apps/desktop/scripts/harness/dash-rows.mjs (browserless) and, against the real table, by the job's check.
import { dashFloor, dashFoldParts } from './dashFloor';
import type { FloorResult } from './dashFloor';
import type { WeekCounts, Cohort, Visits, TutorDay, Storage } from './dashCounts';

export interface TotalRow { span: 'week' | 'month' | 'day'; starts: string; measure: string; part: string; value: number | null; how: 'exact' | 'atleast'; of_group: number | null }

const MIN_WRITERS = 5;
// a visit total is stored empty under five (there is no group of people to subtract from, so the ordinary floor)
const MIN_VISITS = 5;
// the Tutor's daily totals count calls, not writers (nothing about an account is kept), so the ordinary floor: stored empty under five
const MIN_ASKS = 5;
// the files total is one writer's bytes when fewer than five accounts hold files, so it is stored empty then; the database's own size is about no one
const MIN_HOLDERS = 5;
const AMOUNT_MEASURES = ['minutes_written', 'words_written', 'middle_session_minutes', 'middle_session_words', 'middle_seconds_to_key'] as const;
// which original buckets a stored bucket covers: 0 = one day, 1 = two or three days, 2 = four or more
const BUCKET_MEASURE: Record<string, string> = {
  '0': 'writers_1_day',
  '1': 'writers_2_3_days',
  '2': 'writers_4_days',
  '0,1': 'writers_1to3_days',
  '1,2': 'writers_2plus_days',
};

const groupOf = (g: number | null): number | null => (g !== null && g >= 5 ? g : null);
const floorOf = (count: number, g: number | null): FloorResult => dashFloor(count, g === null ? 0 : g);

function fromFloor(span: 'week' | 'month', starts: string, measure: string, part: string, r: FloorResult, g: number | null): TotalRow {
  return { span, starts, measure, part, value: r.kind === 'under5' ? null : r.value, how: r.kind === 'atleast' ? 'atleast' : 'exact', of_group: groupOf(g) };
}

/** The three account numbers of a week, counted by the week's open accounts. */
export function accountRows(starts: string, c: WeekCounts): TotalRow[] {
  const g = c.counts.accounts_open;
  return [
    fromFloor('week', starts, 'accounts_open', '', floorOf(g, g), g),
    fromFloor('week', starts, 'accounts_joined', '', floorOf(c.counts.accounts_joined, g), g),
    fromFloor('week', starts, 'accounts_leaving', '', floorOf(c.counts.accounts_leaving, g), g),
  ];
}

function bucketRows(starts: string, c: WeekCounts): TotalRow[] {
  const W = c.counts.writers_wrote;
  const parts = [c.counts.writers_1_day, c.counts.writers_2_3_days, c.counts.writers_4_days];
  const rows = Object.values(BUCKET_MEASURE).map((m) => fromFloor('week', starts, m, '', floorOf(0, null), W));
  const folded = dashFoldParts(parts, W);
  if (!folded.groupHidden) {
    for (const cell of folded.parts) {
      const row = rows.find((r) => r.measure === BUCKET_MEASURE[cell.covers.join(',')]);
      if (row) Object.assign(row, fromFloor('week', starts, row.measure, '', cell, W));
    }
  }
  return rows;
}

/** The rest of a week's numbers. `groupOpen` is the week's open accounts as already STORED (empty when under five), so every tile of the week shares one group. */
/** S5 First Steps: the week's visits per step, each stored empty when under five. No group, always exact. */
export function visitRows(starts: string, v: Visits): TotalRow[] {
  return ['started', 'reached', 'theme'].map((part) => {
    const n = v.visits[part] ?? 0;
    return { span: 'week' as const, starts, measure: 'visits_first_step', part, value: n >= MIN_VISITS ? n : null, how: 'exact' as const, of_group: null };
  });
}

/** S6a the Tutor's two totals for a day, each stored empty when under five. No group, no part, always exact. */
export function tutorRows(starts: string, t: TutorDay): TotalRow[] {
  return [['tutor_asks', 'asked'], ['tutor_stopped', 'stopped']].map(([measure, kind]) => {
    const n = t.tutor[kind] ?? 0;
    return { span: 'day' as const, starts, measure, part: '', value: n >= MIN_ASKS ? n : null, how: 'exact' as const, of_group: null };
  });
}

/** S6b the two storage numbers for a day. The files total is stored empty when fewer than five accounts hold files. No group, no part, always exact. */
export function storageRows(starts: string, st: Storage): TotalRow[] {
  const { bytes, holders } = st.files;
  return [
    { span: 'day', starts, measure: 'storage_files_bytes', part: '', value: holders >= MIN_HOLDERS ? bytes : null, how: 'exact', of_group: null },
    { span: 'day', starts, measure: 'storage_db_bytes', part: '', value: st.dbBytes, how: 'exact', of_group: null },
  ];
}

export function sessionRows(starts: string, c: WeekCounts, groupOpen: number | null): TotalRow[] {
  const wrote = c.counts.writers_wrote;
  const rows: TotalRow[] = [fromFloor('week', starts, 'writers_wrote', '', floorOf(wrote, groupOpen), groupOpen)];
  for (const m of AMOUNT_MEASURES) {
    const a = c.amounts[m];
    rows.push({ span: 'week', starts, measure: m, part: '', value: a && a.value !== null && a.writers >= MIN_WRITERS ? a.value : null, how: 'exact', of_group: null });
  }
  rows.push(...bucketRows(starts, c));
  const doorGroup = c.groups.alpha_open;
  for (const [door, n] of Object.entries(c.parts.writers_door)) rows.push(fromFloor('week', starts, 'writers_door', door, floorOf(n, doorGroup), doorGroup));
  for (const [surface, n] of Object.entries(c.parts.writers_surface)) rows.push(fromFloor('week', starts, 'writers_surface', surface, floorOf(n, wrote), wrote));
  return rows;
}

/** A month's coming-back, by the writers who joined that month. */
export function cohortRows(starts: string, k: Cohort): TotalRow[] {
  const j = k.counts.writers_joined;
  return [
    fromFloor('month', starts, 'writers_joined', '', floorOf(j, j), j),
    fromFloor('month', starts, 'writers_back_day1', '', floorOf(k.counts.writers_back_day1, j), j),
    fromFloor('month', starts, 'writers_back_week1', '', floorOf(k.counts.writers_back_week1, j), j),
    fromFloor('month', starts, 'writers_back_week4', '', floorOf(k.counts.writers_back_week4, j), j),
  ];
}
