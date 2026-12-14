// TRUST, R1: THE DASHBOARD'S READ SIDE (Fable, Dec 13, 11:36 pm: "R1: yes as written. One pure module, the shapes of fixtures s1 to s4 (and s5, First Steps, Dec 14), read as dash_read, no clock, the floor's words read from the stored row and never worked out twice"). Held by apps/server/scripts/dash-read-pg.mjs on a real Postgres.
// readDash(db) asks ONE question of ONE table (a select of dash.totals) and hands back what NOMAD's screens S1 to S4 draw. It is given a connection that is already the dashboard's own read-only role; it names no other table, writes nothing, changes no role, and reads no clock (the week is whatever the newest stored week is).
// EACH COUNT IS A CELL: {kind, value, of, text}. The reader never holds a true count to hide: it gets what the job stored (which already went through the floor) and says it in the floor's own words:
//   exact   a number, shown as it is        none   a true zero in a group of five or more      under5   hidden (a count of 1 to 4, or a group under 5): no number at all
//   atleast "N or more of G", N always G less 4 (the rest of the group is 1 to 4)              soon     no row yet: the number is not due ("not counted yet"), which is NOT the same as hidden, and never a zero
// A stored number the floor would not show (a row edited by hand) is read as under5: the reader never shows more than the floor says. Nothing here sorts by size, so no order gives a small count away.
import { dashFloor } from './dashFloor';

export type CellKind = 'exact' | 'none' | 'under5' | 'atleast' | 'soon';
export interface Cell { kind: CellKind; value: number | null; of: number | null; text: string }
interface Row { span: string; starts: string; measure: string; part: string; value: number | null; how: string; of_group: number | null; made_on: string }
interface Db { query(sql: string): Promise<{ rows: any[] }> }

const UNDER: Cell = { kind: 'under5', value: null, of: null, text: 'under 5' };
const SOON: Cell = { kind: 'soon', value: null, of: null, text: 'not counted yet' };
const under = (): Cell => ({ ...UNDER });
const soon = (): Cell => ({ ...SOON });

/** The dashboard's name for each word on the record: the default words (Fable, Dec 13, 11:36 pm), the same in every theme. */
export const DOOR_NAMES: Record<string, string> = {
  'new:blank': 'Blank', 'new:story': 'Story', 'new:script': 'Script', 'new:paper': 'Paper', 'new:work': 'Work', 'new:guide': 'Guide',
  'rail:reorg-docs': 'Pages', 'rail:reorg-projects': 'Projects', 'rail:plan': 'Boards', 'rail:journal': 'Journal',
  'rail:reorg-unfiled': 'Shelf', 'rail:trash': 'Trash', 'rail:theme': 'Themes', 'rail:settings': 'Settings',
  'top:search': 'Search', 'back:sources': 'Sources', 'back:feedback': 'Feedback', 'ink:studio': 'Ink Studio', 'split:open': 'Split Screen',
  'mode:freewrite': 'Free Write', 'mode:draft': 'Draft', 'mode:revise': 'Revise', 'mode:workshop': 'Workshop', 'mode:publish': 'Publish',
};
const SURFACE_NAMES: Array<[string, string]> = [['page', 'Page'], ['journal', 'Journal'], ['sprint', 'Sprint'], ['script', 'Script']];

const addDays = (day: string, n: number): string => new Date(Date.parse(`${day}T00:00:00Z`) + n * 86400000).toISOString().slice(0, 10);

function cellOf(row: Row | undefined): Cell {
  if (!row) return soon();
  if (row.value === null) return under();
  const g = row.of_group;
  if (row.how === 'atleast') {
    const f = g === null ? null : dashFloor(row.value, g);
    return f && f.kind === 'atleast' ? { kind: 'atleast', value: row.value, of: g, text: f.words } : under();
  }
  if (g === null) return { kind: 'exact', value: row.value, of: null, text: String(row.value) };
  const f = dashFloor(row.value, g);
  return f.kind === 'exact' || f.kind === 'none' ? { kind: f.kind, value: row.value, of: g, text: f.words } : under();
}

