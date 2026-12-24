import { Router, type Request, type Response } from 'express';
import { pool } from './db';
import { requireAuth } from './auth';
import { asyncHandler } from './asyncHandler';
import { logError } from './logSafe';
import { getServerBuild } from './build';
import { wordCount } from './wordCount';
import { purgeRailDrawer } from './railRoutes';

// Record-level last-write-wins sync. All queries are scoped to the session
// user_id; a pushed record only overwrites a stored row when its updated_at is
// strictly newer. Soft deletes travel as ordinary records with deleted_at set.

export const syncRouter = Router();
syncRouter.use(requireAuth);

function iso(value: unknown): string | null {
  if (!value) return null;
  return value instanceof Date ? value.toISOString() : new Date(value as string).toISOString();
}

// THEME-UNLOCK-COUNT (Fable, Oct 21; Nick's schema word "B") - the exact count the client's own
// first-line-invite style logic already uses: whitespace-run tokens after trimming, so an all-blank string counts zero, not one empty token.
// ./wordCount.ts (a style span's marks are not words - POLISH #10 item 4).

// THEME-UNLOCK-COUNT (Fable's review ruling, Oct 21) - a theme is open once ANY of: its
// words_written threshold is met, it's already in themes_opened, or it's the theme in use right
// now. The first two are server-knowable and reported below; the third is pure client state (the
// writer's own current theme) and needs no server signal - "no new signal needed" is the ruling's
// own words, since the client already knows this without asking. words_written only ever grows
// (sync.ts's own counter above), so "threshold met" can only ever flip open, never closed: that
// alone is what makes this "once open, always open" for the count-based path, with no separate
// flag required.
//
// ONE SHARED CONSTANT, not one hand-copied into a future picker: reported on every GET below so a
// client never needs its own hard-coded copy. 'plateau' is Arbor's own theme id (ThemeId in
// apps/desktop/src/store/theme.ts, which today only lists 'plateau' | 'flux' - machina/nomad/
// volant are future theme ids, named here ahead of their own ThemeId entries since this constant
// is the thresholds' only home, not a mirror of a client type that doesn't cover them yet).
export const THEME_UNLOCK_THRESHOLDS: Readonly<Record<string, number>> = Object.freeze({
  plateau: 0,   // Arbor and Machina are open from the start for everyone (Nick; flourish-v3 §4, Nov 28): this replaces "open after the 100 words"
  machina: 0,
  // PARKED (FIX, Dec 5; Nick: Flux opens at 1,500 words; who had it keeps it, migrate.ts server_marks 'flux-kept-at-1000'):
  //   flux: 1000,
  flux: 1500,
  nomad: 5000,
  volant: 20000,
});

// --- row <-> client mappers ----------------------------------------------

