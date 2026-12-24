// WORDS, AND A GLOSSARY THAT BUILDS ITSELF (TRUST; Fable, Dec 24, 10:18 am). Words is a kind of Card beside Rules, Canon and Factions; a Word is found as a place is and names nobody (Names does not list it,
// no first name is read from it). The Glossary is the sixth Section From Your World: only the words this Page says, A to Z, a line each: the word, how it is said, what it means, whose, each let in by her
// press. The real modules, her store stood in. No browser. Run (from apps/desktop): node scripts/harness/glossary-dec24-unit.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 11;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 700))); };
const store = new Map();
const stubs = {
  persistence: { getJournalEntries: () => [...store.values()], getJournalEntry: (id) => store.get(id), getDeletedEntries: () => [], getProject: () => null, getDrawer: () => null, getDrawers: () => [], isAutoSet: () => false },
  deskLexicon: { deskTerm: (k) => ({ worldKindWord: 'Word', worldKindFaction: 'Faction', worldBorn: 'Born {v}', worldAlsoCalled: 'Also Called {v}' })[k] ?? k },
};
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.React } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    const real = [`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f));
    return load(real);
  }, m, m.exports);
  return m.exports;
}
const lib = (f) => load(path.join(SRC, 'store', f));
try {
  const K = lib('worldKinds.ts'), say = stubs.deskLexicon.deskTerm;
  const made = K.withWorldKind([], 'words', say, '2026-12-24T00:00:00Z', { id: 'new', x: 0, y: 0, w: 100, h: 60 });
  const kinds = lib('cardKinds.ts').kindsOn(made.next);
  const word = kinds.find((k) => k.id === 'word');
  ok('W1 Words adds the kind Word, with its four lines, and one empty Card of it', !!word && word.name === 'Word' && J(word.fields.map((f) => f.id)) === J(['alsocalled', 'means', 'said', 'whose']) && made.card === 'new', word);
  const card = (id, text, fields) => ({ id, kind: 'text', x: 0, y: 0, w: 100, h: 60, z: 1, cardKind: 'word', text, ...(fields ? { fields } : {}) });
  const boxes = made.next.filter((b) => b.kind !== 'text').concat([
    card('neap', 'neap', { means: 'The lowest tide.', said: 'neep', alsocalled: 'neaps', whose: { e: 'w', b: 'guild' } }),
    card('berth', 'berth', { means: 'A place to tie up.' }),
    card('scrip', 'scrip', { means: 'Paper money.' }),
    { id: 'guild', kind: 'text', x: 0, y: 0, w: 100, h: 60, z: 2, cardKind: 'faction', text: 'The Pilots' },
    { id: 'maren', kind: 'text', x: 0, y: 0, w: 100, h: 60, z: 3, cardKind: 'person', text: 'Maren Neap' },
  ]);
  const board = { id: 'w', projectId: 'doc', pageType: 'board', text: 'Words', boxes };
  store.set('w', board);
  store.set('one', { id: 'one', projectId: 'doc', orderIndex: 1, createdAt: '2', text: 'The ninth berth had taken water in the neaps.' });
  const N = lib('storyNames.ts'), M = lib('mentions.ts');
  const names = N.storyNames([board], [{ id: 'one', text: store.get('one').text }]);
  ok('W2 a Word is not a name: Names lists no Word', !J([names.characters.map((r) => r.name), names.locations.map((r) => r.name)]).match(/neap"|berth|scrip/), [names.characters.map((r) => r.name), names.locations.map((r) => r.name)]);
  const said = M.mentionRows([board], [{ id: 'one', name: 'One', sections: [{ id: 'one', name: 'One', text: store.get('one').text }] }], 'one');
  ok('W3 and is found as a place is: Where Did I Say That? counts it', said.some((r) => r.kind === 'word' && r.name === 'neap' && r.lines === 1) && said.some((r) => r.name === 'berth' && r.lines === 1), said.map((r) => [r.kind, r.name, r.lines]));
  const W = lib('worldSections.ts'), P = lib('castPresses.ts');
  let builds = { kind: 'glossary', board: { id: 'w', at: '1' } };
  const sec = () => ({ id: 'g', projectId: 'doc', text: '', pageSettings: { name: 'Glossary', builds } });
  ok('W4 the Glossary lists only the Words this Page says, A to Z, the words alone', W.worldText(sec()) === '>< berth\n>< neap' && W.buildsWorld(sec()), W.worldText(sec()));
  for (const part of ['said', 'means', 'whose']) builds = P.pressAll(builds, W.worldCast(sec()), part, true, '2026-12-24T01:00:00Z');
  const text = W.worldText(sec());
  ok('W5 a line each: the word · how it is said · what it means · whose', text === '**berth** · A place to tie up.\n**neap** · neep · The lowest tide. · The Pilots', text);
  store.set('w', { ...board, boxes: boxes.map((b) => (b.id === 'neap' ? { ...b, fields: { ...b.fields, means: 'The weakest tide.' } } : b)) });
  const row = W.worldCast(sec()).find((r) => r.card === 'neap');
  ok('W6 a changed Card waits, and the row says so', W.worldText(sec()) === text && J(row.changed) === J(['means']), [W.worldText(sec()), row.changed]);
  const chars = { kind: 'characters', board: { id: 'w', at: '1' } };
  ok('W7 Characters reads no first name from a Word', W.worldText({ ...sec(), pageSettings: { name: 'Characters', builds: chars } }) === '', W.worldText({ ...sec(), pageSettings: { name: 'Characters', builds: chars } }));
  // found on the way (the same head index serves every Card): a name that begins another name must not hide it
  const two = { id: 't', projectId: 'doc', pageType: 'board', text: 'People', boxes: [{ id: 'a', kind: 'text', x: 0, y: 0, w: 9, h: 9, z: 1, cardKind: 'person', text: 'Tam' }, { id: 'b', kind: 'text', x: 0, y: 0, w: 9, h: 9, z: 2, cardKind: 'person', text: 'Tamsin' }] };
  const both = M.mentionRows([two], [{ id: 'one', sections: [{ id: 'one', text: 'Tamsin came. Then Tam left.' }] }], 'one').map((r) => [r.name, r.lines]).sort();
  ok('W8 a name that begins another does not hide it: Tamsin is counted beside Tam', J(both) === J([['Tam', 1], ['Tamsin', 1]]), both);
  const X = load(path.join(SRC, 'reorg', 'exportWorld.ts'));
  store.set('w', board);
  store.set('g', sec());
  const counted = X.fromWorld(['one', 'g']);
  ok('W9 Before You Export counts her Words as words, never as places', !!counted && counted.words === 2 && counted.places === 0 && counted.at.words === 'g', counted);
  const twice = { ...board, boxes: [card('a', 'neap', { alsocalled: 'neaps' }), card('b', 'neap')] };
  const one = M.cardForms([twice], 'w', 'b');
  ok('W10 one Card of a word looks for what its twin is Also Called, as the list does', J(one?.card.also) === J(['neaps']), one?.card);
  const whose = word?.fields.find((f) => f.id === 'whose');
  const under = K.withWorldKind([{ id: 'k9', kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, updatedAt: '1', cardKindDef: { id: 'mine', name: 'Faction', fields: [] } }], 'words', say, '2026-12-24T00:00:00Z', { id: 'n2', x: 0, y: 0, w: 9, h: 9 });
  const theirs = lib('cardKinds.ts').kindsOn(under.next).find((k) => k.id === 'word')?.fields.find((f) => f.id === 'whose');
  ok('W11 Whose Word is a link to a faction: to factions, never to words; to her own Faction kind where it has another id', whose?.to === 'faction' && theirs?.to === 'mine', [whose, theirs]);
} catch (e) { ok('W0 the modules load', false, String(e.stack || e.message).slice(0, 500)); }
const n = checks.filter(Boolean).length;
console.log(n === checks.length && checks.length === EXPECTED ? `GLOSSARY-DEC24 VERIFY: PASS - ${n}/${EXPECTED}` : `GLOSSARY-DEC24 VERIFY: FAIL - ${checks.length - n}/${checks.length} failed (of ${EXPECTED})`);
process.exit(n === checks.length && checks.length === EXPECTED ? 0 : 1);
