// WHAT HER PROFILE READS, COUNTED WITHOUT A BROWSER (Fable, Dec 30; profile/record.ts, goals.ts, look.ts). The real modules, bundled as they stand, with a clock and rows made here.
//   R1  rows from before the record was right give days, the hour and the quick start, and never words or time; the months before it are the words of the Pages begun in them
//   R2  a sitting is one though she went from Page to Page in it, and two with half an hour between; the longest is their time at the keys together
//   R3  the best day is a day's words together; nothing written is null, never a nought
//   R4  the quick start leaves out a sitting that began with a key of its own
//   G1  a goal in words with no Project counts from the day it was set; with a Project, the words that stand in it; a habit counts its days and only those since it was set
//   G2  what another device or another version left is read with care: a goal that makes no sense is not there, one taken away stays away
//   L1  the look: a color that is no color, letters too many, a block unknown or twice, a list that is no list: each falls back to the default, and every block stands once
//   L2  initials: one name, two, three, a name in another script, none
//   N1  what is kept of a goal and of the page is what the privacy page's sentence names, field by field: a new field is red until the sentence has been read again
//   N2  the door (profile/gate.ts) is open to a writer only when the privacy page has the sentence, and the sentence stands there only when the door is open
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import os from 'node:os';
import { createRequire } from 'node:module';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '..', '..'), J = JSON.stringify;
let n = 0, bad = 0; const ok = (what, pass, got) => { n += 1; if (!pass) bad += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${what}${pass || got === undefined ? '' : `  ${J(got).slice(0, 700)}`}`); };
process.env.TZ = 'America/Denver';
const { build } = createRequire(createRequire(path.join(root, 'package.json')).resolve('vite'))('esbuild');
const dir = mkdtempSync(path.join(os.tmpdir(), 'profile-unit-')), entry = path.join(dir, 'in.ts'), out = path.join(dir, 'out.mjs'), src = (p) => J(path.join(root, 'src', p));
writeFileSync(entry, `export { readRecord, dayOf } from ${src('profile/record.ts')}; export { goalOf, progressOf, addGoal, removeGoal, keepGoal, goals } from ${src('profile/goals.ts')}; export { lookOf, columnsOf, initials, setProfile } from ${src('profile/look.ts')}; export { RECORD_TRUE_SINCE, SITTING_GAP_MS } from ${src('store/sessionLog.ts')}; export { getPref } from ${src('reorg/prefsSaved.ts')};`);
globalThis.localStorage = (() => { const m = new Map(); return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => { m.set(k, String(v)); }, removeItem: (k) => { m.delete(k); }, key: (i) => [...m.keys()][i] ?? null, get length() { return m.size; }, clear: () => m.clear() }; })();
await build({ entryPoints: [entry], bundle: true, format: 'esm', platform: 'browser', outfile: out, logLevel: 'silent', jsx: 'automatic', nodePaths: [path.join(root, 'node_modules')], loader: { '.css': 'empty', '.png': 'dataurl', '.svg': 'dataurl', '.webp': 'dataurl', '.woff2': 'dataurl', '.woff': 'dataurl', '.jpg': 'dataurl' }, define: { 'import.meta.env.DEV': 'false', 'import.meta.env.MODE': '"test"', 'import.meta.env': '{}' } });
const m = await import(pathToFileURL(out).href), T0 = Date.parse(m.RECORD_TRUE_SINCE);
const row = (start, firstAfter, min, words, more = {}) => ({ id: `r${start}`, projectId: null, startedAt: new Date(start).toISOString(), firstKeystrokeAt: firstAfter === null ? null : new Date(start + firstAfter * 1000).toISOString(), endedAt: new Date(start + (firstAfter ?? 0) * 1000 + min * 60000).toISOString(), words, durationSec: min * 60, surface: 'page', updatedAt: new Date(start).toISOString(), ...more });
const H = 3600000, D = 24 * H, old = T0 - 40 * D, page = (id, at, words) => ({ id, at, words, name: id, note: false });

let r = m.readRecord([row(old, 9, 600, 5000), row(old + D, 4, 600, 5000), row(old + D + 5 * H, null, 1, 5000)], [page('a', old, 1200), page('b', old + 35 * D, 300)]);
ok('R1 old rows: two days, the quick start, the hour; no words, no time; the months are the Pages\u2019', r.days === 2 && r.quickestSec === 4 && r.hour !== null && r.longestSec === null && r.bestDay === null && r.written.length === 0 && r.months.reduce((a, x) => a + x.words, 0) === 1500 && r.pageWords === 1500, r);
const s = T0 + 5 * D + 16 * H;   // nine in the morning in Denver
r = m.readRecord([row(s, 6, 20, 300), row(s + 25 * 60000, 3, 30, 200), row(s + 3 * H, 8, 10, 90), row(s + D, 12, 5, 40)], []);
ok('R2 two Pages one after the other are one sitting, fifty minutes; three hours on is another; the next day another', r.sittings === 3 && r.longestSec === 50 * 60 && r.days === 2, r);
ok('R3 the best day is its words together', r.bestDay?.words === 590 && r.bestDay.day === m.dayOf(s) && r.written.length === 4, r.bestDay);
const none = m.readRecord([], []); ok('R3 nothing written: null, never a nought to show', none.bestDay === null && none.longestSec === null && none.quickestSec === null && none.hour === null && none.since === null && none.months.length === 0, none);
r = m.readRecord([row(s, 0, 20, 300), row(s + 2 * H, 7, 5, 10)], []); ok('R4 a sitting that began with a key of its own has no start to be quick about', r.quickestSec === 7, r.quickestSec);

r = m.readRecord([row(s, 5, 20, 300), row(s + 2 * D, 5, 20, 700), row(s + 9 * D, 5, 20, 100)], []);
const at = (ms) => new Date(ms).toISOString(), w = m.goalOf('g', { kind: 'words', n: 1000, made: at(s + D) }), p = m.goalOf('g', { kind: 'words', n: 1000, project: 'd1', made: at(s) }), h = m.goalOf('g', { kind: 'habit', days: 3, made: at(s + D) });
ok('G1 words since it was set; the words of its Project; the days of a habit since it was set', m.progressOf(w, r, () => 0).have === 800 && m.progressOf(p, r, (id) => (id === 'd1' ? 640 : 0)).have === 640 && m.progressOf(h, r, () => 0, s + 9 * D).have === 2 && m.progressOf(m.goalOf('g', { kind: 'words', n: 800, made: at(s + D) }), r, () => 0).reached, [m.progressOf(w, r, () => 0), m.progressOf(h, r, () => 0, s + 9 * D)]);
ok('G2 what makes no sense is no goal', [null, 0, 7, 'x', {}, { kind: 'words', n: 0, made: at(s) }, { kind: 'words', n: 10 }, { kind: 'habit', days: 9, made: at(s) }, { kind: 'sprint', made: at(s) }].every((v) => m.goalOf('g', v) === null) && m.goalOf('g', { kind: 'words', n: 10, by: 'soon', project: 4, made: at(s) })?.by === undefined);
const a = m.addGoal({ kind: 'habit', days: 2 }); m.addGoal({ kind: 'words', n: 500 }); const two = m.goals().length, back = m.removeGoal(m.goals().find((g) => g.id === a)), one = m.goals().length, kept = m.getPref('goals')[a]; back();
ok('G2 one taken away is kept as taken away, with its own stamp, and can come back', two === 2 && one === 1 && kept === 0 && m.goals().length === 2 && !!m.getPref('goals').fieldAt[a], { two, one, kept, now: m.goals().length });

const wild = m.lookOf({ line: `  a\nline   of   hers ${'x'.repeat(300)}`, letters: 'ABCD', color: 'red', art: 'cubes', columns: [['work', 'work', 'what'], ['goals']], open: 'all', works: [1, 'p1', 'p1', 'p2'] });
ok('L1 each thing that makes no sense falls back, and every block stands once', wild.line.length === 120 && !/\n/.test(wild.line) && wild.letters === 'AB' && wild.color === '' && wild.art === '' && J(wild.columns.flat().slice().sort()) === J(['earned', 'goals', 'numbers', 'work']) && wild.columns[0][0] === 'work' && wild.columns[1][0] === 'goals' && wild.open.length === 0 && J(wild.works) === J(['p1', 'p2']), wild);
const plain = m.lookOf(null); ok('L1 nothing chosen: nothing is open to anybody', plain.open.length === 0 && plain.line === '' && plain.works.length === 0 && J(plain.columns) === J([['goals', 'work'], ['numbers', 'earned']]), plain);
m.setProfile({ line: 'Counts things.' }); m.setProfile({ color: '#3C7DB8' }); const f = m.getPref('profile'); ok('L1 a change is one field with its own stamp', f.line === 'Counts things.' && f.color === '#3C7DB8' && !!f.fieldAt.line && !!f.fieldAt.color && f.fieldAt.line <= f.fieldAt.color, f);
ok('L2 initials', J(['Maren', 'maren oake', 'Ada Maria Lim', '\u041c\u0430\u0440\u0438\u044f \u041e\u043a', '', '  ', '\u201cMar\u201d Oake'].map(m.initials)) === J(['MA', 'MO', 'AL', '\u041c\u041e', '', '', 'MO']), ['Maren', 'maren oake', 'Ada Maria Lim', '', '\u201cMar\u201d Oake'].map(m.initials));
const whole = m.addGoal({ kind: 'words', n: 900, project: 'd1', by: '2027-06-01' }); m.keepGoal({ ...m.goals().find((g) => g.id === whole), done: at(s) }); const goalKeys = [...new Set(Object.entries(m.getPref('goals')).filter(([k, v]) => k !== 'at' && k !== 'fieldAt' && v).flatMap(([, v]) => Object.keys(v)))].sort(), lookKeys = Object.keys(plain).sort();
ok('N1 a goal keeps its kind, its words or days, its Project, its date, when it was set and when it was reached; the page its line, two letters, color, picture, order, Pages and what is open', J(goalKeys) === J(['by', 'days', 'done', 'kind', 'made', 'n', 'project']) && J(lookKeys) === J(['art', 'color', 'columns', 'letters', 'line', 'open', 'works']), { goalKeys, lookKeys });
const SENTENCE = 'Your goals and your profile page. For a goal: the words or days you set, when you set it, its date, its Project, and the day you reached it. For the page: the line about you, your two letters, its color, picture and order, the Pages you put on it, and what you let others see.';
const isOpen = /const OPEN: boolean = true;/.test(readFileSync(path.join(root, 'src/profile/gate.ts'), 'utf8')), said = readFileSync(path.join(root, 'src/store/legalText.ts'), 'utf8').includes(SENTENCE);
ok('N2 the door is open only with the sentence on the privacy page', isOpen === said, { isOpen, said });
console.log(`PROFILE-RECORD-UNIT-DEC30 VERIFY: ${bad || n !== 14 ? 'FAIL' : 'PASS'} - ${n - bad} of ${n}, 14 expected`); process.exitCode = bad || n !== 14 ? 1 : 0;