/** S6c the copy tile (Fable, Dec 14, 9:31 am): the newest copy of the database that a person wrote down, and whether a person has looked at it. "Seen" is said only when seen_on is set. Its own function and its own select, so readDash still asks one question of one table. */
export async function readCopies(db: Db): Promise<{ madeOn: string; bytes: number; seen: boolean; seenOn: string | null; text: string } | null> {
  const res = await db.query('select made_on::text as made_on, bytes::float8 as bytes, seen_on::text as seen_on from dash.copies order by made_on desc limit 1');
  const c = res.rows[0];
  if (!c) return null;
  const seen = c.seen_on !== null;
  return { madeOn: c.made_on, bytes: Number(c.bytes), seen, seenOn: c.seen_on, text: seen ? `Seen ${c.seen_on}` : `Made ${c.made_on}, not yet seen` };
}

export async function readDash(db: Db) {
  const res = await db.query(
    `select span, starts::text as starts, measure, part, value::float8 as value, how, of_group::float8 as of_group, made_on::text as made_on from dash.totals order by starts`);
  const rows: Row[] = res.rows;
  const at = new Map<string, Row>();
  for (const r of rows) at.set(`${r.span}|${r.starts}|${r.measure}|${r.part}`, r);
  const row = (span: string, starts: string, measure: string, part = ''): Row | undefined => at.get(`${span}|${starts}|${measure}|${part}`);
  const cell = (span: string, starts: string, measure: string, part = ''): Cell => cellOf(row(span, starts, measure, part));
  const weekStarts = rows.filter((r) => r.span === 'week').map((r) => r.starts);
  const anchor = weekStarts.length > 0 ? weekStarts.reduce((a, b) => (a > b ? a : b)) : null;
  const six = anchor === null ? [] : [5, 4, 3, 2, 1, 0].map((k) => addDays(anchor, -7 * k));
  const line = (measure: string): Cell[] => six.map((w) => cell('week', w, measure));

  // S1 This Week
  const s1 = anchor === null ? null : {
    weekStart: anchor,
    weekEnd: addDays(anchor, 6),
    countedOn: row('week', anchor, 'accounts_open')?.made_on ?? null,
    accounts: { open: cell('week', anchor, 'accounts_open') },
    joined: { weeks: six.map((w) => ({ start: w, cell: cell('week', w, 'accounts_joined') })), thisWeek: cell('week', anchor, 'accounts_joined') },
    deleted: { count: cell('week', anchor, 'accounts_leaving') },
    wrote: { writers: cell('week', anchor, 'writers_wrote'), trend: line('writers_wrote') },
    minutes: { total: cell('week', anchor, 'minutes_written'), trend: line('minutes_written') },
    words: { total: cell('week', anchor, 'words_written'), trend: line('words_written') },
  };

  // S2 Coming Back: each month written so far, the last three
  const months = [...new Set(rows.filter((r) => r.span === 'month' && r.measure === 'writers_joined').map((r) => r.starts))].sort().slice(-3);
  const s2 = {
    cohorts: months.map((m) => ({
      start: m,
      joined: cell('month', m, 'writers_joined'),
      back: ['writers_back_day1', 'writers_back_week1', 'writers_back_week4'].map((k) => cell('month', m, k)),
    })),
  };

  // S3 Writing: the days buckets are a partition of the writers who wrote, so the job stored them merged and never half hidden; the reader says which shape it was
  const val = (w: string, m: string): number | null => row('week', w, m)?.value ?? null;
  const bucketsOf = (w: string) => {
    if (!row('week', w, 'writers_wrote')) return { start: w, shape: 'soon', bands: [] as Array<{ label: string; cell: Cell }> };
    const band = (label: string, m: string) => ({ label, cell: cell('week', w, m) });
    let shape = 'hidden';
    let bands: Array<{ label: string; cell: Cell }> = [];
    if (val(w, 'writers_1to3_days') !== null && val(w, 'writers_4_days') !== null) {
      shape = 'one-to-three';
      bands = [band('1 to 3 days', 'writers_1to3_days'), band('4 days or more', 'writers_4_days')];
    } else if (val(w, 'writers_1_day') !== null && val(w, 'writers_2plus_days') !== null) {
      shape = 'two-plus';
      bands = [band('1 day', 'writers_1_day'), band('2 days or more', 'writers_2plus_days')];
    } else if (val(w, 'writers_1_day') !== null && val(w, 'writers_2_3_days') !== null && val(w, 'writers_4_days') !== null) {
      shape = 'three';
      bands = [band('1 day', 'writers_1_day'), band('2 to 3 days', 'writers_2_3_days'), band('4 days or more', 'writers_4_days')];
    }
    return { start: w, shape, bands };
  };
  const middle = (m: string) => (anchor === null ? null : { value: cell('week', anchor, m), trend: line(m) });
  const s3 = anchor === null ? null : {
    weeks: six.map(bucketsOf),
    sitting: middle('middle_session_minutes'),
    words: middle('middle_session_words'),
    first: middle('middle_seconds_to_key'),
  };

  // S4 Doors, Modes and Surfaces, for the newest week whose session numbers are written
  const wroteWeeks = weekStarts.filter((w) => row('week', w, 'writers_wrote'));
  const w4 = wroteWeeks.length > 0 ? wroteWeeks.reduce((a, b) => (a > b ? a : b)) : null;
  const groupOf = (w: string, measure: string, parts: string[]): number | null => {
    for (const p of parts) { const g = row('week', w, measure, p)?.of_group; if (g !== null && g !== undefined) return g; }
    return null;
  };
  const doorList = Object.keys(DOOR_NAMES);
  const s4 = w4 === null ? null : (() => {
    const g = groupOf(w4, 'writers_door', doorList);
    const make = (words: string[]) => words.map((word) => ({ word, name: DOOR_NAMES[word], cell: cell('week', w4, 'writers_door', word) }));
    return {
      weekStart: w4,
      countedOn: row('week', w4, 'writers_wrote')?.made_on ?? null,
      doors: { group: g, rows: make(doorList.filter((w) => !w.startsWith('mode:'))) },
      modes: { group: g, rows: make(doorList.filter((w) => w.startsWith('mode:'))) },
      surfaces: {
        group: groupOf(w4, 'writers_surface', SURFACE_NAMES.map(([w]) => w)),
        rows: SURFACE_NAMES.map(([word, name]) => ({ word, name, cell: cell('week', w4, 'writers_surface', word) })),
      },
    };
  })();

  // S5 First Steps (Fable, Dec 14, 5:40 am): the newest week's visits at the three first steps, each stored empty under five (the job's rule), with the six-week trend; "made an account" is the same week's joined count, read from the account numbers and never worked out again
  const VISIT_STEPS = ['started', 'reached', 'theme'];
  const s5 = anchor === null ? null : {
    weekStart: anchor,
    steps: VISIT_STEPS.map((step) => ({ step, cell: cell('week', anchor, 'visits_first_step', step), trend: six.map((w) => cell('week', w, 'visits_first_step', step)) })),
    madeAccount: { cell: cell('week', anchor, 'accounts_joined'), trend: line('accounts_joined') },
  };

  // S6 Upkeep (Fable, Dec 14, 9:31 am), the Tutor asks (S6a): the newest day with a total, the day's two numbers (asked, stopped), each a cell with a seven-day trend. Totals of calls for the whole app, no account on either: under five is stored empty and read "under 5".
  const askDays = rows.filter((r) => r.span === 'day' && r.measure === 'tutor_asks').map((r) => r.starts);
  const anchorDay = askDays.length > 0 ? askDays.reduce((a, b) => (a > b ? a : b)) : null;
  const sevenDays = anchorDay === null ? [] : [6, 5, 4, 3, 2, 1, 0].map((k) => addDays(anchorDay, -k));
  const s6 = anchorDay === null ? null : {
    day: anchorDay,
    asks: {
      asked: { cell: cell('day', anchorDay, 'tutor_asks'), trend: sevenDays.map((d) => cell('day', d, 'tutor_asks')) },
      stopped: { cell: cell('day', anchorDay, 'tutor_stopped'), trend: sevenDays.map((d) => cell('day', d, 'tutor_stopped')) },
    },
  };

  // S6b Upkeep, storage used: the newest night with a number, the files writers keep (stored empty under five holders, read "under 5") and the database, each with a seven-day trend. Still the same one select.
  const storageDays = rows.filter((r) => r.span === 'day' && r.measure === 'storage_db_bytes').map((r) => r.starts);
  const storageDay = storageDays.length > 0 ? storageDays.reduce((a, b) => (a > b ? a : b)) : null;
  const storageWeek = storageDay === null ? [] : [6, 5, 4, 3, 2, 1, 0].map((k) => addDays(storageDay, -k));
  const storage = storageDay === null ? null : {
    day: storageDay,
    files: { cell: cell('day', storageDay, 'storage_files_bytes'), trend: storageWeek.map((d) => cell('day', d, 'storage_files_bytes')) },
    db: { cell: cell('day', storageDay, 'storage_db_bytes'), trend: storageWeek.map((d) => cell('day', d, 'storage_db_bytes')) },
  };

  return { s1, s2, s3, s4, s5, s6, storage };
}
