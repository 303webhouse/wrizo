// TRUST S6c, THE COPY TILE'S READER, in a file of its own so dashRead.ts still asks ONE question of ONE table (a select of dash.totals) and the reader's check can hold it to that.
interface Db { query(sql: string): Promise<{ rows: any[] }> }

/** S6c the copy tile (Fable, Dec 14, 9:31 am): the newest copy of the database that a person wrote down, and whether a person has looked at it. "Seen" is said only when seen_on is set. Its own file and its own select, so readDash still asks one question of one table. */
export async function readCopies(db: Db): Promise<{ madeOn: string; bytes: number; seen: boolean; seenOn: string | null; text: string } | null> {
  const res = await db.query('select made_on::text as made_on, bytes::float8 as bytes, seen_on::text as seen_on from dash.copies order by made_on desc limit 1');
  const c = res.rows[0];
  if (!c) return null;
  const seen = c.seen_on !== null;
  return { madeOn: c.made_on, bytes: Number(c.bytes), seen, seenOn: c.seen_on, text: seen ? `Seen ${c.seen_on}` : `Made ${c.made_on}, not yet seen` };
}
