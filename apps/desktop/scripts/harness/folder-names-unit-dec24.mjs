// THE NAMES AND PROPERTIES IN HER ZIPS OPEN EVERYWHERE (EXPORT; found when the folder of notes was opened as a writer would open it, Dec 24). Windows keeps CON, AUX, NUL, COM1 and the like for itself: one Card called
// Con stopped the whole unzip. A first line starting "..." made a hidden file. Two different Cards could be written to one path. Two lines of one name made a properties block no notes app reads.
// The real modules, no browser. Run (from apps/desktop): node scripts/harness/folder-names-unit-dec24.mjs
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
const require = createRequire(import.meta.url);
const ts = require('typescript');
const SRC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..', 'src');
const J = (v) => JSON.stringify(v);
const EXPECTED = 6;
const checks = [];
const ok = (name, pass, detail) => { checks.push(!!pass); console.log((pass ? 'PASS ' : 'FAIL ') + name + (pass || detail === undefined ? '' : ' | ' + J(detail).slice(0, 900))); };
const stubs = { core: { cache: { journalEntries: [] } }, systemBoards: { getSystemKind: () => null }, deskLexicon: { deskTerm: (k) => k } };
const cache = new Map();
function load(file) {
  if (cache.has(file)) return cache.get(file).exports;
  const out = ts.transpileModule(fs.readFileSync(file, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
  const m = { exports: {} }; cache.set(file, m);
  new Function('require', 'module', 'exports', out)((p) => {
    const base = p.split('/').pop();
    if (stubs[base]) return stubs[base];
    if (!p.startsWith('.')) return require(p);
    const at = path.resolve(path.dirname(file), p);
    return load([`${at}.ts`, `${at}.tsx`, path.join(at, 'index.ts')].find((f) => fs.existsSync(f)));
  }, m, m.exports);
  return m.exports;
}
const Z = load(path.join(SRC, 'store', 'zipStore.ts'));
const WF = load(path.join(SRC, 'store', 'worldFolder.ts'));
const NF = load(path.join(SRC, 'store', 'notesFolder.ts'));
const FA = load(path.join(SRC, 'store', 'fileArchives.ts'));

// what no computer may be handed: Windows' own names, a hidden name, a name ending in a space or a dot
const DEVICE = /^(con|prn|aux|nul|com[0-9¹²³]|lpt[0-9¹²³])[ ]*(\.|$)/i;
const unfit = (p) => p.split('/').some((s) => DEVICE.test(s) || s.startsWith('.') || /[. ]$/.test(s) || s === '');
const twice = (list) => list.filter((p, i) => list.findIndex((q) => q.toLowerCase() === p.toLowerCase()) !== i);

const asked = ['Con', 'aux.jpg', 'COM1', 'lpt9.tar.gz', 'Nul .txt', '...and then', '. hidden', `${'x'.repeat(119)} y`];
const made = asked.map((n) => Z.safeFileName(n));
ok('N1: a name is never one Windows keeps for itself, never hidden, never ends in a space or a dot; an ordinary name is as she wrote it',
  made.every((n) => !unfit(n) && n.length <= 121) && ['Conrad', 'Con Vell', 'Auxiliary.md', 'Maren Vell', 'A Life'].every((n) => Z.safeFileName(n) === n), made);
const apart = Z.uniqueNames(['Maren.md', 'Maren (2).md', 'maren.md', 'Maren.md', 'x', 'x (2)', 'x']);
ok('N2: two files never share a name, not even when she had already written the number herself', twice(apart).length === 0 && apart.length === 7 && apart[0] === 'Maren.md' && apart[1] === 'Maren (2).md', apart);

const card = (id, text, extra = {}) => ({ id, kind: 'text', x: 0.1, y: 0.1, w: 0.2, h: 0.1, z: 1, text, ...extra });
const def = (id, name, fields) => ({ id: `kind-${id}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 0, cardKindDef: { id, name, fields } });
const f = (id, name) => ({ id, name, type: 'text' });
const link = (a, b) => ({ id: `c-${a}-${b}`, kind: 'connection', x: 0, y: 0, w: 0, h: 0, z: 9, connA: a, connB: b });
const person = def('person', 'Person', [f('alsocalled', 'Also Called'), f('born', 'Born')]);
const thing = def('thing', 'Thing', [f('s1', 'Scar'), f('s2', 'scar'), f('o1', '*Secret*'), f('o2', '[Age]'), f('o3', '- Note'), f('o4', "'Tis")]);
const long = `${'The long quiet after the bell rang out over the whole harbour and before anyone'.padEnd(79, 's')} thought to ask`;
const boards = [
  { id: 'ppl', name: 'Aux', boxes: [person, thing,
    card('con', 'Con\nShort for Conrad.', { cardKind: 'person', fields: { born: '1921: "late"' } }),
    card('dots', '...and then nobody\nThe man with no name.'),
    card('t1', 'Maren\nOne.'), card('t2', 'Maren (2)\nTwo.'), card('t3', 'Maren\nThree.'),
    card('long', `${long}\nAfter the bell.`),
    card('lines', 'Two Scars\nMarked.', { cardKind: 'thing', fields: { s1: 'left hand', s2: 'right knee', o1: 'yes', o2: '41', o3: 'a note', o4: 'so' } }),
    link('con', 'dots'), link('long', 'con')] },
  { id: 'two', name: `${'N'.repeat(79)} end`, boxes: [card('n', 'Nul\nA word.')] },
];
const words = { event: 'Event', when: 'When', timeline: 'Timeline', field: 'Field', connected: 'Connected To', chart: 'Family Chart' };
const input = { boards, words, links: [], alsoWord: 'Also Called', title: 'Salt Road', pageName: () => null };
const { notes } = WF.worldNotes(input, WF.keptWorld(input), new Map());
const paths = notes.map((n) => n.path);
ok('N3: in the folder of notes, every Card has its own file, under a name every computer can make', paths.length === 8 && twice(paths).length === 0 && !paths.some(unfit), paths);

const front = (t) => (/^---\n([\s\S]*?)\n---\n/.exec(t) ?? ['', ''])[1].split('\n').filter((l) => l && !/^\s+-\s/.test(l));
const keys = (t) => front(t).map((l) => (/^("(?:[^"\\]|\\.)*"|[^:]*):/.exec(l) ?? [])[1] ?? l);
const lines = notes.find((n) => n.path.endsWith('/Two Scars.md'))?.text ?? '';
ok('N4: a properties block names each property once, and a label that begins with a mark is quoted',
  notes.every((n) => twice(keys(n.text)).length === 0) && keys(lines).every((k) => k.startsWith('"') || /^[\p{L}\p{N}_]/u.test(k)) && lines.includes('Scar:\n  - "left hand"\n  - "right knee"\n'), [keys(lines), lines]);

const plan = NF.planNotes('Salt Road', notes.map((n) => ({ path: n.path, text: n.text })));
const said = (name) => plan.notes.find((n) => n.name === name)?.text ?? '';
ok('N5: read back as a plain folder, her labels and lines are as she wrote them, with no quoting left in them',
  ['Scar: left hand, right knee', '*Secret*: yes', '[Age]: 41', '- Note: a note', "'Tis: so"].every((l) => said('Two Scars').includes(l)) && said('Con_').includes('Born: 1921: "late"'), [said('Two Scars'), said('Con_')]);

const files = FA.fileEntryNames([{ name: 'photo.jpg' }, { name: 'photo (2).jpg' }, { name: 'photo.jpg' }, { name: 'con.png' }, { name: '.env' }]);
ok('N6: her uploaded files in Download Everything, likewise', twice(files).length === 0 && files.length === 5 && !files.some(unfit), files);

const failed = checks.filter((c) => !c).length;
console.log(`VERDICT: ${failed || checks.length !== EXPECTED ? 'FAIL' : 'PASS'} (${checks.length - failed}/${checks.length}, expected ${EXPECTED})`);
process.exit(failed || checks.length !== EXPECTED ? 1 : 0);
