// BROWSERLESS CHECK for the "HOW THIS WAS WRITTEN" note's maker (TUTOR-B; Nick, Q2: B and C; Fable, Dec 2, 2:15 am: "the note's maker as a pure function (dates, struck words, sittings where a Journal page has
// them, her own line), its unit check red first, and the 'see it whole before it goes' preview. Write it so the counters and the AI line slot in later as one row each. Stop before any export wiring that needs
// D7"). The real maker (store/howWritten.ts) and preview (components/HowWrittenPreview.tsx) are transpiled and run with the app's own words; mutants of the maker must land and turn their law red.
//   HW1  a row appears only when its fact exists: with no facts the note is its title and its limit line, nothing else
//   HW2  the days she started and last changed it, as dates
//   HW3  a Page brought in with Import says that and its day, and does not say "Started"
//   HW4  sittings come only from the one session the entry names (an old sprint capture); another session, a deleted one or no name gives no row
//   HW5  struck words: a row when a count is given; the gathering gives none, because no record holds them
//   HW6  her own line is one line, trimmed, under its own label; blank is no row
//   HW7  the limit line always stands ("a record, not proof"), and nothing says the writing was by a human
//   HW8  the note holds none of the Page's words, its name or its Tutor talk
//   HW9  the preview shows the note whole: its text is exactly the maker's, her line included
//   HW10 the maker is pure: it imports nothing that stores, reads no clock, and the same facts give the same text
// Run (from apps/desktop): node scripts/harness/how-written-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const HERE = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(HERE, '..', '..', 'src');
const read = (p) => { try { return fs.readFileSync(path.join(SRC, p), 'utf8').split('\r\n').join('\n'); } catch { return ''; } };
let checks = 0; let fails = 0;
const ok = (cond, msg, detail = '') => { checks += 1; if (!cond) fails += 1; console.log(`${cond ? 'PASS' : 'FAIL'}  ${msg}${!cond && detail ? `  [${String(detail).slice(0, 500)}]` : ''}`); };