function rowToProject(r: any) {
  return {
    id: r.id,
    title: r.title,
    type: r.type,
    sprintText: r.sprint_text ?? undefined,
    storyPlanId: r.story_plan_id ?? null,
    drawerId: r.drawer_id ?? undefined,
    kind: r.kind ?? undefined,
    lastActivityAt: iso(r.last_activity_at) ?? undefined,
    lastActivityType: r.last_activity_type ?? undefined,
    lastActivePageId: r.last_active_page_id ?? undefined,
    deletedAt: iso(r.deleted_at) ?? undefined,
    // DELETE FOR GOOD - the shell's mark, the deleted_at recipe (null -> absent)
    purgedAt: iso(r.purged_at) ?? undefined,
    // TU5 S1 — the book's Bible: SQL null → JS undefined, never a literal null
    // (the grandfather byte-identity fixed point, the origin/tutor recipe).
    tutor: r.tutor ?? undefined,
    // the Doc's own settings: SQL null -> JS undefined, never a literal null (the tutor recipe)
    docSettings: r.doc_settings ?? undefined,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
}

function rowToDrawer(r: any) {
  return {
    id: r.id,
    name: r.name,
    order: r.order ?? 0,
    deletedAt: iso(r.deleted_at) ?? undefined,
    purgedAt: iso(r.purged_at) ?? undefined,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
}

function rowToStoryPlan(r: any) {
  return {
    id: r.id,
    projectId: r.project_id,
    frameworkId: r.framework_id,
    currentBeatId: r.current_beat_id ?? null,
    beatNotes: r.beat_notes ?? [],
    deletedAt: iso(r.deleted_at) ?? undefined,
    purgedAt: iso(r.purged_at) ?? undefined,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
}

function rowToSession(r: any) {
  return {
    id: r.id,
    projectId: r.project_id ?? null,
    startedAt: iso(r.started_at),
    firstKeystrokeAt: iso(r.first_keystroke_at),
    endedAt: iso(r.ended_at),
    words: r.words ?? 0,
    durationSec: r.duration_sec ?? 0,
    surface: r.surface ?? undefined,
    deskOpenedAt: iso(r.desk_opened_at) ?? undefined,
    updatedAt: iso(r.updated_at),
  };
}

function rowToDraft(r: any) {
  return { id: r.id, text: r.text, updatedAt: iso(r.updated_at) };
}

export function rowToJournalEntry(r: any) {
  return {
    id: r.id,
    text: r.text ?? '',
    projectId: r.project_id ?? null,
    sessionId: r.session_id ?? undefined,
    starred: r.starred ?? undefined,
    source: r.source ?? undefined,
    shelved: r.shelved ?? undefined,
    beatId: r.beat_id ?? undefined,
    pageType: r.page_type ?? undefined,
    orderIndex: r.order_index ?? undefined,
    importedAt: iso(r.imported_at) ?? undefined,
    boxes: r.boxes ?? undefined,
    script: r.script ?? undefined,
    origin: r.origin ?? undefined,
    // BM1 S2 — the pairing pointer, the exact origin/script null↔undefined
    // recipe: SQL null → JS undefined, never an empty/`null` literal (the
    // grandfather byte-identity fixed point).
    planBoardId: r.plan_board_id ?? undefined,
    // TU1 S1 — the Tutor's thread, the `script`/`boxes` recipe exactly:
    // SQL null -> JS undefined, never an empty object/array (the ticket's
    // own null<->undefined fixed-point requirement).
    tutor: r.tutor ?? undefined,
    // ITEM 83 M2 (R6) — the page's own sheet dress. The exact
    // origin/script/tutor recipe: SQL null → JS undefined, never `null` and
    // never an empty object, so a page never dressed stays byte-identical to
    // today and the app's own defaults govern it.
    pageSettings: r.page_settings ?? undefined,
    // CONNECTOR-B - the page's link records. SQL NULL, jsonb null and [] all read as "no links": the key is ABSENT, so a page that never had a link is byte-identical to today (never `pageLinks: []`, never `null`).
    pageLinks: Array.isArray(r.page_links) && r.page_links.length > 0 ? r.page_links : undefined,
    tags: r.tags ?? undefined,
    routedProjectIds: r.routed_project_ids ?? undefined,
    strokes: r.strokes ?? undefined,
    deletedAt: iso(r.deleted_at) ?? undefined,
    purgedAt: iso(r.purged_at) ?? undefined,
    createdAt: iso(r.created_at),
    updatedAt: iso(r.updated_at),
  };
}

// --- DELETE FOR GOOD (docs/plans/delete-for-good.md, cleared Oct 18) ------
// A purge travels as an ordinary record carrying `purgedAt`. Three rules, in every upsert below that a writer can purge:
//   1. A PURGE ALWAYS WINS: an incoming purge writes the SHELL whatever its updated_at says, and THE SERVER clears every content column itself
//      (it never trusts the client to have emptied them). Another account's row with that id is never touched (the user guard).
//   2. A PURGE IS FINAL: a non-purge write onto a purged row is REFUSED - and ACKNOWLEDGED (Fable's change 2): its id comes back in
//      `acknowledgedPurged`, never in `rejected`, so the device clears its dirty flag, takes the shell, and stops retrying. This is what
//      stops an offline device - with any clock - bringing the record back.
//   3. Every ordinary upsert also requires `purged_at is null` (a purge landing between the check and the write still wins).
const SHELL_TEXT = '';
// What else goes when a row is deleted for good (the file store, fileRoutes.ts, wired in index.ts). Called before the row is emptied, so it can read what the row names; what it hands back runs after.
export type PurgeWatcher = (table: string, userId: string, id: string) => Promise<() => Promise<void>>;
let purgeWatcher: PurgeWatcher | null = null;
export function watchPurges(watcher: PurgeWatcher): void { purgeWatcher = watcher; }
async function purgedIdsOf(table: string, userId: string, ids: string[]): Promise<Set<string>> {
  if (ids.length === 0) return new Set();
  const { rows } = await pool.query(`select id from ${table} where user_id = $1 and id = any($2::text[]) and purged_at is not null`, [userId, ids]);
  return new Set(rows.map((r: { id: string }) => r.id));
}
// 'normal' = go on with the ordinary upsert; 'done' = handled here (a shell written, or a refusal acknowledged)
async function purgeGate(table: string, userId: string, rec: any, purged: Set<string>, acked: string[]): Promise<'normal' | 'done'> {
  const incomingPurge = !!rec.purgedAt;
  const existingPurged = purged.has(rec.id);
  if (existingPurged && !incomingPurge) { acked.push(rec.id); return 'done'; }
  if (!incomingPurge) return 'normal';
  const after = purgeWatcher ? await purgeWatcher(table, userId, rec.id) : null;
  await writeShell(table, userId, rec);
  if (after) await after();
  return 'done';
}
async function writeShell(table: string, userId: string, r: any): Promise<void> {
  const created = r.createdAt ?? new Date().toISOString();
  const updated = r.updatedAt ?? new Date().toISOString();
  const deleted = r.deletedAt ?? null;
  if (table === 'journal_entries') {
    await pool.query(
      `insert into journal_entries (id, user_id, text, deleted_at, purged_at, created_at, updated_at)
       values ($1,$2,$3,coalesce($4::timestamptz, now()),now(),$5,$6)
       on conflict (id) do update set
         text = $3, project_id = null, session_id = null, starred = null, source = null, beat_id = null, page_type = null,
         order_index = null, imported_at = null, boxes = null, script = null, origin = null, tutor = null, tags = null,
         routed_project_ids = null, strokes = null, plan_board_id = null, page_settings = null, page_links = null,
         deleted_at = coalesce(journal_entries.deleted_at, excluded.deleted_at), purged_at = coalesce(journal_entries.purged_at, now()),
         updated_at = greatest(journal_entries.updated_at, excluded.updated_at), synced_at = now()
       where journal_entries.user_id = excluded.user_id`,
      [r.id, userId, SHELL_TEXT, deleted, created, updated]);
    // a pinned Page or Board deleted for good loses its pin, its look and its picture, as a Project does (railRoutes.ts)
    await purgeRailDrawer(userId, r.id);
  } else if (table === 'projects') {
    await pool.query(
      `insert into projects (id, user_id, title, type, deleted_at, purged_at, created_at, updated_at)
       values ($1,$2,$3,$4,coalesce($5::timestamptz, now()),now(),$6,$7)
       on conflict (id) do update set
         title = $3, sprint_text = null, story_plan_id = null, drawer_id = null, kind = null, last_activity_at = null,
         last_activity_type = null, last_active_page_id = null, tutor = null, doc_settings = null,
         deleted_at = coalesce(projects.deleted_at, excluded.deleted_at), purged_at = coalesce(projects.purged_at, now()),
         updated_at = greatest(projects.updated_at, excluded.updated_at), synced_at = now()
       where projects.user_id = excluded.user_id`,
      [r.id, userId, SHELL_TEXT, r.type ?? 'creative', deleted, created, updated]);
    // the binder's scratch draft is its words too; its sessions keep their counts and lose the pointer (Q2)
    await pool.query(`update drafts set text = $3, updated_at = greatest(updated_at, now()), synced_at = now() where id = $1 and user_id = $2`, [r.id, userId, SHELL_TEXT]);
    await pool.query(`update sessions_log set project_id = null, synced_at = now() where project_id = $1 and user_id = $2`, [r.id, userId]);
  } else if (table === 'drawers') {
    await pool.query(
      `insert into drawers (id, user_id, name, "order", deleted_at, purged_at, created_at, updated_at)
       values ($1,$2,$3,0,coalesce($4::timestamptz, now()),now(),$5,$6)
       on conflict (id) do update set
         name = $3, "order" = 0,
         deleted_at = coalesce(drawers.deleted_at, excluded.deleted_at), purged_at = coalesce(drawers.purged_at, now()),
         updated_at = greatest(drawers.updated_at, excluded.updated_at), synced_at = now()
       where drawers.user_id = excluded.user_id`,
      [r.id, userId, SHELL_TEXT, deleted, created, updated]);
    // the reorg's rail: the Project's pin, its box and its picture's bytes go with it (railRoutes.ts)
    await purgeRailDrawer(userId, r.id);
  } else if (table === 'story_plans') {
    await pool.query(
      `insert into story_plans (id, user_id, project_id, framework_id, beat_notes, deleted_at, purged_at, created_at, updated_at)
       values ($1,$2,$3,$4,'[]'::jsonb,coalesce($5::timestamptz, now()),now(),$6,$7)
       on conflict (id) do update set
         current_beat_id = null, beat_notes = '[]'::jsonb,
         deleted_at = coalesce(story_plans.deleted_at, excluded.deleted_at), purged_at = coalesce(story_plans.purged_at, now()),
         updated_at = greatest(story_plans.updated_at, excluded.updated_at), synced_at = now()
       where story_plans.user_id = excluded.user_id`,
      [r.id, userId, r.projectId ?? '', r.frameworkId ?? '', deleted, created, updated]);
  }
}

// --- upserts (last-write-wins on updated_at, scoped to user) --------------

export async function upsertProjects(userId: string, records: any[], acked: string[] = []): Promise<string[]> {
  const rejected: string[] = [];
  const purged = await purgedIdsOf('projects', userId, records.filter((x) => x?.id).map((x) => x.id));
  for (const p of records) {
    if (!p?.id || !p?.updatedAt || !p?.createdAt) { if (p?.id) rejected.push(p.id); continue; }
    try {
      if ((await purgeGate('projects', userId, p, purged, acked)) === 'done') continue;   // DELETE FOR GOOD: a shell written, or a refusal acknowledged
      await pool.query(
        `insert into projects
           (id, user_id, title, type, sprint_text, story_plan_id, drawer_id, kind,
            last_activity_at, last_activity_type, last_active_page_id, deleted_at, created_at, updated_at, tutor, doc_settings)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15::jsonb,$16::jsonb)
         on conflict (id) do update set
           title = excluded.title, type = excluded.type,
           sprint_text = excluded.sprint_text, story_plan_id = excluded.story_plan_id,
           drawer_id = excluded.drawer_id, kind = excluded.kind,
           last_activity_at = excluded.last_activity_at,
           last_activity_type = excluded.last_activity_type,
           last_active_page_id = excluded.last_active_page_id,
           deleted_at = excluded.deleted_at, updated_at = excluded.updated_at,
           -- THE GUARD (Fable, Nov 21; reorg-plan-v2 section 5): a device on a build before TU5 re-sends a project WITHOUT tutor (SQL null); the Consultant thread already stored is kept. The app never sends null for a thread it means to clear (it writes { v: 1, facts: [] }), so a clear still wins.
           tutor = coalesce(excluded.tutor, projects.tutor),
           -- THE GUARD (Fable, Nov 20): a device on an older build re-sends a project WITHOUT docSettings (SQL null); the settings already stored are kept. Clearing writes {} (never null), so a clear still wins.
           doc_settings = coalesce(excluded.doc_settings, projects.doc_settings),
           synced_at = now()
         where projects.user_id = excluded.user_id
           and excluded.updated_at > projects.updated_at
           and projects.purged_at is null`,
        // TU5 S1 — tutor rides as the 15th param ($15::jsonb): a project with no bible sends a TRUE null (SQL NULL), so a new row's column
        // stays null (grandfather) and coalesce keeps a stored thread. Not JSON.stringify(null): that is the string 'null', which ::jsonb makes a JSON null that coalesce would keep over the stored thread's replacement and, on a new row, stores as 'null' (tutor-guard-db.mjs T4).
        [p.id, userId, p.title ?? '', p.type ?? 'creative', p.sprintText ?? null,
         p.storyPlanId ?? null, p.drawerId ?? null, p.kind ?? null, p.lastActivityAt ?? null, p.lastActivityType ?? null,
         p.lastActivePageId ?? null, p.deletedAt ?? null, p.createdAt, p.updatedAt, p.tutor == null ? null : JSON.stringify(p.tutor),
         // the Doc's own settings ride as the 16th param. A project that never chose (an older device) must send a TRUE null: JSON.stringify(null) is the string 'null', which ::jsonb makes a JSON null (not SQL NULL),
         // and coalesce would keep that and wipe the stored settings (Fable, Nov 20, proved on Postgres 16). {} (a clear) and a set value ride as their JSON.
         p.docSettings == null ? null : JSON.stringify(p.docSettings)],
      );
    } catch (err) {
      logError('sync', err, { kind: 'project', id: p.id });
      rejected.push(p.id);
    }
  }
  return rejected;
}

async function upsertStoryPlans(userId: string, records: any[], acked: string[] = []): Promise<string[]> {
  const rejected: string[] = [];
  const purged = await purgedIdsOf('story_plans', userId, records.filter((x) => x?.id).map((x) => x.id));
  for (const s of records) {
    if (!s?.id || !s?.updatedAt || !s?.createdAt) { if (s?.id) rejected.push(s.id); continue; }
    try {
      if ((await purgeGate('story_plans', userId, s, purged, acked)) === 'done') continue;   // DELETE FOR GOOD: a shell written, or a refusal acknowledged
      await pool.query(
        `insert into story_plans
           (id, user_id, project_id, framework_id, current_beat_id, beat_notes,
            deleted_at, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)
         on conflict (id) do update set
           project_id = excluded.project_id, framework_id = excluded.framework_id,
           current_beat_id = excluded.current_beat_id, beat_notes = excluded.beat_notes,
           deleted_at = excluded.deleted_at, updated_at = excluded.updated_at,
           synced_at = now()
         where story_plans.user_id = excluded.user_id
           and excluded.updated_at > story_plans.updated_at
           and story_plans.purged_at is null`,
        [s.id, userId, s.projectId ?? '', s.frameworkId ?? '', s.currentBeatId ?? null,
         JSON.stringify(s.beatNotes ?? []), s.deletedAt ?? null, s.createdAt, s.updatedAt],
      );
    } catch (err) {
      logError('sync', err, { kind: 'story_plan', id: s.id });
      rejected.push(s.id);
    }
  }
  return rejected;
}

async function upsertSessions(userId: string, records: any[]): Promise<string[]> {
  const rejected: string[] = [];
  for (const s of records) {
    if (!s?.id || !s?.updatedAt) { if (s?.id) rejected.push(s.id); continue; }
    try {
      await pool.query(
        `insert into sessions_log
           (id, user_id, project_id, started_at, first_keystroke_at, ended_at,
            words, duration_sec, surface, desk_opened_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)
         on conflict (id) do update set
           project_id = excluded.project_id, started_at = excluded.started_at,
           first_keystroke_at = excluded.first_keystroke_at, ended_at = excluded.ended_at,
           words = excluded.words, duration_sec = excluded.duration_sec,
           surface = excluded.surface, desk_opened_at = excluded.desk_opened_at,
           updated_at = excluded.updated_at,
           synced_at = now()
         where sessions_log.user_id = excluded.user_id
           and excluded.updated_at > sessions_log.updated_at`,
        [s.id, userId, s.projectId ?? null, s.startedAt ?? null, s.firstKeystrokeAt ?? null,
         s.endedAt ?? null, s.words ?? 0, s.durationSec ?? 0, s.surface ?? null, s.deskOpenedAt ?? null, s.updatedAt],
      );
    } catch (err) {
      logError('sync', err, { kind: 'session', id: s.id });
      rejected.push(s.id);
    }
  }
  return rejected;
}

async function upsertDrafts(userId: string, records: any[]): Promise<string[]> {
  const rejected: string[] = [];
  for (const d of records) {
    if (!d?.id || !d?.updatedAt) { if (d?.id) rejected.push(d.id); continue; }
    try {
      await pool.query(
        `insert into drafts (id, user_id, text, updated_at)
         values ($1,$2,$3,$4)
         on conflict (id) do update set
           text = excluded.text, updated_at = excluded.updated_at,
           synced_at = now()
         where drafts.user_id = excluded.user_id
           and excluded.updated_at > drafts.updated_at`,
        [d.id, userId, d.text ?? '', d.updatedAt],
      );
    } catch (err) {
      logError('sync', err, { kind: 'draft', id: d.id });
      rejected.push(d.id);
    }
  }
  return rejected;
}

async function upsertDrawers(userId: string, records: any[], acked: string[] = []): Promise<string[]> {
  const rejected: string[] = [];
  const purged = await purgedIdsOf('drawers', userId, records.filter((x) => x?.id).map((x) => x.id));
  for (const d of records) {
    if (!d?.id || !d?.updatedAt || !d?.createdAt) { if (d?.id) rejected.push(d.id); continue; }
    try {
      if ((await purgeGate('drawers', userId, d, purged, acked)) === 'done') continue;   // DELETE FOR GOOD: a shell written, or a refusal acknowledged
      await pool.query(
        `insert into drawers
           (id, user_id, name, "order", deleted_at, created_at, updated_at)
         values ($1,$2,$3,$4,$5,$6,$7)
         on conflict (id) do update set
           name = excluded.name, "order" = excluded."order",
           deleted_at = excluded.deleted_at, updated_at = excluded.updated_at,
           synced_at = now()
         where drawers.user_id = excluded.user_id
           and excluded.updated_at > drawers.updated_at
           and drawers.purged_at is null`,
        [d.id, userId, d.name ?? '', d.order ?? 0, d.deletedAt ?? null, d.createdAt, d.updatedAt],
      );
    } catch (err) {
      logError('sync', err, { kind: 'drawer', id: d.id });
      rejected.push(d.id);
    }
  }
  return rejected;
}

// THE ACCOUNT TAKES A ROW ONLY IF IT STILL SAYS WHAT THE SENDER STARTED FROM (Fable, Dec 24): a Page or Board arrives with `baseAt`, the stamp of the account's copy its change began from. Where the stored row has
// another stamp by now, nothing is written and the stored row goes back in `stale`, for the sender to merge and send again. A sender that says no `baseAt` (an older build) is written as before: newer wins.
export async function upsertJournalEntries(userId: string, records: any[], acked: string[] = [], stale: any[] = []): Promise<string[]> {
  const rejected: string[] = [];
  const purged = await purgedIdsOf('journal_entries', userId, records.filter((x) => x?.id).map((x) => x.id));
  // THEME-UNLOCK-COUNT: summed across this whole push, one update at the end (see below) rather
  // than one per record - the per-record max(0, new-old) floor is what "never subtracts" means;
  // summing several already-floored deltas can only grow the total, never shrink it.
  let wordsDelta = 0;
  for (const e of records) {
    if (!e?.id || !e?.updatedAt || !e?.createdAt) { if (e?.id) rejected.push(e.id); continue; }
    try {
      if ((await purgeGate('journal_entries', userId, e, purged, acked)) === 'done') continue;   // DELETE FOR GOOD: a shell written, or a refusal acknowledged
      // THEME-UNLOCK-COUNT: read the OLD text before the upsert below can overwrite it. A row
      // that doesn't exist yet (a brand-new page) reads back no row - zero old words, same as
      // the purged-row case this SELECT also naturally excludes nothing special for (a purged
      // row's shell still has its last text; the acceptance check below is what actually gates
      // it, via purgeGate's own earlier `continue` and the upsert's own `purged_at is null`).
      //
      // SCREENPLAY PAGES ARE ALREADY COVERED BY `text` ALONE - VERIFIED, NOT ASSUMED. A
      // screenplay page's prose lives in `script` (jsonb: scenes of elements), not `text` - but
      // `text` is never the writer's own column for that page type either: apps/desktop/src/
      // store/persistence.ts's saveScriptDoc is the ONLY seam that ever sets `script`, and it
      // writes `text: serializeScriptDoc(doc)` - every one of that doc's words, in order - in the
      // SAME call (canon §2.4, "the derived prose shadow"; `git log -S saveScriptDoc` shows this
      // pairing in the Screenplay Room's very first commit, 28c3f51f - there is no historical
      // window where a page ever held `script` without its `text` shadow). So `wordCount(e.text)`
      // already counts every screenplay word for any page saved through the app; reading `script`
      // here too would DOUBLE-COUNT it, not fill a gap. Board-card text (`boxes[].text`) is a
      // third, unrelated jsonb field no word count here or in the backfill ever reads - board
      // cards don't count, by never being asked about.
      const before = await pool.query(`select text from journal_entries where id = $1 and user_id = $2`, [e.id, userId]);
      const baseAt = typeof e.baseAt === 'string' && !Number.isNaN(Date.parse(e.baseAt)) ? e.baseAt : null;
      const oldWords = wordCount(before.rows[0]?.text);
      const result = await pool.query(
        `insert into journal_entries
           (id, user_id, project_id, text, session_id, starred, source, shelved, beat_id, page_type,
            order_index, imported_at, boxes, script, origin, tutor, tags, routed_project_ids, strokes, deleted_at, created_at, updated_at, plan_board_id, page_settings, page_links)
         values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13::jsonb,$14::jsonb,$15,$16::jsonb,$17::jsonb,$18::jsonb,$19::jsonb,$20,$21,$22,$23,$24::jsonb,$25::jsonb)
         on conflict (id) do update set
           project_id = excluded.project_id, text = excluded.text, session_id = excluded.session_id,
           starred = excluded.starred, source = excluded.source, shelved = excluded.shelved,
           beat_id = excluded.beat_id, page_type = excluded.page_type, order_index = excluded.order_index,
           imported_at = excluded.imported_at, boxes = excluded.boxes, script = excluded.script,
           origin = excluded.origin, tutor = excluded.tutor, tags = excluded.tags, routed_project_ids = excluded.routed_project_ids,
           strokes = excluded.strokes, deleted_at = excluded.deleted_at, updated_at = excluded.updated_at,
           plan_board_id = excluded.plan_board_id,
           /* ITEM 83 M2 (R6) — the page's own sheet dress, riding the same
              last-writer-wins guard (the updated_at comparison below) as
              every column above it. No special-casing: dress is page data. */
           page_settings = excluded.page_settings,
           /* CONNECTOR-B - THE OLD-CLIENT GUARD (Fable, Oct 14, verbatim). Every other column is "col = excluded.col". An OLD client - one that has never heard of
              pageLinks - pushes an edited entry with the field ABSENT, which arrives here as $25 = 'null': a plain "page_links = excluded.page_links" would WIPE the
              stored links the moment that client edits the page. So a sender that does not speak page_links (null / jsonb null) keeps what is stored; a sender that
              does speak it sends the new WHOLE value ([] clears). Last-writer-wins by updated_at, like boxes: the whole array is replaced; two writers editing
              different links on one entry inside one sync window do not merge. */
           page_links = case
             when excluded.page_links is null or excluded.page_links = 'null'::jsonb then journal_entries.page_links
             else excluded.page_links
           end,
           synced_at = now()
         where journal_entries.user_id = excluded.user_id
           and excluded.updated_at > journal_entries.updated_at
           and ($26::timestamptz is null or date_trunc('milliseconds', journal_entries.updated_at) = $26::timestamptz)
           and journal_entries.purged_at is null`,
        [e.id, userId, e.projectId ?? null, e.text ?? '', e.sessionId ?? null,
         e.starred ?? null, e.source ?? null, e.shelved ?? false, e.beatId ?? null, e.pageType ?? null,
         e.orderIndex ?? null, e.importedAt ?? null, JSON.stringify(e.boxes ?? null), JSON.stringify(e.script ?? null), e.origin ?? null, JSON.stringify(e.tutor ?? null), JSON.stringify(e.tags ?? null), JSON.stringify(e.routedProjectIds ?? null), JSON.stringify(e.strokes ?? null),
         e.deletedAt ?? null, e.createdAt, e.updatedAt, e.planBoardId ?? null, JSON.stringify(e.pageSettings ?? null), JSON.stringify(e.pageLinks ?? null), baseAt],
      );
      if ((result.rowCount ?? 0) === 0 && baseAt) {
        // refused because another write got there since? (not: this very write sent again, or an older copy of an unchanged row)
        const { rows } = await pool.query(`select * from journal_entries where id = $1 and user_id = $2 and purged_at is null`, [e.id, userId]);
        const held = rows[0] ? rowToJournalEntry(rows[0]) : null;
        if (held && held.updatedAt !== new Date(baseAt).toISOString() && held.updatedAt !== new Date(e.updatedAt).toISOString()) stale.push(held);
      }
      // THEME-UNLOCK-COUNT: `rowCount` is 0 when the on-conflict WHERE clause above didn't match
      // (a stale updated_at, or a purged row) - the same signal every other reader of this
      // statement's acceptance would use. Only an ACCEPTED write's delta counts.
      // A BIBLIOGRAPHY'S LINES ARE NOT IN HER WORDS TOTAL (Nick, Dec 15), lines she types herself included. The old text above is read whole whatever its layout, so taking the layout off adds only what she types next.
      // NOR A SECTION FROM HER WORLD (TRUST, Dec 24: world-sections brief section 4), after she has made its words hers too
      if ((result.rowCount ?? 0) > 0 && e.pageSettings?.template !== 'bibliography' && !(e.pageSettings as { builds?: unknown } | null | undefined)?.builds) {
        wordsDelta += Math.max(0, wordCount(e.text) - oldWords);
      }
    } catch (err) {
      logError('sync', err, { kind: 'journal_entry', id: e.id });
      rejected.push(e.id);
    }
  }
  if (wordsDelta > 0) {
    // THEME-UNLOCK-COUNT: the only statement outside the migration's own one-time backfill that
    // ever writes `words_written` - scoped to this session's own userId (never a client-supplied
    // id), and always additive (`coalesce(...,0) + wordsDelta`, and wordsDelta is itself a sum of
    // already-floored-at-0 per-page deltas), so it can only grow.
    await pool.query(`update users set words_written = coalesce(words_written, 0) + $2 where id = $1`, [userId, wordsDelta]);
  }
  return rejected;
}

// --- pulls (everything updated since lastSyncAt) --------------------------

// ITEM 198 - THE PULL FILTERS ON THE SERVER'S OWN CLOCK, WITH AN OVERLAP.
//
// It used to filter on `updated_at`: a CLIENT stamp, compared against a cursor that is the
// SERVER's serverTime. An edit stamped before another device's last sync and pushed after it
// (the ordinary offline-edit shape) was on the server and never returned; and when that other
// device edited the same record, last-writer-wins on the same client stamp destroyed the edit
// it had never been shown - on the server AND on both devices. `synced_at` is stamped by
// Postgres (`now()`, on insert by the column default and in every on-conflict set), never a
// parameter and never from a client, and the cursor is Postgres's own `now()` too (dbNow), so
// stamp and cursor count the SAME clock. `updated_at` is untouched: it stays the LWW key.
//
// THE IN-FLIGHT WINDOW, NAMED. `now()` is the START of the writing transaction. A write whose
// transaction starts before this pull and COMMITS after it is invisible to this pull's snapshot
// yet carries a stamp OLDER than the cursor this response hands back - so a plain `> cursor`
// would miss it for good. The window is exactly (commit - stamp): each upsert is one statement
// in its own implicit transaction, so it is that statement's run time (a lock wait on the same
// row counts; queueing for a pooled connection does not - it happens before the statement
// starts). Because the cursor now comes from the same Postgres clock as the stamp, there is NO
// app-versus-database clock skew in that window any more - only the statement's own run time.
// PULL_OVERLAP_MS is 10s: it reaches back that far, so a write that
// commits within 10s of its own stamp is always caught by the next pull. It is cheap because
// the client skips any record that is not newer than the one it holds (applyCollection), so the
// price is a few re-sent rows per pull, only those written in the last 10 seconds. It is a
// BOUND, not magic: a statement that runs longer than 10s can still slip past it.
const PULL_OVERLAP_MS = 10_000;

// ITEM 198 (refinement, Fable) - THE CURSOR IS POSTGRES'S CLOCK. It was `new Date()` in this
// process, while every synced_at stamp is Postgres's `now()`: two machines' clocks again, only
// smaller. A skew beyond the overlap would have missed writes exactly as the client-stamp did.
// `select now()` is one cheap round trip per sync. It is read AFTER the pushes and BEFORE the
// pulls, so it is never later than any pull's snapshot: a row that commits in between is
// returned now and again next time (harmless - the client skips what is not newer), never
// missed. `now()` is the start of that statement, so this is a lower bound on the moment the
// pulls ran, which is the safe direction. node-pg hands the timestamptz back as a Date (whole
// milliseconds, truncated DOWN), which again errs toward returning more, not less.
async function dbNow(): Promise<string> {
  const { rows } = await pool.query(`select now() as t`);
  return new Date(rows[0].t).toISOString();
}

async function pull(table: string, userId: string, lastSyncAt: string | null) {
  const { rows } = await pool.query(
    `select * from ${table}
     where user_id = $1
       and ($2::timestamptz is null or synced_at > $2::timestamptz - ($3::int * interval '1 millisecond'))`,
    [userId, lastSyncAt, PULL_OVERLAP_MS],
  );
  return rows;
}

// ITEM 83 M2 (R6) — the writer's own default page dress.
//
// WHY THIS IS NOT PART OF /sync. Every collection /sync carries is a set of
// records with ids and updated_at, reconciled last-writer-wins. `page_defaults`
// is one singleton value on the user row with no id and no clock of its own —
// forcing it into that shape would mean inventing a record type and a
// timestamp for a field the writer edits from one place. A plain read/write
// pair is the honest shape, and it rides the same `requireAuth` +
// session-scoped `userId` the rest of this router already enforces.
//
// Read returns null when never set — the null↔undefined fixed point every
// additive column in this codebase keeps: a writer who has never chosen
// defaults is byte-identical to today, and the client falls back to the app's
// own constants rather than to a server-invented object.
syncRouter.get('/page-defaults', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  const { rows } = await pool.query(`select page_defaults from users where id = $1`, [userId]);
  res.json({ pageDefaults: rows[0]?.page_defaults ?? null });
}));

syncRouter.put('/page-defaults', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  // The body is the settings object itself, or null to clear. Stored as-is:
  // the shape is documented at migrate.ts's own column comment and mirrored in
  // types/index.ts; the server does not re-validate a shape the client owns,
  // exactly as `tutor`/`boxes`/`script` jsonb already work here.
  const next = req.body?.pageDefaults ?? null;
  await pool.query(`update users set page_defaults = $2::jsonb where id = $1`,
    [userId, JSON.stringify(next)]);
  res.json({ pageDefaults: next });
}));

