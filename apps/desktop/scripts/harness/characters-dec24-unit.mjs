// HER WORLD ON HER PAGE, TIP 2: CHARACTERS, NAMES ONLY (TRUST; Fable, Dec 24, 12:20 am; the brief world-sections-build-brief-dec23.md, its OP1, OP2, OP5, OP6, OP7, OP13 and OP18). By itself a Section
// shows only what this Page already says: each name as the Page writes it, in the order they first appear, and no other word of her Cards. The real modules with her store stood in. No browser.
// Run (from apps/desktop): node scripts/harness/characters-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 12;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 500))); };

const person = (id, name, more = '', also = '') => ({ id, kind: 'text', x: 0, y: 0, w: 200, h: 100, z: 1, cardKind: 'person', text: more ? `${name}\n${more}` : name, ...(also ? { fields: { alsocalled: also } } : {}) });
const store = new Map();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getProject: (id) => (id === 'doc' ? { id: 'doc' } : null), isAutoSet: () => false },
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    if (p.split('/').pop() === 'persistence') return stubs.persistence;
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
const lib = (f) => load(path.join(SRC, 'store', f));
try {
  const C = lib('cast.ts');
  const say = (board, sections, choices) => C.castLines(C.castOf({ id: 'people', name: 'People', boxes: board }, sections.map((text, i) => ({ id: `ch-${i + 1}`, text })), choices));
  // OP1: two hundred people, nine named
  const many = Array.from({ length: 200 }, (_, i) => person(`p${i}`, `Person Num${i}`, `A secret ${i}.`));
  const nine = [person('maren', 'Maren Oake'), person('jory', 'Jory'), person('hull', 'The Hull-Counter'), person('hesper', 'Hesper'), person('dob', 'Dob'), person('ilse', 'Brother Ilse'), person('wen', 'Abbot Wen'), person('pip', 'Pip'), person('sela', 'Sela Oake')];
  const got = say([...many, ...nine], ['Maren found the tide book. "Move it," said Jory. The hull-counter watched.', 'Hesper and Dob rowed. Brother Ilse prayed.', 'Abbot Wen wrote. Pip ran to Sela Oake.']);
  ok('C1 (OP1) nine names of two hundred and nine, each as the Page writes it, in the order they first appear', J(got) === J(['Maren', 'Jory', 'The Hull-Counter', 'Hesper', 'Dob', 'Brother Ilse', 'Abbot Wen', 'Pip', 'Sela Oake']), got);
  const two = say([person('maren', 'Maren', 'Harbourmaster of Varn. She drowned Tam.')], ['Maren waited.']);
  ok('C2 (OP2) her Card\'s line stays hers: the name and nothing else', J(two) === J(['Maren']), two);
  const five = say([person('tam', 'Tam Oake', '', 'the Grey Man')], ['Nobody saw the Grey Man come in.']);
  ok('C3 (OP5) only the other name is said: the other name is shown, and the Card\'s own nowhere', J(five) === J(['The Grey Man']), five);
  const sixRows = C.castOf({ id: 'people', name: 'People', boxes: [person('tam', 'Tam Oake', '', 'the Grey Man')] }, [{ id: 'a', text: 'The Grey Man stood there.' }, { id: 'b', text: 'Tam Oake left.' }]);
  ok('C4 (OP6) both are said: the Card\'s name once, and the row knows the other is here too', J(C.castLines(sixRows)) === J(['Tam Oake']) && J(sixRows[0].others) === J(['The Grey Man']), [C.castLines(sixRows), sixRows[0]]);
  const sevenRows = C.castOf({ id: 'people', name: 'People', boxes: [person('jory', 'Jory'), person('tam', 'Tam', 'Born in the flood year.')] }, [{ id: 'ch-3', text: 'Tam died.' }, { id: 'ch-30', text: 'Jory came home.' }]);
  ok('C5 (OP7) each row knows where its person is first named', J(sevenRows.map((r) => [r.shown, r.first && r.first.section])) === J([['Tam', 'ch-3'], ['Jory', 'ch-30']]), sevenRows);
  const ivo = [person('ivo', 'Ivo'), person('maren', 'Maren'), person('wen', 'Abbot Wen'), person('ansel', 'Ansel Ferrow')];
  const kept = say(ivo, ['Maren slept.'], { ivo: { who: { in: true, at: '1' } }, ansel: { who: { in: true, at: '1' } }, maren: { who: { in: false, at: '1' } } });
  ok('C6 (OP13) one she let in stays though unnamed, one she took off stays off; the unnamed follow, A to Z', J(say(ivo, ['Maren slept.'])) === J(['Maren']) && J(kept) === J(['Ansel Ferrow', 'Ivo']), [say(ivo, ['Maren slept.']), kept]);

  // the Section as it stands in her store
  const B = lib('builtSources.ts');
  const page = (id, text, orderIndex, pageSettings) => store.set(id, { id, projectId: 'doc', text, orderIndex, createdAt: '2026-04-0' + (orderIndex + 1), ...(pageSettings ? { pageSettings } : {}) });
  store.set('people', { id: 'people', projectId: 'doc', pageType: 'board', text: 'People', boxes: [person('ivo', 'Ivo'), person('maren', 'Maren'), person('jory', 'Jory')] });
  const builds = { kind: 'characters', board: { id: 'people', at: '1' } };
  page('cast', '', 0, { name: 'Characters', builds }); page('one', 'Maren slept.', 1); page('outline', 'Ivo arrives.', 2, { name: 'Outline' }); page('mine', 'Jory, in my own words.', 3, { name: 'Notes', builds });
  const all = B.withBuilt(store.get('cast'));
  ok('C7 the Section goes out as its names, centred, read from the other Sections and never from one that builds itself', all.text === '>< Maren\n>< Ivo', all.text);
  const some = B.withBuilt(store.get('cast'), [], ['cast', 'one']);
  ok('C8 only the Sections that go out say anything: the Outline unticked, Ivo leaves', some.text === '>< Maren', some.text);
  ok('C9 her own words always win over what would be built', B.withBuilt(store.get('mine')).text === 'Jory, in my own words.' && !B.buildsItself(store.get('mine')), B.withBuilt(store.get('mine')));
  page('one', 'The harbour was empty.', 1); page('outline', 'Nothing here.', 2);
  ok('C10 nothing to show: nothing goes out', B.withBuilt(store.get('cast')).text === '' && B.buildsItself(store.get('cast')), B.withBuilt(store.get('cast')).text);

  const T = lib('wordsInTotal.ts');
  ok('C11 words in such a Section are never counted, after Edit It Yourself too', T.wordsInTotal({ text: 'Maren and Jory and five more words', pageSettings: { builds: { ...builds, own: { v: true, at: '2' } } } }) === 0, T.wordsInTotal({ text: 'two words', pageSettings: { builds } }));
  const P = lib('carryPageSettings.ts');
  const theirs = { pageSettings: { builds: { ...builds, cards: { ivo: { who: { in: true, at: '2026-12-24T01:00:00Z' } } } } } };
  const mine = { pageSettings: { builds: { ...builds, cards: { jory: { who: { in: false, at: '2026-12-24T02:00:00Z' } } } } } };
  const joined = P.carryPageSettings(mine, theirs);
  const older = P.carryPageSettings({ pageSettings: { margins: 'normal' } }, theirs);
  ok('C12 (OP18) two devices join press by press, and a copy that lost the key takes it back', !!joined && !!joined.builds.cards.ivo && !!joined.builds.cards.jory && !!older && !!older.builds && older.margins === 'normal', [joined, older]);
} catch (e) { ok('C0 the modules load', false, String(e.stack || e.message).slice(0, 400)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `CHARACTERS-DEC24 VERIFY: PASS - ${n}/${EXPECTED}` : `CHARACTERS-DEC24 VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
