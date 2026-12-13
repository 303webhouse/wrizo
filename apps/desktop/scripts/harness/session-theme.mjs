// TRUST (Nick's yes Dec 12, 11:29 pm, Q16; Fable Dec 13, 1:07 am: "Yes to sessions_log.theme, one nullable column, a word from the fixed list, gone with the account. A sitting counts for the theme it ended on"; 2:45 am: "the new facts, built INERT ... say in each tip exactly what keeps it from collecting before its sentence is live, and prove that with a check").
// BROWSERLESS. The server's real migrate.ts and sync.ts are read; the keeper (the lines of sync.ts between SESSION THEME BEGIN and END) is transpiled and run. It lives IN sync.ts and not in a module of its own because eight harnesses copy sync.ts and its imports into a scratch folder one by one (guided-w1, guided-w5, item224a and others): a new import would break each of them.
//   S1  INERT: the one switch (SESSION_THEME_KEPT) is false, and while it is false the keeper stores NOTHING for any input, even a word on the list
//   S2  once the switch is true, only the five fixed theme words are kept; anything else a device sends (another word, a number, an object, a long string, her words) is dropped
//   S3  the column: one boot-idempotent, nullable text column on sessions_log and nothing else added to it; the sync write goes through the keeper and no other way
//   S4  nothing in the app SENDS a theme on a session yet (the desktop's session log and its record type name none): so nothing collects even with the switch on
// Mutants (each asserted to have LANDED and to turn its own check red): MS1 the switch on: S1 turns red; MS2 a keeper that keeps any string: S2 turns red; MS3 a sync write that bypasses the keeper: S3 turns red; MS4 the app sending a theme: S4 turns red.
// Run: node scripts/harness/session-theme.mjs   (from apps/desktop). It lives in the desktop harness folder so the pair picks it up with no line in a workflow file (Fable, Dec 13, 6:55 am)
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { join } from 'node:path';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const serverDir = new URL('../../../server/', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const repoDir = join(serverDir, '..', '..');   // apps/server/../.. = the repo root
const lf = (s) => s.split('\r\n').join('\n');
const rd = (p) => (existsSync(p) ? lf(readFileSync(p, 'utf8')) : null);
const src = (rel) => rd(join(serverDir, rel));
const app = (rel) => rd(join(repoDir, 'apps', 'desktop', 'src', rel));
const TS_OPTS = { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } };
function load(text) {
  const out = ts.transpileModule(text, TS_OPTS).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)((p) => { throw new Error('unstubbed import ' + p); }, m, m.exports);
  return m.exports;
}
const checks = [];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);

const WORDS = ['plateau', 'machina', 'flux', 'nomad', 'volant'];
const ODD = ['', 'Arbor', 'FLUX', ' flux', 'flux ', 'my secret chapter', 'x'.repeat(5000), 7, null, undefined, {}, ['flux'], { toString: () => 'flux' }];

const migrateSrc = src('src/migrate.ts') || '';
const syncSrc = src('src/sync.ts') || '';
const between = /\/\/ SESSION THEME BEGIN[^\n]*\n([\s\S]*?)\n\/\/ SESSION THEME END/.exec(syncSrc);
const themeSrc = between ? `${between[1]}\nexport { THEME_WORDS, SESSION_THEME_KEPT, sessionThemeToStore };` : null;
const logSrc = app('store/sessionLog.ts') || '';
const recSrc = app('types/records.ts') || '';

const inert = (text) => {
  const M = load(text);
  const stored = [...WORDS, ...ODD].map((x) => M.sessionThemeToStore(x));
  return { pass: M.SESSION_THEME_KEPT === false && stored.every((x) => x === null), detail: J({ kept: M.SESSION_THEME_KEPT, stored: stored.filter((x) => x !== null) }) };
};
const live = (text) => {
  const M = load(text);
  const good = WORDS.map((w) => M.sessionThemeToStore(w));
  const dropped = ODD.map((x) => M.sessionThemeToStore(x)).filter((x) => x !== null);
  return { pass: J(good) === J(WORDS) && dropped.length === 0 && J([...M.THEME_WORDS]) === J(WORDS), detail: J({ good, dropped }) };
};
const column = (mig, syn) => {
  const adds = (mig.match(/alter table sessions_log add column if not exists theme text\b(?! ?not null)/g) || []).length;
  const upsert = /insert into sessions_log[\s\S]*?theme[\s\S]*?\[[^\]]*sessionThemeToStore\(s\.theme\)/.test(syn);
  const only = (syn.match(/s\.theme\b/g) || []).length === 1;
  const noNewImport = !/from '\.\/sessionTheme'/.test(syn);
  return { pass: adds === 1 && upsert && only && noNewImport, detail: J({ adds, upsert, only, noNewImport }) };
};
const quiet = (log, rec) => {
  const named = (t) => /\btheme\b/i.test(t.replace(/\/\/[^\n]*/g, ''));
  const sessionBlock = /export interface SessionLog \{([\s\S]*?)\n\}/.exec(rec)?.[1] ?? '';
  return { pass: !!log && !!sessionBlock && !named(log) && !named(sessionBlock), detail: J({ log: named(log), record: named(sessionBlock), haveBlock: !!sessionBlock }) };
};

