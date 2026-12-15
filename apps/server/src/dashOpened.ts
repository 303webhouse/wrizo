import type { Pool } from 'pg';
import { OPENED_SCREENS } from './dashWall';

// TRUST S7b, WHO OPENED THE DASHBOARD (Q13; notice sentence 5; Fable, Dec 14, 3:39 pm: build it last, OFF). Each time the owner opens a screen of the dashboard of totals, a row is added to dash.opened: who (a plain label, never an address), when, which screen.
// The record is only ever added to: the role used here, dash_note, may add a row and nothing else, and the table refuses any other change even from its owner (dashWall.ts). NOTHING in the app calls recordOpened yet: the dashboard's own service will, when there is one.
export const SCREENS = OPENED_SCREENS;

export interface OpenedRow { at: string; who: string; screen: string }

/** Adds one row as the note role. False (and nothing added) for a screen that is not one of ours, or a label that is empty, long or an address. */
export async function recordOpened(db: Pool, who: string, screen: string): Promise<boolean> {
  if (!SCREENS.includes(screen) || !who || who.length > 60 || who.includes('@')) return false;
  const client = await db.connect();
  try {
    await client.query('begin');
    await client.query('set local role dash_note');
    await client.query('insert into dash.opened (who, screen) values ($1, $2)', [who, screen]);
    await client.query('commit');
    return true;
  } catch (err) {
    await client.query('rollback').catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}

// ordered by the column itself (o.at): a bare "at" would be the answer's own text, which stops at the second, so two openings in one second could come back in either order (found by dash-door-pg D10)
/** The newest 100, as a time, who and screen. `db` is a connection the dashboard's read role holds. */
export async function readOpened(db: { query(sql: string): Promise<{ rows: any[] }> }): Promise<OpenedRow[]> {
  const r = await db.query(`select to_char(at at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') as at, who, screen from dash.opened o order by o.at desc limit 100`);
  return r.rows.map((x) => ({ at: x.at, who: x.who, screen: x.screen }));
}
