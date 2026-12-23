// SCRIPT, RENAME EVERYWHERE'S WRITING (Fable, Dec 23: "One Undo puts every place back, on two devices too"). The real reorg/renameEverywhere.ts over an in-memory store, with the real engine, scene grouping,
// diffEdit and the two-device script merge (store/scriptMerge.ts).
//   W1  every Section she has is written, only the ticked places; an open page saves its typing first and takes the new lines after
//   W2  one Undo puts every place back, every Section byte for byte
//   W3  a line she changed since keeps her change and gets its old name back; a name she has since written over is left, and counted
//   W4  two devices: the other one, holding the renamed script and a line of its own, merges the undo and has the old name and its line
//   W5  a name ending in s: the s the rename added goes again, her apostrophe stays
//   W6  a line changed between the list and the press is left; nothing ticked writes nothing
// Run: node scripts/harness/script-rename-store-unit.mjs   (from apps/desktop; browserless)
import fs from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ts = require('typescript');
const lf = (s) => s.split('\r\n').join('\n');
const read = (rel) => lf(fs.readFileSync(new URL(rel, import.meta.url), 'utf8'));
const load = (rel, mods = {}) => {
  const out = ts.transpileModule(read(rel), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const module = { exports: {} };
  new Function('require', 'exports', 'module', out)((p) => { if (p in mods) return mods[p]; throw new Error('unstubbed import ' + p); }, module.exports, module);
  return module.exports;
};
const checks = [];
const NAMES = ['W1', 'W2', 'W3', 'W4', 'W5', 'W6'];
const ok = (name, pass, detail = '') => checks.push({ name, pass: !!pass, detail });
const J = (v) => JSON.stringify(v);
const clone = (v) => JSON.parse(J(v));
const done = () => {
  for (const c of checks) console.log(`${c.pass ? 'PASS' : 'FAIL'}  ${c.name}${c.pass ? '' : `  [${J(c.detail).slice(0, 900)}]`}`);
  const passed = checks.filter((c) => c.pass).length;
  const all = checks.length === NAMES.length;
  console.log(passed === checks.length && all ? `\nSCRIPT-RENAME-STORE-UNIT VERIFY: PASS (${checks.length} checks)` : `\nSCRIPT-RENAME-STORE-UNIT VERIFY: FAIL - ${NAMES.length - passed}/${NAMES.length} failed`);
  process.exit(passed === checks.length && all ? 0 : 1);
};

const S = { rows: {}, log: [] };
let R, E, M, D, T;
try {
  const metrics = load('../../src/store/scriptMetrics.ts');
  const smart = {};
  D = load('../../src/store/scriptDoc.ts', { '../types': {} });
  T = load('../../src/store/scriptText.ts', { './scriptDoc': D, './scriptMetrics': metrics, './scriptSmartText': smart });
  const textMerge = load('../../src/store/textMerge.ts', {});
  M = load('../../src/store/scriptMerge.ts', { './textMerge': textMerge, './scriptDoc': D, './scriptText': T, './scriptMetrics': metrics });
  E = load('../../src/store/scriptRename.ts', { './scriptMetrics': metrics });
  const marks = load('../../src/store/marks.ts', {});
  const store = {
    flushNow: () => S.log.push('flushNow'),
    getJournalEntry: (id) => (S.rows[id] ? clone(S.rows[id]) : null),
    saveScriptDoc: (id, doc) => { S.log.push('save ' + id); S.rows[id] = { ...S.rows[id], script: clone(doc), text: T.serializeScriptDoc(doc) }; },
  };
  const open = { flushOpenScript: (id) => S.log.push('flush ' + id), adoptOpenScript: (id) => S.log.push('adopt ' + id) };
  R = load('../../src/reorg/renameEverywhere.ts', { '../store/persistence': store, '../store/scriptDoc': D, '../store/marks': marks, '../store/scriptRename': E, './search/openScript': open });
} catch (e) {
  for (const n of NAMES) ok(n, false, 'the module is not there: ' + String((e && e.message) || e).slice(0, 200));
  done();
}

const scene = (id, rows) => ({ id: `${id}h`, heading: { id: `${id}h`, t: 'scene', text: rows[0] }, body: rows.slice(1).map(([t, text], i) => ({ id: `${id}${i}`, t, text })) });
const seed = () => {
  S.log.length = 0;
  S.rows = {
    a: { id: 'a', script: { v: 1, scenes: [scene('a', ["INT. JORY'S BOAT - DAY", ['action', 'Jory waits. Jory counts.'], ['character', 'JORY'], ['dialogue', 'Count again.']])] } },
    b: { id: 'b', script: { v: 1, scenes: [scene('b', ['EXT. QUAY - DAWN', ['character', 'JORY (V.O.)'], ['dialogue', 'Ask Jory.'], ['action', 'Nobody else.']])] } },
  };
  for (const r of Object.values(S.rows)) r.text = T.serializeScriptDoc(r.script);
};
const sections = () => Object.values(S.rows).map((r) => ({ id: r.id, elements: D.flattenScenes(r.script.scenes) }));
const words = (id) => D.flattenScenes(S.rows[id].script.scenes).map((e) => e.text);
const check = (name, fn) => { try { fn(); } catch (e) { ok(name, false, String((e && e.stack) || e).slice(0, 500)); } };

check('W1', () => {
  seed();
  const places = E.renamePlaces(sections(), 'JORY', 'Jonah');
  places.find((p) => p.line === 'Ask Jory.').ticked = false;
  const r = R.renameEverywhere(places, 'JORY', 'Jonah', places.length);
  ok('W1', !!r && r.places === places.length - 1 && r.left === 1 && J(words('a')) === J(["INT. JONAH'S BOAT - DAY", 'Jonah waits. Jonah counts.', 'JONAH', 'Count again.']) && J(words('b')) === J(['EXT. QUAY - DAWN', 'JONAH (V.O.)', 'Ask Jory.', 'Nobody else.'])
    && J(S.log) === J(['flush a', 'save a', 'adopt a', 'flush b', 'save b', 'adopt b', 'flushNow']), { r: r && [r.places, r.left], a: words('a'), b: words('b'), log: S.log });
});
check('W2', () => {
  seed();
  const before = J(S.rows);
  const places = E.renamePlaces(sections(), 'JORY', 'Jonah');
  const r = R.renameEverywhere(places, 'JORY', 'Jonah', places.length);
  const u = R.undoRename(r);
  ok('W2', u.back === r.places && u.left === 0 && J(S.rows) === before, { u, places: r.places, now: [words('a'), words('b')] });
});
check('W3', () => {
  seed();
  const places = E.renamePlaces(sections(), 'JORY', 'Jonah');
  const r = R.renameEverywhere(places, 'JORY', 'Jonah', places.length);
  S.rows.a.script.scenes[0].body[0].text = 'At last Jonah waits. Jonah counts twice.';
  S.rows.b.script.scenes[0].body[1].text = 'Ask her.';
  const u = R.undoRename(r);
  ok('W3', words('a')[1] === 'At last Jory waits. Jory counts twice.' && words('b')[2] === 'Ask her.' && u.left === 1 && u.back === r.places - 1 && words('a')[0] === "INT. JORY'S BOAT - DAY", { u, a: words('a'), b: words('b') });
});
check('W4', () => {
  seed();
  const places = E.renamePlaces(sections(), 'JORY', 'Jonah');
  const r = R.renameEverywhere(places, 'JORY', 'Jonah', places.length);
  const synced = clone(S.rows.b);                                                    // the other device has the renamed script
  const theirs = clone(synced.script);
  theirs.scenes[0].body[2].text = 'Nobody else, she said.';                         // and writes a line of its own
  R.undoRename(r);
  const merged = M.mergeScriptDocs(synced.text, theirs, S.rows.b.script);
  const got = D.flattenScenes(merged.doc.scenes).map((e) => e.text);
  ok('W4', J(got) === J(['EXT. QUAY - DAWN', 'JORY (V.O.)', 'Ask Jory.', 'Nobody else, she said.']), got);
});
check('W5', () => {
  seed();
  S.rows.a.script.scenes[0].body[0].text = "James' coat and James’ hat.";
  const before = S.rows.a.script.scenes[0].body[0].text;
  const places = E.renamePlaces(sections(), 'JAMES', 'Ann');
  const r = R.renameEverywhere(places, 'JAMES', 'Ann', places.length);
  const mid = words('a')[1];
  R.undoRename(r);
  ok('W5', mid === "Ann's coat and Ann’s hat." && words('a')[1] === before, { mid, now: words('a')[1] });
});
check('W6', () => {
  seed();
  const places = E.renamePlaces(sections(), 'JORY', 'Jonah');
  S.rows.a.script.scenes[0].body[0].text = 'Somebody waits.';
  const r = R.renameEverywhere(places, 'JORY', 'Jonah', places.length);
  seed();
  const none = E.renamePlaces(sections(), 'JORY', 'Jonah').map((p) => ({ ...p, ticked: false }));
  const n = R.renameEverywhere(none, 'JORY', 'Jonah', none.length);
  ok('W6', !!r && r.left === 2 && words('a')[1] === 'Jory waits. Jory counts.' && n === null && !S.log.some((l) => l.startsWith('save')), { r: r && [r.places, r.left], n, log: S.log });
});
done();
