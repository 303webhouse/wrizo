// WHAT ONLY THE ONE WHO RUNS THE DATABASE MAY DO FOR THE DASHBOARD'S WALL (Fable, Jan 1, 2027). On the live database the app is an ordinary role: it owns the tables and may make tables beside them, and it may make no role and no schema. So at the first boot with the dashboard the
// wall was refused (42501), while every check had passed: their app might make roles. The live app is not given more rights for this. These few things are laid once, by hand, by scripts/dash-foundations.mjs, as the database's own superuser; the wall (dashWall.ts) then builds on them at
// every boot as the app. Where the app itself may make roles (a developer's database, most of the checks) the wall lays them on the way.
// Pure: a list, read by both. `so` asks the database one yes or no; `lay` makes it so. No name of a writer, no password and no address is in any of them.

export interface Stone { name: string; so: string; lay: string }

const ROLES: readonly (readonly [string, 'login' | 'nologin'])[] = [['dash_read', 'login'], ['dash_fill', 'nologin'], ['dash_note', 'nologin'], ['dash_support', 'nologin']];
const id = (s: string): string => `"${s.replace(/"/g, '""')}"`;
const word = (s: string): string => `'${s.replace(/'/g, "''")}'`;

/** `app`: the role the app signs in as; `db`: the database's name; `version`: server_version_num */
export function foundations(app: string, db: string, version: number): Stone[] {
  const kept = (setting: string): string => `select coalesce((select ${word(setting)} = any(rolconfig) from pg_roles where rolname = 'dash_read'), false) as so`;
  return [
    ...ROLES.map(([role, login]): Stone => ({ name: `a role named ${role}`, so: `select exists (select 1 from pg_roles where rolname = '${role}') as so`, lay: `create role ${role} ${login}` })),
    { name: 'dash_read stops after five seconds', so: kept('statement_timeout=5s'), lay: `alter role dash_read set statement_timeout = '5s'` },
    { name: 'dash_read may only read', so: kept('default_transaction_read_only=on'), lay: 'alter role dash_read set default_transaction_read_only = on' },
    // the app may switch to each of the four without taking on anything of it otherwise
    ...ROLES.map(([role]): Stone => ({
      name: `the app may act as ${role}`,
      so: `select exists (select 1 from pg_roles r where r.rolname = '${role}' and ${version >= 160000 ? `pg_has_role(${word(app)}, r.oid, 'SET') and not pg_has_role(${word(app)}, r.oid, 'USAGE')` : `pg_has_role(${word(app)}, r.oid, 'MEMBER')`}) as so`,
      lay: `grant ${role} to ${id(app)}${version >= 160000 ? ' with inherit false, set true' : ''}`,
    })),
    // nobody makes things beside her tables, or scratch tables, unless named to: the app is, for its own
    { name: 'the app may make its own tables', so: `select has_schema_privilege(${word(app)}, 'public', 'CREATE') as so`, lay: `grant usage, create on schema public to ${id(app)}` },
    { name: 'nobody else makes things beside her tables', so: `select not has_schema_privilege('public', 'public', 'CREATE') as so`, lay: `grant create on schema public to ${id(app)}; revoke create on schema public from public` },
    { name: 'nobody makes scratch tables', so: `select not has_database_privilege('public', ${word(db)}, 'TEMPORARY') as so`, lay: `revoke temporary on database ${id(db)} from public` },
    { name: 'dash_fill may look into the schema of her tables', so: `select exists (select 1 from pg_roles r where r.rolname = 'dash_fill' and has_schema_privilege(r.oid, 'public', 'USAGE')) as so`, lay: 'grant usage on schema public to dash_fill' },
    // two schemas of the app's own: the totals, and the one function of the account lookup
    ...['dash', 'support_desk'].map((schema): Stone => ({
      name: `a schema named ${schema}, the app's own`,
      so: `select exists (select 1 from pg_namespace where nspname = '${schema}' and pg_get_userbyid(nspowner) = ${word(app)}) as so`,
      lay: `create schema if not exists ${schema} authorization ${id(app)}`,
    })),
  ];
}
