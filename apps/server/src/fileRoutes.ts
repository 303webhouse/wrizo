import express, { Router, type NextFunction, type Request, type Response } from 'express';
import { pool } from './db';
import { env } from './env';
import { ACCOUNT_TABLES } from './accountTables';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { rateLimit } from './rateLimit';
import { logError } from './logSafe';
import { FILE_MAX_BYTES, RELEASE_AFTER_HOURS, SWEEP_AFTER_DAYS, fileGet, filePut, fileRemove, hasRoom, namedFileIds, storeHasRoom, type FileStore, type Reply } from './files';

// THE FILE STORE, the routes and the SQL (the rules are files.ts's). PUT/GET/DELETE /api/file/:id, every one behind requireAuth and scoped to the session's own user id. The bytes go up raw
// (Content-Type application/octet-stream, so the app's JSON reader never touches a file), with her file's name and type in X-File-Name (percent-encoded) and X-File-Type.

const FILE_LOCK_KEY = 7240115;   // any one number; with her id's hash it makes one lock a writer
const STORE_LOCK_KEY = 7240116;  // any other number; alone it makes one lock every writer shares

export const sqlFileStore: FileStore = {
  async get(userId, id) {
    const { rows } = await pool.query(`select id, name, mime, sha, bytes from stored_files where user_id = $1 and id = $2`, [userId, id]);
    const r = rows[0];
    return r ? { id: r.id, name: r.name, mime: r.mime, sha: r.sha, bytes: new Uint8Array(r.bytes) } : null;
  },
  async put(userId, file) {
    const client = await pool.connect();
    try {
      await client.query('begin');
      // one upload of hers at a time from here to the commit, so two cannot both take the last of her room
      await client.query('select pg_advisory_xact_lock($1, hashtext($2))', [FILE_LOCK_KEY, userId]);
      const have = await client.query(`select sha from stored_files where user_id = $1 and id = $2`, [userId, file.id]);
      if (have.rows[0]) { await client.query('rollback'); return have.rows[0].sha === file.sha ? 'same' : 'conflict'; }
      const used = await client.query(`select count(*)::int as n, coalesce(sum(size), 0)::float8 as total from stored_files where user_id = $1`, [userId]);
      if (!hasRoom(used.rows[0].n, used.rows[0].total, file.bytes.length)) { await client.query('rollback'); return 'full'; }
      // the whole store's room: one upload at a time, anyone's, from here to the commit (always taken after her own lock, so the two never deadlock)
      await client.query('select pg_advisory_xact_lock($1)', [STORE_LOCK_KEY]);
      const all = await client.query(`select coalesce(sum(size), 0)::float8 as total from stored_files`);
      if (!storeHasRoom(all.rows[0].total, file.bytes.length, env.filesTotalMaxMb * 1024 * 1024)) { await client.query('rollback'); return 'store-full'; }
      await client.query(`insert into stored_files (user_id, id, name, mime, size, sha, bytes) values ($1, $2, $3, $4, $5, $6, $7)`,
        [userId, file.id, file.name, file.mime, file.bytes.length, file.sha, Buffer.from(file.bytes)]);
      await client.query('commit');
      return 'stored';
    } catch (err) {
      try { await client.query('rollback'); } catch { /* the first error is the one that matters */ }
      throw err;
    } finally {
      client.release();
    }
  },
  async remove(userId, id) {
    const r = await pool.query(`delete from stored_files where user_id = $1 and id = $2`, [userId, id]);
    return r.rowCount ?? 0;
  },
};

// DELETE FOR GOOD (sync.ts watchPurges, wired in index.ts). Before the row is emptied, read which files it names; after, remove each of those that no row of hers still names (a copied card keeps it)
// and that is more than a day old. Trash empties nothing, so Trash keeps files. A file is never removed for a row that did not name it. A failure here is logged and never stops the purge.
const NAMING_TABLES = ['journal_entries', 'projects', 'story_plans', 'drawers', 'drafts'] as const;   // fixed names, never from a request; users is read by its own id below
const PURGED_ALSO: Record<string, string[]> = { projects: ['drafts'] };                              // the shell also empties the Project's scratch draft, which shares its id