const MOD = 'store/howWritten.ts';
const VIEW = 'components/HowWrittenPreview.tsx';
if (!read(MOD) || !read(VIEW)) {
  ok(false, 'HW1..HW10 the maker (store/howWritten.ts) and the preview (components/HowWrittenPreview.tsx) exist');
  console.log(`\nHOW-WRITTEN-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
  process.exit(1);
}

/** A source file transpiled and run; `deps` answers its imports. */
function load(text, deps = () => ({})) {
  const out = ts.transpileModule(text, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)(deps, m, m.exports);
  return m.exports;
}
const WORDS = load(read('store/lexicon/canonical/chrome.ts')).CANONICAL_CHROME;
const w = (id) => { if (typeof WORDS[id] !== 'string' || !WORDS[id]) throw new Error(`no word "${id}"`); return WORDS[id]; };

function law(name, fn, mutant) {
  const run = (text) => { try { return fn(load(text)); } catch (e) { return String(e && e.message); } };
  const result = run(read(MOD));
  ok(result === true, name, result);
  if (!mutant) return;
  const [from, to] = mutant;
  const was = read(MOD);
  const landed = was.includes(from);
  const red = landed && run(was.split(from).join(to)) !== true;
  ok(red, `  mutant of "${name.split(' ')[0]}" lands and turns it red`, landed ? 'stayed green' : 'did not land');
}
const J = (v) => JSON.stringify(v);
// local noon, so the day is the same in every time zone the check runs in
const at = (y, m, d) => new Date(y, m - 1, d, 12, 0, 0).toISOString();
const ids = (M, f) => M.noteRows(f, w).map((r) => r.id).join(',');
const FULL = { startedAt: at(2026, 11, 3), changedAt: at(2026, 12, 2), sittings: { count: 1, minutes: 12 }, struckWords: 40, ownLine: 'I wrote this on the bus.' };

law('HW1 no facts: the title and the limit line, no rows', (M) => {
  const text = M.noteText({}, w);
  return (M.noteRows({}, w).length === 0 && text === `${w('howWrittenTitle')}\n\n${w('howWrittenLimit')}`) || J(text);
});

law('HW2 the days she started and last changed it', (M) => {
  const t = M.noteText({ startedAt: at(2026, 11, 3), changedAt: at(2026, 12, 2) }, w);
  return (t.includes(`${w('howWrittenStarted')}: Nov 3, 2026`) && t.includes(`${w('howWrittenChanged')}: Dec 2, 2026`) && M.noteRows({ startedAt: 'not a date' }, w).length === 0) || J(t);
}, ['getDate()', 'getDay()']);

law('HW3 an imported Page says so and does not say Started', (M) => {
  const f = M.factsFrom({ createdAt: at(2026, 11, 3), updatedAt: at(2026, 11, 3), importedAt: at(2026, 11, 3) }, []);
  const got = ids(M, f);
  return (got === 'imported,changed' && M.noteText(f, w).includes(`${w('howWrittenImported')}: Nov 3, 2026`)) || got;
}, ['f.importedAt ? null', 'false ? null']);

law('HW4 sittings only from the session the entry names', (M) => {
  const sessions = [{ id: 's1', durationSec: 720 }, { id: 's2', durationSec: 9999 }, { id: 's3', durationSec: 60, deletedAt: at(2026, 11, 4) }];
  const base = { createdAt: at(2026, 11, 3), updatedAt: at(2026, 11, 3) };
  const named = M.factsFrom({ ...base, sessionId: 's1' }, sessions).sittings;
  const none = [undefined, 'gone', 's3'].map((sessionId) => M.factsFrom({ ...base, sessionId }, sessions).sittings);
  const row = M.noteRows({ sittings: named }, w)[0];
  return (J(named) === J({ count: 1, minutes: 12 }) && none.every((x) => x === undefined) && row.value === '1 (12 min)') || J([named, none, row]);
}, ['s.id === entry.sessionId', 's.id !== entry.sessionId']);

law('HW5 struck words: a row when given; the gathering gives none', (M) => {
  const given = M.noteRows({ struckWords: 40 }, w);
  const gathered = M.factsFrom({ createdAt: at(2026, 11, 3), updatedAt: at(2026, 11, 3), text: 'a ~~b~~ c' }, []);
  return (given.length === 1 && given[0].label === w('howWrittenStruck') && given[0].value === '40' && M.noteRows({ struckWords: 0 }, w).length === 0 && gathered.struckWords === undefined) || J([given, gathered]);
}, ['f.struckWords > 0', 'f.struckWords >= 0']);

law('HW6 her own line: one line, trimmed, labelled; blank is no row', (M) => {
  const rows = M.noteRows({ ownLine: '  first\n\n second\t ' }, w);
  return (rows.length === 1 && rows[0].label === w('howWrittenOwn') && rows[0].value === 'first second' && M.noteRows({ ownLine: ' \n ' }, w).length === 0) || J(rows);
}, ["replace(/\\s+/g, ' ')", "replace(/\\t+/g, ' ')"]);

law('HW7 the limit line always stands and nothing claims a human', (M) => {
  const all = [M.noteText({}, w), M.noteText(FULL, w)];
  return (all.every((t) => t.endsWith(w('howWrittenLimit')) && /a record, not proof/i.test(t) && !/\bhuman\b/i.test(t))) || J(all);
}, ["w('howWrittenLimit')", "''"]);

law('HW8 none of the Page\'s words, name or Tutor talk', (M) => {
  const entry = { createdAt: at(2026, 11, 3), updatedAt: at(2026, 12, 2), text: 'SECRETWORDS of the page', title: 'SECRETNAME', tutor: { messages: [{ text: 'SECRETTALK' }] } };
  const t = M.noteText(M.factsFrom(entry, []), w);
  return !/SECRET/.test(t) || t;
});

{
  const M = load(read(MOD));
  const React = require('react');
  const { renderToStaticMarkup } = require('react-dom/server');
  const deps = (name) => {
    if (name === 'react') return React;
    if (name === 'react/jsx-runtime') return require('react/jsx-runtime');
    if (name === '../store/howWritten') return M;
    if (name === '../store/deskLexicon') return { useDeskLexicon: () => ({ t: w }) };
    return {};
  };
  const unescape = (s) => s.replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
  let got = ''; let html = '';
  try {
    const { HowWrittenPreview } = load(read(VIEW), deps);
    html = renderToStaticMarkup(React.createElement(HowWrittenPreview, { facts: FULL, onClose: () => {} }));
    got = unescape((/<pre[^>]*>([\s\S]*?)<\/pre>/.exec(html) ?? [])[1] ?? '');
  } catch (e) { got = String(e && e.message); }
  ok(got === M.noteText(FULL, w) && got.includes('I wrote this on the bus.') && /<input[^>]*value="I wrote this on the bus\."/.test(html), 'HW9 the preview shows the note whole, exactly as the maker writes it', got);
}

{
  const src = read(MOD);
  const imports = src.split('\n').filter((l) => /^import /.test(l));
  const pure = imports.every((l) => /^import type /.test(l)) && !/Date\.now\(|new Date\(\)|localStorage|window\.|document\./.test(src);
  const M = load(src);
  ok(pure && M.noteText(FULL, w) === M.noteText(FULL, w), 'HW10 the maker is pure: type imports only, no clock, no store', J(imports));
}

console.log(fails === 0 ? `\nHOW-WRITTEN-UNIT VERIFY: PASS (${checks} checks)` : `\nHOW-WRITTEN-UNIT VERIFY: FAIL - ${fails}/${checks} failed`);
process.exit(fails === 0 ? 0 : 1);
