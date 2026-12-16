// TRUST (T2 and T3): EVERY TABLE THAT HOLDS A WRITER'S WORDS, ONE LIST. "Download everything" (accountRoutes.ts) reads these; "Delete my account" will remove from these.
// A table with a user in it that is not here would be missing from her download and left behind by her delete, so scripts/harness/account-tables.mjs reads the schema
// and fails when this list and the schema disagree. When you add a table that holds a writer's rows, add it here in the same change.
//
// `key` is the column that names her: `id` on users, `user_id` everywhere else. `users` stays FIRST: every other table points at it, so T3's purge walks this list in reverse and removes `users` last.
export const ACCOUNT_TABLES = [
  { table: 'users', key: 'id' },
  { table: 'projects', key: 'user_id' },
  { table: 'story_plans', key: 'user_id' },
  { table: 'sessions_log', key: 'user_id' },
  { table: 'drafts', key: 'user_id' },
  { table: 'drawers', key: 'user_id' },
  { table: 'journal_entries', key: 'user_id' },
  { table: 'box_pictures', key: 'user_id' },
  { table: 'tutor_notes', key: 'user_id' },
  { table: 'stored_files', key: 'user_id' },
  { table: 'alpha_events', key: 'user_id' },
  { table: 'staff_actions', key: 'user_id' },
  { table: 'support_copies', key: 'user_id' },
] as const;

/** A table whose download is not every column: her files are listed without their bytes (500 MB cannot ride in one JSON answer; the desktop fetches each file itself). */
export const EXPORT_COLUMNS: Readonly<Record<string, string>> = {
  stored_files: 'user_id, id, name, mime, size, sha, created_at',
};

/** Columns that never leave the server in a download: the password's hash is not hers to carry out, and nobody should be able to take it from a stolen file. */
export const EXPORT_NEVER = ['pass_hash', 'reset_token_hash', 'reset_expires_at', 'reset_requested_at'] as const;

/** T3 (Nick, Dec 1, 3:26 pm): "Delete my account" is instant for her, and the server keeps the account, recoverable, for this many days before the daily purge removes it for good. scripts/restore-account.mjs mirrors it. */
export const DELETE_GRACE_DAYS = 14;

/** express-session's table (connect-pg-simple's default name): her sign-ins. Not her words, so it is not in the list above; delete clears the rows whose `sess` names her. */
export const SESSION_TABLE = 'session';