// ⛔ BOTH ROUTES ARE BEHIND `requireAuth`, AND THE MOUNT IS THE ONLY REASON THEY
// CAN CAST. `syncRouter.use(requireAuth)` at the top of this file (line 11) guards
// every route on this router, which is what makes `req.session.userId as string`
// safe here rather than a hopeful cast — the request cannot reach a handler
// unauthenticated. Cited because the cast is the kind of line a reader should be
// able to justify without leaving the function (Fable's review, 5).
syncRouter.get('/proofing', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  const { rows } = await pool.query(`select proofing from users where id = $1`, [userId]);
  res.json({ proofing: rows[0]?.proofing ?? null });
}));

syncRouter.put('/proofing', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  // The body is the MERGED record, or null to clear. Stored as-is: the shape is
  // documented at migrate.ts's own column comment and mirrored in types/index.ts.
  const next = req.body?.proofing ?? null;
  // ⛔ A CLEAR WRITES SQL NULL, NOT jsonb 'null' (Fable's review, 4).
  // `JSON.stringify(null)` is the STRING "null", which Postgres stores as a jsonb
  // null — a value that is not SQL NULL. The column would then have two different
  // "empty" states: absent (never proofed) and a jsonb null (cleared), which
  // `rows[0]?.proofing ?? null` cannot tell apart and which no reader should have
  // to. Passing a real null keeps the column's NULL meaning exactly one thing.
  await pool.query(`update users set proofing = $2::jsonb where id = $1`,
    [userId, next == null ? null : JSON.stringify(next)]);
  res.json({ proofing: next });
}));