if (!themeSrc) {
  for (const n of ['S1 INERT: the switch is false and the keeper stores nothing for any input', 'S2 once the switch is true only the five theme words are kept', 'S3 the column is one nullable text column and the sync write goes through the keeper', 'S4 nothing in the app sends a theme on a session yet', 'MS1 (mutant) the switch on: S1 turns red (LANDED)', 'MS2 (mutant) a keeper that keeps any string: S2 turns red (LANDED)', 'MS3 (mutant) a sync write that bypasses the keeper: S3 turns red (LANDED)', 'MS4 (mutant) the app sending a theme: S4 turns red (LANDED)']) ok(n, false, 'the keeper (SESSION THEME BEGIN/END in src/sync.ts) is missing');
} else {
  let r;
  try { r = inert(themeSrc); } catch (e) { r = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; }
  ok('S1 INERT: the switch is false and the keeper stores nothing for any input, even a word on the list', r.pass, r.detail);
  const on = themeSrc.replace('SESSION_THEME_KEPT = false', 'SESSION_THEME_KEPT = true');
  try { r = live(on); } catch (e) { r = { pass: false, detail: 'THREW ' + String(e.message).slice(0, 160) }; }
  ok('S2 once the switch is true only the five fixed theme words are kept; everything else is dropped', r.pass, r.detail);
  ok('S3 the column is one nullable text column on sessions_log, and the sync write goes through the keeper', column(migrateSrc, syncSrc).pass, column(migrateSrc, syncSrc).detail);
  ok('S4 nothing in the app sends a theme on a session yet (the session log and its record type name none)', quiet(logSrc, recSrc).pass, quiet(logSrc, recSrc).detail);

  let m1; try { m1 = on === themeSrc ? { pass: true } : inert(on); } catch { m1 = { pass: false }; }
  ok('MS1 (mutant) the switch on: S1 turns red (LANDED)', on !== themeSrc && m1.pass === false, J({ turnedRed: 'S1' }));
  const anyStr = on.replace(/function sessionThemeToStore\(([^)]*)\)([^{]*)\{/, (m0, a, b) => `function sessionThemeToStore(${a})${b}{ if (typeof (${a.split(':')[0].trim()}) === 'string') return ${a.split(':')[0].trim()} as string;`);
  let m2; try { m2 = anyStr === on ? { pass: true } : live(anyStr); } catch { m2 = { pass: false }; }
  ok('MS2 (mutant) a keeper that keeps any string: S2 turns red (LANDED)', anyStr !== on && m2.pass === false, J({ turnedRed: 'S2' }));
  const bypass = syncSrc.replace('sessionThemeToStore(s.theme)', 's.theme ?? null');
  ok('MS3 (mutant) a sync write that bypasses the keeper: S3 turns red (LANDED)', bypass !== syncSrc && column(migrateSrc, bypass).pass === false, J({ turnedRed: 'S3' }));
  const sends = recSrc.replace(/(export interface SessionLog \{)/, '$1\n  theme?: string;');
  ok('MS4 (mutant) the app sending a theme: S4 turns red (LANDED)', sends !== recSrc && quiet(logSrc, sends).pass === false, J({ turnedRed: 'S4' }));
}

for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.detail ? `  [${String(c.detail).slice(0, 300)}]` : ''}`);
const passed = checks.filter((c) => c.pass).length;
console.log(passed === checks.length ? `\nSESSION-THEME VERIFY: PASS (${checks.length} checks)` : `\nSESSION-THEME VERIFY: FAIL - ${checks.length - passed}/${checks.length} failed`);
process.exit(passed === checks.length ? 0 : 1);
