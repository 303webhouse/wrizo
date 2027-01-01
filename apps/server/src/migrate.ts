import { readFileSync } from 'fs';
import { join } from 'path';
import { pool } from './db';

// TRUST (Fable, Dec 4, 4:36 am): the boot log names each thing a migration adds, one line each, and no data. The statements below run on every boot and mostly change nothing, so what was ADDED is read from the
// database's own list of tables, columns and indexes, before and after. A new table's own columns and indexes are not listed again. A change that adds none of the three (a backfill) has no line.
// scripts/harness/migrate-log.mjs holds it; migrate-log-db.mjs asks it of a real Postgres.
const SCHEMA_SQL = `
  select 'table'::text as kind, table_name::text as tbl, table_name::text as name from information_schema.tables where table_schema = 'public'
  union all
  select 'column'::text, table_name::text, table_name::text || '.' || column_name::text from information_schema.columns where table_schema = 'public'
  union all
  select 'index'::text, tablename::text, indexname::text from pg_indexes where schemaname = 'public'`;

interface SchemaThing { kind: string; tbl: string; name: string }

async function listSchema(): Promise<SchemaThing[] | null> {
  try {
    return (await pool.query(SCHEMA_SQL)).rows as SchemaThing[];
  } catch {
    return null; // the list is only for the log
  }
}

function logAdded(before: SchemaThing[] | null, after: SchemaThing[] | null): void {
  if (!before || !after) {
    // eslint-disable-next-line no-console
    console.log('[migrate] done (what was added could not be listed)');
    return;
  }
  const had = new Set(before.map((r) => `${r.kind} ${r.name}`));
  const added = after.filter((r) => !had.has(`${r.kind} ${r.name}`));
  const newTables = new Set(added.filter((r) => r.kind === 'table').map((r) => r.name));
  const lines = added.filter((r) => r.kind === 'table' || !newTables.has(r.tbl)).map((r) => `${r.kind} ${r.name}`).sort();
  // eslint-disable-next-line no-console
  for (const line of lines) console.log(`[migrate] added ${line}`);
  // eslint-disable-next-line no-console
  console.log(lines.length ? `[migrate] done: ${lines.length} added` : '[migrate] done: nothing new');
}

export async function runMigrations(): Promise<void> {
  const before = await listSchema();
  await applyMigrations();
  logAdded(before, await listSchema());
}

