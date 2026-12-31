// TRUST: THE DASHBOARD'S WALL (Nick accepted A1 to A9, Dec 10; Fable's GO on step B, Dec 10, 10:35 pm). Built at every boot (buildWallAtBoot, at the foot) since the dashboard went live (Dec 30).
//
// A schema `dash` holds totals only: which week or month, which measure from a fixed list, and a number or nothing. Two database roles stand either side of it:
//   dash_read  may read the totals and nothing else. The owner's page reads as it inside the app (set local role); nobody signs in as it, since Nick chose the page inside Wrizo.
//              It stays 'login' with NO password (so nobody can): the checks give it a throwaway one and sign in, to prove what it can reach from outside (Fable, Dec 30, 7:34 pm).
//   dash_fill  the app switches to this to count. It may read the named number and date columns below and add totals. It cannot sign in.
//   dash_support  the app switches to this for the owner's account lookup. It may run one function, in a schema of its own (support_desk), and read nothing. It cannot sign in.
// No view and no function goes in `dash` (either would run with its owner's rights and so reach past the wall). scripts/dash-wall-pg.mjs asks a real database what each role can reach.
//
// The wall keeps the DASHBOARD from her words. It does not keep whoever runs the database from them.
import type { Pool } from 'pg';
import { ALPHA_DOORS } from './alphaDoors';

// head counts: stored empty when fewer than five writers stand behind them. The table keeps the strict floor itself (dashFloor.ts is the same rule as a function): see totals_floor below.
const COUNTS = [
  'accounts_open', 'accounts_joined', 'accounts_leaving', 'writers_wrote',
  'writers_joined', 'writers_back_day1', 'writers_back_week1', 'writers_back_week4',
  'writers_1_day', 'writers_2_3_days', 'writers_4_days', 'writers_1to3_days', 'writers_2plus_days',
  'writers_door', 'writers_surface', 'writers_theme',
];
// sums and middle values: the table cannot know how many writers made one, so the job must store it empty when that is under five (step C's check)
const AMOUNTS = ['minutes_written', 'words_written', 'middle_session_minutes', 'middle_session_words', 'middle_seconds_to_key', 'visits_first_step', 'tutor_asks', 'tutor_stopped', 'storage_files_bytes', 'storage_db_bytes'];
// S6b STORAGE USED (Fable, Dec 14, 9:31 am): the sum of the sizes of the files writers keep (stored empty when fewer than five accounts hold files) and the database's own size (about no one). The filling role may read the file store's user_id and size, nothing else of it.
// S6a THE TUTOR'S DAILY COUNT (Q7; Fable, Dec 14, 9:31 am): two totals for the whole app, each a day: calls the daily budgets let through, and calls a budget refused. tutor_daily(day, kind, n) holds a day, one of these two words and a number: no account, no words, no model.
const TUTOR_KINDS = ['asked', 'stopped'];
// S5 FIRST STEPS (Nick's Q10; notice sentence 2): before any account exists, each visit that reaches a first step adds one to a daily total in first_steps_daily(day, step, n), which holds no one and no address. The week's sum per step is a total like the others, stored empty when under five.
const FIRST_STEPS = ['started', 'reached', 'theme'];
// S7b WHO OPENED THE DASHBOARD (Q13; notice sentence 5): the screens the owner can open, the only ones dash.opened will take
export const OPENED_SCREENS = ['sign_in', 'this_week', 'coming_back', 'writing', 'doors', 'first_steps', 'upkeep', 'support'];
// the only second words a total may carry, by measure
const PARTS: Record<string, readonly string[]> = {
  writers_door: ALPHA_DOORS,
  writers_surface: ['page', 'journal', 'sprint', 'script'],
  writers_theme: ['plateau', 'machina', 'flux', 'nomad', 'volant'],
  visits_first_step: FIRST_STEPS,
};

// what dash_fill may read, column by column. Adding to this list is a privacy decision, not a code change.
const FILL_COLUMNS: Record<string, readonly string[]> = {
  users: ['id', 'created_at', 'account_deleted_at', 'words_written', 'alpha_consent_at', 'totals_out_at'],
  sessions_log: ['user_id', 'started_at', 'desk_opened_at', 'first_keystroke_at', 'duration_sec', 'words', 'surface'],
  alpha_events: ['user_id', 'door', 'at'],
  first_steps_daily: ['day', 'step', 'n'],
  tutor_daily: ['day', 'kind', 'n'],
  stored_files: ['user_id', 'size'],
};

const list = (words: readonly string[]) => words.map((w) => `'${w.replace(/'/g, "''")}'`).join(', ');
const partRule = [
  ...Object.entries(PARTS).map(([measure, parts]) => `(measure = '${measure}' and part in (${list(parts)}))`),
  `(measure not in (${list(Object.keys(PARTS))}) and part = '')`,
].join(' or ');