export async function releaseOnPurge(table: string, userId: string, id: string): Promise<() => Promise<void>> {
  let named: string[] = [];
  try {
    const texts: string[] = [];
    for (const t of [table, ...(PURGED_ALSO[table] ?? [])]) {
      if (!(NAMING_TABLES as readonly string[]).includes(t)) continue;
      const { rows } = await pool.query(`select t::text as doc from ${t} t where user_id = $1 and id = $2`, [userId, id]);
      texts.push(...rows.map((r: { doc: string }) => r.doc));
    }
    named = namedFileIds(texts.join('\n'));
  } catch (err) { logError('files-purge-read', err); }
  return async () => {
    if (named.length === 0) return;
    try {
      const stillNamed = [
        ...NAMING_TABLES.map((t) => `not exists (select 1 from ${t} t where t.user_id = $1 and strpos(t::text, 'file:' || f.id) > 0)`),
        `not exists (select 1 from users u where u.id = $1 and strpos(u::text, 'file:' || f.id) > 0)`,
      ].join(' and ');
      await pool.query(`delete from stored_files f where f.user_id = $1 and f.id = any($2::text[]) and f.created_at < now() - make_interval(hours => $3) and ${stillNamed}`, [userId, named, RELEASE_AFTER_HOURS]);
    } catch (err) { logError('files-purge', err); }
  };
}

// THE DAILY SWEEP (TRUST's A; the wait is Fable's, Dec 3): the purge above leaves a file added less than a day before its Page was deleted for good, and nothing would look again. Once a day
// (accountPurgeJob.ts): a file no row of hers names is MARKED (unnamed_since); named again, its mark is cleared; only one marked SWEEP_AFTER_DAYS days, and still unnamed, goes. "Her rows" is every
// table in accountTables.ts, so a table added there is read too (a picture's bytes name nothing).
export async function sweepUnnamedFiles(): Promise<number> {
  const named = ACCOUNT_TABLES.filter((t) => t.table !== 'stored_files' && t.table !== 'box_pictures').map(({ table, key }) =>
    `select t.${key} as user_id, r.m[1] as id from ${table} t, regexp_matches(t::text, 'file:([A-Za-z0-9_-]{8,64})', 'g') as r(m) where t.${key} in (select user_id from stored_files)`).join(' union ');
  const isNamed = 'exists (select 1 from named n where n.user_id = f.user_id and n.id = f.id)';
  // only the rows whose mark is wrong are written: unmarked and unnamed, or marked and named
  await pool.query(`with named as (${named}) update stored_files f set unnamed_since = case when ${isNamed} then null else now() end where (f.unnamed_since is null) <> ${isNamed}`);
  const r = await pool.query(`with named as (${named}) delete from stored_files f where f.unnamed_since < now() - make_interval(days => $1) and not ${isNamed}`, [SWEEP_AFTER_DAYS]);
  return r.rowCount ?? 0;
}

function send(res: Response, reply: Reply): void {
  for (const [k, v] of Object.entries(reply.headers ?? {})) res.setHeader(k, v);
  res.status(reply.status);
  if (reply.bytes) res.end(Buffer.from(reply.bytes));
  else res.json(reply.json ?? {});
}

// The bytes arrive raw, capped at a file's own limit (a larger body is refused before it is buffered), and only after she is known. Its over-limit error is answered here, with the file's own limit.
const rawFile = express.raw({ type: () => true, limit: FILE_MAX_BYTES });
function readFileBody(req: Request, res: Response, next: NextFunction): void {
  rawFile(req, res, (err?: unknown) => {
    const e = err as { status?: number; type?: string } | undefined;
    if (e && (e.status === 413 || e.type === 'entity.too.large')) { res.status(413).json({ error: 'payload too large', limitBytes: FILE_MAX_BYTES }); return; }
    next(err);
  });
}

const me = (req: Request): string => req.session.userId as string;

export const filesRouter = Router();
filesRouter.use('/file', requireAuth);

filesRouter.get('/file/:id', asyncHandler(async (req: Request, res: Response) => {
  send(res, await fileGet(sqlFileStore, me(req), req.params.id));
}));

filesRouter.delete('/file/:id', asyncHandler(async (req: Request, res: Response) => {
  send(res, await fileRemove(sqlFileStore, me(req), req.params.id));
}));

filesRouter.put('/file/:id', rateLimit(60, 60_000, me), readFileBody, asyncHandler(async (req: Request, res: Response) => {
  // a body the app already read as JSON is an object, not bytes, and is refused
  const body = Buffer.isBuffer(req.body) ? new Uint8Array(req.body) : req.body;
  send(res, await filePut(sqlFileStore, me(req), req.params.id, body, req.get('X-File-Name'), req.get('X-File-Type')));
}));