// Run the initial migration on boot if the schema is absent. A single guard on
// the `users` table is enough at this scale (W3).
async function applyMigrations(): Promise<void> {
  const { rows } = await pool.query(
    `select to_regclass('public.users') as exists`,
  );
  if (!rows[0]?.exists) {
    const sql = readFileSync(join(__dirname, '..', 'migrations', '001_init.sql'), 'utf8');
    await pool.query(sql);
    // eslint-disable-next-line no-console
    console.log('[migrate] applied 001_init.sql');
  }
  // Incremental, idempotent column adds — safe to run on every boot (Postgres
  // `add column if not exists`), so existing deploys pick them up without a
  // separate migration runner at this scale.
  await pool.query(`alter table users add column if not exists name text`);

  // Drawers D1 — the new top-level org collection + a project's drawer pointer.
  // Same idempotent boot path as users.name (no migration file), so the live DB
  // picks them up on the next deploy.
  await pool.query(
    `create table if not exists drawers (
       id text primary key,
       user_id uuid not null references users(id),
       name text not null,
       "order" int not null default 0,
       deleted_at timestamptz,
       created_at timestamptz not null,
       updated_at timestamptz not null
     )`,
  );
  await pool.query(`alter table projects add column if not exists drawer_id text`);
  await pool.query(`create index if not exists drawers_user_updated on drawers (user_id, updated_at)`);

  // Pages & Shelf D2 — journal entries finally sync server-side (the client half
  // was always wired). Same idempotent boot path; carries every JournalEntry
  // field plus the two new D2 columns: `shelved` (Shelf vs Journal) and `beat_id`
  // (the Page↔Beat seam, no UI yet). jsonb for the array / ink fields.
  await pool.query(
    `create table if not exists journal_entries (
       id text primary key,
       user_id uuid not null references users(id),
       project_id text,
       text text not null default '',
       session_id text,
       starred boolean,
       source text,
       shelved boolean not null default false,
       beat_id text,
       tags jsonb,
       routed_project_ids jsonb,
       strokes jsonb,
       deleted_at timestamptz,
       created_at timestamptz not null,
       updated_at timestamptz not null
     )`,
  );
  await pool.query(`create index if not exists journal_entries_user_updated on journal_entries (user_id, updated_at)`);

  // B1 — Binder kind on projects + page type on journal entries. Same idempotent
  // boot path; new rows read null (treated as Other / untyped) — no backfill.
  await pool.query(`alter table projects add column if not exists kind text`);
  await pool.query(`alter table journal_entries add column if not exists page_type text`);

  // F1 — resume pointer to the last-edited binder Page (last_activity_type may now
  // be 'page' — an existing text column, no DDL). Null resolves by newest page.
  await pool.query(`alter table projects add column if not exists last_active_page_id text`);

  // F5 — TTFK instrumentation on the real writing paths. Two boot-idempotent
  // columns on sessions_log: `surface` (page | journal | sprint — the funnel
  // discriminator) and `desk_opened_at` (the one-shot Desk→ink funnel stamp).
  // Legacy sprint rows read null for both (no backfill). Measurement only — no
  // app UI reads these; Railway psql is the dashboard.
  await pool.query(`alter table sessions_log add column if not exists surface text`);
  await pool.query(`alter table sessions_log add column if not exists desk_opened_at text`);

  // J1 — loose-Journal notebook order. One boot-idempotent column; null on every
  // existing page (sort falls back to createdAt — no backfill).
  await pool.query(`alter table journal_entries add column if not exists order_index double precision`);

  // VW — the Voice Wall's Import door stamps provenance on imported pages. One
  // boot-idempotent column; null on every existing/typed page (no backfill).
  await pool.query(`alter table journal_entries add column if not exists imported_at text`);

  // J4 — the Board's positioned boxes. jsonb like strokes/tags (not plain
  // text) so it round-trips through the pull mapper with no manual parse;
  // null on every existing page — only pageType:'board' pages ever populate it.
  await pool.query(`alter table journal_entries add column if not exists boxes jsonb`);

  // S1 — the Screenplay Room's ScriptDoc. jsonb, same recipe as boxes; null on
  // every existing page — only pageType:'script' pages ever populate it.
  await pool.query(`alter table journal_entries add column if not exists script jsonb`);

  // AB3 S0 — the provenance law. One nullable text column, `'journal' |
  // 'project' | 'loose'`. Grandfather clause (canon amendment A2): every
  // existing row stays null; null means "behave exactly as today." No
  // backfill, no re-homing — the provenance law governs creation from this
  // ticket forward only. Same recipe as imported_at (plain text, not jsonb).
  await pool.query(`alter table journal_entries add column if not exists origin text`);

  // TU1 S1 — the Tutor's per-page thread. jsonb, the exact `script`/`boxes`
  // recipe: no default, no CHECK, additive-only. Holds ONE thing — the
  // page's conversation ({ messages: [...] }); lens results and nudges are
  // DERIVED, never stored, so nothing else ever lands in this column. Null
  // on every existing row (no backfill) — a legacy page with no thread
  // behaves byte-identically to today (the arc's second schema addition
  // after `origin`; see types/index.ts's `TutorThread` for the full
  // grandfather reasoning this column exists to satisfy).
  await pool.query(`alter table journal_entries add column if not exists tutor jsonb`);

  // BM1 S2 — the page⇄board pairing (THE schema addition of this ticket). One
  // nullable text column, the EXACT `origin`/`imported_at` recipe (plain text,
  // not jsonb): the page side stores its 1:1 plan Board's id; the Board's own
  // row is untouched (no back-column — the reverse lookup is a scan). Null on
  // every existing row (no backfill) — an unpaired page reads null → JS
  // undefined → byte-identical to today. Grandfather clause matches every
  // additive column before it: this column governs pairing from BM1 forward
  // only.
  await pool.query(`alter table journal_entries add column if not exists plan_board_id text`);

  // TU5 S1 — the book's Bible (L4 of the Tutor's memory). ONE additive nullable
  // jsonb column on `projects`, the exact `journal_entries.tutor` recipe above
  // (`add column if not exists ... jsonb`, project-side this time): no default,
  // no CHECK, no backfill. Null on every existing project — a project never
  // touched by the bible reads null → JS undefined → byte-identical to today
  // (the grandfather fixed point). Never a new table; the bible rides its project.
  await pool.query(`alter table projects add column if not exists tutor jsonb`);

  // THE DOC'S OWN SETTINGS (Nov 20, Nick ruled it): ONE more additive nullable jsonb column on `projects`, the `tutor` recipe again (`add column if not exists ... jsonb`): no default, no CHECK, no backfill.
  // Null on every existing project -> JS undefined -> byte-identical to today (the grandfather fixed point). It holds a Doc's own settings (its style guide, how it goes out); never a new table.
  await pool.query(`alter table projects add column if not exists doc_settings jsonb`);

  // ITEM 83 M2 (R6, the Page menu's charter) — THE menus wave's one schema
  // addition, and the only ticket in that brief that touches schema at all.
  // Nick's own words: the Page menu carries "general page options that govern
  // the opened page (margins, line spacing, page numbers + their placement,
  // headers, footers, etc.) ... linked to the current page a user is on but
  // reset to defaults when the user creates a new page", plus "a setting for
  // the user to set their own default page settings".
  //
  // TWO nullable jsonb columns, the exact `journal_entries.tutor` /
  // `projects.tutor` recipe already proven above: no default, no CHECK, no
  // backfill, additive-only. Null on every existing row — a page never dressed
  // reads null → JS undefined → the app's own defaults → byte-identical to
  // today. That is the same grandfather fixed point every additive column in
  // this file relies on.
  //
  // WHY THE PAIR, and not one table. `page_settings` is the OPEN PAGE's own
  // dress (per-entry). `page_defaults` is the WRITER's chosen starting dress
  // (per-user). "Reset to defaults on a new page" is implemented as BIRTH FROM
  // DEFAULTS — a new page copies the user's defaults into its own
  // page_settings at creation — so a later change to the writer's defaults
  // never silently re-dresses pages they already wrote. That is the reading
  // R6 requires ("reset to defaults", not "follow defaults forever"), and it
  // is why the writer's copy cannot simply be read through at render time.
  //
  // Shape, both columns (documented here because jsonb has no shape of its
  // own; types/index.ts carries the TS mirror):
  //   { margins: 'normal'|'narrow'|'wide',
  //     lineSpacing: number,
  //     pageNumbers: { on: boolean,
  //                    placement: 'bottom-center'|'bottom-right'|'top-right' },
  //     headers:     { on: boolean, text: string },
  //     footers:     { on: boolean, text: string } }
  //
  // Note the table name: `journal_entries`, not the brief's `entries` — the
  // brief named a table this schema does not have. Disk wins (§1.10).
  await pool.query(`alter table journal_entries add column if not exists page_settings jsonb`);
  await pool.query(`alter table users add column if not exists page_defaults jsonb`);

  // ITEM 204 PART 2 — PROOFING. Nick's schema word ("1. Yes"): ONE additive
  // nullable jsonb column on `users`, the EXACT `page_defaults` recipe one line
  // above — no default, no CHECK, no backfill. Null on every existing writer, so
  // a writer who has never proofed is byte-identical to today.
  //
  // WHY IT IS NOT `page_defaults`: that column is the writer's starting DRESS,
  // written only by the explicit "set as my defaults" act. Proofing is a
  // different concept and would overload it.
  //
  // WHY IT IS NOT `/sync`: like `page_defaults` it is one singleton value on the
  // user row with no id and no clock of its own — sync.ts's own comment refuses
  // that shape for exactly this reason. The per-key stamps INSIDE `words` are the
  // merge's own data, not a record clock.
  //
  // Shape (types/index.ts carries the TS mirror):
  //   { dialect: 'en-US'|'en-GB'|'en-AU'|'en-CA'|'en-IN',
  //     words:   { "<lower-cased>": { display, addedAt, removedAt? } },
  //     ignored: "<harper's export, opaque>",
  //     engine:  "<version that wrote `ignored`>" }
  //
  // ⚠ CONVERGENCE IS THE CLIENT'S, AND DELIBERATELY SO. `words` is an
  // LWW-element-set merged PER KEY: the client GETs, merges, and PUTs the merged
  // set, and its boot pull merges rather than replaces. The server stores the blob
  // and does not know the shape — the same boundary `page_defaults`' own PUT keeps
  // ("the server does not re-validate a shape the client owns"). A server-side
  // merge was considered and refused for that reason.
  await pool.query(`alter table users add column if not exists proofing jsonb`);

  // THE REORG'S RAIL, SAVED WITH THE ACCOUNT (Nick's ruling Nov 18, 1:56 pm, items 1-3 of the reorg's saved-data sheet; Fable accepted the
  // storage plan Nov 18, 2:45 pm: "users.rail (one nullable jsonb column), box_pictures (one table) ... are within Nick's 'A'"). The proofing
  // recipe: no default, no CHECK, no backfill - null on every existing writer, so nobody's row changes until she pins or dresses a box.
  //   rail: { pins:  { "<drawerId>": { order, at, removedAt? } }, view?: 'list'|'boxes', viewAt?,
  //           boxes: { "<drawerId>": { letters?, lettersAt?, colour?, colourAt?, picture?: "<sha>"|"", pictureAt? } } }
  // The merge is the client's (apps/desktop/src/reorg/railSaved.ts); the server compares-and-swaps and enforces a purge (rail.ts).
  await pool.query(`alter table users add column if not exists rail jsonb`);
  // THE REORG'S ACCOUNT PREFERENCES (Nick's SAVED DATA ruling Nov 19, 4:05 pm; Fable Nov 19, 7:00 pm: "a NEW users.prefs jsonb column with its own GET/PUT, built the way
  // users.rail was built, NOT inside rail"). ONE nullable jsonb column, the same recipe: no default, no CHECK, no backfill - null on every existing writer, so nobody's row changes
  // until she sets one. A record is a map of FACTS, each a map with its own stamp (`at`):
  //   prefs: { split?: { side: 'right', width: <0.2-0.8>, at }, linkedAssets?: { on, at }, searchWord?: { word, at }, templates?: { items: [...], at } ... }
  // The merge is the client's (apps/desktop/src/reorg/prefsSaved.ts); the server compares-and-swaps and checks the shape and the size (prefs.ts).
  await pool.query(`alter table users add column if not exists prefs jsonb`);
  // TRUST T3 - DELETE MY ACCOUNT (Nick, Dec 1, 3:26 pm: instant for her, kept 14 days). ONE nullable column, the same recipe: no default, no CHECK, no backfill - null on every account, so nobody's row changes. Stamped by
  // accountDelete.ts when she deletes her account; sign-in and /auth/me refuse a stamped account; the daily purge removes it for good after DELETE_GRACE_DAYS; scripts/restore-account.mjs clears it inside them.
  // Not `deleted_at`: drawers and journal_entries already use that name for their Trash.
  await pool.query(`alter table users add column if not exists account_deleted_at timestamptz`);
  // TRUST T5 - PASSWORD RESET BY EMAIL (Fable, Dec 1, 3:40 pm). THREE nullable columns on `users`, the same recipe: no default, no CHECK, no backfill - null on every account, so nobody's row changes. One reset may be pending per account:
  //   reset_token_hash   sha256 of the emailed token (the token itself is never stored)
  //   reset_expires_at   60 minutes after the ask; a spent or expired token matches nothing
  //   reset_requested_at when she last asked, so a second ask inside a minute sends nothing (passwordReset.ts)
  // None of the three goes into "Download everything" (accountTables.ts EXPORT_NEVER).
  await pool.query(`alter table users add column if not exists reset_token_hash text`);
  await pool.query(`alter table users add column if not exists reset_expires_at timestamptz`);
  await pool.query(`alter table users add column if not exists reset_requested_at timestamptz`);
  // A box's picture: at most one row per Project, 64 KB at most, WebP/JPEG/PNG by its own first bytes (rail.ts). Last picked wins on picked_at.
  await pool.query(
    `create table if not exists box_pictures (
       user_id uuid not null references users(id),
       drawer_id text not null,
       sha text not null,
       mime text not null,
       bytes bytea not null,
       picked_at timestamptz not null,
       primary key (user_id, drawer_id)
     )`);

  // CONNECTOR-B (Nick's route (b), Oct 14; plan reviewed and approved by Fable, Oct 14: docs/plans/connector-b-page-links.md) - THE PAGE LINKS. ONE additive column on `journal_entries`:
  // an ARRAY of link records (jsonb, default '[]'), the pairs a same-board connection box cannot hold because an end is an ENTRY, not a box on this board (a card <-> a page or a board, a card <-> a card on another
  // board, a page <-> a page...). A same-board card <-> card link stays a 'connection' box inside `boxes`, forever; this column holds only what a box cannot. Shape (types/index.ts PageLink):
  //   [{ id, aEntryId (the OWNER: this very entry), aBoxId?, bEntryId, bBoxId?, createdAt, updatedAt, deletedAt? }]
  // A record is stored ONCE, on the entry where the writer started the link; the reverse ("what points AT this page?") is a cache scan on the client. `deletedAt` is a tombstone - a delete is a write, so it syncs.
  //
  // No NOT NULL, no CHECK, no backfill, no index. Postgres 11+ applies a constant default to existing rows as METADATA ONLY (no rewrite, no long lock); running this twice changes nothing - the exact recipe of
  // `boxes` / `script` / `tutor` / `page_settings` above. NULL, jsonb null, [] and "absent" all mean "no links" to the client, and a page with none stays byte-identical to today.
  //
  // DEPLOY ORDER IS THE LAW: server FIRST (this migration, then the new /sync verified), the client after - an OLD server silently drops the field in both directions. And NOT before a verified backup.
  await pool.query(`alter table journal_entries add column if not exists page_links jsonb default '[]'::jsonb`);

  // ITEM 198 (Nick's word: "Yes" to a column) - THE SERVER'S OWN SYNC CURSOR, on all six sync tables.
  // `/sync` used to pull by the client-stamped `updated_at`; see pull() in sync.ts for the whole
  // argument. `synced_at` is stamped by Postgres and never by a client: the column DEFAULT covers an
  // insert, and every upsert's on-conflict set writes `now()` (inside the last-writer-wins guard, so
  // only an ACCEPTED write moves it). Same idempotent boot path as every add above - not a versioned
  // migration.
  //
  // THE ONE-TIME COST, and it is also the cure. `add column ... default now()` gives every EXISTING row
  // the one moment this statement first ran (`now()` is evaluated once per statement, so every row
  // gets the same value), which is NEWER than every device's cursor: each device's next pull returns everything once
  // - a full pull, one download, once. That is what heals the rows this fault has already stranded on
  // devices that never saw them. Later boots find the column and change nothing.
  for (const t of ['projects', 'story_plans', 'sessions_log', 'drafts', 'drawers', 'journal_entries']) {
    await pool.query(`alter table ${t} add column if not exists synced_at timestamptz not null default now()`);
    await pool.query(`create index if not exists ${t}_user_synced on ${t} (user_id, synced_at)`);
  }

  // DELETE FOR GOOD (docs/plans/delete-for-good.md; Nick picked the column, Oct 18) - ONE nullable timestamptz on the four tables a writer can
  // delete for good. Null on every existing row (no backfill): nothing has ever been purged. A purged row keeps only its shell - id, user,
  // times, deleted_at, purged_at - and refuses any later non-purge write (sync.ts), which is what stops an offline device bringing it back.
  // Same idempotent boot path as every add above.
  for (const t of ['journal_entries', 'projects', 'drawers', 'story_plans']) {
    await pool.query(`alter table ${t} add column if not exists purged_at timestamptz`);
  }

  // THEME-UNLOCK-COUNT (Fable, Oct 21; Nick's schema word "B" - a lifetime words-written count
  // plus the opened themes, the same on every device and never going backwards). Two additive
  // nullable columns on `users`. No picker UI yet - this just starts the count accruing; a
  // future picker reads these two values against static per-theme thresholds.
  //
  //   words_written  int   - a lifetime total, server-maintained. Every ACCEPTED page save in
  //                          upsertJournalEntries() (sync.ts) adds max(0, newWords - oldWords)
  //                          for that one page and sums across a push; it never subtracts, so
  //                          trimming or deleting a page can only ever hold the total steady.
  //   themes_opened  jsonb - { "<themeId>": true, ... }, an append-only set. A theme a writer
  //                          has already used stays open forever, independent of word count
  //                          (the brief's own grandfather clause: "once open, always open").
  //
  // THE BACKFILL BELOW IS REAL, UNLIKE EVERY OTHER COLUMN ABOVE. Every other `add column` in
  // this file deliberately has NO backfill (null means "never set"; a legacy row stays
  // byte-identical to today). This ticket's own spec asks for the opposite: "an idempotent
  // backfill from current non-purged pages, also opening the current theme" - existing writers
  // start with real credit instead of zero. Idempotent means ONE-TIME-BUT-SAFE-TO-RERUN, not
  // "recomputed every boot": the `words_written is null` guard below touches a row only once -
  // the first boot after this ships - and never again, so a page written or deleted after that
  // first boot changes nothing the backfill itself does; only the counter in sync.ts moves the
  // number from then on.
  //
  // THE CURRENT THEME IS A GAP, FLAGGED HERE RATHER THAN GUESSED SILENTLY. Theme selection has
  // never been synced to the server - there is no `theme` column and sync.ts never mentions one
  // - so the server cannot know a writer's actual current theme, only that Arbor ('plateau') is
  // the one theme every account has necessarily used, being the only theme that has ever
  // shipped broadly. The backfill grandfathers 'plateau' for exactly that reason. A writer who
  // has also used Flux gets no grandfather credit for it from this backfill alone - that needs
  // a real client -> server signal this ticket does not add (no picker UI yet). Raised for
  // Fable/Nick, not invented.
  //
  // The word count matches the client's own convention (whitespace-run tokens after trimming,
  // so an all-blank page counts zero, not one empty token) - the same regex family as
  // `((text||'').trim().match(/\S+/g)||[]).length`, done here in SQL over every non-purged page.
  //
  // `text` ALONE IS ALREADY COMPLETE - screenplay pages included, board cards excluded. A
  // screenplay's prose lives in `script` (jsonb), but `apps/desktop/src/store/persistence.ts`'s
  // saveScriptDoc is the only seam that ever writes it, and it always writes `text:
  // serializeScriptDoc(doc)` - every word, in order - in the SAME call (canon §2.4; true since
  // the Screenplay Room's first commit, 28c3f51f). Summing `script` here too would double-count
  // it. `boxes[].text` (board-card content) is a separate field this query never reads - board
  // cards don't count, by design (sync.ts's own counter carries the identical reasoning).
  await pool.query(`alter table users add column if not exists words_written int`);
  await pool.query(`alter table users add column if not exists themes_opened jsonb`);
  await pool.query(`
    update users u
    set words_written = coalesce(sub.wc, 0),
        themes_opened = jsonb_build_object('plateau', true)
    from (
      select user_id,
             sum(
               case when trim(both from coalesce(text, '')) = '' then 0
                    else array_length(regexp_split_to_array(trim(both from text), '\\s+'), 1)
               end
             ) as wc
      from journal_entries
      where purged_at is null
      group by user_id
    ) sub
    where u.id = sub.user_id
      and u.words_written is null
  `);
  // A user with NO non-purged pages at all never appears in the `sub` aggregate above (the join
  // misses them entirely, not zero-sums them), so they need their own pass: zero words, Arbor
  // grandfathered the same as every writer who does have pages.
  await pool.query(`
    update users
    set words_written = 0,
        themes_opened = jsonb_build_object('plateau', true)
    where words_written is null
  `);
  // THE TUTOR'S NOTES ON FILE (TUTOR item 7, Memory step 1; Fable's ruled shape, Nov 23, 10:44 pm): its own table, one row per note. Same idempotent boot path as drawers
  // and box_pictures (no migration file). Kept only on her yes (the only writer is POST /api/tutor/notes), and a delete is a real delete: there is no deleted_at here, so
  // nothing can hide a "wiped" note. on delete cascade: a writer's notes go with the account. kind and source are checked by the table itself, not only by the route.
  // Never in /sync, never read for another writer (tutorNotesRoutes.ts scopes every statement by user_id).
  await pool.query(
    `create table if not exists tutor_notes (
       id uuid primary key default gen_random_uuid(),
       user_id uuid not null references users(id) on delete cascade,
       kind text not null check (kind in ('tendency', 'interest', 'blocker', 'goal')),
       text text not null check (char_length(text) between 1 and 400),
       source text not null check (source in ('proposed', 'interview', 'own')),
       created_at timestamptz not null default now(),
       updated_at timestamptz not null default now()
     )`,
  );
  await pool.query(`create index if not exists tutor_notes_user_created on tutor_notes (user_id, created_at)`);

  // THE FILE STORE (INK; Nick, Nov 30: her dropped pictures and files are kept in Wrizo's own database, like the box pictures; the plan accepted by Fable, Dec 2). ONE new table, one row a file, the box_pictures
  // recipe: no change to any older table, so nobody's row changes. A record of hers names a file as `file:<id>`. Never in /sync; a delete is a real delete; the account's own delete removes the rows
  // (accountTables.ts). The rules and the limits are files.ts's.
  // `unnamed_since`: when the daily sweep first found no row of hers naming the file (null while one does); marked long enough, it goes (fileRoutes.ts).
  await pool.query(
    `create table if not exists stored_files (
       user_id uuid not null references users(id),
       id text not null,
       name text not null,
       mime text not null,
       size int not null,
       sha text not null,
       bytes bytea not null,
       created_at timestamptz not null default now(),
       unnamed_since timestamptz,
       primary key (user_id, id)
     )`);

  // TRUST Q5 - THE ALPHA RECORD (Nick ruled Q5 A, Dec 1; Fable accepted the plan Dec 2, 10:24 pm; the rules are alphaRecord.ts's). THREE nullable columns on `users`, the same recipe: no default, no CHECK, no backfill - null on every account, so nobody's row changes
  // until the owner marks it (scripts/invite-alpha.mjs):
  //   alpha_invited_at  the owner marked this account as an invited writer
  //   alpha_consent_at  she said yes; empty when she has not, or has switched it off
  //   alpha_asked_at    she answered the card, yes or no, so she is not asked again
  await pool.query(`alter table users add column if not exists alpha_invited_at timestamptz`);
  await pool.query(`alter table users add column if not exists alpha_consent_at timestamptz`);
  await pool.query(`alter table users add column if not exists alpha_asked_at timestamptz`);

  // TRUST S7a - "LEAVE ME OUT OF THE TOTALS" (Q12; Fable, Dec 14, 3:39 pm). ONE nullable column, the same recipe: no default, no change to any old row. Set when she turns the switch on in Settings (totalsOutRoutes.ts), empty when it is off. The counts that start from an account (dashCounts.ts) leave an account that is set when a week is counted; a week already stored is never recounted.
  await pool.query(`alter table users add column if not exists totals_out_at timestamptz`);
  // TRUST, the day last signed in (Nick, Dec 15, 2:10 pm): a day and never a time, empty until signedInDay.ts is turned on; notice sentence 13
  await pool.query(`alter table users add column if not exists last_signed_in_on date`);

  // TRUST S7c - WHAT STAFF DID ON HER ACCOUNT (Q14; notice sentence 6; Fable, Dec 14, 3:39 pm). One row each time someone at Wrizo acts on her account: a word from a short list, one plain line, the time. No body, no address. She sees the list in Settings
  // (staffActions.ts); her download carries it and her delete removes it (accountTables.ts). The list of words is the table's too, so a row off it cannot exist.
  await pool.query(`create table if not exists staff_actions (
       id bigserial primary key,
       user_id uuid not null references users(id),
       at timestamptz not null default now(),
       what text not null,
       why text not null
     )`);
  await pool.query('alter table staff_actions drop constraint if exists staff_actions_words');
  await pool.query(`alter table staff_actions add constraint staff_actions_words check (what in ('account_restored', 'password_set', 'alpha_invited') and char_length(why) between 1 and 200)`);
  await pool.query('create index if not exists staff_actions_user on staff_actions (user_id, at desc)');

  // TRUST S7d - THE SUPPORT COPY, 30 DAYS (Q15; notice sentence 7; Fable, Dec 14, 3:39 pm). ONE copy of ONE Page or Board that she chose to send because something is wrong. The kind, one record (an object), at most 4,000,000 characters: the table holds the rules.
  // No route reads a body back and no role of the dashboard reaches the table; the daily run deletes any copy 30 days old (supportCopies.ts); her download carries it and her delete removes it (accountTables.ts).
  await pool.query(`create table if not exists support_copies (
       id bigserial primary key,
       user_id uuid not null references users(id),
       kind text not null,
       made_at timestamptz not null default now(),
       body jsonb not null
     )`);
  await pool.query('alter table support_copies drop constraint if exists support_copies_rules');
  await pool.query(`alter table support_copies add constraint support_copies_rules check (kind in ('page', 'board') and jsonb_typeof(body) = 'object' and octet_length(body::text) <= 4000000)`);
  await pool.query('create index if not exists support_copies_user on support_copies (user_id, made_at)');
  // one row per door opened: whose, which (a word on alphaDoors.ts's list) and the day. No time of day. on delete cascade: it goes with the account.
  await pool.query(
    `create table if not exists alpha_events (
       id bigint generated always as identity primary key,
       user_id uuid not null references users(id) on delete cascade,
       door text not null,
       at date not null
     )`,
  );
  await pool.query(`create index if not exists alpha_events_user_day on alpha_events (user_id, at)`);

  // TRUST, the signer: the outbox of what Read must hear about an account, closing, reopened or deleted (identity draft 1 §3b; Nick approved the outbox Nov 4; signerEvents.ts). One row for each client and writer
  // id, the newest word. It names no account: only the id made for that client. Not in accountTables.ts: nothing here is tied to a user, and a "deleted" must outlive the account it speaks of. Empty until
  // the signer's settings exist.
  await pool.query(
    `create table if not exists read_events (
       id uuid primary key default gen_random_uuid(),
       kind text not null,
       client_id text not null,
       sub text not null,
       at timestamptz not null,
       created_at timestamptz not null default now(),
       attempts int not null default 0,
       next_try_at timestamptz not null default now(),
       sent_at timestamptz,
       gave_up_at timestamptz,
       unique (client_id, sub)
     )`,
  );

  // FLUX AT 1,500 (FIX; Nick, Dec 5; Fable's ruling, 6:10 pm): Flux opens at 1,500 words, was 1,000, and who has it keeps it. Once, at the first boot with the change, every account at 1,000 words or more, or whose
  // desk is saved on Flux (prefs.deskTheme, never written from a trial), gets themes_opened.flux, which reads as open for good. The run-once mark is the server's own fact: one row in a small table of its own,
  // no column on `users`. The mark and the update are ONE statement, so a boot that dies leaves neither.
  await pool.query(`create table if not exists server_marks (name text primary key, at timestamptz not null default now())`);
  await pool.query(
    `with first as (
       insert into server_marks (name) values ('flux-kept-at-1000') on conflict (name) do nothing returning name
     )
     update users
     set themes_opened = coalesce(themes_opened, '{}'::jsonb) || '{"flux": true}'::jsonb
     where exists (select 1 from first)
       and (coalesce(words_written, 0) >= 1000 or prefs -> 'deskTheme' ->> 'id' = 'flux')`);

  // TRUST (Dec 22; Fable's yes; ships on Nick's word): a Doc deleted for good before `writeShell` cleared them kept its own settings. Cleared here, on those rows only; no time moves, so nothing is sent to a device. Says a count, nothing else.
  const old = await pool.query(`update projects set doc_settings = null where purged_at is not null and doc_settings is not null`);
  // eslint-disable-next-line no-console
  console.log(`[migrate] settings cleared on Docs deleted for good: ${old.rowCount ?? 0}`);
}