// THEME-UNLOCK-COUNT (Fable, Oct 21) - a plain read of the two singleton values, same shape as
// page-defaults/proofing above. No PUT: a client never writes these directly. Only an accepted
// page save (upsertJournalEntries' own wordsDelta above) and the migration's own one-time
// backfill ever move them, so there is no "replace the whole value" hazard to guard against the
// way page_defaults's own PUT has to. No picker UI reads this yet - it exists so the count is
// verifiable (this ticket's own harness reads it) ahead of the picker that will.
// THEME PICKER (Fable's review, Oct 21 1:09pm ruling) - openness now DERIVES here, not in the
// client: `open[id]` is true once wordsWritten reaches that theme's own threshold OR the id is
// already in themesOpened - the two clauses this endpoint can actually answer. The THIRD clause
// ("it's the theme currently in use") is pure client state this endpoint has no way to know and
// still computes client-side; the client ORs `open[id]` with that one fact, never re-deriving
// the first two itself. One shared constant (THEME_UNLOCK_THRESHOLDS, above) is the only place
// a threshold number lives - the client reads it from here too, never its own copy.
syncRouter.get('/theme-unlock', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  const { rows } = await pool.query(`select words_written, themes_opened from users where id = $1`, [userId]);
  const wordsWritten = rows[0]?.words_written ?? 0;
  const themesOpened = rows[0]?.themes_opened ?? {};
  const open: Record<string, boolean> = {};
  for (const id of Object.keys(THEME_UNLOCK_THRESHOLDS)) {
    open[id] = wordsWritten >= THEME_UNLOCK_THRESHOLDS[id] || !!themesOpened[id];
  }
  res.json({ wordsWritten, themesOpened, thresholds: THEME_UNLOCK_THRESHOLDS, open });
}));