/** Builds the wall, or rebuilds it to exactly this: safe to run again, and any wider grant given to either role since is taken back. */
export async function buildDashWall(pool: Pool): Promise<void> {
  const client = await pool.connect();
  try {
    await client.query('begin');
    for (const [role, login] of [['dash_read', 'login'], ['dash_fill', 'nologin'], ['dash_note', 'nologin'], ['dash_support', 'nologin']]) {
      const there = await client.query('select 1 from pg_roles where rolname = $1', [role]);
      if (!there.rowCount) await client.query(`create role ${role} ${login}`);
    }
    await client.query(`alter role dash_read set statement_timeout = '5s'`);
    await client.query(`alter role dash_read set default_transaction_read_only = on`);

    // the app may switch to dash_fill without taking on anything of it otherwise
    const version = Number((await client.query('show server_version_num')).rows[0].server_version_num);
    await client.query(`grant dash_fill to current_user${version >= 160000 ? ' with inherit false, set true' : ''}`);
    await client.query(`grant dash_note to current_user${version >= 160000 ? ' with inherit false, set true' : ''}`);

    await client.query(`grant dash_support to current_user${version >= 160000 ? ' with inherit false, set true' : ''}`);

    // and to dash_read, for the owner's own page (dashDoor.ts): the totals are read as the role that can read them and nothing else, never as the app
    await client.query(`grant dash_read to current_user${version >= 160000 ? ' with inherit false, set true' : ''}`);

    // nobody makes things beside her tables, or scratch tables, unless named to (the app owns the database and keeps both)
    await client.query('revoke create on schema public from public');
    const db = (await client.query('select current_database() as name')).rows[0].name as string;
    await client.query(`revoke temporary on database "${db.replace(/"/g, '""')}" from public`);

    await client.query('create schema if not exists dash');
    await client.query(
      `create table if not exists dash.totals (
         span text not null,
         starts date not null,
         measure text not null,
         part text not null default '',
         value bigint,
         made_on date not null default current_date,
         primary key (span, starts, measure, part)
       )`,
    );
    // S6c THE COPY TILE (Fable, Dec 14, 9:31 am): one row for each copy of the database that was made, written BY HAND by the person who saw it (nothing in the app, and no role of ours, writes it): the date it was made, its size, and the date a person looked at it (empty until then)
    await client.query(`create table if not exists dash.copies (made_on date primary key, bytes bigint not null, seen_on date)`);
    await client.query('alter table dash.copies drop constraint if exists copies_words');
    await client.query('alter table dash.copies add constraint copies_words check (bytes >= 0 and (seen_on is null or seen_on >= made_on))');
    // the daily visit counts (S5): a day, a step and a number, nothing else. The route that adds to it is firstSteps.ts; the app owns it, the filling role reads it, the dashboard's role cannot reach it
    await client.query(`create table if not exists public.first_steps_daily (day date not null, step text not null, n bigint not null default 0, primary key (day, step))`);
    await client.query('alter table public.first_steps_daily drop constraint if exists first_steps_words');
    await client.query(`alter table public.first_steps_daily add constraint first_steps_words check (step in (${list(FIRST_STEPS)}) and n >= 0)`);
    // the Tutor's daily counts (S6a): a day, a word and a number, nothing else; the hook in tutor.ts hands the word to tutorCount.ts, the filling role reads it, the dashboard's role cannot reach it
    await client.query(`create table if not exists public.tutor_daily (day date not null, kind text not null, n bigint not null default 0, primary key (day, kind))`);
    await client.query('alter table public.tutor_daily drop constraint if exists tutor_daily_words');
    await client.query(`alter table public.tutor_daily add constraint tutor_daily_words check (kind in (${list(TUTOR_KINDS)}) and n >= 0)`);
    // S7b WHO OPENED THE DASHBOARD (Q13; notice sentence 5: "That record is only ever added to."): one row each time the owner opens a screen, who (a plain label, never an address), when and which screen. ADDED TO ONLY: the third role, dash_note, may add and nothing else, no role may change or remove a row, and a trigger refuses it even for the table's owner (a trigger function may not live in dash, so it lives in public)
    await client.query(`create table if not exists dash.opened (id uuid primary key default gen_random_uuid(), at timestamptz not null default now(), who text not null, screen text not null)`);
    await client.query('alter table dash.opened drop constraint if exists opened_words');
    await client.query(`alter table dash.opened add constraint opened_words check (who <> '' and who !~ '@' and length(who) <= 60 and screen in (${list(OPENED_SCREENS)}))`);
    await client.query(`create or replace function public.dash_opened_refuse() returns trigger language plpgsql as 'begin raise exception ''dash.opened is only ever added to''; end'`);
    await client.query('drop trigger if exists opened_rows_kept on dash.opened');
    await client.query('create trigger opened_rows_kept before update or delete on dash.opened for each row execute function public.dash_opened_refuse()');
    await client.query('drop trigger if exists opened_no_truncate on dash.opened');
    await client.query('create trigger opened_no_truncate before truncate on dash.opened for each statement execute function public.dash_opened_refuse()');
    // how a count is read, and the group it is counted among (the page shows both); added to a table made before step C
    await client.query(`alter table dash.totals add column if not exists how text not null default 'exact'`);
    await client.query('alter table dash.totals add column if not exists of_group bigint');
    // the fixed lists, rebuilt each time so a new door can be counted; `not valid` leaves rows already written alone
    await client.query(`alter table dash.totals drop constraint if exists totals_words`);
    await client.query(
      `alter table dash.totals add constraint totals_words check (span in ('week', 'month', 'day') and measure in (${list([...COUNTS, ...AMOUNTS])}) and (${partRule})) not valid`,
    );
    await client.query(`alter table dash.totals drop constraint if exists totals_floor`);
    await client.query(
      // the strict floor, kept by the table (Nick's floor B): empty always; a sum or middle value 0 or more with no group; a head count only with its group of five or more:
      //   exact   0, or 5 or more up to the group, and the group less the count 0 or 5 or more (so nothing is told by subtraction)
      //   atleast the count is the group less four, the group at least nine (so the bound is five or more)
      `alter table dash.totals add constraint totals_floor check (how in ('exact', 'atleast') and (value is null or (measure in (${list(AMOUNTS)}) and value >= 0 and how = 'exact') or (measure not in (${list(AMOUNTS)}) and coalesce(of_group, 0) >= 5 and ((how = 'exact' and value <= of_group and (value = 0 or (value >= 5 and (of_group - value = 0 or of_group - value >= 5)))) or (how = 'atleast' and of_group >= 9 and value = of_group - 4))))) not valid`,
    );

    for (const schema of ['public', 'dash']) {
      await client.query(`revoke all on all tables in schema ${schema} from dash_read, dash_fill, dash_note, dash_support`);
      await client.query(`revoke all on all sequences in schema ${schema} from dash_read, dash_fill, dash_note, dash_support`);
    }
    await client.query('grant usage on schema dash to dash_read, dash_fill, dash_note');
    await client.query('grant select on dash.totals to dash_read');
    await client.query('grant select on dash.copies to dash_read');
    await client.query('grant select on dash.opened to dash_read');
    await client.query('grant insert on dash.opened to dash_note');
    await client.query('grant select, insert on dash.totals to dash_fill');
    await client.query('grant usage on schema public to dash_fill');
    for (const [table, columns] of Object.entries(FILL_COLUMNS)) {
      await client.query(`grant select (${columns.join(', ')}) on public.${table} to dash_fill`);
    }
    // THE ACCOUNT LOOKUP (Nick, Dec 15, 2:03 pm; accountLookup.ts). In a schema of its own, so dash still holds plain tables only. One view of the five facts, which NO role may read, and one function that dash_support alone may run: it runs with
    // its owner's rights, writes the lookup into dash.opened FIRST, and answers only for the whole address typed. The 14 days is accountTables.ts's DELETE_GRACE_DAYS (account-lookup-pg K12 holds them equal).
    await client.query('create schema if not exists support_desk');
    await client.query('revoke all on schema support_desk from public');
    await client.query(
      `create or replace view support_desk.account_facts as
         select lower(email) as email,
                (created_at at time zone 'utc')::date as made_on,
                case when alpha_consent_at is not null then 'said yes'
                     when alpha_asked_at is not null then 'asked, off'
                     when alpha_invited_at is not null then 'invited, not asked yet'
                     else 'not invited' end as alpha,
                totals_out_at is not null as left_out,
                case when account_deleted_at is null then 'open'
                     when account_deleted_at > now() - interval '14 days' then 'deleted'
                     else 'waiting to be purged' end as state,
                last_signed_in_on
           from public.users`,
    );
    await client.query(
      `create or replace function support_desk.look_up(who text, typed text)
         returns table (made_on date, alpha text, left_out boolean, state text, last_signed_in_on date)
         language plpgsql security definer set search_path = pg_catalog
         as $fn$
         begin
           insert into dash.opened (who, screen) values (look_up.who, 'support');
           return query
             select f.made_on, f.alpha, f.left_out, f.state, f.last_signed_in_on
               from support_desk.account_facts f
              where f.email = lower(btrim(look_up.typed));
         end
         $fn$`,
    );
    await client.query('revoke all on support_desk.account_facts from public, dash_read, dash_fill, dash_note, dash_support');
    await client.query('revoke all on function support_desk.look_up(text, text) from public, dash_read, dash_fill, dash_note');
    await client.query('grant usage on schema support_desk to dash_support');
    await client.query('grant execute on function support_desk.look_up(text, text) to dash_support');
    await client.query('commit');
  } catch (e) {
    await client.query('rollback').catch(() => {});
    throw e;
  } finally {
    client.release();
  }
}

/** At boot, after the migrations and before the app serves (turn-on list, C1). Safe to run again, so every boot repeats it. A failure logs its code only and the app still starts. */
export async function buildWallAtBoot(pool: Pool): Promise<void> {
  try {
    await buildDashWall(pool);
    console.log('dash wall: built');
  } catch (e) {
    const code = e && typeof e === 'object' ? (e as { code?: unknown }).code : undefined;
    console.error(`dash wall failed: ${typeof code === 'string' && /^[A-Za-z0-9_]{1,20}$/.test(code) ? code : 'error'}`);
  }
}
