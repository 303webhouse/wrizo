// BROWSERLESS CHECK for "RECENTLY SAVED" under the Tutor's answer (TUTOR-B, B3 part 2; Fable, Dec 2, 11:14 pm: "send nothing. The app draws 'Recently saved' itself under the Tutor's answer, five rows, each
// opening in Draft, with the line about Search. No new saved data, no new sentence in the notice"). The real module (store/recentlySaved.ts) is transpiled and run; each law has a mutant that must land and
// turn it red.
//   RS1  an ask about where her own work went is heard
//   RS2  a question about her writing, or about where a button is, is not
//   RS3  the list is the last five saved Pages, newest first, a tie by id; never the open one, a Board, a trashed or purged Page, or one the app keeps to itself
//   RS4  the Tutor sets it from her typed words before an unborn page refuses the send, and what it sends is unchanged
//   RS5  the list is the app's own: its file imports no server call and fetches nothing
//   RS6  its two words are in the word table, with their slots
// Run (from apps/desktop): node scripts/harness/recently-saved-unit.mjs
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
const end = () => { console.log(fails ? `\nRECENTLY-SAVED-UNIT VERIFY: FAIL - ${fails}/${checks} failed` : `\nRECENTLY-SAVED-UNIT VERIFY: PASS (${checks} checks)`); process.exitCode = fails ? 1 : 0; };

const MOD = 'store/recentlySaved.ts';
const J = (v) => JSON.stringify(v);

/** The real module, transpiled; `text` overrides it (the mutants). */
function load(text) {
  const out = ts.transpileModule(text ?? read(MOD), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} };
  new Function('require', 'module', 'exports', out)(() => ({}), m, m.exports);
  return m.exports;
}
function law(name, fn, mutant) {
  let result; try { result = fn(load()); } catch (e) { result = String(e && e.message); }
  ok(result === true, name, result);
  if (!mutant) return;
  const [from, to] = mutant;
  const was = read(MOD);
  const landed = was.includes(from);
  let red; try { red = fn(load(was.split(from).join(to))) !== true; } catch { red = true; }
  ok(landed && red, `  mutant of "${name.split(' ')[0]}" lands and turns it red`, landed ? 'stayed green' : 'did not land');
}

const LOST = [
  'Where is my marmalade page?',
  'where’s my essay about trains',
  'Where did my chapter go?',
  'where has my old draft gone',
  "I can't find my notes.",
  "I've lost the page about quince",
  'Where did I save that story?',
  'where did I write about quince?',
  'I wrote a paragraph yesterday and now it is missing. Where did it go?',
  'Where are my notes from yesterday?',
];
const NOT_LOST = [
  'Where is the tunnel?',
  'Where is my argument weakest?',
  'Where is my argument in this essay?',
  'Where should my story go next?',
  'Where is my story going?',
  'Where did my villain go wrong?',
  'Where did my essay go wrong?',
  'Where is the Draft button?',
  "I can't find the page break button.",
  'I lost my voice in this draft.',
  'Is my essay any good?',
  '',
];

if (!read(MOD)) {
  ok(false, 'RS1..RS3 the module store/recentlySaved.ts exists');
} else {
  law('RS1 an ask about where her own work went is heard', (M) => { const missed = LOST.filter((s) => M.asksWhereItWent(s) !== true); return missed.length ? 'missed: ' + J(missed) : true; },
    ["replace(/[‘’]/g, \"'\")", "replace(/x^/g, \"'\")"]);
  law("RS2 a question about her writing, or about where a button is, is not heard", (M) => { const wrong = NOT_LOST.filter((s) => M.asksWhereItWent(s) !== false); return wrong.length ? 'heard: ' + J(wrong) : true; },
    ['const END = ', "const END = '' && "]);

  const page = (id, updatedAt, extra = {}) => ({ id, updatedAt, text: id, ...extra });
  const ROWS = [
    page('here', '2026-05-09T00:00:00Z'), page('a', '2026-05-01T00:00:00Z'), page('b', '2026-05-07T00:00:00Z'), page('c', '2026-05-03T00:00:00Z'),
    page('d', '2026-05-06T00:00:00Z'), page('e', '2026-05-05T00:00:00Z'), page('g2', '2026-05-04T00:00:00Z'), page('g1', '2026-05-04T00:00:00Z'),
    page('board', '2026-05-08T00:00:00Z', { pageType: 'board' }), page('trash', '2026-05-08T00:00:00Z', { deletedAt: '2026-05-08T00:00:00Z' }),
    page('purged', '2026-05-08T00:00:00Z', { purgedAt: '2026-05-08T00:00:00Z' }), page('kept', '2026-05-08T00:00:00Z'),
  ];
  const hidden = (e) => e.id === 'kept';
  law('RS3 the last five saved Pages, newest first, a tie by id; never the open one, a Board, a trashed or purged Page, or one the app keeps to itself', (M) => {
    const got = M.pickRecent(ROWS, 'here', hidden).map((e) => e.id);
    return J(got) === J(['b', 'd', 'e', 'g1', 'g2']) ? true : J(got);
  }, ['e.id !== hereId', 'true']);
}

const tutor = read('components/Tutor.tsx');
const send = tutor.slice(tutor.indexOf('const send = async'), tutor.indexOf('const attemptSend'));
const at = send.indexOf('asksWhereItWent(text)');
ok(at > 0 && at < send.indexOf('isUnborn(entry.id)'), 'RS4 the Tutor reads her typed words before an unborn page refuses the send', `at ${at}`);
ok(send.includes('const args = { history, delta: delta ?? undefined, bible: bible ?? undefined, selection: selection ?? undefined, formal: formal ?? undefined };'), '  what the Tutor sends is unchanged');
ok(/<RecentlySaved\b/.test(tutor), '  and the list is drawn by the Tutor');

const view = read('components/tutor/RecentlySaved.tsx');
ok(!!view && !/store\/api|\bfetch\(|XMLHttpRequest|sendBeacon/.test(view + read(MOD)), "RS5 the list is the app's own: no server call, nothing fetched", view ? 'a call found' : 'no component');

const words = read('store/lexicon/canonical/chrome.ts');
ok(words.includes("tutorRecentTitle: 'Recently saved'"), 'RS6 the title is in the word table');
ok(/tutorRecentSearch: '[^\n]*\{search\}[^\n]*\{all\}/.test(words), '  and the line about Search, with its two slots');

end();