syncRouter.post('/sync', asyncHandler(async (req: Request, res: Response) => {
  const userId = req.session.userId as string;
  const lastSyncAt: string | null = req.body?.lastSyncAt ?? null;
  const push = req.body?.push ?? {};
  // ITEM 203 (P2) - a CHUNKED push sends several requests; only the last needs the pull. `pull: false` is a
  // push-only request: the upserts run and the six pulls do not. Absent (every existing client, and the ordinary
  // one-request sync) it is exactly what it always was.
  const wantPull = req.body?.pull !== false;

  // ITEM 224(a), SYNC INTEGRITY — each upsert now returns the ids it could
  // NOT store (malformed, or the insert itself threw) instead of swallowing
  // the failure silently. Previously a rejected record's own edit was lost
  // for good: the client, seeing a 200, marked the whole pushed batch clean
  // and never sent that record again. Named per collection, never a single
  // blended count, so the client can mark exactly those ids — and only
  // those — still dirty.
  const rejected: Partial<Record<string, string[]>> = {};
  const addRejected = (coll: string, ids: string[]) => { if (ids.length) rejected[coll] = ids; };
  // DELETE FOR GOOD - the non-purge writes refused because their record was deleted for good: ACKNOWLEDGED, never rejected (change 2)
  const acked = { projects: [] as string[], storyPlans: [] as string[], drawers: [] as string[], journalEntries: [] as string[] };
  addRejected('projects', await upsertProjects(userId, Array.isArray(push.projects) ? push.projects : [], acked.projects));
  addRejected('storyPlans', await upsertStoryPlans(userId, Array.isArray(push.storyPlans) ? push.storyPlans : [], acked.storyPlans));
  addRejected('sessions', await upsertSessions(userId, Array.isArray(push.sessions) ? push.sessions : []));
  addRejected('drafts', await upsertDrafts(userId, Array.isArray(push.drafts) ? push.drafts : []));
  addRejected('drawers', await upsertDrawers(userId, Array.isArray(push.drawers) ? push.drawers : [], acked.drawers));
  const stale: any[] = [];
  addRejected('journalEntries', await upsertJournalEntries(userId, Array.isArray(push.journalEntries) ? push.journalEntries : [], acked.journalEntries, stale));

  // ITEM 198 - the cursor is POSTGRES's clock, taken after the pushes and before the pulls (see dbNow).
  const serverTime = await dbNow();
  res.json({
    serverTime,
    // B10.1 - the build this server is serving, so an older tab can tell it is stale and stop. Absent when the server has
    // no built client beside it (the same "absence is the healthy state" shape as every optional field here).
    ...(getServerBuild() ? { build: getServerBuild() } : {}),
    // Absent when nothing was rejected (the ordinary case) — the same
    // "absence is the healthy state" shape this route already uses for
    // every optional field; a client that predates this ticket simply
    // never sees the key.
    ...(Object.keys(rejected).length > 0 ? { rejected } : {}),
    // rows another write reached first: the stored ones, to merge and send again (absent in the ordinary case)
    ...(stale.length > 0 ? { stale: { journalEntries: stale } } : {}),
    // DELETE FOR GOOD - absent when nothing was refused onto a shell (the ordinary case), the `rejected` shape exactly
    ...(Object.values(acked).some((ids) => ids.length > 0)
      ? { acknowledgedPurged: Object.fromEntries(Object.entries(acked).filter(([, ids]) => ids.length > 0)) } : {}),
    pull: wantPull ? {
      projects: (await pull('projects', userId, lastSyncAt)).map(rowToProject),
      storyPlans: (await pull('story_plans', userId, lastSyncAt)).map(rowToStoryPlan),
      sessions: (await pull('sessions_log', userId, lastSyncAt)).map(rowToSession),
      drafts: (await pull('drafts', userId, lastSyncAt)).map(rowToDraft),
      drawers: (await pull('drawers', userId, lastSyncAt)).map(rowToDrawer),
      journalEntries: (await pull('journal_entries', userId, lastSyncAt)).map(rowToJournalEntry),
    } : { projects: [], storyPlans: [], sessions: [], drafts: [], drawers: [], journalEntries: [] },
  });
}));
